/** Read-only acceptance receipt consistency. No database connection or environment reads. */
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {resolve,join,relative,isAbsolute,basename} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const expected=JSON.parse(await readFile(new URL('../evidence/rc3b-owner-reported.json',import.meta.url),'utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
export async function verifyRc3b(host){
 const root=await realpath(resolve(host));assert.equal(basename(root).toLowerCase(),'tidcs-host-rc3');
 async function read(path){const p=await realpath(join(root,path));const r=relative(root,p);assert.ok(r&&!r.startsWith('..')&&!isAbsolute(r),'Path escapes rehearsal');return readFile(p);}
 const json=async p=>JSON.parse(await read(p));
 const r=await json(expected.browserReceipt),a=await json('TIDCS-RC3A-OVERLAY.json'),b=await json('TIDCS-RC3B-OVERLAY.json');
 for(const k of ['gate','mode','baseline','publicationBlocked','releaseReady','status','unexpectedWrite','migrationSha256','projectId','results','hostFiles'])assert.deepEqual(r[k],expected[k],`Receipt mismatch: ${k}`);
 for(const m of [a,b]){assert.equal(m.baseline,expected.baseline);assert.equal(m.publicationBlocked,true);assert.equal(m.releaseReady,false);}
 assert.equal(a.files.length,15);assert.equal(a.mode,'LOCAL_PROJECT_API_OVERLAY');assert.equal(b.files.length,6);assert.equal(b.version,'1.0.0-rc.3-b.1');assert.equal(b.status,'PATCH_APPLIED');assert.equal(b.browserAssets,39);assert.equal(b.migrationSha256,expected.migrationSha256);
 const files=new Map(a.files.map(f=>[f.path,f.sha256]));for(const f of b.files){if(files.has(f.path)){assert.equal(f.sourceSha256,files.get(f.path));assert.equal(sha(await read('TIDCS-RC3A-PRESERVED/'+f.path)),f.sourceSha256);}files.set(f.path,f.sha256);}
 assert.deepEqual([...files].map(([path,sha256])=>({path,sha256})),expected.hostFiles);
 for(const f of expected.hostFiles)assert.equal(sha(await read(f.path)),f.sha256,'Host drift: '+f.path);
 assert.equal(sha(await read('apps/api/drizzle/0174_tidcs_projects.sql')),expected.migrationSha256);
 const journal=await json('apps/api/drizzle/meta/_journal.json');assert.equal(journal.entries.length,175);assert.equal(journal.entries.at(-1).tag,'0174_tidcs_projects');
 return {status:'PASS',scope:'Owner receipt consistency and current 17-file local overlay, backups and migration integrity only',browserChecks:10,hostFiles:17,migrations:175,publicationBlocked:true,releaseReady:false};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{assert.equal(process.argv.length,3,'Usage: node scripts/verify-rc3b.mjs RC3_HOST');console.log(JSON.stringify(await verifyRc3b(process.argv[2]),null,2));}catch(e){console.error('RC3B verification blocked: '+e.message);process.exitCode=1;}}
