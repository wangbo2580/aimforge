import { Metadata } from 'next';
import WarmupClient from '@/components/play/WarmupClient';
import { SPRAY_TRANSFER_ROUTINE_ID } from '@/lib/training-routines';

export const metadata: Metadata = {
  title: 'CS2 Spray Transfer Routine | CS2 Practice',
  description:
    'A guided CS2 spray transfer routine for strafe tracking, target switching, and unstable correction practice.',
  alternates: { canonical: '/play/routines/spray-transfer' },
};

export default function SprayTransferRoutinePage() {
  return (
    <>
      <WarmupClient routineId={SPRAY_TRANSFER_ROUTINE_ID} />
      <p className="mx-auto max-w-3xl px-4 py-6 text-sm text-gray-600">
        Build a broader practice plan with{' '}
        <a className="text-blue-600 underline" href="/guides/grenade-practice-cs2">
          cs2 grenade practice
        </a>
        .
      </p>
    </>
  );
}
