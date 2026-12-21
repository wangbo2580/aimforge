// Creem -> CS2 Practice. Raw body, signature verified, idempotent. See lib/billing/webhook.ts.

import { handleCreemWebhook } from '@/lib/billing/webhook';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  return handleCreemWebhook(request);
}
