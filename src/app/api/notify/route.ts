import { NextRequest, NextResponse } from 'next/server';
import { createHmac } from 'node:crypto';
import { sendSlackNotification, slackTemplates } from '@/lib/slack';
import { createAdminClient } from '@/lib/supabase/admin';
import { getEntitlements } from '@/lib/entitlements';
import { cleanMapFeedback } from '@/lib/map-feedback';
import { readFeedbackJson } from '@/lib/feedback-request';

const MAX_REQUEST_BYTES = 16_000;
const MAX_FEEDBACKS_PER_HOUR = 8;
const feedbackCategories = new Set([
  'bug',
  'aim_feels_off',
  'lag_or_controls',
  'missing_feature',
  'service_request',
  'stats_confusing',
  'data_issue',
  'positive',
  'retention_reason',
  'other',
]);

const stringContextLimits: Record<string, number> = {
  source: 80,
  page: 200,
  sessionId: 100,
  runId: 140,
  timestamp: 40,
  userAgent: 400,
  viewport: 40,
  trainingMode: 80,
  targetSize: 80,
  movePattern: 80,
  speed: 80,
  targetDistance: 80,
  difficultyLevel: 40,
  runValidity: 40,
  comparisonKey: 500,
  selectedOption: 120,
  inputMode: 80,
  aimEngine: 80,
  sensitivityGame: 80,
  routineId: 100,
  routineStepId: 100,
  routineStepName: 160,
  weakMode: 80,
  role: 80,
  priceOption: 80,
};

const booleanContextKeys = new Set(['followUpConsent']);
const tokenContextValues: Record<string, Set<string>> = {
  usageFrequency: new Set(['once', 'monthly', 'weekly', 'daily']),
  valueSignal: new Set(['would_try', 'regular_need', 'would_pay']),
};

const numericContextKeys = new Set([
  'score',
  'accuracy',
  'duration',
  'targetCount',
  'sessionsSaved',
  'localRuns',
  'calibrationMultiplier',
  'sensitivity',
  'dpi',
  'cm360',
  'edpi',
  'targetLifetimeMs',
]);

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function cleanContext(value: unknown): Record<string, string | number | boolean> {
  const input = asRecord(value);
  if (!input) return {};

  const cleaned: Record<string, string | number | boolean> = {};
  for (const [key, limit] of Object.entries(stringContextLimits)) {
    const candidate = input[key];
    if (typeof candidate === 'string' && candidate.trim()) {
      cleaned[key] = candidate.trim().slice(0, limit);
    }
  }
  for (const key of numericContextKeys) {
    const candidate = input[key];
    if (typeof candidate === 'number' && Number.isFinite(candidate)) {
      cleaned[key] = Math.max(-1_000_000, Math.min(1_000_000, candidate));
    }
  }
  for (const key of booleanContextKeys) {
    if (typeof input[key] === 'boolean') cleaned[key] = input[key];
  }
  for (const [key, allowed] of Object.entries(tokenContextValues)) {
    if (typeof input[key] === 'string' && allowed.has(input[key])) cleaned[key] = input[key];
  }
  return cleaned;
}

function clientAddress(request: NextRequest): string {
  return (
    request.headers.get('x-vercel-forwarded-for') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

function feedbackAbuseKey(request: NextRequest, date = new Date()): string {
  const secret = process.env.FEEDBACK_HASH_SECRET;
  if (!secret) return 'unavailable';
  const hourWindow = date.toISOString().slice(0, 13);
  return createHmac('sha256', secret)
    .update(`feedback:${clientAddress(request)}:${hourWindow}`)
    .digest('hex');
}

export async function POST(request: NextRequest) {
  try {
    const contentLength = Number(request.headers.get('content-length') || '0');
    if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
      return NextResponse.json({ error: 'Feedback is too large' }, { status: 413 });
    }

    const origin=request.headers.get('origin');
    if(origin && origin !== new URL(request.url).origin) return NextResponse.json({error:'Invalid origin'},{status:403});
    const parsed=await readFeedbackJson(request,MAX_REQUEST_BYTES);
    if(!parsed.ok) return NextResponse.json({error:parsed.status===413?'Feedback is too large':'Invalid JSON'},{status:parsed.status});
    const body = asRecord(parsed.value);
    const type = body?.type;
    const data = asRecord(body?.data);

    if (type === 'feedback') {
      // A hidden field catches basic form bots without revealing the detection signal.
      if (typeof data?.website === 'string' && data.website.trim()) {
        return NextResponse.json({ success: true, accepted: true });
      }

      const category = typeof data?.category === 'string' ? data.category : '';
      const message = typeof data?.message === 'string' ? data.message.trim() : '';
      const email = typeof data?.email === 'string' ? data.email.trim() : '';
      const contextInput = asRecord(data?.context);
      const mapContext = contextInput?.source === 'map_lab' ? cleanMapFeedback(contextInput) : undefined;
      if (mapContext === null) return NextResponse.json({ error: 'Invalid map report' }, { status: 400 });
      const followUpConsent = contextInput?.followUpConsent === true;
      const useAccountEmail = data?.useAccountEmail === true;
      if (
        !feedbackCategories.has(category) ||
        !message ||
        message.length > 2_500 ||
        email.length > 320 ||
        (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
        (useAccountEmail && !followUpConsent) ||
        (followUpConsent && !email && !useAccountEmail)
      ) {
        return NextResponse.json({ error: 'Invalid feedback' }, { status: 400 });
      }

      const entitlements = await getEntitlements();
      const replyEmail = followUpConsent
        ? (useAccountEmail ? entitlements.email?.trim() ?? '' : email)
        : '';
      if (followUpConsent && !replyEmail) {
        return NextResponse.json(
          { error: 'Sign in again or add a reply email so we can follow up.' },
          { status: 400 },
        );
      }
      const admin = createAdminClient();
      const abuseKey = feedbackAbuseKey(request);
      if(mapContext && abuseKey==='unavailable') return NextResponse.json({error:'Feedback protection is unavailable. Try again later.'},{status:503});
      if (abuseKey !== 'unavailable') {
        const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
        const previousAbuseKey = feedbackAbuseKey(request, new Date(Date.now() - 60 * 60 * 1000));
        const { count, error: rateLimitError } = await admin
          .from('feedback_submissions')
          .select('id', { count: 'exact', head: true })
          .in('context->>abuseKey', [abuseKey, previousAbuseKey])
          .gte('created_at', since);

        if (rateLimitError) {
          console.error('Feedback rate-limit lookup error:', rateLimitError);
          if(mapContext) return NextResponse.json({error:'Feedback protection is unavailable. Try again later.'},{status:503});
        } else if ((count ?? 0) >= MAX_FEEDBACKS_PER_HOUR) {
          return NextResponse.json(
            { error: 'Too many feedback submissions. Please try again later.' },
            { status: 429 },
          );
        }
      }

      const context = {
        ...cleanContext(data?.context),
        ...(mapContext ?? {}),
        plan: entitlements.isPro ? 'pro' : entitlements.userId ? 'free' : 'anonymous',
        replyEmailSource: followUpConsent ? (useAccountEmail ? 'account' : 'provided') : 'none',
        ...(abuseKey !== 'unavailable' ? { abuseKey } : {}),
      };
      const safeFeedback = {
        category,
        message: message.slice(0, 2_500),
        email: followUpConsent ? replyEmail : undefined,
        context: { ...cleanContext(data?.context), ...(mapContext ?? {}) },
      };
      const { error: persistenceError } = await admin.from('feedback_submissions').insert({
        user_id: entitlements.userId ?? null,
        category,
        message: safeFeedback.message,
        email: followUpConsent ? replyEmail : null,
        context,
      });

      if (persistenceError) {
        console.error('Feedback persistence error:', persistenceError);
        return NextResponse.json({ error: 'Failed to save feedback' }, { status: 500 });
      }

      // Slack is a convenience notification. Saved feedback remains successful if Slack is unavailable.
      const notified = await sendSlackNotification(slackTemplates.feedback(safeFeedback)).catch((error) => {
        console.error('Feedback Slack notification error:', error);
        return false;
      });
      return NextResponse.json({ success: true, notified });
    }

    let message;

    switch (type) {
      case 'milestone': {
        if (!data || typeof data.event !== 'string' || typeof data.count !== 'number') {
          return NextResponse.json({ error: 'Invalid milestone' }, { status: 400 });
        }
        message = slackTemplates.milestone({
          event: data.event.slice(0, 120),
          count: Math.max(0, Math.min(1_000_000, data.count)),
        });
        break;
      }
      default:
        return NextResponse.json({ error: 'Invalid notification type' }, { status: 400 });
    }

    const success = await sendSlackNotification(message);

    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ error: 'Failed to send notification' }, { status: 500 });
    }
  } catch (error) {
    console.error('Notification API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
