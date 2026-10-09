import Link from 'next/link';
import { crosshairFormat } from '@/lib/current-crosshair';
export default function CrosshairCodeNotice({code}:{code:string}) {
  const format=crosshairFormat(code);
  return <div className="my-3 space-y-2 text-xs text-amber-200">
    <p>{format === 'cs2-v1' ? 'Current CS format · enlarged schematic, not in-game scale. Back up your own code and check the result in CS2.' : format === 'invalid' ? 'Code could not be decoded. Do not use this as a current preset.' : `Historical ${format} snapshot · not a current game import. Copy only for archival inspection; this is not a verified current player setup.`}</p>
    <Link className="inline-block text-blue-300 underline" href={format === 'invalid' ? '/tools/crosshair-generator' : `/tools/crosshair-generator?code=${encodeURIComponent(code)}${format==='legacy-v1'?'#legacy-inspector':''}`}>{format === 'cs2-v1' ? 'Edit this current preset →' : 'Inspect the format or create a current code →'}</Link>
  </div>;
}
