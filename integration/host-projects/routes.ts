import { Hono, type Context } from 'hono';
import { and, desc, eq } from 'drizzle-orm';
import type { Bindings } from '../config/env';
import { createDb, type Transaction } from '../db/client';
import { users, auditLog, tidcsProjects as projects, tidcsProjectRevisions as revisions } from '../db/schema';
import { authenticate, type AuthVariables } from '../middleware/authenticate';
import { requirePlatformRole, type PlatformVariables } from '../middleware/require-platform-role';
import { resolveNetworkAuthority } from '../platform/network-authority';
import { AppError } from '../lib/errors';
import { ok } from '../lib/response';
import { boundedProjectJson, parseProjectCommand, projectEnabled, MAX_PROJECTS, MAX_REVISIONS } from './project-contract';

type Env = { Bindings: Bindings; Variables: AuthVariables & PlatformVariables };
const notFound = () => new AppError('Not found.',404,'NOT_FOUND');
const conflict = () => new AppError('Reload the latest revision before saving.',409,'REVISION_CONFLICT');
const denied = () => new AppError('Author permission required.',403,'PLATFORM_PERMISSION_DENIED');
function idOf(c:Context<Env>) { const id=c.req.param('id') ?? ''; if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))throw notFound();return id; }
async function command(c:Context<Env>,update:boolean) { try { return parseProjectCommand(await boundedProjectJson(c.req.raw),update); } catch(e) { if(e instanceof Error&&e.message==='BODY_TOO_LARGE')throw new AppError('Project too large.',413,'BODY_TOO_LARGE');throw new AppError('Invalid project concept.',400,'INVALID_PROJECT'); } }
const safe = <T extends object>(data:T) => ({...data,publicationBlocked:true as const});
export const platformTidcsProjectRoutes = new Hono<Env>();
const routes=platformTidcsProjectRoutes;
routes.use('*',async(c,next)=>{c.header('Cache-Control','private, no-store');if(!projectEnabled(c.env))throw notFound();await next();});
routes.use('*',authenticate,requirePlatformRole(['admin','support','billing']));
// Serialize operations for a single author and resolve current authority inside the transaction.
// Owner identity comes from the signed session, not the request JSON. Revisions and host audit are atomic.
async function run<T>(c:Context<Env>,work:(tx:Transaction,actor:string)=>Promise<T>):Promise<T>{
 const {db,close}=await createDb(c.env.HYPERDRIVE);
 try{return await db.transaction(async tx=>{
  const actor=c.get('userId');const [user]=await tx.select({role:users.platformRole,status:users.status,deleted:users.isDeleted}).from(users).where(eq(users.id,actor)).for('update');
  if(!user||user.status!=='active'||user.deleted||!user.role||c.get('impersonatedBy')||c.get('cashier'))throw denied();
  const authority=await resolveNetworkAuthority(tx,actor,user.role,{lock:true});if(!authority.permissions.has('network:author'))throw denied();return work(tx,actor);
 });}finally{await close();}
}
async function find(tx:Transaction,actor:string,id:string){const [p]=await tx.select().from(projects).where(and(eq(projects.id,id),eq(projects.ownerId,actor)));if(!p)throw notFound();return p;}
const current=(tx:Transaction,id:string,revision:number)=>tx.select().from(revisions).where(and(eq(revisions.projectId,id),eq(revisions.revision,revision)));
async function audit(tx:Transaction,actor:string,id:string,revision:number,action:string){await tx.insert(auditLog).values({actorUserId:actor,entityType:'tidcs_project',entityId:id,action,metadata:{revision,publicationBlocked:true}});}
routes.get('/',async c=>ok(c,await run(c,async(tx,actor)=>safe({projects:await tx.select({id:projects.id,revision:projects.currentRevision,title:revisions.title,updatedAt:projects.updatedAt}).from(projects).innerJoin(revisions,and(eq(projects.id,revisions.projectId),eq(projects.currentRevision,revisions.revision))).where(eq(projects.ownerId,actor)).orderBy(desc(projects.updatedAt),desc(projects.id)).limit(MAX_PROJECTS)}))));
routes.get('/:id',async c=>ok(c,await run(c,async(tx,actor)=>{const p=await find(tx,actor,idOf(c));const [r]=await current(tx,p.id,p.currentRevision);if(!r)throw Error('Missing project revision');return safe({id:p.id,revision:r.revision,title:r.title,composition:r.composition,updatedAt:p.updatedAt});})));
routes.get('/:id/revisions',async c=>ok(c,await run(c,async(tx,actor)=>{const p=await find(tx,actor,idOf(c));return safe({id:p.id,revisions:await tx.select({revision:revisions.revision,title:revisions.title,createdAt:revisions.createdAt}).from(revisions).where(eq(revisions.projectId,p.id)).orderBy(desc(revisions.revision)).limit(MAX_REVISIONS)});})));
routes.get('/:id/revisions/:revision',async c=>ok(c,await run(c,async(tx,actor)=>{const p=await find(tx,actor,idOf(c));const raw=c.req.param('revision')??'';if(!/^[1-9][0-9]{0,2}$/.test(raw))throw notFound();const number=Number(raw);if(!Number.isInteger(number)||number<1||number>MAX_REVISIONS)throw notFound();const [r]=await current(tx,p.id,number);if(!r)throw notFound();return safe({id:p.id,revision:r.revision,title:r.title,composition:r.composition,createdAt:r.createdAt});})));
routes.post('/',async c=>{const cmd=await command(c,false);return ok(c,await run(c,async(tx,actor)=>{const existing=await tx.select({id:projects.id}).from(projects).where(eq(projects.ownerId,actor)).limit(MAX_PROJECTS);if(existing.length>=MAX_PROJECTS)throw new AppError('Project limit reached.',409,'PROJECT_LIMIT');const [p]=await tx.insert(projects).values({ownerId:actor,currentRevision:1}).returning();if(!p)throw Error('Project insert failed');await tx.insert(revisions).values({projectId:p.id,revision:1,title:cmd.title,composition:cmd.composition,actorId:actor});await audit(tx,actor,p.id,1,'tidcs.project_created');return safe({id:p.id,revision:1,title:cmd.title});}),201);});
routes.patch('/:id',async c=>{const cmd=await command(c,true);return ok(c,await run(c,async(tx,actor)=>{const p=await find(tx,actor,idOf(c));if(p.currentRevision!==cmd.expectedRevision)throw conflict();if(p.currentRevision>=MAX_REVISIONS)throw new AppError('Revision limit reached.',409,'REVISION_LIMIT');const revision=p.currentRevision+1;const result=await tx.update(projects).set({currentRevision:revision,updatedAt:new Date()}).where(and(eq(projects.id,p.id),eq(projects.ownerId,actor),eq(projects.currentRevision,cmd.expectedRevision))).returning({id:projects.id});if(result.length!==1)throw conflict();await tx.insert(revisions).values({projectId:p.id,revision,title:cmd.title,composition:cmd.composition,actorId:actor});await audit(tx,actor,p.id,revision,'tidcs.project_revision_saved');return safe({id:p.id,revision,title:cmd.title});}));});
