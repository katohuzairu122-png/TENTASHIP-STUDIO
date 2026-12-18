/** Reuses existing MEDIA job, attachment, quota and lease registries. No provider or publication authority. */
import {sql} from 'drizzle-orm';
import type {Database,Db} from '../db/client';
import type {Bindings} from '../config/env';
import type {PlatformRole} from '../db/schema/users';
import {AppError} from '../lib/errors';
import {ownDraft,assertAuthor,OfficialAttachmentService} from '../network/official-media-attachments';
import {OfficialMediaJobService,officialMediaJobsEnabled} from '../network/official-media-jobs';
import {readVerifiedOfficialObject} from '../network/official-media-storage';
import {assertAttachmentOrigin,localOriginDatabase} from './attachment-origin';
import {recoveryAction} from './attachment-api-contract';
const absent=()=>new AppError('Not found.',404,'NOT_FOUND');
const conflict=()=>new AppError('Refresh the attachment or cancel and register again.',409,'MEDIA_ATTACHMENT_CONFLICT');
export function attachmentApiEnabled(env:Bindings){return env.ENVIRONMENT==='development'&&env.NETWORK_FEED_ENABLED==='true'&&env.TIDCS_ATTACHMENT_API_ENABLED==='true'&&localOriginDatabase(env.HYPERDRIVE?.connectionString)&&!!env.TIDCS_PRIVATE_INPUT_BUCKET&&officialMediaJobsEnabled(env);}
type Row={id:string;state:string;attempts:number;uploaded_at:Date|null;cancelled_at:Date|null;checksum:string;content_type:string;byte_size:number;content_digest:string;revision_id:string};
export class TidcsAttachmentCommands{
 private readonly db:Database;private readonly env:Bindings;
 constructor(db:Database,env:Bindings){this.db=db;this.env=env;}
 private async owned(tx:Db,handle:string,actor:string,role:PlatformRole,id:string){
  if(!attachmentApiEnabled(this.env))throw absent();await assertAuthor(tx,actor,role);const d=await ownDraft(tx,handle,actor,true);
  const j=(await tx.execute(sql`select j.id,j.state,j.attempts,j.uploaded_at,j.cancelled_at,m.checksum,m.content_type,m.byte_size,m.content_digest,j.revision_id from network_official_media_jobs j join network_official_media m on m.id=j.input_id join tidcs_attachment_origins o on o.job_id=j.id where j.id=${id}::uuid and j.revision_id=${d.revision_id}::uuid and m.author_user_id=${actor}::uuid and o.actor_id=${actor}::uuid and m.content_digest=${d.content_digest} and j.cancelled_at is null for update of j`)).rows[0] as Row|undefined;
  if(!j)throw absent();return j;
 }
 async status(handle:string,actor:string,role:PlatformRole,id:string){return this.db.transaction(async tx=>{const j=await this.owned(tx,handle,actor,role,id);const result=await new OfficialMediaJobService(tx as unknown as Database,this.env).get(handle,actor);return {job:result,recovery:recoveryAction(j.state,!!j.uploaded_at,!!j.cancelled_at,j.attempts),publicationBlocked:true,releaseReady:false};});}
 async cancel(handle:string,actor:string,role:PlatformRole,id:string){return this.db.transaction(async tx=>{await this.owned(tx,handle,actor,role,id);const result=await new OfficialAttachmentService(tx as unknown as Database,this.env).detach(handle,actor,role);await tx.execute(sql`insert into audit_log(actor_user_id,action,entity_type,entity_id) values(${actor}::uuid,'tidcs.attachment_cancelled','network_official_media_job',${id}::uuid)`);return {...result,publicationBlocked:true,releaseReady:false};});}
 async retry(handle:string,actor:string,role:PlatformRole,id:string){
  // Validate the exact job under lock, then use the existing retry path in the same transaction.
  // Enqueue happens before outer commit, but does not change job state; a lost delivery remains retryable.
  return this.db.transaction(async tx=>{await this.owned(tx,handle,actor,role,id);await assertAttachmentOrigin(tx,id);const job=await new OfficialMediaJobService(tx as unknown as Database,this.env).retry(handle,actor,role);return {job,publicationBlocked:true,releaseReady:false};});
 }
 async recover(handle:string,actor:string,role:PlatformRole,id:string){
  const before=await this.db.transaction(async tx=>{const j=await this.owned(tx,handle,actor,role,id);await assertAttachmentOrigin(tx,id);return j;});
  const action=recoveryAction(before.state,!!before.uploaded_at,!!before.cancelled_at,before.attempts);
  if(action==='retry')return this.status(handle,actor,role,id);
  if(action!=='verify_raw')throw conflict();
  const bytes=await readVerifiedOfficialObject(this.env.OFFICIAL_MEDIA_BUCKET!,'official/input/'+id,{checksum:before.checksum,contentType:before.content_type,byteSize:before.byte_size});
  if(!bytes)throw new AppError('Reserved input could not be verified. Cancel and register again.',409,'MEDIA_INPUT_NOT_VERIFIED');
  const changed=await this.db.transaction(async tx=>{const j=await this.owned(tx,handle,actor,role,id);await assertAttachmentOrigin(tx,id);
   if(j.checksum!==before.checksum||j.byte_size!==before.byte_size||j.content_type!==before.content_type||j.content_digest!==before.content_digest||j.revision_id!==before.revision_id)throw conflict();
   const current=recoveryAction(j.state,!!j.uploaded_at,!!j.cancelled_at,j.attempts);if(current==='retry')return false;if(current!=='verify_raw')throw conflict();
   await tx.execute(sql`update network_official_media_jobs set state='UPLOADED',uploaded_at=now(),updated_at=now() where id=${id}::uuid`);
   await tx.execute(sql`insert into audit_log(actor_user_id,action,entity_type,entity_id) values(${actor}::uuid,'tidcs.attachment_raw_reconciled','network_official_media_job',${id}::uuid)`);return true;
  });
  // Confirmation is committed before enqueue. No duplicate state transition and no raw overwrite.
  if(changed)try{await this.env.JOBS.send({type:'process_official_media',jobId:id});}catch{/* existing retry recovers lost queue delivery */}
  return this.status(handle,actor,role,id);
 }
}
