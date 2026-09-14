import { calloutMaps, trainingMaps } from '../data/map-practice.ts';

export const mapIssueTypes = ['callout_correction','download','launch','controls','crash','works','idea'] as const;
export type MapIssueType = typeof mapIssueTypes[number];
export type MapFeedbackContext = { mapSlug?: string; workshopId?: string; calloutId?: string; gameBuild?: string; gamePlatform?: string; mapIssue: MapIssueType; evidenceStatus: 'user_report_unverified' };

// Shared whitelist. A submitted report never becomes a public compatibility badge.
export function cleanMapFeedback(input: Record<string, unknown>): MapFeedbackContext | null {
  if (!mapIssueTypes.includes(input.mapIssue as MapIssueType)) return null;
  const output: MapFeedbackContext = {mapIssue:input.mapIssue as MapIssueType,evidenceStatus:'user_report_unverified'};
  for(const field of ['mapSlug','workshopId','calloutId','gameBuild','gamePlatform'] as const){
    const value=input[field];
    if(value===undefined || value==='') continue;
    if(typeof value!=='string' || value.length>(field==='gameBuild'?100:40)) return null;
    output[field]=value.trim();
  }
  const map=calloutMaps.find(m=>m.slug===output.mapSlug);
  const item=trainingMaps.find(m=>m.id===output.workshopId);
  if(output.mapSlug && !map) return null;
  if(output.workshopId && !item) return null;
  if(map && item?.map && map.slug!==item.map) return null;
  if(output.calloutId && !map?.callouts.some(c=>c.id===output.calloutId)) return null;
  if(output.gamePlatform && !['windows','linux','unknown'].includes(output.gamePlatform)) return null;
  if(!map && !item) return null;
  return output;
}
