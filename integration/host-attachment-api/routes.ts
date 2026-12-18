import {Hono,type Context} from 'hono';
import type {Bindings} from '../config/env';
import {createDb} from '../db/client';
import {authenticate,type AuthVariables} from '../middleware/authenticate';
import {requirePlatformRole,type PlatformVariables} from '../middleware/require-platform-role';
import {AppError} from '../lib/errors';
import {ok} from '../lib/response';
import {registerLocalTidcsAsset} from './attachment-registration';
import {TidcsAttachmentCommands,attachmentApiEnabled} from './attachment-api-service';
import {boundedRegistration,uuid,handle} from './attachment-api-contract';
type Env={Bindings:Bindings;Variables:AuthVariables&PlatformVariables};
const absent=()=>new AppError('Not found.',404,'NOT_FOUND');
const invalid=()=>new AppError('Invalid attachment command.',400,'INVALID_ATTACHMENT_COMMAND');
export const platformTidcsAttachmentRoutes=new Hono<Env>();const routes=platformTidcsAttachmentRoutes;
routes.use('*',async(c,next)=>{c.header('Cache-Control','private, no-store');if(!attachmentApiEnabled(c.env))throw absent();if(new URL(c.req.url).search)throw invalid();await next();});
routes.use('*',authenticate,requirePlatformRole(['admin','support','billing']));
async function run<T>(c:Context<Env>,work:(db:Awaited<ReturnType<typeof createDb>>['db'],h:string)=>Promise<T>){
 if(c.get('impersonatedBy')||c.get('cashier'))throw new AppError('Author authority required.',403,'PLATFORM_PERMISSION_DENIED');
 const h=c.req.param('handle');if(!handle(h))throw absent();const {db,close}=await createDb(c.env.HYPERDRIVE);try{return await work(db,h);}catch(e){if(e instanceof AppError)throw e;if(e instanceof Error&&['INVALID_SCOPE','STALE_OR_DENIED_SCOPE','CUSTODY_NOT_CONFIRMED','CUSTODY_CHANGED','OBJECT_MISSING','OBJECT_INTEGRITY','PREFLIGHT_INVALID'].includes(e.message))throw new AppError('Asset or draft cannot be verified.',409,'MEDIA_ATTACHMENT_CONFLICT');throw new AppError('Attachment operation failed.',503,'MEDIA_UNAVAILABLE');}finally{await close();}
}
routes.post('/:handle',async c=>{const body=await boundedRegistration(c.req.raw);if(!body)throw invalid();return ok(c,await run(c,(db,h)=>registerLocalTidcsAsset(db,c.env,h,{...body,actorId:c.get('userId')})),202);});
function job(c:Context<Env>){const id=c.req.param('jobId');if(!uuid(id))throw absent();return id;}
routes.get('/:handle/:jobId',async c=>ok(c,await run(c,(db,h)=>new TidcsAttachmentCommands(db,c.env).status(h,c.get('userId'),c.get('platformRole'),job(c)))));
type CommandResult=Awaited<ReturnType<TidcsAttachmentCommands['cancel'|'retry'|'recover']>>;
for(const command of ['cancel','retry','recover'] as const)routes.post('/:handle/:jobId/'+command,async c=>{if(c.req.raw.body!==null){await c.req.raw.body.cancel().catch(()=>{});throw invalid();}return ok(c,await run<CommandResult>(c,(db,h)=>new TidcsAttachmentCommands(db,c.env)[command](h,c.get('userId'),c.get('platformRole'),job(c))));});
