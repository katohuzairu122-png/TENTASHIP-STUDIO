/** Drizzle declaration of the already rehearsed narration custody table. SQL triggers remain explicit migration DDL. */
import { pgTable, uuid, integer, text, jsonb, timestamp, foreignKey, index, check } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users, tidcsProjects, tidcsProjectRevisions } from '../src/db/schema';
export const tidcsNarrationAssets = pgTable('tidcs_narration_assets', {
 id: uuid('id').primaryKey().defaultRandom(),
 actorId: uuid('actor_id').notNull(),
 projectId: uuid('project_id').notNull(),
 projectRevision: integer('project_revision'),
 state: text('state').notNull().default('issued'),
 origin: jsonb('origin'),
 originDigest: text('origin_digest'),
 byteSize: integer('byte_size'),
 createdAt: timestamp('created_at',{withTimezone:true}).notNull().defaultNow(),
 confirmedAt: timestamp('confirmed_at',{withTimezone:true}),
 archivedAt: timestamp('archived_at',{withTimezone:true}),
}, t => [
 foreignKey({name:'tidcs_narration_assets_actor_id_fkey',columns:[t.actorId],foreignColumns:[users.id]}).onDelete('restrict'),
 foreignKey({name:'tidcs_narration_assets_project_id_fkey',columns:[t.projectId],foreignColumns:[tidcsProjects.id]}).onDelete('restrict'),
 foreignKey({name:'tidcs_narration_revision_fk',columns:[t.projectId,t.projectRevision],foreignColumns:[tidcsProjectRevisions.projectId,tidcsProjectRevisions.revision]}).onDelete('restrict'),
 index('tidcs_narration_actor_idx').on(t.actorId,t.createdAt),
 index('tidcs_narration_project_idx').on(t.projectId,t.createdAt),
 check('tidcs_narration_state_check',sql.raw("state IN ('issued','reserved','confirmed','archived')")),
 check('tidcs_narration_origin_check',sql.raw("(state='issued' AND project_revision IS NULL AND origin IS NULL AND origin_digest IS NULL AND byte_size IS NULL) OR (state<>'issued' AND project_revision IS NOT NULL AND project_revision BETWEEN 1 AND 100 AND origin IS NOT NULL AND jsonb_typeof(origin)='object' AND octet_length(origin::text)<=262144 AND origin_digest IS NOT NULL AND origin_digest ~ '^[a-f0-9]{64}$' AND (origin->>'originDigest'=origin_digest) IS TRUE AND byte_size IS NOT NULL AND byte_size BETWEEN 44 AND 5357536)")),
 check('tidcs_narration_confirmation_check',sql.raw("(state IN ('confirmed','archived'))=(confirmed_at IS NOT NULL)")),
 check('tidcs_narration_archive_check',sql.raw("(state='archived')=(archived_at IS NOT NULL)")),
]);
