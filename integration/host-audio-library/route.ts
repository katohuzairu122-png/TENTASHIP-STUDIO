import { ApiError, API_BASE_URL, apiFetch } from '@/lib/api-client';
import { getAccessToken } from '@/lib/session';
import { onCashierHost } from '@/lib/cashier/host-guard';
import { isCashierSurface } from '@/lib/cashier/surface';
import { signedAttributionHeadersSafe } from '@/lib/cashier/client-attribution';
import { getCurrentUser } from '@/lib/platform';
import { rethrowControlFlow } from '@/lib/rethrow-control-flow';
import { canUsePlatform, moderationPath } from '../../../../moderation';
import { localPublisherEnabled } from '../../../tidcs-publisher-policy';
import { actorScope,browserRequest,localApi } from '../../projects-api/[[...parts]]/gateway-policy';
import {audioTarget,boundedBytes,emptyCommand,maxWireBytes,maxAudioBytes} from './gateway-policy';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const fail=(status:number,code:string)=>Response.json({success:false,error:{code}},{status,headers});
const allowed=[400,401,403,404,409,413,415,422,429,503];
async function handle(request:Request,{params}:{params:Promise<{parts?:string[]}>}){
 if(process.env.TIDCS_NARRATION_CUSTODY_WEB_ENABLED!=='true'||process.env.TIDCS_NARRATION_WEB_ENABLED!=='true'||process.env.TIDCS_PROJECTS_WEB_ENABLED!=='true'||!localApi(API_BASE_URL)||!localPublisherEnabled(process.env.TIDCS_FULL_PUBLISHER_WEB_ENABLED,API_BASE_URL,process.env.TIDCS_STUDIO_WEB_ENABLED,process.env.TIDCS_COPY_REVIEW_WEB_ENABLED,process.env.TIDCS_DRAFT_HANDOFF_WEB_ENABLED))return fail(404,'NOT_FOUND');
 if(!browserRequest(request))return fail(403,'REQUEST_DENIED');
 const target=audioTarget(request.method,(await params).parts,new URL(request.url).search);if(!target)return fail(404,'NOT_FOUND');
 try{
  if(isCashierSurface()||await onCashierHost())return fail(403,'REQUEST_DENIED');
  const user=await getCurrentUser();if(!user||!canUsePlatform(user)||await actorScope(user.id)!==request.headers.get('x-tidcs-scope'))return fail(403,'SESSION_CHANGED');
  const access=await apiFetch<{permissions:string[]}>(`${moderationPath}/access/me`,{cache:'no-store',redirect:'error'});if(!Array.isArray(access?.permissions)||!access.permissions.includes('network:author'))return fail(403,'REQUEST_DENIED');
  let body:ArrayBuffer|undefined;
  if(target.mode==='upload'){if(request.headers.get('content-type')!=='application/octet-stream')return fail(415,'AUDIO_WIRE_REQUIRED');try{body=await boundedBytes(request.body,request.headers.get('content-length'),maxWireBytes,9);}catch(e){return fail(e instanceof Error&&e.message==='BODY_LIMIT'?413:400,'INVALID_AUDIO_BODY');}}
  else {try{await emptyCommand(request);}catch{return fail(400,'INVALID_BODY');}}
  if(target.mode==='audio'){
   // The JSON apiFetch helper cannot return WAV. Use its same staff-session and attribution primitives; no client token forwarding.
   const token=await getAccessToken();if(!token)return fail(401,'UNAUTHENTICATED');const upstreamHeaders=new Headers(await signedAttributionHeadersSafe());upstreamHeaders.set('Authorization','Bearer '+token);
   const upstream=await fetch(API_BASE_URL+'/api/v1'+target.path,{headers:upstreamHeaders,cache:'no-store',redirect:'error'});
   // Cancellation of a cloned/teed fetch body can remain pending until the other branch drains.
   // Do not make a fail-closed response depend on that cleanup promise. Never forward rejected bytes.
   if(upstream.status!==200){void upstream.body?.cancel().catch(()=>undefined);return fail(allowed.includes(upstream.status)?upstream.status:503,'AUDIO_REQUEST_FAILED');}
   if(upstream.headers.get('content-type')!=='audio/wav'){void upstream.body?.cancel().catch(()=>undefined);return fail(503,'AUDIO_RESPONSE_INVALID');}
   const wav=await boundedBytes(upstream.body,upstream.headers.get('content-length'),maxAudioBytes,44);
   return new Response(wav,{headers:{...headers,'Content-Type':'audio/wav','Content-Length':String(wav.byteLength),'Content-Disposition':'inline'}});
  }
  const data=await apiFetch<unknown>(target.path,{method:request.method,cache:'no-store',redirect:'error',...(body?{body,headers:{'Content-Type':'application/octet-stream'}}:{})});return Response.json({success:true,data},{status:target.path.endsWith('/intents')?201:200,headers});
 }catch(error){rethrowControlFlow(error);if(error instanceof ApiError&&allowed.includes(error.status))return fail(error.status,'AUDIO_REQUEST_FAILED');return fail(503,'AUDIO_SERVICE_UNAVAILABLE');}
}
export const GET=handle;
export const POST=handle;
