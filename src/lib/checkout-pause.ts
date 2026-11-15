// Temporary pause for new paid checkout. A later change can turn this off
// when a reviewed payment integration is ready. Do not add a processor here.

export const PAID_CHECKOUT_PAUSED: boolean = true;

export const CHECKOUT_PAUSED_LABEL_EN = 'Integration in progress';
export const CHECKOUT_PAUSED_LABEL_ZH = '接入中';

export const CHECKOUT_PAUSED_DETAIL_EN =
  'Paid checkout is temporarily unavailable while payment integration is in progress.';
export const CHECKOUT_PAUSED_DETAIL_ZH = '支付接入进行中，付费结账暂时不可用。';

export function pausedCheckoutPayload() {
  return {
    error: 'checkout_paused' as const,
    message: CHECKOUT_PAUSED_DETAIL_EN,
  };
}
