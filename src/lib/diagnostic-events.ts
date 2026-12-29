// Anonymous operational counts. Never include raw settings, task IDs or scores.
export const diagnosticEvents: ReadonlySet<string> = new Set([
  'last_step_done',
  'diagnosis_visible',
  'problem_selected',
  'challenge_open',
  'challenge_copy',
  'challenge_start',
  'challenge_complete',
  'trial_started',
  'trial_interrupted',
  'trial_round_done',
  'trial_short_sample',
  'trial_finished',
  'trial_valid',
  'free_retry_start',
  'free_retry_done',
  'offer_seen',
  'offer_resumed',
  'buy_intent',
  'buy_resumed',
  'diagnostic_login_return',
  'diagnostic_checkout_ready',
  'diagnostic_checkout_error',
  'diagnostic_unavailable',
]);
export const passiveEvents: ReadonlySet<string> = new Set([
  'offer_seen', 'offer_resumed', 'diagnosis_visible', 'diagnostic_unavailable', 'challenge_open',
]);
