import { ApiError, API_BASE_URL, apiFetch } from '@/lib/api-client';
import { getCurrentUser } from '@/lib/platform';
import { rethrowControlFlow } from '@/lib/rethrow-control-flow';
import { canUsePlatform } from '../../../../moderation';
import { actorScope, browserRequest, localApi } from '../../projects-api/[[...parts]]/gateway-policy';
import { assetTarget, boundedRaster } from './gateway-policy';
export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers});
const fail=(status:number,code:string)=>reply({success:false,error:{code}},status);
type Params={params:Promise<{parts?:string[]}>};
async function handle(request:Request,{params}:Params){
 if(process.env.TIDCS_ASSETS_WEB_ENABLED!=='true'||process.env.TIDCS_PROJECTS_WEB_ENABLED!=='true'||process.env.TIDCS_STUDIO_WEB_ENABLED!=='true'||process.env.TIDCS_DRAFT_HANDOFF_WEB_ENABLED!=='true'||!localApi(API_BASE_URL))return fail(404,'NOT_FOUND');
 if(!browserRequest(request))return fail(403,'REQUEST_DENIED');
 const target=assetTarget(request.method,(await params).parts,new URL(request.url).search);if(!target)return fail(404,'NOT_FOUND');
 try{
  const user=await getCurrentUser();if(!user||!canUsePlatform(user)||await actorScope(user.id)!==request.headers.get('x-tidcs-scope'))return fail(403,'SESSION_CHANGED');
  let input:{body:ArrayBuffer;type:string}|undefined;
  if(target.body==='raster'){try{input=await boundedRaster(request);}catch(e){const code=e instanceof Error?e.message:'INVALID_BODY';return fail(code==='BODY_TOO_LARGE'?413:code==='RASTER_ONLY'?415:400,code);}}
  else if(request.body!==null){await request.body.cancel().catch(()=>undefined);return fail(400,'INVALID_BODY');}
  const data=await apiFetch<unknown>(target.path,{method:request.method,cache:'no-store',redirect:'error',...(input?{body:input.body,headers:{'Content-Type':input.type}}:{})});
  return reply({success:true,data},target.path.endsWith('/intents')?201:200);
 }catch(error){rethrowControlFlow(error);if(error instanceof ApiError&&[400,401,403,404,409,413,415,422,429,503].includes(error.status))return fail(error.status,'ASSET_REQUEST_FAILED');return fail(503,'ASSET_SERVICE_UNAVAILABLE');}
}
export const GET=handle;
export const POST=handle;
