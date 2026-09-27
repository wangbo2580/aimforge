import { NextRequest, NextResponse } from 'next/server';
import {
  AimCoachDiagnosis,
  AimCoachInput,
  buildAimCoachPrompt,
  buildLocalAimCoachDiagnosis,
} from '@/lib/aim-coach';
import { enrichAimCoachHistory } from '@/lib/aim-coach-history';

const DEFAULT_MODEL = 'deepseek/deepseek-v4-flash';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isValidInput(value: unknown): value is AimCoachInput {
  if (!value || typeof value !== 'object') return false;
  const input = value as Partial<AimCoachInput>;
  if (!Array.isArray(input.results) || input.results.length === 0 || input.results.length > 10) return false;
  if (!input.summary || typeof input.summary !== 'object') return false;

  const validSummary = isFiniteNumber(input.summary.avgAccuracy)
    && isFiniteNumber(input.summary.avgScore)
    && isFiniteNumber(input.summary.avgReaction)
    && isFiniteNumber(input.summary.rawInputRuns)
    && typeof input.summary.weakMode === 'string'
    && typeof input.summary.weakModeLabel === 'string'
    && typeof input.summary.recommendation === 'string';
  if (!validSummary) return false;

  return input.results.every((result) => Boolean(
    result
    && ['gridshot', 'tracking', 'flicking'].includes(result.trainingType)
    && isFiniteNumber(result.score)
    && isFiniteNumber(result.accuracy)
    && isFiniteNumber(result.avgReactionTime)
    && isFiniteNumber(result.bestReactionTime)
    && isFiniteNumber(result.totalTargets)
    && isFiniteNumber(result.hits)
    && isFiniteNumber(result.misses)
    && isFiniteNumber(result.duration)
    && isFiniteNumber(result.timestamp)
    && result.config
    && isFiniteNumber(result.config.duration)
    && typeof result.config.targetSize === 'string'
  ));
}

function parseJsonObject(text: string) {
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

function matchesRequestedLanguage(data: Partial<AimCoachDiagnosis> | null, locale: AimCoachInput['locale']) {
  if (!data || locale !== 'zh') return true;
  const userText = [data.headline, data.evidence, data.diagnosis, data.nextDrill, data.caution].filter(Boolean).join('');
  return /[\u4e00-\u9fff]/.test(userText);
}

function normalizeText(value: unknown, fallback: string, locale: AimCoachInput['locale'], field: keyof AimCoachDiagnosis) {
  if (typeof value === 'string' && value.trim()) return value.trim();
  if (!value || typeof value !== 'object') return fallback;

  const record = value as Record<string, unknown>;
  if (field === 'nextDrill') {
    const mode = typeof record.mode === 'string' ? record.mode : '';
    const target = typeof record.target === 'string' ? record.target : '';
    const config = record.config && typeof record.config === 'object'
      ? Object.entries(record.config as Record<string, unknown>).map(([key, item]) => `${key}: ${String(item)}`).join(', ')
      : '';
    if (mode || target) {
      return locale === 'zh'
        ? `下一轮完成 ${mode || '相同训练'}${config ? `（${config}）` : ''}${target ? `，目标：${target}` : ''}`
        : `Complete another ${mode || 'matching drill'}${config ? ` (${config})` : ''}${target ? `. Target: ${target}` : ''}`;
    }
  }

  const scalarText = Object.values(record).filter((item) => typeof item === 'string' || typeof item === 'number').join('；');
  return scalarText || fallback;
}

function normalizeDiagnosis(
  data: Partial<AimCoachDiagnosis> | null,
  fallback: AimCoachDiagnosis,
  model: string,
  locale: AimCoachInput['locale']
): AimCoachDiagnosis {
  if (!data) return fallback;

  return {
    source: 'ai',
    headline: normalizeText(data.headline, fallback.headline, locale, 'headline'),
    diagnosis: normalizeText(data.diagnosis, fallback.diagnosis, locale, 'diagnosis'),
    nextDrill: normalizeText(data.nextDrill, fallback.nextDrill, locale, 'nextDrill'),
    caution: normalizeText(data.caution, fallback.caution, locale, 'caution'),
    evidence: normalizeText(data.evidence, fallback.evidence ?? '', locale, 'evidence'),
    confidence:
      data.confidence === 'high' || data.confidence === 'medium' || data.confidence === 'low'
        ? data.confidence
        : fallback.confidence,
    model,
    analysisRunCount: fallback.analysisRunCount,
    historySource: fallback.historySource,
  };
}

export async function POST(request: NextRequest) {
  let parsedInput: unknown;

  try {
    parsedInput = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  if (!isValidInput(parsedInput)) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const input = await enrichAimCoachHistory(parsedInput);

  const fallback = buildLocalAimCoachDiagnosis(input);
  // Do not spend tokens or let model wording override an evidence gate.
  if (fallback.confidence === 'low') {
    return NextResponse.json({ diagnosis: fallback, usedFallback: true, reason: 'insufficient_reliable_evidence' });
  }
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.AI_COACH_MODEL || DEFAULT_MODEL;

  if (!apiKey) {
    return NextResponse.json({
      diagnosis: fallback,
      usedFallback: true,
      reason: 'OPENROUTER_API_KEY not configured',
    });
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10_000);
    const response = await (async () => {
      try {
        return await fetch(OPENROUTER_URL, {
          method: 'POST',
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://www.cs2practice.com',
            'X-Title': 'CS2 Practice AI Aim Coach',
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: 'system',
                content:
                  `You write short, accurate aim-training diagnostics in ${input.locale === 'zh' ? 'Simplified Chinese' : 'English'}. You avoid overclaiming, use only supported product capabilities, and return valid JSON only.`,
              },
              {
                role: 'user',
                content: buildAimCoachPrompt(input),
              },
            ],
            temperature: 0.3,
            max_tokens: 420,
            response_format: { type: 'json_object' },
          }),
        });
      } finally {
        clearTimeout(timeoutId);
      }
    })();

    if (!response.ok) {
      return NextResponse.json({
        diagnosis: fallback,
        usedFallback: true,
        reason: `AI request failed: ${response.status}`,
      });
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    const parsed = typeof content === 'string' ? parseJsonObject(content) : null;

    if (!matchesRequestedLanguage(parsed, input.locale)) {
      return NextResponse.json({ diagnosis: fallback, usedFallback: true, reason: 'language_mismatch' });
    }
    return NextResponse.json({ diagnosis: normalizeDiagnosis(parsed, fallback, model, input.locale), usedFallback: false });
  } catch (error) {
    console.error('AI coach error:', error);
    return NextResponse.json({
      diagnosis: fallback,
      usedFallback: true,
      reason: 'AI request error',
    });
  }
}
