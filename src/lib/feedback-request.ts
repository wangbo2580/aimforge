export async function readFeedbackJson(request: Request, limit = 16_000): Promise<{ok:true;value:unknown}|{ok:false;status:400|413}> {
  if(Number(request.headers.get('content-length'))>limit) return {ok:false,status:413};
  const reader=request.body?.getReader();
  if(!reader) return {ok:false,status:400};
  const decoder=new TextDecoder();let text='';let size=0;
  try{
    for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;
      if(size>limit){await reader.cancel();return {ok:false,status:413};}
      text+=decoder.decode(value,{stream:true});
    }
    text+=decoder.decode();
    return {ok:true,value:JSON.parse(text)};
  }catch{return {ok:false,status:400};}finally{reader.releaseLock();}
}
