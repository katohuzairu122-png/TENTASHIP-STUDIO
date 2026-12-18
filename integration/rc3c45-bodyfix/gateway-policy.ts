/** Closed local-only gateway. No delivery, attachment, delete or publication route. */
export const maxRasterBytes=3*1024*1024;
const id=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
export function assetTarget(method:string,parts:readonly string[]|undefined,search:string){
 if(search||!parts?.[0]||!id.test(parts[0]))return null;
 const root='/platform/tidcs-assets/'+parts[0];
 if(parts.length===1&&method==='GET')return {path:root,body:'none' as const};
 if(parts.length===2&&parts[1]==='intents'&&method==='POST')return {path:root+'/intents',body:'none' as const};
 if(!parts[1]||!id.test(parts[1]))return null;
 const asset=root+'/'+parts[1];
 if(parts.length===2&&method==='GET')return {path:asset,body:'none' as const};
 if(parts.length===3&&method==='POST'&&parts[2]==='reconcile')return {path:asset+'/reconcile',body:'none' as const};
 if(parts.length===3&&method==='POST'&&parts[2]==='upload')return {path:asset+'/upload',body:'raster' as const};
 return null;
}
export async function boundedRaster(request:Request){
 const type=request.headers.get('content-type')??'';
 if(!['image/png','image/jpeg','image/webp'].includes(type))throw Error('RASTER_ONLY');
 const declared=request.headers.get('content-length');
 if(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)>maxRasterBytes))throw Error('BODY_TOO_LARGE');
 const reader=request.body?.getReader();if(!reader)throw Error('INVALID_BODY');
 const chunks:Uint8Array[]=[];let total=0;
 try{for(;;){const r=await reader.read();if(r.done)break;total+=r.value.byteLength;if(total>maxRasterBytes){await reader.cancel().catch(()=>undefined);throw Error('BODY_TOO_LARGE');}chunks.push(r.value);}}finally{reader.releaseLock();}
 if(total<1||(declared!==null&&Number(declared)!==total))throw Error('INVALID_BODY');
 const body=new ArrayBuffer(total);const out=new Uint8Array(body);let offset=0;for(const chunk of chunks){out.set(chunk,offset);offset+=chunk.byteLength;}return {body,type};
}

/** Empty commands may arrive as a zero-byte stream in Next.js. Reject actual
 * bytes (including a dishonest length), not the mere existence of a stream. */
export async function assertEmptyCommand(request: Request): Promise<void> {
 const declared = request.headers.get('content-length');
 if (declared !== null && !/^0+$/.test(declared)) {
  await request.body?.cancel().catch(() => undefined);
  throw Error('INVALID_BODY');
 }
 const reader = request.body?.getReader();
 if (!reader) return;
 try {
  for (;;) {
   const result = await reader.read();
   if (result.done) return;
   if (result.value.byteLength !== 0) {
    await reader.cancel().catch(() => undefined);
    throw Error('INVALID_BODY');
   }
  }
 } finally { reader.releaseLock(); }
}
