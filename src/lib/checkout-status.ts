// Single build-time switch shared by every purchase surface (server and client).
//
// Unset (the normal state): Creem checkout is live; buttons start a real checkout and
// the server route at /api/checkout/creem accepts requests.
// 'true': emergency kill switch. Every button shows the "integration in progress"
// label again, the server checkout route answers 503 before creating any order,
// and webhooks/portal keep working so existing subscribers are unaffected.

export const CHECKOUT_DISABLED: boolean = process.env.NEXT_PUBLIC_CHECKOUT_DISABLED === 'true';
