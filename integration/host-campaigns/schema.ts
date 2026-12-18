import { pgTable, uuid, integer, bigint, jsonb, primaryKey, unique, index, check, foreignKey } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { users } from './users';

// Durable planning records only. No executable publication or approval state.
export const tidcsCampaignIntentHeads = pgTable('tidcs_campaign_intent_heads', {
 id:uuid('id').primaryKey(),ownerId:uuid('owner_id').notNull().references(()=>users.id,{onDelete:'restrict'}),revision:integer('revision').notNull(),record:jsonb('record').notNull(),
},t=>[
 unique('tidcs_campaign_head_owner_uq').on(t.id,t.ownerId),index('tidcs_campaign_owner_idx').on(t.ownerId),
 check('tidcs_campaign_head_revision',sql`${t.revision} between 1 and 100`),
 check('tidcs_campaign_head_shape',sql`(${t.record}->>'id'=${t.id}::text and ${t.record}->>'ownerId'=${t.ownerId}::text and (${t.record}->>'revision')::int=${t.revision} and ${t.record}->>'status' in ('draft','scheduled_intent','cancelled') and ${t.record}->'publicationBlocked'='true'::jsonb and ${t.record}->>'execution'='none') is true`),
 check('tidcs_campaign_head_size',sql`octet_length(${t.record}::text)<=65536`),
]);
export const tidcsCampaignIntentVersions = pgTable('tidcs_campaign_intent_versions', {
 id:uuid('id').notNull(),revision:integer('revision').notNull(),record:jsonb('record').notNull(),actorId:uuid('actor_id').notNull().references(()=>users.id,{onDelete:'restrict'}),recordedAtMs:bigint('recorded_at_ms',{mode:'number'}).notNull(),
},t=>[
 primaryKey({columns:[t.id,t.revision]}),foreignKey({name:'tidcs_campaign_version_owner_fk',columns:[t.id,t.actorId],foreignColumns:[tidcsCampaignIntentHeads.id,tidcsCampaignIntentHeads.ownerId]}).onDelete('restrict'),
 check('tidcs_campaign_version_revision',sql`${t.revision} between 1 and 100`),check('tidcs_campaign_version_time',sql`${t.recordedAtMs}>=0`),
 check('tidcs_campaign_version_shape',sql`(${t.record}->>'id'=${t.id}::text and ${t.record}->>'ownerId'=${t.actorId}::text and (${t.record}->>'revision')::int=${t.revision} and ${t.record}->>'status' in ('draft','scheduled_intent','cancelled') and ${t.record}->'publicationBlocked'='true'::jsonb and ${t.record}->>'execution'='none' and (${t.record}->>'recordedAt')::bigint=${t.recordedAtMs}) is true`),
 check('tidcs_campaign_version_size',sql`octet_length(${t.record}::text)<=65536`),
]);
