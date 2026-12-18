import { pgTable,uuid,integer,text,jsonb,timestamp,check,index,unique,foreignKey } from 'drizzle-orm/pg-core';
import {sql} from 'drizzle-orm';
import {users} from './users';
import {tidcsProjectRevisions} from './tidcs-projects';
// Submitted variants are immutable through the API. New copy requires a new submission.
export const tidcsCopySubmissions=pgTable('tidcs_copy_submissions',{
 id:uuid('id').primaryKey().defaultRandom(),projectId:uuid('project_id').notNull(),revision:integer('revision').notNull(),authorId:uuid('author_id').notNull().references(()=>users.id,{onDelete:'restrict'}),reviewerId:uuid('reviewer_id').notNull().references(()=>users.id,{onDelete:'restrict'}),sourceDigest:text('source_digest').notNull(),variantDigest:text('variant_digest').notNull(),record:jsonb('record').notNull(),createdAt:timestamp('created_at',{withTimezone:true}).notNull().defaultNow(),
},t=>[
 foreignKey({name:'tidcs_copy_project_revision_fk',columns:[t.projectId,t.revision],foreignColumns:[tidcsProjectRevisions.projectId,tidcsProjectRevisions.revision]}).onDelete('restrict'),
 unique('tidcs_copy_review_binding_uq').on(t.id,t.authorId,t.reviewerId,t.sourceDigest,t.variantDigest),
 index('tidcs_copy_author_idx').on(t.authorId,t.createdAt),index('tidcs_copy_reviewer_idx').on(t.reviewerId,t.createdAt),
 check('tidcs_copy_independent',sql`${t.authorId} <> ${t.reviewerId}`),check('tidcs_copy_revision_range',sql`${t.revision} between 1 and 100`),
 check('tidcs_copy_digests',sql`${t.sourceDigest} ~ '^[a-f0-9]{64}$' and ${t.variantDigest} ~ '^[a-f0-9]{64}$'`),
 check('tidcs_copy_record_shape',sql`(jsonb_typeof(${t.record})='object' and ${t.record}->'publicationBlocked'='true'::jsonb and ${t.record}->>'reviewerId'=${t.reviewerId}::text and ${t.record}#>>'{source,projectId}'=${t.projectId}::text and (${t.record}#>>'{source,revision}')::int=${t.revision} and ${t.record}#>>'{source,sourceDigest}'=${t.sourceDigest} and ${t.record}#>>'{variant,sourceDigest}'=${t.sourceDigest} and ${t.record}#>>'{variant,variantDigest}'=${t.variantDigest} and ${t.record}#>>'{variant,authorId}'=${t.authorId}::text) is true`),
 check('tidcs_copy_record_size',sql`octet_length(${t.record}::text)<=65536`),
]);
export const tidcsCopyReviews=pgTable('tidcs_copy_reviews',{
 submissionId:uuid('submission_id').primaryKey(),authorId:uuid('author_id').notNull(),reviewerId:uuid('reviewer_id').notNull(),sourceDigest:text('source_digest').notNull(),variantDigest:text('variant_digest').notNull(),result:text('result').notNull(),reviewedAt:timestamp('reviewed_at',{withTimezone:true}).notNull().defaultNow(),
},t=>[
 foreignKey({name:'tidcs_copy_review_exact_fk',columns:[t.submissionId,t.authorId,t.reviewerId,t.sourceDigest,t.variantDigest],foreignColumns:[tidcsCopySubmissions.id,tidcsCopySubmissions.authorId,tidcsCopySubmissions.reviewerId,tidcsCopySubmissions.sourceDigest,tidcsCopySubmissions.variantDigest]}).onDelete('restrict'),
 check('tidcs_copy_review_independent',sql`${t.authorId} <> ${t.reviewerId}`),check('tidcs_copy_review_result',sql`${t.result} = 'copy_reviewed'`),
]);
