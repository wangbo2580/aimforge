// Pro 周报 API：服务端权益校验 → 缓存命中直返 → 否则聚合本周训练 + AI 生成 + 写缓存。

import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getEntitlements } from '@/lib/entitlements';
import {
  computeWeeklyMetrics,
  getWeekStartUTC,
  type CloudRun,
} from '@/lib/weekly-report/aggregate';
import {
  buildLocalWeeklyReport,
  buildWeeklyReportPrompt,
  type WeeklyReportContent,
} from '@/lib/weekly-report/generate';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_MODEL = 'deepseek/deepseek-v4-pro';
const MIN_RUNS = 3;
const MIN_COMPARABLE_RUNS = 2;

function parseJsonObject(text: unknown) {
  if (typeof text !== 'string') return null;
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

export async function GET(request: Request) {
  const locale = new URL(request.url).searchParams.get('locale') === 'zh' ? 'zh' : 'en';
  const ent = await getEntitlements();
  if (!ent.userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!ent.isPro) return NextResponse.json({ error: 'pro_required' }, { status: 403 });

  const supabase = await createClient();
  const weekStart = getWeekStartUTC();
  const weekEnd = new Date(weekStart.getTime() + 6 * 86_400_000);
  const weekStartStr = weekStart.toISOString().slice(0, 10);

  // A saved report is valid only while the underlying weekly run count is unchanged.
  const { data: currentRuns } = await supabase
    .from('training_runs')
    .select('training_type, accuracy, score, avg_reaction_time, comparison_key, performed_at')
    .eq('user_id', ent.userId)
    .gte('performed_at', weekStart.toISOString());
  const currentMetrics = computeWeeklyMetrics((currentRuns ?? []) as CloudRun[], weekStart, weekEnd);

  // 1. 缓存命中直返
  const { data: cached } = await supabase
    .from('weekly_reports')
    .select('metrics, report_body, plan_json, status, model')
    .eq('user_id', ent.userId)
    .eq('week_start', weekStartStr)
    .single();

  if (cached && cached.status === 'ready') {
    const planJson = (cached.plan_json ?? {}) as {
      weakFocus?: string;
      nextWeekPlan?: unknown[];
      locale?: string;
      schemaVersion?: number;
    };
    const cachedMetrics = cached.metrics as { totalRuns?: number } | null;
    if (planJson.locale === locale && planJson.schemaVersion === 3 && cachedMetrics?.totalRuns === currentMetrics.totalRuns) return NextResponse.json({
      cached: true,
      metrics: cached.metrics,
      content: {
        source: cached.model ? 'ai' : 'local',
        summary: cached.report_body,
        weakFocus: planJson.weakFocus ?? '',
        nextWeekPlan: planJson.nextWeekPlan ?? [],
        model: cached.model,
      },
    });
  }

  // 2. 拉本周训练记录
  const metrics = currentMetrics;

  if (metrics.totalRuns < MIN_RUNS) {
    return NextResponse.json({ notEnough: true, metrics, needed: MIN_RUNS, reason: 'volume' });
  }
  if (metrics.comparisonRunCount < MIN_COMPARABLE_RUNS) {
    return NextResponse.json({
      notEnough: true,
      metrics,
      needed: MIN_COMPARABLE_RUNS,
      reason: 'comparable',
    });
  }

  // 3. 生成（AI 优先，失败回退本地规则）
  let content: WeeklyReportContent = buildLocalWeeklyReport(metrics, locale);
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.AI_COACH_PRO_MODEL || DEFAULT_MODEL;
  let tokenUsage = 0;

  if (apiKey) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15_000);
      const res = await fetch(OPENROUTER_URL, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://www.cs2practice.com',
          'X-Title': 'CS2 Practice Weekly Report',
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'system',
              content:
                'You write short, accurate weekly aim-training reports and plans. Return valid JSON only.',
            },
            { role: 'user', content: buildWeeklyReportPrompt(metrics, locale) },
          ],
          temperature: 0.4,
          max_tokens: 900,
          response_format: { type: 'json_object' },
        }),
      }).finally(() => clearTimeout(timeoutId));

      if (res.ok) {
        const data = await res.json();
        tokenUsage = Number(data?.usage?.total_tokens ?? 0);
        const parsed = parseJsonObject(data?.choices?.[0]?.message?.content);
        if (parsed?.summary && Array.isArray(parsed?.nextWeekPlan)) {
          content = {
            source: 'ai',
            summary: String(parsed.summary),
            weakFocus: String(parsed.weakFocus ?? content.weakFocus),
            nextWeekPlan: parsed.nextWeekPlan.slice(0, 7),
            model,
          };
        }
      }
    } catch {
      // 保留本地回退
    }
  }

  // 4. 写缓存（service_role 绕过 RLS）
  const admin = createAdminClient();
  await admin.from('weekly_reports').upsert(
    {
      user_id: ent.userId,
      week_start: weekStartStr,
      week_end: weekEnd.toISOString().slice(0, 10),
      metrics,
      report_body: content.summary,
      plan_json: { weakFocus: content.weakFocus, nextWeekPlan: content.nextWeekPlan, locale, schemaVersion: 3 },
      model: content.source === 'ai' ? content.model : null,
      token_usage: tokenUsage,
      status: 'ready',
    },
    { onConflict: 'user_id,week_start' }
  );

  return NextResponse.json({ cached: false, metrics, content });
}
