import { and, desc, eq, sql } from 'drizzle-orm';
import type { Database, Transaction } from '../db/client';
import { users, auditLog, tidcsProjects, tidcsPrivateAssets as assets } from '../db/schema';
import { resolveNetworkAuthority } from '../platform/network-authority';
import { AppError } from '../lib/errors';
import { MAX_ASSET_INTENTS,MAX_ASSET_BYTES_PER_AUTHOR } from './asset-contract';
import type { CustodyRegistry,CustodyRecord,Scope,RasterType } from './private-media-custody';
const missing=()=>new AppError('Not found.',404,'NOT_FOUND');
const denied=()=>new AppError('Author permission required.',403,'PLATFORM_PERMISSION_DENIED');
const conflict=()=>new AppError('Upload intent conflicts with stored evidence.',409,'INTENT_CONFLICT');
type Row=typeof assets.$inferSelect;
function record(r:Row):CustodyRecord {if(r.state==='issued'||!r.contentType||r.byteSize===null||!r.sha256)throw conflict();return {assetId:r.id,actorId:r.actorId,projectId:r.projectId,state:r.state,contentType:r.contentType as RasterType,byteSize:r.byteSize,sha256:r.sha256};}
function matches(r:CustodyRecord,s:CustodyRecord){return r.actorId===s.actorId&&r.projectId===s.projectId&&r.assetId===s.assetId&&r.contentType===s.contentType&&r.byteSize===s.byteSize&&r.sha256===s.sha256;}
function safe(r:Row){return {assetId:r.id,projectId:r.projectId,state:r.state,contentType:r.contentType,byteSize:r.byteSize,sha256:r.sha256,createdAt:r.createdAt,confirmedAt:r.confirmedAt,publicationBlocked:true as const};}
export class SqlCustodyRegistry implements CustodyRegistry {
 constructor(private readonly db:Database,private readonly signedActor:string){}
 private async run<T>(actor:string,project:string,work:(tx:Transaction)=>Promise<T>):Promise<T>{
  if(actor!==this.signedActor)throw denied();
  return this.db.transaction(async tx=>{
   // Same author row lock as RC3A. Serializes all reservations and quota checks for this actor.
   const [user]=await tx.select({role:users.platformRole,status:users.status,deleted:users.isDeleted}).from(users).where(eq(users.id,actor)).for('update');
   if(!user||!user.role||user.status!=='active'||user.deleted)throw denied();
   const authority=await resolveNetworkAuthority(tx,actor,user.role,{lock:true});if(!authority.permissions.has('network:author'))throw denied();
   const [p]=await tx.select({id:tidcsProjects.id}).from(tidcsProjects).where(and(eq(tidcsProjects.id,project),eq(tidcsProjects.ownerId,actor))).for('share');if(!p)throw missing();
   return work(tx);
  });
 }
 async authorize(actor:string,project:string){await this.run(actor,project,async()=>undefined);}
 private scope(s:Scope){return and(eq(assets.id,s.assetId),eq(assets.actorId,s.actorId),eq(assets.projectId,s.projectId));}
 private async row(tx:Transaction,s:Scope){const [r]=await tx.select().from(assets).where(this.scope(s)).for('update');return r;}
 private async audit(tx:Transaction,r:Row,action:string){await tx.insert(auditLog).values({actorUserId:r.actorId,entityType:'tidcs_private_asset',entityId:r.id,action,metadata:{projectId:r.projectId,state:r.state,byteSize:r.byteSize,sha256:r.sha256,publicationBlocked:true}});}
 async issue(projectId:string){const actorId=this.signedActor;return this.run(actorId,projectId,async tx=>{
  const existing=await tx.select({id:assets.id}).from(assets).where(eq(assets.actorId,actorId)).limit(MAX_ASSET_INTENTS);
  if(existing.length>=MAX_ASSET_INTENTS)throw new AppError('Local asset intent quota reached.',409,'ASSET_QUOTA');
  const [r]=await tx.insert(assets).values({actorId,projectId}).returning();if(!r)throw Error('Intent insert failed');await this.audit(tx,r,'tidcs.asset_intent_issued');return safe(r);
 });}
 async requireIntent(s:Scope){return this.run(s.actorId,s.projectId,async tx=>{if(!await this.row(tx,s))throw missing();});}
 async reserve(s:CustodyRecord){return this.run(s.actorId,s.projectId,async tx=>{
  const r=await this.row(tx,s);if(!r)throw missing();if(r.state!=='issued'){const old=record(r);if(!matches(old,s))throw conflict();return old;}
  const [usage]=await tx.select({bytes:sql<number>`coalesce(sum(${assets.byteSize}),0)::int`}).from(assets).where(eq(assets.actorId,s.actorId));
  if((usage?.bytes??0)+s.byteSize>MAX_ASSET_BYTES_PER_AUTHOR)throw new AppError('Local asset byte quota reached.',409,'ASSET_QUOTA');
  const [saved]=await tx.update(assets).set({state:'reserved',contentType:s.contentType,byteSize:s.byteSize,sha256:s.sha256}).where(and(this.scope(s),eq(assets.state,'issued'))).returning();if(!saved)throw conflict();await this.audit(tx,saved,'tidcs.asset_reserved');return record(saved);
 });}
 async confirm(s:CustodyRecord){return this.run(s.actorId,s.projectId,async tx=>{
  const r=await this.row(tx,s);if(!r)throw missing();const old=record(r);if(!matches(old,s))throw conflict();if(old.state==='quarantined')return old;
  const [saved]=await tx.update(assets).set({state:'quarantined',confirmedAt:new Date()}).where(and(this.scope(s),eq(assets.state,'reserved'))).returning();if(!saved)throw conflict();await this.audit(tx,saved,'tidcs.asset_quarantined');return record(saved);
 });}
 async find(s:Scope){return this.run(s.actorId,s.projectId,async tx=>{const r=await this.row(tx,s);return r&&r.state!=='issued'?record(r):null;});}
 async detail(s:Scope){return this.run(s.actorId,s.projectId,async tx=>{const r=await this.row(tx,s);if(!r)throw missing();return safe(r);});}
 async list(projectId:string){return this.run(this.signedActor,projectId,async tx=>(await tx.select().from(assets).where(and(eq(assets.actorId,this.signedActor),eq(assets.projectId,projectId))).orderBy(desc(assets.createdAt),desc(assets.id)).limit(MAX_ASSET_INTENTS)).map(safe));}
}
