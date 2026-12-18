/** Repair only the outdated regression fixture guard, retaining the exact FG5B source manifest. */
import assert from 'node:assert/strict';
import {realpath,readFile,writeFile} from 'node:fs/promises';
import {join,basename,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {verify5B,transforms,manifest,backup,tag} from './prepare-rc3fg5b.mjs';
import {local5B} from './rc3fg5b-db.mjs';
import {read,sha,once} from './prepare-rc3c23.mjs';
const path='apps/api/test/integration/tidcs-copy-review.integration.test.ts';
const migration='4991926ac152a6c7cddc994125c356d9e0693de8f4b2c077043ec5704a8fa93f';
export function patchFixture(s){
 s=once(s,"toEqual({db:'tidcs_rc3fg_rehearsal',actor:'tidcs'})","toEqual({db:'tidcs_rc3fg5b_rehearsal',actor:'tidcs'})");
 s=once(s,'.rows[0]?.n).toBe(178);owner=', '.rows[0]?.n).toBe(179);owner=');
 return once(s,'postgresql://tidcs:x@example.test:55432/tidcs_rc3fg_rehearsal','postgresql://tidcs:x@example.test:55432/tidcs_rc3fg5b_rehearsal');
}
async function main(host){
 const root=await realpath(host);assert.equal(basename(root).toLowerCase(),'tidcs-host-rc3');
 const m=await verify5B(root);const manifestBytes=await read(root,manifest);
 const receipt=JSON.parse(await read(root,'TIDCS-RC3FG5B-HOST-1797429151828.json'));
 assert.equal(receipt.status,'PASS');assert.equal(receipt.gate,'RC3FG5B-HOST');assert.equal(receipt.baseline,m.baseline);assert.equal(receipt.migrations,179);assert.equal(receipt.migrationSha256,migration);assert.equal(receipt.checks.length,10);assert.equal(receipt.publicationBlocked,true);assert.equal(receipt.releaseReady,false);
 assert.equal(process.env.TIDCS_ALLOW_RC3FG5B_DB_REHEARSAL,'yes');const url=process.env.TIDCS_RC3FG5B_DB_URL;assert.ok(local5B(url));
 const journal=JSON.parse(await read(root,'apps/api/drizzle/meta/_journal.json'));assert.equal(journal.entries.length,179);assert.equal(journal.entries.at(-1).tag,tag);assert.deepEqual(journal.entries.slice(0,178),m.priorJournal.entries);assert.equal(sha(await read(root,'apps/api/drizzle/'+tag+'.sql')),migration);
 const {Client}=createRequire(join(root,'apps/api/package.json'))('pg');const c=new Client({connectionString:url,connectionTimeoutMillis:5000,statement_timeout:30000});await c.connect();try{
 assert.deepEqual((await c.query('select current_database() as db,current_user as actor')).rows[0],{db:'tidcs_rc3fg5b_rehearsal',actor:'tidcs'});
 const ledger=(await c.query('select hash,created_at from drizzle.__drizzle_migrations order by created_at,id')).rows;assert.equal(ledger.length,179);for(let i=0;i<179;i++){assert.equal(Number(ledger[i].created_at),journal.entries[i].when);assert.equal(ledger[i].hash,sha(await read(root,'apps/api/drizzle/'+journal.entries[i].tag+'.sql')));}
 }finally{await c.end();}
 const original=Buffer.from(transforms[path]((await read(root,backup+'/'+path)).toString().replaceAll('\r\n','\n')));const fixed=Buffer.from(patchFixture(original.toString()));const current=await read(root,path);const row=m.files.find(f=>f.path===path);assert.ok(row);
 if(current.equals(fixed)){console.log('PASS: fixture repair already applied and verified');return;}
 assert.ok(current.equals(original),'Unexpected test drift; no changes made');assert.equal(row.sha256,sha(original));
 const saved=join(root,'TIDCS-RC3FG5B-COPY-TEST-PRESERVED.ts.txt');const savedManifest=join(root,'TIDCS-RC3FG5B-OVERLAY-BEFORE-COPY-FIX.json');
 for(const [dest,bytes] of [[saved,original],[savedManifest,manifestBytes]]){try{await writeFile(dest,bytes,{flag:'wx'});}catch(e){if(e.code!=='EEXIST')throw e;assert.ok((await readFile(dest)).equals(bytes),'Existing backup mismatch');}}
 try{await writeFile(join(root,path),fixed);row.sha256=sha(fixed);await writeFile(join(root,manifest),JSON.stringify(m,null,2));await verify5B(root);}catch(e){await writeFile(join(root,path),original);await writeFile(join(root,manifest),manifestBytes);throw e;}
 console.log('PASS: exact 179-entry ledger and prior host receipt verified');console.log('PASS: regression fixture now targets only FG5B; overlay verified; no database changes');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{assert.equal(process.argv.length,3);await main(process.argv[2]);}catch(e){console.error('Copy regression repair blocked: '+String(e.message).replace(/postgres(?:ql)?:\/\/[^\s]+/gi,'[redacted]'));process.exitCode=1;}}
