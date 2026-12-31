export type Condition={device:string;role:string};
export function readReport(text:string){
 const [d,b,s,h,...data]=text.trim().split(/\r?\n/);
 if(!d?.startsWith('DPI,')||!b?.startsWith('Original sensitivity,')||!s?.startsWith('Setting to check in game,')||
  h!=='Round,Sensitivity,Hits,Clicks,Accuracy percent,Hits per minute,Mean time ms'||![13,14].includes(data.length))return null;
 const dpi=Number(d.split(',')[1]),original=Number(b.split(',')[1]);
 if(!Number.isInteger(dpi)||dpi<100||dpi>32000||!(original>=.05&&original<=20))return null;
 const rows=data.map(r=>r.split(',').map(x=>x.trim()?Number(x):NaN));
 if(rows.some((r,i)=>r.length!==7||!r.every(Number.isFinite)||r[0]!==i+1||r[1]<=0||
  r[2]<0||r[3]<20||!Number.isInteger(r[2])||!Number.isInteger(r[3])||r[2]>r[3]||
  r[4]<0||r[4]>100||r[5]<0||r[6]<0||Math.abs(100*r[2]/r[3]-r[4])>.11))return null;
 const base=rows.slice(0,10).filter(r=>Math.abs(r[1]-original)<.000006);
 if(base.length!==2||base[0][0]>5||base[1][0]<6)return null;
 const hits=base[0][2]+base[1][2];
 return {dpi,original,hits,attempts:base[0][3]+base[1][3],accuracy:100*hits/(base[0][3]+base[1][3]),pace:(base[0][5]+base[1][5])/2};
}
export function compareReports(a:NonNullable<ReturnType<typeof readReport>>&Condition,b:NonNullable<ReturnType<typeof readReport>>&Condition){
 if(a.dpi!==b.dpi||a.original!==b.original||(a.device!==b.device&&a.role!==b.role))return null;
 const gain=b.accuracy-a.accuracy,pace=b.pace-a.pace;
 return {gain,pace,mixed:gain*pace<0};
}
