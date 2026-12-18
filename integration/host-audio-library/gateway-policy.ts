/** Closed H1C native gateway, not a generic reverse proxy. */
const id=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const maxAudioBytes=22050*120*2+65536;
export const maxWireBytes=8+128*1024+512*1024+maxAudioBytes;
export function audioTarget(method:string,parts:readonly string[]|undefined,search:string){
 if(search||!parts?.[0]||!id.test(parts[0]))return null;
 const base='/platform/tidcs-narration/'+parts[0];
 if(parts.length===1&&method==='GET')return {path:base,mode:'json' as const};
 if(parts.length===2&&parts[1]==='intents'&&method==='POST')return {path:base+'/intents',mode:'empty' as const};
 if(parts.length!==3||!id.test(parts[1]??''))return null;
 const path=base+'/'+parts[1]+'/'+parts[2];
 if(method==='GET'&&parts[2]==='provenance')return {path,mode:'json' as const};
 if(method==='GET'&&parts[2]==='audio')return {path,mode:'audio' as const};
 if(method==='POST'&&parts[2]==='upload')return {path,mode:'upload' as const};
 if(method==='POST'&&['reconcile','archive'].includes(parts[2]??''))return {path,mode:'empty' as const};
 return null;
}
export async function boundedBytes(body:ReadableStream<Uint8Array>|null,length:string|null,max:number,min=1){
 if(length!==null&&(!/^\d{1,8}$/.test(length)||Number(length)>max||Number(length)<min)){await body?.cancel().catch(()=>undefined);throw Error('BODY_LIMIT');}
 if(!body)throw Error('INVALID_BODY');const reader=body.getReader();const chunks:Uint8Array[]=[];let n=0;
 try{for(;;){const r=await reader.read();if(r.done)break;if(!r.value.length||n+r.value.length>max||chunks.length>=16384){await reader.cancel().catch(()=>undefined);throw Error('BODY_LIMIT');}chunks.push(new Uint8Array(r.value));n+=r.value.length;}}finally{reader.releaseLock();}
 if(n<min||(length!==null&&Number(length)!==n))throw Error('INVALID_BODY');const out=new ArrayBuffer(n);const bytes=new Uint8Array(out);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}return out;
}
export async function emptyCommand(request:Request){const length=request.headers.get('content-length');if(length!==null&&length!=='0'){await request.body?.cancel().catch(()=>undefined);throw Error('INVALID_BODY');}if(!request.body)return;const reader=request.body.getReader();try{for(let i=0;i<32;i++){const r=await reader.read();if(r.done)return;if(r.value.length)break;}await reader.cancel().catch(()=>undefined);throw Error('INVALID_BODY');}finally{reader.releaseLock();}}
