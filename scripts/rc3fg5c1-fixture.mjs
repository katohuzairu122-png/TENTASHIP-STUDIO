/** Synthetic local rehearsal fixture only. Preserve the established host digest contract. */
import assert from 'node:assert/strict';
import {digest} from '../dist/09-integration/host-catalogue.js';
export async function saveFixtureComposition(client,projectId,actor,composition){
 const result=await client.query('insert into tidcs_project_revisions(project_id,revision,title,composition,actor_id) values($1,1,$2,$3,$4) returning composition',[projectId,'Synthetic FG5C composition',composition,actor]);
 assert.equal(result.rows.length,1,'Expected exactly one saved fixture revision');
 const saved=result.rows[0].composition;
 assert.ok(saved&&typeof saved==='object'&&!Array.isArray(saved),'Saved fixture JSONB missing');
 return digest(saved);
}

/** Only public-safe, deterministic alphabetic labels enter official content.
 * UUIDs remain in identifiers and database keys, never in post title/body.
 */
export function fixtureOfficialContent(index){
 assert.ok(Number.isInteger(index)&&index>=1&&index<=26,'Fixture case index out of range');
 return {title:'Synthetischer Medientest',body:'Isolierte Prüfung eines privaten Bildes. Testfall '+String.fromCharCode(64+index),contentLocale:'de'};
}
