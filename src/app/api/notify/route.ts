import { NextRequest, NextResponse } from 'next/server';
import { sendSlackNotification, slackTemplates } from '@/lib/slack';
import { createAdminClient } from '@/lib/supabase/admin';
import { getEntitlements } from '@/lib/entitlements';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, data } = body;

    if (type === 'feedback') {
      if (!data || typeof data.category !== 'string' || typeof data.message !== 'string' || !data.message.trim()) {
        return NextResponse.json({ error: 'Invalid feedback' }, { status: 400 });
      }

      const entitlements = await getEntitlements();
      const admin = createAdminClient();
      const { error: persistenceError } = await admin.from('feedback_submissions').insert({
        user_id: entitlements.userId ?? null,
        category: data.category.slice(0, 80),
        message: data.message.trim().slice(0, 5000),
        email: typeof data.email === 'string' ? data.email.trim().slice(0, 320) || null : null,
        context: data.context && typeof data.context === 'object' ? data.context : {},
      });

      if (persistenceError) {
        console.error('Feedback persistence error:', persistenceError);
        return NextResponse.json({ error: 'Failed to save feedback' }, { status: 500 });
      }

      // Slack is a convenience notification. Saved feedback remains successful if Slack is unavailable.
      const notified = await sendSlackNotification(slackTemplates.feedback(data)).catch((error) => {
        console.error('Feedback Slack notification error:', error);
        return false;
      });
      return NextResponse.json({ success: true, notified });
    }

    let message;

    switch (type) {
      case 'milestone':
        message = slackTemplates.milestone(data);
        break;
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
