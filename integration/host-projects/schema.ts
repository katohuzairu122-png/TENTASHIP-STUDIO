import { pgTable, uuid, text, integer, jsonb, timestamp, check, index, primaryKey } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users } from './users';

// RC3A: private concept projects. No publication state, no MEDIA authority.
export const tidcsProjects = pgTable('tidcs_projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: uuid('owner_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
  currentRevision: integer('current_revision').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [index('tidcs_projects_owner_idx').on(t.ownerId,t.updatedAt),check('tidcs_projects_revision_check',sql`${t.currentRevision} between 1 and 100`)]);
export const tidcsProjectRevisions = pgTable('tidcs_project_revisions', {
  projectId: uuid('project_id').notNull().references(() => tidcsProjects.id, { onDelete: 'restrict' }),
  revision: integer('revision').notNull(),
  title: text('title').notNull(),
  composition: jsonb('composition').notNull(),
  actorId: uuid('actor_id').notNull().references(() => users.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [primaryKey({columns:[t.projectId,t.revision]}),check('tidcs_project_revision_check',sql`${t.revision} between 1 and 100`),check('tidcs_project_title_check',sql`length(btrim(${t.title})) between 1 and 120`),check('tidcs_project_composition_check',sql`jsonb_typeof(${t.composition}) = 'object' and octet_length(${t.composition}::text) <= 262144`)]);
