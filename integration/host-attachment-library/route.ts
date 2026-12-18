import {ApiError,API_BASE_URL,apiFetch} from '@/lib/api-client';
import {getCurrentUser} from '@/lib/platform';
import {rethrowControlFlow} from '@/lib/rethrow-control-flow';
import {canUsePlatform} from '../../../../moderation';
import {actorScope,boundedBody,browserRequest,localApi} from '../../projects-api/[[...parts]]/gateway-policy';
import {attachmentTarget,emptyLifecycleBody,safeAttachmentError} from './gateway-policy';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});
const fail=(status:number,code:string)=>reply({success:false,error:{code}},status);
type Params={params:Promise<{parts?:string[]}>};
async function handle(request:Request,{params}:Params){
 if(process.env.TIDCS_ATTACHMENTS_WEB_ENABLED!=='true'||process.env.TIDCS_PROJECTS_WEB_ENABLED!=='true'||process.env.TIDCS_STUDIO_WEB_ENABLED!=='true'||process.env.TIDCS_DRAFT_HANDOFF_WEB_ENABLED!=='true'||!localApi(API_BASE_URL))return fail(404,'NOT_FOUND');
 if(!browserRequest(request))return fail(403,'REQUEST_DENIED');
 const target=attachmentTarget(request.method,(await params).parts,new URL(request.url).search);if(!target)return fail(404,'NOT_FOUND');
 try{const user=await getCurrentUser();if(!user||!canUsePlatform(user)||await actorScope(user.id)!==request.headers.get('x-tidcs-scope'))return fail(403,'SESSION_CHANGED');
  let body:string|undefined;if(target.json){try{body=await boundedBody(request);if(new TextEncoder().encode(body).byteLength>4096)return fail(413,'BODY_TOO_LARGE');}catch(e){return fail(e instanceof Error&&e.message==='BODY_TOO_LARGE'?413:400,'INVALID_BODY');}}else if(request.method==='POST'){if(!await emptyLifecycleBody(request))return fail(400,'INVALID_BODY');}else if(request.body!==null){await request.body.cancel().catch(()=>{});return fail(400,'INVALID_BODY');}
  const data=await apiFetch<unknown>(target.path,{method:request.method,cache:'no-store',redirect:'error',...(body===undefined?{}:{body,headers:{'Content-Type':'application/json'}})});return reply({success:true,data},target.json?202:200);
 }catch(e){rethrowControlFlow(e);if(e instanceof ApiError&&[400,401,403,404,409,413,422,429,503].includes(e.status))return fail(e.status,safeAttachmentError(e.code));return fail(503,'ATTACHMENT_SERVICE_UNAVAILABLE');}
}
export const GET=handle;export const POST=handle;
