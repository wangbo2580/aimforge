// Enable public sales copy only after the database migration and owner-run Pro acceptance.
// Does not bypass paid authorization: /account/program remains available for Pro acceptance.
export const PERSONAL_PROGRAM_OFFER_ENABLED = process.env.NEXT_PUBLIC_PERSONAL_PROGRAM_OFFER_ENABLED === 'true';
