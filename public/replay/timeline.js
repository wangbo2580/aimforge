// Source 2 CDemoPacket.data, GE_Source1LegacyGameEventList / GameEvent.
// https://github.com/SteamDatabase/Protobufs/tree/master/csgo
function readTimeline(bytes,Decoder){
 const text=new TextDecoder(),names=new Map(),out=[];
 const invalid=()=>{throw Error('invalid recording')};
 function stream(b){
  let pos=0;
  const n=()=>{let v=0;for(let i=0;i<10;i++){if(pos>=b.length)invalid();const a=b[pos++];v+=(a&127)*2**(7*i);if(a<128)return v}invalid()};
  const take=size=>{if(size<0||size>b.length-pos)invalid();const start=pos;pos+=size;return b.subarray(start,pos)};
  return {n,take,left:()=>b.length-pos}
 }
 function fields(data){
  const s=stream(data),a=[];
  while(s.left()){
   if(a.length>=8192)invalid();
   const tag=s.n(),wire=tag%8;
   a.push([tag>>>3,wire===0?s.n():wire===2?s.take(s.n()):wire===1?s.take(8):wire===5?s.take(4):invalid()]);
  }
  return a;
 }
 function packet(buf,tick){
  let bit=0;
  const read=n=>{const i=Math.floor(bit/8),off=bit&7;bit+=n;if(bit>buf.length*8)invalid();
   if(n===28&&off>4)return (((buf[i]|buf[i+1]<<8|buf[i+2]<<16|buf[i+3]<<24)>>>off)|(buf[i+4]<<(32-off)))&0xfffffff;
   return ((buf[i]|buf[i+1]<<8|buf[i+2]<<16|buf[i+3]<<24)>>>off)&((1<<n)-1)};
  while(buf.length*8-bit>=14){
   const c=read(6),type=(c&15)+(c<16?0:read([0,4,8,28][c>>4])*16);
   let size=0;
   for(let i=0;i<5;i++){const a=read(8);size+=(a&127)*2**(7*i);if(a<128)break}
   if(size*8>buf.length*8-bit)invalid();
   if(type!==205&&type!==207){bit+=8*size;continue}
   if(size>262144)invalid();
   const data=new Uint8Array(size);
   for(let i=0;i<size;i++)data[i]=read(8);
   if(type===205){
    for(const [key,desc] of fields(data))if(key===1){
      const f=new Map(fields(desc));if(f.get(2))names.set(f.get(1),text.decode(f.get(2)));
    }
   }else{
    const event=new Map(fields(data)),name=names.get(event.get(2))||(event.get(1)?text.decode(event.get(1)):'');
    if(/^(round_start|round_end|round_freeze_end|player_death|bomb_planted|bomb_defused|bomb_exploded|smokegrenade_detonate|flashbang_detonate|hegrenade_detonate|inferno_startburn)$/.test(name)&&tick<2147483648&&out.length<10000)out.push({tick,name});
   }
  }
 }
 const s=stream(bytes);s.take(16);
 while(s.left()&&out.length<10000){
  const id=s.n(),tick=s.n(),cmd=id&63;
  if(!cmd)break;
  let frame=s.take(s.n());if(cmd!==7&&cmd!==8&&cmd!==13)continue;
  if(id&64){
    const decoder=new Decoder(frame),length=decoder.readUncompressedLength();
    if(length<0||length>16777216)invalid();
    frame=new Uint8Array(length);if(!decoder.uncompressToBuffer(frame))invalid();
  }
  if(cmd===13)frame=new Map(fields(frame)).get(2);
  if(frame){const data=new Map(fields(frame)).get(3);if(data)packet(data,tick)}
 }
 return out;
}
