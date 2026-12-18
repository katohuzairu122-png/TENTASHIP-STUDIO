import { Hono,type Context } from 'hono';
import type { Bindings } from '../config/env';
import { createDb } from '../db/client';
import { authenticate,type AuthVariables } from '../middleware/authenticate';
import { requirePlatformRole,type PlatformVariables } from '../middleware/require-platform-role';
import { AppError } from '../lib/errors';
import { ok } from '../lib/response';
import { assetEnabled,validAssetId } from './asset-contract';
import { PrivateMediaCustody } from './private-media-custody';
import { R2PrivateInputStore } from './r2-adapter';
import { prepareTidcsRaster } from './preflight-adapter';
import { SqlCustodyRegistry } from './registry';
type Env={Bindings:Bindings;Variables:AuthVariables&PlatformVariables};
const missing=()=>new AppError('Not found.',404,'NOT_FOUND');
function id(c:Context<Env>,key:string){const value=c.req.param(key);if(!validAssetId(value))throw missing();return value;}
async function empty(c:Context<Env>){if(c.req.raw.body!==null){await c.req.raw.body.cancel().catch(()=>undefined);throw new AppError('Request body not accepted.',400,'INVALID_ASSET_COMMAND');}}
export const platformTidcsAssetRoutes=new Hono<Env>();
const routes=platformTidcsAssetRoutes;
routes.use('*',async(c,next)=>{c.header('Cache-Control','private, no-store');if(!assetEnabled(c.env))throw missing();await next();});
routes.use('*',authenticate,requirePlatformRole(['admin','support','billing']));
async function run<T>(c:Context<Env>,work:(registry:SqlCustodyRegistry,custody:PrivateMediaCustody,actor:string,project:string)=>Promise<T>){
 if(c.get('impersonatedBy')||c.get('cashier'))throw new AppError('Author permission required.',403,'PLATFORM_PERMISSION_DENIED');
 const actor=c.get('userId'),project=id(c,'projectId');const bucket=c.env.TIDCS_PRIVATE_INPUT_BUCKET;if(!bucket)throw new AppError('Private input storage unavailable.',503,'STORAGE_UNAVAILABLE');
 const {db,close}=await createDb(c.env.HYPERDRIVE);
 try{const registry=new SqlCustodyRegistry(db,actor);return await work(registry,new PrivateMediaCustody(registry,new R2PrivateInputStore(bucket),prepareTidcsRaster),actor,project);}catch(e){
  if(e instanceof AppError)throw e;
  if(e instanceof Error){if(e.message==='RASTER_ONLY')throw new AppError('Raster image required.',415,'RASTER_ONLY');if(e.message==='ASSET_SIZE_LIMIT')throw new AppError('Image too large.',413,'ASSET_SIZE_LIMIT');if(e.message==='INTENT_CONFLICT')throw new AppError('Upload intent conflict.',409,'INTENT_CONFLICT');}
  // Do not expose provider errors, object keys or connection strings.
  throw new AppError('Private asset operation failed.',503,'CUSTODY_FAILED');
 }finally{await close();}
}
routes.post('/:projectId/intents',async c=>{await empty(c);return ok(c,await run(c,async(r,_s,_a,p)=>r.issue(p)),201);});
routes.get('/:projectId',async c=>ok(c,await run(c,async(r,_s,_a,p)=>({assets:await r.list(p),publicationBlocked:true}))));
routes.get('/:projectId/:assetId',async c=>ok(c,await run(c,async(r,_s,a,p)=>r.detail({actorId:a,projectId:p,assetId:id(c,'assetId')}))));
routes.post('/:projectId/:assetId/upload',async c=>ok(c,await run(c,async(r,s,a,p)=>{const scope={actorId:a,projectId:p,assetId:id(c,'assetId')};await r.requireIntent(scope);return s.stage(scope,c.req.raw);} )));
routes.post('/:projectId/:assetId/reconcile',async c=>{await empty(c);return ok(c,await run(c,async(r,s,a,p)=>{const scope={actorId:a,projectId:p,assetId:id(c,'assetId')};await r.requireIntent(scope);const result=await s.reconcile(scope);return {receipt:result,publicationBlocked:true};}));});
