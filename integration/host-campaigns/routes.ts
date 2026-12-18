import { Hono,type Context } from 'hono';
import { and,eq,sql,type SQL } from 'drizzle-orm';
import type { Bindings } from '../config/env';
import { createDb,type Transaction } from '../db/client';
import { users,auditLog,tidcsProjects,tidcsProjectRevisions } from '../db/schema';
import { authenticate,type AuthVariables } from '../middleware/authenticate';
import { requirePlatformRole,type PlatformVariables } from '../middleware/require-platform-role';
import { resolveNetworkAuthority } from '../platform/network-authority';
import { AppError } from '../lib/errors';
import { ok } from '../lib/response';
import { boundedProjectJson,parseComposition } from './project-contract';
import { CampaignIntents,campaignSql,parseCampaignCommand } from './campaign/08-persistence/campaign-intents';
import type { SqlTransaction } from './campaign/08-persistence/sql';
import { digest,readHostCatalogue,snapshotSql } from './campaign/09-integration/host-catalogue';
import { campaignEnabled,campaignId,parseCampaignChange } from './campaign/09-integration/campaign-api-contract';
import type { Principal } from './campaign/04-policy/governance';

type Env={Bindings:Bindings;Variables:AuthVariables&PlatformVariables};
const missing=()=>new AppError('Not found.',404,'NOT_FOUND');
const denied=()=>new AppError('Author permission required.',403,'PLATFORM_PERMISSION_DENIED');
const approved=new Set<string>([...Object.values(campaignSql),...Object.values(snapshotSql)]);
// Only fixed statements from the previously tested contract; values always bound as parameters.
function executor(tx:Transaction):SqlTransaction{return {query:async(text,values=[])=>{
 if(!approved.has(text))throw Error('INVALID_INTERNAL_SQL');const chunks:SQL[]=[];let offset=0;for(const m of text.matchAll(/\$(\d+)/g)){const i=m.index;const n=Number(m[1]);if(n<1||n>values.length)throw Error('INVALID_INTERNAL_PARAM');chunks.push(sql.raw(text.slice(offset,i)),sql`${sql.param(values[n-1])}`);offset=i+m[0].length;}chunks.push(sql.raw(text.slice(offset)));const result=await tx.execute(sql.join(chunks,sql.raw('')));return {rows:result.rows,rowCount:result.rowCount??0};
}};}
async function principal(c:Context<Env>,tx:Transaction):Promise<Principal>{const actor=c.get('userId');const [user]=await tx.select({role:users.platformRole,status:users.status,deleted:users.isDeleted}).from(users).where(eq(users.id,actor)).for('update');if(!user||user.status!=='active'||user.deleted||!user.role||c.get('impersonatedBy')||c.get('cashier'))throw denied();const authority=await resolveNetworkAuthority(tx,actor,user.role,{lock:true});if(!authority.permissions.has('network:author'))throw denied();return {id:actor,scope:'platform',active:true,impersonating:false,permissions:['tidcs:author']};}
function translate(e:unknown):never{if(e instanceof AppError)throw e;const code=e instanceof Error?e.message:'';if(code==='NOT_FOUND')throw missing();if(code==='PLATFORM_PERMISSION_DENIED')throw denied();if(['INVALID_CAMPAIGN','INVALID_COMMAND','INVALID_PROJECT','INVALID_CONTENT_TYPE'].includes(code))throw new AppError('Invalid campaign command.',400,'INVALID_CAMPAIGN');if(code==='BODY_TOO_LARGE')throw new AppError('Campaign too large.',413,'BODY_TOO_LARGE');if(['REVISION_CONFLICT','INVALID_TRANSITION','STALE_SCHEDULE_EVIDENCE','PROJECT_EVIDENCE_MISMATCH','CAMPAIGN_LIMIT'].includes(code))throw new AppError('Refresh campaign and project evidence before retrying.',409,code);throw new AppError('Campaign operation failed.',503,'CAMPAIGN_FAILED');}
async function run<T>(c:Context<Env>,work:(store:CampaignIntents,tx:Transaction,actor:Principal)=>Promise<T>):Promise<T>{
 const {db,close}=await createDb(c.env.HYPERDRIVE);try{return await db.transaction(async tx=>{const actor=await principal(c,tx);const port=executor(tx);const store=new CampaignIntents({transaction:fn=>fn(port)}, {principal:async()=>actor,project:async(_t,id,projectId,revision)=>{const [r]=await tx.select({composition:tidcsProjectRevisions.composition,current:tidcsProjects.currentRevision}).from(tidcsProjects).innerJoin(tidcsProjectRevisions,and(eq(tidcsProjects.id,tidcsProjectRevisions.projectId),eq(tidcsProjectRevisions.revision,revision))).where(and(eq(tidcsProjects.id,projectId),eq(tidcsProjects.ownerId,id)));if(!r||r.current!==revision)return null;const p=parseComposition(r.composition);return {projectId,revision,productId:p.productId,locale:p.locale,compositionDigest:await digest(p)};},catalogue:()=>readHostCatalogue(port),now:Date.now,newId:()=>crypto.randomUUID()});return work(store,tx,actor);});}catch(e){return translate(e);}finally{await close();}
}
const safe=<T extends object>(r:T)=>({...r,publicationBlocked:true as const,releaseReady:false as const});
function id(c:Context<Env>){const v=c.req.param('id');if(!campaignId(v))throw missing();return v;}
async function body(c:Context<Env>){try{return await boundedProjectJson(c.req.raw);}catch(e){return translate(e);}}
async function audit(tx:Transaction,actor:Principal,id:string,revision:number,action:string){await tx.insert(auditLog).values({actorUserId:actor.id,entityType:'tidcs_campaign_intent',entityId:id,action,metadata:{revision,publicationBlocked:true,execution:'none'}});}
export const platformTidcsCampaignRoutes=new Hono<Env>();const routes=platformTidcsCampaignRoutes;
routes.use('*',async(c,next)=>{c.header('Cache-Control','private, no-store');if(!campaignEnabled(c.env))throw missing();await next();});
routes.use('*',authenticate,requirePlatformRole(['admin','support','billing']));
routes.get('/catalogue',async c=>ok(c,await run(c,async(_s,tx)=>readHostCatalogue(executor(tx)))));
routes.get('/',async c=>ok(c,await run(c,async s=>safe({campaigns:await s.list()}))));
routes.get('/:id/revisions',async c=>ok(c,await run(c,async s=>safe({revisions:await s.history(id(c))}))));
routes.get('/:id',async c=>ok(c,await run(c,async s=>safe({campaign:(await s.history(id(c)))[0]}))));
routes.post('/',async c=>{let cmd;try{cmd=parseCampaignCommand(await body(c));}catch(e){return translate(e);}return ok(c,await run(c,async(s,tx,a)=>{const r=await s.create(cmd);await audit(tx,a,r.id,r.revision,'tidcs.campaign_created');return safe({campaign:r});}),201);});
routes.patch('/:id',async c=>{let cmd;try{cmd=parseCampaignChange(await body(c));}catch(e){return translate(e);}return ok(c,await run(c,async(s,tx,a)=>{const r=await s.change(id(c),cmd.expectedRevision,cmd.action,cmd.command);await audit(tx,a,r.id,r.revision,'tidcs.campaign_'+cmd.action);return safe({campaign:r});}));});
