import { trackEvent } from '@/lib/analytics';

export type ToolResultBucket = 'low' | 'medium' | 'high' | 'stable' | 'review' | 'clear';

export function trackToolStart(toolSlug: string, method: string) {
  trackEvent('tool_test_start', { tool_slug: toolSlug, method });
}

export function trackToolComplete(
  toolSlug: string,
  resultBucket: ToolResultBucket,
  sampleCount?: number,
) {
  trackEvent('tool_test_complete', {
    tool_slug: toolSlug,
    result_bucket: resultBucket,
    sample_count: sampleCount,
  });
  trackEvent('tool_result_bucket', {
    tool_slug: toolSlug,
    result_bucket: resultBucket,
  });
}

export function trackToolCopy(toolSlug: string, outputType: string) {
  trackEvent('tool_result_copy', { tool_slug: toolSlug, output_type: outputType });
}

