import { AI_COACH_DISCLOSURE_EN, AI_COACH_DISCLOSURE_ZH } from '@/lib/ai-coach-disclosure';

export default function AiCoachDisclosure({
  zh = false,
  className = '',
}: {
  zh?: boolean;
  className?: string;
}) {
  return <p className={className}>{zh ? AI_COACH_DISCLOSURE_ZH : AI_COACH_DISCLOSURE_EN}</p>;
}
