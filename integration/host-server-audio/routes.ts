/** Closed local Hono API candidate; not mounted in production or existing router. */
import {Hono,type Context} from 'hono';
import type {Bindings} from '../../config/env';
import {createDb} from '../../db/client';
import {authenticate,type AuthVariables} from '../../middleware/authenticate';
import {requirePlatformRole,type PlatformVariables} from '../../middleware/require-platform-role';
import {AppError} from '../../lib/errors';
import {ok} from '../../lib/response';
import {ServerAudioCustody,boundedAudioBody,emptyAudioCommand} from './domain/08-persistence/server-audio-custody.js';
import {SqlAudioRegistry,R2AudioStore} from './registry';
type Env={Bindings:Bindings&{TIDCS_NARRATION_CUSTODY_ENABLED?:string},Variables:AuthVariables&PlatformVariables};
const denied=()=>new AppError('Not found.',404,'NOT_FOUND');
export function localAudioDatabase(v:unknown){try{if(typeof v!=='string')return false;const u=new URL(v);return ['postgres:','postgresql:'].includes(u.protocol)&&u.hostname==='127.0.0.1'&&u.port==='55432'&&u.pathname==='/tidcs_rc3h1c_rehearsal_retry01'&&u.username==='tidcs'&&!!u.password&&!u.search&&!u.hash;}catch{return false;}}
const id=(v:unknown)=>{if(typeof v!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v))throw denied();return v;};
export const platformTidcsNarrationRoutes=new Hono<Env>();const routes=platformTidcsNarrationRoutes;
routes.use('*',async(c,next)=>{c.header('Cache-Control','private, no-store');c.header('X-Content-Type-Options','nosniff');if(c.env.ENVIRONMENT!=='development'||c.env.TIDCS_NARRATION_CUSTODY_ENABLED!=='true'||c.env.TIDCS_PROJECTS_API_ENABLED!=='true'||!localAudioDatabase(c.env.HYPERDRIVE?.connectionString)||new URL(c.req.url).search)throw denied();await next();});
routes.use('*',authenticate,requirePlatformRole(['admin','support','billing']));
async function run<T>(c:Context<Env>,fn:(service:ServerAudioCustody,actor:string,project:string)=>Promise<T>){if(c.get('impersonatedBy')||c.get('cashier'))throw denied();const actor=id(c.get('userId')),project=id(c.req.param('projectId'));if(!c.env.TIDCS_PRIVATE_INPUT_BUCKET)throw new AppError('Custody unavailable.',503,'CUSTODY_UNAVAILABLE');const {db,close}=await createDb(c.env.HYPERDRIVE);try{return await fn(new ServerAudioCustody(new SqlAudioRegistry(db,actor),new R2AudioStore(c.env.TIDCS_PRIVATE_INPUT_BUCKET)),actor,project);}catch(e){if(e instanceof AppError)throw e;const code=e instanceof Error?e.message:'';if(code==='NOT_FOUND')throw denied();if(['SOURCE_REVISION_CONFLICT','SOURCE_COMPOSITION_CONFLICT','INTENT_CONFLICT','ARCHIVED','INVALID_STATE','OBJECT_MISSING','OBJECT_INTEGRITY','ORIGIN_INTEGRITY'].includes(code))throw new AppError('Narration custody conflict.',409,'NARRATION_CONFLICT');if(code==='BODY_LIMIT'||code==='CUSTODY_LIMIT')throw new AppError('Narration input too large.',413,'BODY_LIMIT');if(e instanceof SyntaxError||e instanceof TypeError||/^(INVALID_|RECEIPT_|CUE_|PAUSE_|WAV_|UNSUPPORTED_PCM|SOURCE_SNAPSHOT_|SCRIPT_|SEGMENT_|AUDIO_|EMPTY_SPEECH)/.test(code))throw new AppError('Invalid narration input.',400,'INVALID_NARRATION');throw new AppError('Narration custody unavailable.',503,'CUSTODY_UNAVAILABLE');}finally{await close();}}
routes.post('/:projectId/intents',async c=>ok(c,await run(c,async(s,a,p)=>{await emptyAudioCommand(c.req.raw);return s.issue(a,p);}),201));
routes.get('/:projectId',async c=>ok(c,await run(c,async(s,a,p)=>({assets:await s.list(a,p),publicationBlocked:true}))));
routes.post('/:projectId/:assetId/upload',async c=>ok(c,await run(c,async(s,a,p)=>{const assetId=id(c.req.param('assetId'));await s.authorize({actorId:a,projectId:p,assetId});const b=await boundedAudioBody(c.req.raw);return s.stage({actorId:a,projectId:p,assetId},b.receipt,b.wav,b.source,b.purpose);})));
for(const command of ['reconcile','archive'] as const)routes.post('/:projectId/:assetId/'+command,async c=>ok(c,await run(c,async(s,a,p)=>{await emptyAudioCommand(c.req.raw);return s[command]({actorId:a,projectId:p,assetId:id(c.req.param('assetId'))});})));
routes.get('/:projectId/:assetId/audio',async c=>{const r=await run(c,(s,a,p)=>s.retrieve({actorId:a,projectId:p,assetId:id(c.req.param('assetId'))}));return new Response(new Uint8Array(r.bytes),{headers:{'Content-Type':'audio/wav','Content-Length':String(r.bytes.length),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Disposition':'inline'}});});
routes.get('/:projectId/:assetId/provenance',async c=>ok(c,await run(c,async(s,a,p)=>{const r=await s.retrieve({actorId:a,projectId:p,assetId:id(c.req.param('assetId'))});return {...r.metadata,cues:r.cues};})));
