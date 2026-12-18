/** Server-only source provenance. The existing MEDIA job owns all processing and publication state. */
import {sql} from 'drizzle-orm';
import type {Db} from '../db/client';
import {AppError} from '../lib/errors';
import type {PreparationScope} from './attachment-preparation';
import type {CustodyRecord} from './private-media-custody';
import {digest} from './campaign/09-integration/host-catalogue';
const conflict=()=>new AppError('Refresh the source project and draft.',409,'MEDIA_ATTACHMENT_CONFLICT');
export function localOriginDatabase(value:unknown):boolean {try{if(typeof value!=='string')return false;const u=new URL(value);return ['postgres:','postgresql:'].includes(u.protocol)&&u.hostname==='127.0.0.1'&&u.port==='55432'&&u.pathname==='/tidcs_rc3fg5c2_rehearsal'&&u.username==='tidcs'&&!!u.password&&!u.search&&!u.hash;}catch{return false;}}
export type ReservationOrigin={id:string;checksum:string;content_type:string;byte_size:number};
export async function bindAttachmentOrigin(tx:Db,scope:PreparationScope,asset:CustodyRecord,job:ReservationOrigin,created:boolean){
 const values=[scope.actorId,scope.projectId,scope.projectRevision,scope.compositionDigest,scope.assetId,asset.sha256,asset.byteSize,asset.contentType,scope.officialRevisionId,scope.officialContentDigest,job.checksum];
 if(job.content_type!==asset.contentType)throw conflict();
 if(created){
  await tx.execute(sql`insert into tidcs_attachment_origins(job_id,actor_id,project_id,project_revision,composition_digest,asset_id,source_sha256,source_byte_size,content_type,official_revision_id,official_content_digest,prepared_sha256) values(${job.id}::uuid,${scope.actorId}::uuid,${scope.projectId}::uuid,${scope.projectRevision},${scope.compositionDigest},${scope.assetId}::uuid,${asset.sha256},${asset.byteSize},${asset.contentType},${scope.officialRevisionId}::uuid,${scope.officialContentDigest},${job.checksum})`);
  await tx.execute(sql`insert into audit_log(actor_user_id,action,entity_type,entity_id,metadata) values(${scope.actorId}::uuid,'tidcs.attachment_origin_bound','network_official_media_job',${job.id}::uuid,${JSON.stringify({projectId:scope.projectId,projectRevision:scope.projectRevision,assetId:scope.assetId,publicationBlocked:true})}::jsonb)`);
 }else{
  const r=(await tx.execute(sql`select actor_id,project_id,project_revision,composition_digest,asset_id,source_sha256,source_byte_size,content_type,official_revision_id,official_content_digest,prepared_sha256 from tidcs_attachment_origins where job_id=${job.id}::uuid`)).rows[0];
  // Existing non-TIDCS jobs cannot be adopted; identical bytes from a different asset do not share identity.
  if(!r||JSON.stringify([r.actor_id,r.project_id,r.project_revision,r.composition_digest,r.asset_id,r.source_sha256,r.source_byte_size,r.content_type,r.official_revision_id,r.official_content_digest,r.prepared_sha256])!==JSON.stringify(values))throw conflict();
 }
}
/** Called inside existing job claim, moderation and attachment reservation/confirmation transactions.
 * A non-TIDCS job remains governed by the original MEDIA authority. */
export async function assertAttachmentOrigin(tx:Db,jobId:string){
 const origin=(await tx.execute(sql`select * from tidcs_attachment_origins where job_id=${jobId}::uuid`)).rows[0] as {actor_id:string;project_id:string;project_revision:number;composition_digest:string;asset_id:string;source_sha256:string;source_byte_size:number;content_type:string;official_revision_id:string;official_content_digest:string;prepared_sha256:string}|undefined;
 if(!origin)return;
 const row=(await tx.execute(sql`select pr.composition from tidcs_projects p join tidcs_project_revisions pr on pr.project_id=p.id and pr.revision=p.current_revision join tidcs_private_assets a on a.project_id=p.id join network_official_media_jobs j on j.id=${jobId}::uuid join network_official_media m on m.id=j.input_id join network_post_revisions r on r.id=j.revision_id join network_posts n on n.id=r.post_id where p.id=${origin.project_id}::uuid and p.owner_id=${origin.actor_id}::uuid and p.current_revision=${origin.project_revision} and a.id=${origin.asset_id}::uuid and a.actor_id=${origin.actor_id}::uuid and a.state='quarantined' and a.sha256=${origin.source_sha256} and a.byte_size=${origin.source_byte_size} and a.content_type=${origin.content_type} and j.cancelled_at is null and r.id=${origin.official_revision_id}::uuid and r.created_by=${origin.actor_id}::uuid and r.status='draft' and r.content_digest=${origin.official_content_digest} and n.author_user_id=${origin.actor_id}::uuid and n.content_class='official' and n.state in ('unpublished','published') and m.revision_id=r.id and m.author_user_id=${origin.actor_id}::uuid and m.content_digest=r.content_digest and m.checksum=${origin.prepared_sha256} and m.content_type=${origin.content_type} for share of p,pr,a,j,m,r,n`)).rows[0] as {composition:unknown}|undefined;
 if(!row||await digest(row.composition)!==origin.composition_digest)throw conflict();
}
