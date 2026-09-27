import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getEntitlements } from '@/lib/entitlements';
import { AimCoachFollowUpInput, AimCoachMessage, shouldUseDeepCoach, buildLocalAimCoachDiagnosis } from '@/lib/aim-coach';
import { enrichAimCoachHistory } from '@/lib/aim-coach-history';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const FLASH_MODEL = 'deepseek/deepseek-v4-flash';
const PRO_MODEL = 'deepseek/deepseek-v4-pro';

function isValidBody(body: Partial<AimCoachFollowUpInput>): body is AimCoachFollowUpInput {
  if (!body || typeof body !== 'object' || typeof body.clientRunId !== 'string'
    || typeof body.question !== 'string' || !body.question.trim()
    || !body.training?.summary || !Array.isArray(body.training.results)
    || body.training.results.length < 1 || body.training.results.length > 10) return false;
  return Boolean(body.clientRunId && body.diagnosis?.diagnosis
    && (body.locale === 'en' || body.locale === 'zh')
    && body.training.results.every(run => run && Number.isFinite(run.timestamp)
      && Number.isFinite(run.accuracy) && Number.isFinite(run.hits) && Number.isFinite(run.misses)
      && Number.isFinite(run.duration) && run.config
      && ['gridshot', 'tracking', 'flicking'].includes(run.trainingType)));
}

function compactHistory(messages: AimCoachMessage[]) {
  if (messages.length <= 6) return messages;
  const older = messages.slice(0, -4);
  return [{ role: 'assistant' as const, content: `Earlier discussion summary: ${older.map((m) => `${m.role}: ${m.content}`).join(' | ').slice(0, 1200)}` }, ...messages.slice(-4)];
}

function sanitizeCoachAnswer(value: unknown) {
  return String(value ?? '')
    .replace(/\*\*/g, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/`/g, '')
    .trim();
}

export async function POST(request: NextRequest) {
  const entitlements = await getEntitlements();
  if (!entitlements.userId) return NextResponse.json({ error: 'sign_in_required' }, { status: 401 });

  let body: AimCoachFollowUpInput;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'invalid_request' }, { status: 400 }); }
  if (!isValidBody(body) || body.question.trim().length > 500) return NextResponse.json({ error: 'invalid_request' }, { status: 400 });
  body.training = await enrichAimCoachHistory(body.training);
  const evidenceDiagnosis = buildLocalAimCoachDiagnosis({ ...body.training, locale: body.locale });
  if (evidenceDiagnosis.confidence === 'low') body.diagnosis = evidenceDiagnosis;

  const admin = createAdminClient();
  const { data: conversation, error: conversationError } = await admin.from('ai_coach_conversations').upsert({
    user_id: entitlements.userId,
    client_run_id: body.clientRunId,
    training_context: body.training,
    diagnosis: body.diagnosis,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id,client_run_id' }).select('id').single();
  if (conversationError || !conversation) {
    console.error('AI coach conversation error:', conversationError);
    return NextResponse.json({ error: 'conversation_unavailable' }, { status: 503 });
  }

  const { data: storedMessages } = await admin.from('ai_coach_messages').select('role,content,created_at').eq('conversation_id', conversation.id).order('created_at', { ascending: true }).limit(30);
  const history = (storedMessages ?? []).map(({ role, content }) => ({ role: role as 'user' | 'assistant', content: String(content) }));
  if (!entitlements.isPro && history.some((message) => message.role === 'user')) return NextResponse.json({ error: 'free_follow_up_used', upgradeRequired: true }, { status: 403 });

  if (evidenceDiagnosis.confidence === 'low') {
    return NextResponse.json({
      answer: `${evidenceDiagnosis.diagnosis}\n\n${evidenceDiagnosis.nextDrill}\n\n${evidenceDiagnosis.caution}`,
      modelTier: 'local', remainingFollowUps: entitlements.isPro ? null : 1,
      isPro: entitlements.isPro, reason: 'insufficient_reliable_evidence',
    });
  }

  const lastCreatedAt = storedMessages?.at(-1)?.created_at;
  const rapidRepeat = entitlements.isPro && Boolean(lastCreatedAt) && Date.now() - new Date(lastCreatedAt!).getTime() < 2500;
  const wantsDeepAnalysis = entitlements.isPro && shouldUseDeepCoach(body.question);
  const model = rapidRepeat ? FLASH_MODEL : wantsDeepAnalysis ? process.env.AI_COACH_PRO_MODEL || PRO_MODEL : process.env.AI_COACH_MODEL || FLASH_MODEL;
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return NextResponse.json({ error: 'coach_unavailable' }, { status: 503 });

  const response = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'HTTP-Referer': 'https://www.cs2practice.com', 'X-Title': 'CS2 Practice AI Coach Follow-up' },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: `You are a concise CS2 browser aim-training coach. Answer only from the supplied training data. Do not act as a general chatbot. Do not claim knowledge of match rank, recoil, game sense, or real in-game improvement. Only recommend drills and controls that appear in the training context. Gridshot supports duration, target size, and target count; Tracking supports speed and pattern; Flicking supports distance. Never invent modes, settings, or measurements. Treat sensitivity as a controlled browser-training variable: never call one profile optimal from one result, and only propose a +/-5% test with the same mode, duration, target config, input mode, aim engine, engine version, and scoring version. If inputMode is browser-fallback or accuracy is 0%, explicitly lower confidence, prioritize fixing input/aim interaction, and avoid precise improvement claims. Reply in ${body.locale === 'zh' ? 'Simplified Chinese' : 'English'}, in 2-4 short paragraphs, with a concrete next action. Use plain text only: no Markdown, JSON, headings, or formatting symbols.` },
        { role: 'user', content: `Training context:\n${JSON.stringify({
          routineId: body.training.routineId,
          routineLabel: body.training.routineLabel,
          summary: body.training.summary,
          results: body.training.results,
          localRuns: body.training.localRuns,
          streak: body.training.streak,
          sensitivityProfile: body.training.sensitivityProfile,
          sensitivityExperimentHistory: body.training.sensitivityHistory,
        })}\n\nInitial diagnosis:\n${JSON.stringify(body.diagnosis)}\n\nUse this only as factual context. Answer follow-up questions in natural language, never JSON.` },
        ...compactHistory(history),
        { role: 'user', content: body.question.trim() },
      ],
      temperature: 0.35,
      max_tokens: wantsDeepAnalysis ? 650 : 360,
    }),
  });
  if (!response.ok) return NextResponse.json({ error: 'coach_unavailable' }, { status: 503 });
  const payload = await response.json();
  const answer = sanitizeCoachAnswer(payload?.choices?.[0]?.message?.content);
  if (!answer) return NextResponse.json({ error: 'coach_unavailable' }, { status: 503 });

  const usage = Number(payload?.usage?.total_tokens ?? 0);
  const { error: messageError } = await admin.from('ai_coach_messages').insert([
    { conversation_id: conversation.id, role: 'user', content: body.question.trim(), token_usage: 0 },
    { conversation_id: conversation.id, role: 'assistant', content: answer, model, token_usage: usage },
  ]);
  if (messageError) {
    console.error('AI coach message persistence error:', messageError);
    return NextResponse.json({ error: 'conversation_unavailable' }, { status: 503 });
  }

  return NextResponse.json({ answer, modelTier: wantsDeepAnalysis && !rapidRepeat ? 'deep' : 'fast', remainingFollowUps: entitlements.isPro ? null : 0, isPro: entitlements.isPro });
}
