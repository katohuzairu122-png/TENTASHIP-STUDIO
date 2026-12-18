/** Read-only consistency validation; neither signature attestation nor production acceptance. */
import assert from 'node:assert/strict';
import {readFile,realpath,readdir} from 'node:fs/promises';
import {resolve,join,relative,isAbsolute,basename} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const expected=JSON.parse(await readFile(new URL('../evidence/rc2-owner-reported.json',import.meta.url),'utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
export async function verifyRc2(host){
 const root=await realpath(resolve(host));assert.equal(basename(root).toLowerCase(),'tidcs-host-rc2');
 async function read(path){const p=await realpath(join(root,path));const r=relative(root,p);assert.ok(r&&!r.startsWith('..')&&!isAbsolute(r),'Path escapes rehearsal');return readFile(p);}
 const json=async path=>JSON.parse(await read(path));
 const browser=await json(expected.browserReceipt), overlay=await json('TIDCS-RC2-OVERLAY.json');
 for(const r of [browser,overlay]){assert.equal(r.baseline,expected.baseline);assert.equal(r.publicationBlocked,true);assert.equal(r.releaseReady,false);}
 assert.equal(browser.gate,'RC2-BROWSER');assert.equal(browser.mode,'LOCAL_BROWSER_SYNTHETIC_API_ONLY');assert.equal(browser.status,'PASS');assert.equal(browser.draftWrites,1);assert.equal(browser.unexpectedWrite,false);
 assert.deepEqual(browser.results,expected.browserChecks.map(name=>({name,result:'PASS'})));
 assert.equal(overlay.version,'1.0.0-rc.2');assert.equal(overlay.mode,'LOCAL_FULL_STUDIO_OVERLAY');assert.equal(overlay.browserAssets,37);assert.deepEqual(overlay.featureFlags,['TIDCS_DRAFT_HANDOFF_WEB_ENABLED','TIDCS_STUDIO_WEB_ENABLED']);
 assert.equal(browser.hostFiles.length,expected.hostFiles.length);assert.equal(overlay.files.length,expected.hostFiles.length);
 for(const f of expected.hostFiles){const b=browser.hostFiles.filter(x=>x.path===f.path),o=overlay.files.filter(x=>x.path===f.path);assert.equal(b.length,1);assert.equal(o.length,1);assert.equal(b[0].sha256,f.sha256);assert.equal(o[0].resultSha256,f.sha256);assert.equal(sha(await read(f.path)),f.sha256,'Host drift: '+f.path);}
 const names=(await readdir(root)).filter(n=>/^TIDCS-RC2-HOST-DB-\d+\.json$/.test(n));assert.ok(names.length,'Host DB receipt missing');
 let matched=null;for(const n of names){const d=await json(n);if(Object.keys(expected.database).every(k=>d[k]===expected.database[k])){matched=n;break;}}
 assert.ok(matched,'No matching host migration receipt');
 const journal=await json('apps/api/drizzle/meta/_journal.json');assert.equal(journal.entries.length,174);assert.equal(journal.entries.at(-1).tag,expected.database.last);
 return {status:'PASS',scope:'Local receipt consistency, current eight-file overlay integrity and journal count only',browserChecks:18,hostFiles:8,hostMigrationsReported:174,dbReceipt:matched,hostRegressionTestsOwnerReported:197,tidcsCandidateMounted:false,publicationBlocked:true,releaseReady:false};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{assert.equal(process.argv.length,3,'Usage: node scripts/verify-rc2.mjs RC2_HOST_COPY');console.log(JSON.stringify(await verifyRc2(process.argv[2]),null,2));}catch(e){console.error('RC2 verification blocked: '+e.message);process.exitCode=1;}}
