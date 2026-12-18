const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const handle=/^[A-Za-z0-9_-]{22}$/;
export function attachmentTarget(method:string,parts:readonly string[]|undefined,search:string):{path:string;json:boolean}|null{
 if(search)return null;const p=parts??[],[kind,id,job,command]=p;
 if(method==='GET'&&kind==='selection'){
  if(p.length===2&&['projects','drafts'].includes(id??''))return {path:'/platform/tidcs-attachment-selection/'+id,json:false};
  if(p.length===3&&((id==='projects'&&uuid.test(job??''))||(id==='drafts'&&handle.test(job??''))))return {path:'/platform/tidcs-attachment-selection/'+id+'/'+job,json:false};
 }
 if(kind!=='jobs'||!handle.test(id??''))return null;const base='/platform/tidcs-attachments/'+id;
 if(p.length===2&&method==='POST')return {path:base,json:true};
 if(!uuid.test(job??''))return null;
 if(p.length===3&&method==='GET')return {path:base+'/'+job,json:false};
 if(p.length===4&&method==='POST'&&['cancel','retry','recover'].includes(command??''))return {path:base+'/'+job+'/'+command,json:false};
 return null;
}

/** Next can represent a bodyless POST as a zero-byte ReadableStream. Accept only
 * a genuinely empty payload, never JSON, whitespace or user-supplied commands. */
export async function emptyLifecycleBody(request:Request):Promise<boolean>{
 const length=request.headers.get('content-length');
 if(length!==null&&length!=='0')return false;
 if(request.body===null)return true;
 const reader=request.body.getReader();
 try{
  // Bound empty chunks as well as rejecting the first non-empty byte.
  for(let i=0;i<32;i++){
   const {done,value}=await reader.read();
   if(done)return true;
   if(value.byteLength!==0){void reader.cancel().catch(()=>{});return false;}
  }
  void reader.cancel().catch(()=>{});return false;
 }catch{return false;}finally{reader.releaseLock();}
}
/** Closed code projection: no upstream messages, metadata or arbitrary strings. */
export function safeAttachmentError(code:unknown):string{
 switch(code){
  case 'INVALID_ATTACHMENT_COMMAND':case 'NOT_FOUND':case 'MEDIA_ATTACHMENT_CONFLICT':
  case 'MEDIA_INPUT_NOT_VERIFIED':case 'MEDIA_UNAVAILABLE':case 'PLATFORM_PERMISSION_DENIED':
   return code;
  default:return 'ATTACHMENT_REQUEST_FAILED';
 }
}
