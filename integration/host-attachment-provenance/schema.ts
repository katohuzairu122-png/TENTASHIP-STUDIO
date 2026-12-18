import {pgTable,uuid,integer,text,timestamp,foreignKey,check} from 'drizzle-orm/pg-core';
import {sql} from 'drizzle-orm';
import {users} from './users';
import {tidcsProjectRevisions} from './tidcs-projects';
import {tidcsPrivateAssets} from './tidcs-private-assets';
import {networkOfficialMediaJobs} from './network-official-media-jobs';
import {networkPostRevisions} from './network-posts';
/** Immutable source evidence for existing MEDIA jobs, not a new job or approval ledger. */
export const tidcsAttachmentOrigins=pgTable('tidcs_attachment_origins',{
 jobId:uuid('job_id').primaryKey(),actorId:uuid('actor_id').notNull(),projectId:uuid('project_id').notNull(),projectRevision:integer('project_revision').notNull(),compositionDigest:text('composition_digest').notNull(),assetId:uuid('asset_id').notNull(),sourceSha256:text('source_sha256').notNull(),sourceByteSize:integer('source_byte_size').notNull(),contentType:text('content_type').notNull(),officialRevisionId:uuid('official_revision_id').notNull(),officialContentDigest:text('official_content_digest').notNull(),preparedSha256:text('prepared_sha256').notNull(),createdAt:timestamp('created_at',{withTimezone:true}).notNull().defaultNow(),
},t=>[
 foreignKey({name:'tidcs_origin_job_fk',columns:[t.jobId],foreignColumns:[networkOfficialMediaJobs.id]}).onDelete('restrict'),
 foreignKey({name:'tidcs_origin_actor_fk',columns:[t.actorId],foreignColumns:[users.id]}).onDelete('restrict'),
 foreignKey({name:'tidcs_origin_project_fk',columns:[t.projectId,t.projectRevision],foreignColumns:[tidcsProjectRevisions.projectId,tidcsProjectRevisions.revision]}).onDelete('restrict'),
 foreignKey({name:'tidcs_origin_asset_fk',columns:[t.assetId],foreignColumns:[tidcsPrivateAssets.id]}).onDelete('restrict'),
 foreignKey({name:'tidcs_origin_revision_fk',columns:[t.officialRevisionId],foreignColumns:[networkPostRevisions.id]}).onDelete('restrict'),
 check('tidcs_origin_digests',sql`${t.compositionDigest} ~ '^[a-f0-9]{64}$' and ${t.sourceSha256} ~ '^[a-f0-9]{64}$' and ${t.officialContentDigest} ~ '^[a-f0-9]{64}$' and ${t.preparedSha256} ~ '^[a-f0-9]{64}$'`),
 check('tidcs_origin_raster',sql`${t.contentType} in ('image/png','image/jpeg','image/webp') and ${t.sourceByteSize} between 1 and 3145728`),
 check('tidcs_origin_revision_range',sql`${t.projectRevision} between 1 and 100`),
]);
