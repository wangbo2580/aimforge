/** Qualified here means an offer backed by >=2 observed training days and
 * an actual comparable result; it does not mean a unique user or a buyer. */
export function isQualifiedHistoryOffer(params: Record<string, unknown>): boolean {
  return params.trigger === 'cross_day_history_ready'
    && typeof params.training_day_count === 'number'
    && Number.isSafeInteger(params.training_day_count)
    && params.training_day_count >= 2
    && params.has_cross_day_comparison === true;
}
