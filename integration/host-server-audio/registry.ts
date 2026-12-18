/** Host candidate. Installed only inside the local rehearsal module directory. */
import {and,eq,sql} from 'drizzle-orm';
import type {Database,Transaction} from '../../db/client';
import {users,tidcsProjects,tidcsProjectRevisions,auditLog} from '../../db/schema';
import {resolveNetworkAuthority} from '../../platform/network-authority';
import {AppError} from '../../lib/errors';
import {maxAudioAssets,type Registry,type Scope,type Row,type Origin,type Head,type Store} from './domain/08-persistence/server-audio-custody.js';
import {digest} from './domain/09-integration/host-catalogue.js';
const denied=()=>new AppError('Author permission required.',403,'PLATFORM_PERMISSION_DENIED');
const missing=()=>new AppError('Not found.',404,'NOT_FOUND');
const conflict=()=>new AppError('Narration custody conflict.',409,'NARRATION_CONFLICT');
function row(r:Record<string,unknown>):Row{return {actorId:String(r.actor_id),projectId:String(r.project_id),assetId:String(r.id),state:r.state as Row['state'],origin:r.origin as Origin|null,createdAt:new Date(r.created_at as string).toISOString(),confirmedAt:r.confirmed_at?new Date(r.confirmed_at as string).toISOString():null};}
export class SqlAudioRegistry implements Registry {
 constructor(private db:Database,private signedActor:string){}
 private async run<T>(a:string,p:string,fn:(tx:Transaction,h:Head)=>Promise<T>){if(a!==this.signedActor)throw denied();return this.db.transaction(async tx=>{const [u]=await tx.select({role:users.platformRole,status:users.status,deleted:users.isDeleted}).from(users).where(eq(users.id,a)).for('update');if(!u||!u.role||u.status!=='active'||u.deleted)throw denied();const auth=await resolveNetworkAuthority(tx,a,u.role,{lock:true});if(!auth.permissions.has('network:author'))throw denied();const [head]=await tx.select({revision:tidcsProjects.currentRevision,composition:tidcsProjectRevisions.composition}).from(tidcsProjects).innerJoin(tidcsProjectRevisions,and(eq(tidcsProjects.id,tidcsProjectRevisions.projectId),eq(tidcsProjects.currentRevision,tidcsProjectRevisions.revision))).where(and(eq(tidcsProjects.id,p),eq(tidcsProjects.ownerId,a))).for('share');if(!head)throw missing();return fn(tx,head);});}
 private async lookup(tx:Transaction,s:Scope){const r=(await tx.execute(sql`select * from tidcs_narration_assets where id=${s.assetId}::uuid and actor_id=${s.actorId}::uuid and project_id=${s.projectId}::uuid for update`)).rows[0];return r?row(r):null;}
 private async audit(tx:Transaction,r:Row,action:string){await tx.insert(auditLog).values({actorUserId:r.actorId,entityType:'tidcs_narration_asset',entityId:r.assetId,action,metadata:{projectId:r.projectId,state:r.state,originDigest:r.origin?.originDigest??null,publicationBlocked:true}});}
 private async assertCurrent(h:Head,o:Origin){if(h.revision!==o.projectRevision||await digest(h.composition)!==o.compositionDigest)throw conflict();}
 head(a:string,p:string){return this.run(a,p,async(_tx,h)=>h);}
 issue(a:string,p:string){return this.run(a,p,async tx=>{const count=(await tx.execute(sql`select count(*)::int n from tidcs_narration_assets where actor_id=${a}::uuid`)).rows[0];if(Number(count?.n)>=maxAudioAssets)throw new AppError('Narration custody quota reached.',409,'NARRATION_QUOTA');const r=row((await tx.execute(sql`insert into tidcs_narration_assets(actor_id,project_id) values(${a}::uuid,${p}::uuid) returning *`)).rows[0]!);await this.audit(tx,r,'tidcs.narration_issued');return r;});}
 find(s:Scope){return this.run(s.actorId,s.projectId,tx=>this.lookup(tx,s));}
 reserve(s:Scope,o:Origin){return this.run(s.actorId,s.projectId,async(tx,h)=>{await this.assertCurrent(h,o);const r=await this.lookup(tx,s);if(!r)throw missing();if(r.state!=='issued'){if(r.state==='archived'||r.origin?.originDigest!==o.originDigest)throw conflict();return r;}const next=row((await tx.execute(sql`update tidcs_narration_assets set state='reserved',project_revision=${o.projectRevision},origin=${JSON.stringify(o)}::jsonb,origin_digest=${o.originDigest},byte_size=${o.receipt.byteSize} where id=${s.assetId}::uuid returning *`)).rows[0]!);await this.audit(tx,next,'tidcs.narration_reserved');return next;});}
 confirm(s:Scope,o:Origin){return this.run(s.actorId,s.projectId,async(tx,h)=>{await this.assertCurrent(h,o);const r=await this.lookup(tx,s);if(!r)throw missing();if(r.origin?.originDigest!==o.originDigest||!['reserved','confirmed'].includes(r.state))throw conflict();if(r.state==='confirmed')return r;const next=row((await tx.execute(sql`update tidcs_narration_assets set state='confirmed',confirmed_at=now() where id=${s.assetId}::uuid returning *`)).rows[0]!);await this.audit(tx,next,'tidcs.narration_confirmed');return next;});}
 archive(s:Scope){return this.run(s.actorId,s.projectId,async tx=>{const r=await this.lookup(tx,s);if(!r)throw missing();if(r.state==='archived')return r;if(r.state!=='confirmed')throw conflict();const next=row((await tx.execute(sql`update tidcs_narration_assets set state='archived',archived_at=now() where id=${s.assetId}::uuid returning *`)).rows[0]!);await this.audit(tx,next,'tidcs.narration_archived');return next;});}
 list(a:string,p:string){return this.run(a,p,async tx=>(await tx.execute(sql`select * from tidcs_narration_assets where actor_id=${a}::uuid and project_id=${p}::uuid order by created_at desc,id desc limit ${maxAudioAssets}`)).rows.map(row));}
}
export class R2AudioStore implements Store {
 constructor(private bucket:R2Bucket){}
 async putIfAbsent(key:string,bytes:Uint8Array,metadata:Record<string,string>){return await this.bucket.put(key,new Uint8Array(bytes),{onlyIf:{etagDoesNotMatch:'*'},httpMetadata:{contentType:'audio/wav',cacheControl:'private, no-store'},customMetadata:metadata})!==null;}
 async get(key:string){const x=await this.bucket.get(key);return x?{size:x.size,body:x.body,mime:x.httpMetadata?.contentType??'',metadata:x.customMetadata??{}}:null;}
}
