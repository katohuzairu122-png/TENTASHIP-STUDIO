import {executeGovernance,type GovernanceStore,type ReviewCommand} from '../07-application/governance-service.js';
const actions=['submit','approve','request_changes','release_check','archive'];
const response=(status:number,payload:unknown)=>new Response(JSON.stringify(payload),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const failure=(status:number,code:string)=>response(status,{success:false,error:{code}});
/** Explicit whitelist; do not forward extra client fields to trusted resolvers. */
export function parseReviewCommand(v:unknown):ReviewCommand {
 if(!v||typeof v!=='object'||Array.isArray(v))throw Error('INVALID_COMMAND');const x=v as Record<string,unknown>;
 if(Object.keys(x).length!==4||!['campaignId','expectedRevision','action','reason'].every(k=>Object.hasOwn(x,k))||typeof x.campaignId!=='string'||!x.campaignId.trim()||x.campaignId.length>120||typeof x.expectedRevision!=='number'||!Number.isSafeInteger(x.expectedRevision)||x.expectedRevision<1||typeof x.action!=='string'||!actions.includes(x.action)||typeof x.reason!=='string'||!x.reason.trim()||x.reason.length>1000)throw Error('INVALID_COMMAND');
 return {campaignId:x.campaignId,expectedRevision:x.expectedRevision,action:x.action as ReviewCommand['action'],reason:x.reason};
}
async function boundedJson(req:Request):Promise<unknown>{
 if(req.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()!=='application/json')throw Error('INVALID_CONTENT_TYPE');
 const reader=req.body?.getReader();if(!reader)throw Error('INVALID_COMMAND');const decoder=new TextDecoder('utf-8',{fatal:true});let size=0,body='';try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel().catch(()=>{});throw Error('BODY_TOO_LARGE');}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();return JSON.parse(body);}catch(e){if(e instanceof Error&&e.message==='BODY_TOO_LARGE')throw e;throw Error('INVALID_COMMAND');}finally{reader.releaseLock();}}
export interface ReviewBoundary { enabled:boolean; /** Host authenticated session + CSRF checks before resolving a request-scoped store. */ open(request:Request):Promise<GovernanceStore>; /** Must close request-scoped resources even on rejected input. Cleanup failures are reported to host diagnostics. */ close?(store:GovernanceStore):Promise<void>; onCleanupError?(error:unknown):void; }
export async function reviewEndpoint(request:Request,host:ReviewBoundary):Promise<Response>{
 if(host.enabled!==true)return failure(404,'NOT_FOUND');if(request.method!=='POST')return failure(405,'METHOD_NOT_ALLOWED');
 let store:GovernanceStore|undefined;
 try{store=await host.open(request);const cmd=parseReviewCommand(await boundedJson(request));const result=await executeGovernance(store,cmd);return response(200,{success:true,data:{...result,publicationBlocked:true}});}catch(e){const code=e instanceof Error?e.message:'';
 if(code==='UNAUTHENTICATED')return failure(401,code);if(['PLATFORM_PERMISSION_DENIED','CSRF_DENIED','SEPARATION_OF_DUTIES'].includes(code))return failure(403,code);if(code==='NOT_FOUND')return failure(404,code);if(['INVALID_COMMAND','INVALID_CONTENT_TYPE'].includes(code))return failure(400,code);if(code==='BODY_TOO_LARGE')return failure(413,code);if(['REVISION_CONFLICT','INVALID_TRANSITION','APPROVAL_REQUIRED','STALE_EVIDENCE','EVIDENCE_SCOPE_MISMATCH'].includes(code))return failure(409,code);
 if(/^(PRODUCT_RELEASE_UNVERIFIED|POLICY_NOT_ACTIVE|BRAND_NOT_APPROVED|DESTINATION_NOT_APPROVED|MODERATION_NOT_CURRENT|ASSETS_NOT_APPROVED|INVALID_CONTENT_IDENTITY)(,(PRODUCT_RELEASE_UNVERIFIED|POLICY_NOT_ACTIVE|BRAND_NOT_APPROVED|DESTINATION_NOT_APPROVED|MODERATION_NOT_CURRENT|ASSETS_NOT_APPROVED|INVALID_CONTENT_IDENTITY))*$/.test(code))return failure(409,'RELEASE_EVIDENCE_INCOMPLETE');return failure(500,'INTERNAL_ERROR');}finally{if(store&&host.close){try{await host.close(store);}catch(error){try{host.onCleanupError?.(error);}catch{/* preserve the already decided response */}}}}
}
