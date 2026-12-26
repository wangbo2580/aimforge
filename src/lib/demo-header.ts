// Source 2 outer command framing, CDemoFileHeader fields 5 (map_name) and 13 (build_num).
// https://cs2.samh.dev/format/frames · https://github.com/SteamDatabase/Protobufs/blob/master/csgo/demo.proto
export function demoHeader(bytes:Uint8Array){
 const fail=():never=>{throw Error('Incomplete or unsupported demo header. Extract the .dem file first.')};
 const text=new TextDecoder();
 if(bytes.length<19 || text.decode(bytes.subarray(0,8))!=='PBDEMS2\0')return fail();
 let pos=16,end=bytes.length;
 function take(n:number){
  if(n<0 || pos+n>end)fail();
  const start=pos;pos+=n;
  return bytes.subarray(start,pos);
 }
 function number(){
  let value=0;
  for(let i=0;i<5;i++){
   const v=take(1)[0];
   value+=(v&127)*2**(7*i);
   if(v<128)return value;
  }
  return fail();
 }
 const command=number();
 if(command===65)throw Error('Compressed header. Use manual review below.');
 if(command!==1)return fail();
 number(); // first tick
 const size=number();
 if(!size || size>end-pos)return fail();
 end=pos+size;
 let map='',build:number|null=null;
 while(pos<end){
  const tag=number(),field=Math.floor(tag/8),wire=tag%8;
  if(!field)return fail();
  if(wire===2){
   const s=take(number());
   if(field===5 && s.length<=96)map=text.decode(s);
  }else if(wire===0){const v=number();if(field===13)build=v}
  else if(wire===1)take(8);
  else if(wire===5)take(4);
  else return fail();
 }
 if(!/^[a-zA-Z0-9_./-]{1,96}$/.test(map))return fail();
 return {map,build};
}
