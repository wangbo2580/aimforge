export const OPERATOR_IDENTITY_SENTENCE = 'Operated by an individual based in China.';

export default function OperatorNotice({ className }: { className?: string }) {
  return <p className={className}>{OPERATOR_IDENTITY_SENTENCE}</p>;
}
