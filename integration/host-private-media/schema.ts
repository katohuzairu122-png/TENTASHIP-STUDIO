import { pgTable, uuid, text, integer, timestamp, check, index } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users } from './users';
import { tidcsProjects } from './tidcs-projects';

/** Private input only: issued -> reserved -> quarantined. No publication or public URL. */
export const tidcsPrivateAssets=pgTable('tidcs_private_assets',{
  id:uuid('id').primaryKey().defaultRandom(),
  projectId:uuid('project_id').notNull().references(()=>tidcsProjects.id,{onDelete:'restrict'}),
  actorId:uuid('actor_id').notNull().references(()=>users.id,{onDelete:'restrict'}),
  state:text('state').$type<'issued'|'reserved'|'quarantined'>().notNull().default('issued'),
  contentType:text('content_type'),
  byteSize:integer('byte_size'),
  sha256:text('sha256'),
  createdAt:timestamp('created_at',{withTimezone:true}).notNull().defaultNow(),
  confirmedAt:timestamp('confirmed_at',{withTimezone:true}),
},t=>[
  index('tidcs_private_assets_actor_idx').on(t.actorId,t.createdAt),
  index('tidcs_private_assets_project_idx').on(t.projectId,t.createdAt),
  check('tidcs_private_assets_state_check',sql`${t.state} in ('issued','reserved','quarantined')`),
  check('tidcs_private_assets_evidence_check',sql`(${t.state}='issued' and ${t.contentType} is null and ${t.byteSize} is null and ${t.sha256} is null) or (${t.state} in ('reserved','quarantined') and ${t.contentType} is not null and ${t.contentType} in ('image/png','image/jpeg','image/webp') and ${t.byteSize} is not null and ${t.byteSize} between 1 and 8388608 and ${t.sha256} is not null and ${t.sha256} ~ '^[a-f0-9]{64}$')`),
  check('tidcs_private_assets_confirmation_check',sql`(${t.state}='quarantined') = (${t.confirmedAt} is not null)`),
]);
