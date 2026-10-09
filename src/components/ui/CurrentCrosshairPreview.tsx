import type { CrosshairV1 } from 'csgo-sharecode';

/** Static, enlarged schematic. Does not simulate spread, recoil or game scaling. */
export default function CurrentCrosshairPreview({ crosshair: c, size = 120, background = '#111827' }: { crosshair: CrosshairV1; size?: number; background?: string }) {
  const color = `rgb(${c.red},${c.green},${c.blue})`;
  const outline = `rgba(${c.outlineRed},${c.outlineGreen},${c.outlineBlue},${c.outlineAlpha / 255})`;
  const t = Math.max(0.5, c.thickness), l = c.length, gap = c.gap;
  const circle = c.style === 1 || c.style === 3;
  const dotOnly = c.style === 6;
  const square = c.style === 8;
  const view = Math.max(32, 2 * (Math.abs(gap) + l + t + 4));
  const rects = dotOnly || circle || square ? [] : [[gap,-t/2,l,t],[-gap-l,-t/2,l,t],[-t/2,gap,t,l],...(!c.tStyleEnabled?[[-t/2,-gap-l,t,l]]:[])];
  return <svg width={size} height={size} viewBox={`${-view/2} ${-view/2} ${view} ${view}`} role="img" aria-label="Enlarged static schematic, not in-game scale" className="rounded-lg" style={{background}}>
    <g fill={color} opacity={c.alpha/255} stroke={c.outlineMode ? outline : 'none'} strokeWidth={c.outlineMode === 1 ? 1 : 0.5} paintOrder="stroke fill">
      {rects.map(([x,y,width,height],i)=><rect key={i} x={x} y={y} width={width} height={height}/>)}
      {circle && <circle r={Math.max(1,Math.abs(gap)+l)} fill="none" stroke={color} strokeWidth={t}/>}
      {square && <rect x={-Math.max(1,Math.abs(gap)+l)} y={-Math.max(1,Math.abs(gap)+l)} width={2*Math.max(1,Math.abs(gap)+l)} height={2*Math.max(1,Math.abs(gap)+l)} fill="none" stroke={color} strokeWidth={t}/>}
      {(dotOnly || c.centerDotEnabled) && <rect x={-t/2} y={-t/2} width={t} height={t}/>}
    </g>
  </svg>;
}
