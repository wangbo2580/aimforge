import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const allowedStatuses = new Set(['new', 'reviewed', 'planned', 'shipped', 'declined', 'resolved', 'closed']);
const terminalStatuses = new Set(['shipped', 'declined', 'resolved', 'closed']);
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const previewItems = [
  {
    id: '11111111-1111-4111-8111-111111111111', category: 'missing_feature',
    message: 'Let me compare my last three warm-ups and see which drill actually improved my first-bullet accuracy.',
    email: 'player@example.com', status: 'new', createdAt: '2026-09-04T05:42:00.000Z',
    sentiment: null, reason: null, followUpConsent: true, followUpStatus: 'consented',
    usageFrequency: 'daily', valueSignal: 'would_pay', source: 'floating_button', pagePath: '/play/warmup',
    plan: 'free', context: { trainingMode: 'warmup', viewport: '1440x900' },
  },
  {
    id: '22222222-2222-4222-8222-222222222222', category: 'service_request',
    message: 'A weekly personalized practice plan based on my weakest mode would save me time.',
    email: null, status: 'reviewed', createdAt: '2026-09-03T13:18:00.000Z',
    sentiment: null, reason: null, followUpConsent: false, followUpStatus: 'not_requested',
    usageFrequency: 'weekly', valueSignal: 'regular_need', source: 'floating_button', pagePath: '/stats',
    plan: 'pro', context: { weakMode: 'tracking', viewport: '390x844' },
  },
  {
    id: '33333333-3333-4333-8333-333333333333', category: 'lag_or_controls',
    message: 'The cursor felt delayed after switching back to the tab during tracking practice.',
    email: null, status: 'planned', createdAt: '2026-09-02T08:07:00.000Z',
    sentiment: -1, reason: 'input_delay', followUpConsent: false, followUpStatus: 'not_requested',
    usageFrequency: null, valueSignal: null, source: 'floating_button', pagePath: '/play/tracking',
    plan: 'anonymous', context: { inputMode: 'mouse', viewport: '1920x1080' },
  },
];

function noStoreJson(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: {
      'cache-control': 'private, no-store, max-age=0',
      'x-robots-tag': 'noindex, nofollow, noarchive',
    },
  });
}

function adminEmails(): Set<string> {
  return new Set((process.env.FEEDBACK_ADMIN_EMAILS ?? '')
    .split(',').map((email) => email.trim().toLowerCase()).filter(Boolean));
}

async function authorizeAdmin() {
  const allowed = adminEmails();
  if (!allowed.size) return { ok: false as const, status: 503, error: 'Admin access is not configured.' };
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return { ok: false as const, status: 503, error: 'Sign-in is not configured.' };

  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user?.email) return { ok: false as const, status: 401, error: 'Sign in with the approved admin account.' };
  if (!allowed.has(user.email.toLowerCase())) return { ok: false as const, status: 403, error: 'This account is not allowed to view feedback.' };
  return { ok: true as const };
}

export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV === 'development' && request.nextUrl.searchParams.get('preview') === '1') {
    return noStoreJson({ items: previewItems, preview: true });
  }

  const auth = await authorizeAdmin();
  if (!auth.ok) return noStoreJson({ error: auth.error }, auth.status);

  const admin = createAdminClient();
  const { data, error } = await admin
    .from('feedback_submissions')
    .select('id, category, message, email, context, status, created_at, resolved_at')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) {
    console.error('Feedback inbox read failed:', error);
    return noStoreJson({ error: 'Feedback could not be loaded. Check that the admin migration is applied.' }, 503);
  }

  const items = (data ?? []).map((row) => {
    const context = row.context && typeof row.context === 'object' && !Array.isArray(row.context)
      ? row.context as Record<string, unknown> : {};
    return {
      id: row.id,
      category: row.category,
      message: row.message,
      email: row.email,
      status: row.status,
      createdAt: row.created_at,
      resolvedAt: row.resolved_at,
      sentiment: typeof context.sentiment === 'number' ? context.sentiment : null,
      reason: typeof context.reason === 'string' ? context.reason : null,
      followUpConsent: context.followUpConsent === true,
      followUpStatus: context.followUpConsent === true ? 'consented' : 'not_requested',
      usageFrequency: typeof context.usageFrequency === 'string' ? context.usageFrequency : null,
      valueSignal: typeof context.valueSignal === 'string' ? context.valueSignal : null,
      source: typeof context.source === 'string' ? context.source : 'unknown',
      pagePath: typeof context.page === 'string' ? context.page : '',
      plan: typeof context.plan === 'string' ? context.plan : null,
      context,
    };
  });

  return noStoreJson({ items });
}

export async function PATCH(request: NextRequest) {
  const origin=request.headers.get('origin');
  if(origin && origin !== new URL(request.url).origin) return noStoreJson({error:'Invalid origin'},403);
  const preview = process.env.NODE_ENV === 'development' && request.nextUrl.searchParams.get('preview') === '1';
  let body: unknown;
  try { body = await request.json(); } catch { return noStoreJson({ error: 'Invalid request.' }, 400); }
  const input = body && typeof body === 'object' && !Array.isArray(body) ? body as Record<string, unknown> : {};
  const id = typeof input.id === 'string' ? input.id : '';
  const status = typeof input.status === 'string' ? input.status : '';
  if (!UUID_PATTERN.test(id) || !allowedStatuses.has(status)) return noStoreJson({ error: 'Invalid feedback update.' }, 400);
  if (preview) return noStoreJson({ success: true, preview: true });

  const auth = await authorizeAdmin();
  if (!auth.ok) return noStoreJson({ error: auth.error }, auth.status);
  const admin = createAdminClient();
  const { error } = await admin.from('feedback_submissions').update({
    status,
    resolved_at: terminalStatuses.has(status) ? new Date().toISOString() : null,
  }).eq('id', id);
  if (error) {
    console.error('Feedback inbox update failed:', error);
    return noStoreJson({ error: 'Feedback status could not be updated.' }, 500);
  }
  return noStoreJson({ success: true });
}
