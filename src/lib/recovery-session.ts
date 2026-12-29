export const duration = 30000;
export const minGap = 100;
export function routeAt(ms: number) {
  return {x:400+275*Math.sin(ms/1180+0.7),y:180+110*Math.sin(ms/640)};
}
export class RecoverySession {
  private elapsed = 0;
  private held = 0;
  private gap = 0;
  private first: number | null = null;
  private readonly returns: number[] = [];
  private readonly movement = new Set<number>();

  move(ms:number) {
    if(ms>=0&&ms<duration)this.movement.add(Math.floor(ms/1000));
  }

  tick(on:boolean,dt:number) {
    if(!Number.isFinite(dt)||dt<=0||this.elapsed>=duration)return;
    const used=Math.min(dt,duration-this.elapsed);
    if(on) {
      if(this.first===null)this.first=this.elapsed;
      if(this.gap>=minGap)this.returns.push(Math.round(this.gap));
      this.held+=used;
      this.gap=0;
    } else if(this.first!==null)this.gap+=used;
    this.elapsed+=used;
  }

  result() {
    const open=this.gap>=minGap?Math.round(this.gap):null;
    const total=this.returns.reduce((a,b)=>a+b,0);
    return {
      valid:this.elapsed>=duration&&this.first!==null&&this.movement.size>=5,
      acquired:this.first!==null,
      coverage:this.movement.size,
      percent:Math.round(this.held*1000/duration)/10,
      losses:this.returns.length+Number(open!==null),
      closed:[...this.returns],open,
      mean:this.returns.length?Math.round(total/this.returns.length):null,
      longest:this.returns.length?Math.max(...this.returns):null
    };
  }
}
export type RecoveryResult = ReturnType<RecoverySession['result']>;
