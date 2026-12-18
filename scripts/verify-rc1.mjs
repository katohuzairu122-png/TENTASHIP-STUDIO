/** Read-only consistency check of the actual local browser receipt and the four tested overlay files. Not an attestation. */
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {resolve,join,relative,isAbsolute} from 'node:path';
import {createHash} from 'node:crypto';
const evidence=JSON.parse(await readFile(new URL('../evidence/rc1-owner-reported.json',import.meta.url),'utf8'));
const tests=[
 'anonymous request redirected to login', 'authenticated non-author rejected', 'impersonated account rejected', 'business-only account cannot open TIDCS',
 'authorized native institutional page and publisher import available', 'forged metadata rejected', 'unsupported language rejected', 'cancelled import preserves unsaved text',
 'accepted import populates title, content and locale without saving', 'explicit Save draft calls only existing draft endpoint on fixture',
 'editing existing draft cannot import a new concept', 'disabled feature rejects entry and hides import'
];
const sha=b=>createHash('sha256').update(b).digest('hex');
async function confined(root,path){const p=await realpath(join(root,path));const rel=relative(root,p);assert.ok(rel&&!rel.startsWith('..')&&!isAbsolute(rel),'Path escapes rehearsal');return p;}
try{
 assert.ok(process.argv.length===3||process.argv.length===4,'Usage: node scripts/verify-rc1.mjs HOST_REHEARSAL [RECEIPT_FILENAME]');
 const root=await realpath(resolve(process.argv[2]));const filename=process.argv[3]??evidence.browserReceipt;
 assert.match(filename,/^TIDCS-RC07-\d+\.json$/,'Use a receipt filename from the rehearsal folder');
 const report=JSON.parse(await readFile(await confined(root,filename),'utf8'));
 assert.equal(report.baseline,evidence.baseline);assert.equal(report.gate,'RC-07');assert.equal(report.mode,'LOCAL_BROWSER_SYNTHETIC_API_ONLY');assert.equal(report.status,'PASS');assert.equal(report.publicationBlocked,true);assert.equal(report.releaseReady,false);assert.equal(report.draftWrites,1);assert.equal(report.unexpectedWrite,false);
 assert.deepEqual(report.results,tests.map(name=>({name,result:'PASS'})));
 assert.equal(report.hostFiles.length,evidence.hostFiles.length);
 for(const expected of evidence.hostFiles){const matches=report.hostFiles.filter(f=>f.path===expected.path);assert.equal(matches.length,1);assert.equal(matches[0].sha256,expected.sha256);assert.equal(sha(await readFile(await confined(root,expected.path))),expected.sha256);}
 const contract=await readFile(new URL('../integration/host-draft/tidcs-draft-handoff.ts',import.meta.url));assert.equal(sha(contract),evidence.hostFiles[2].sha256);
 console.log(JSON.stringify({status:'PASS',scope:'Receipt consistency and current four-file overlay integrity only',browserChecks:tests.length,publicationBlocked:true,releaseReady:false},null,2));
}catch(e){console.error('RC1 verification failed: '+e.message);process.exitCode=1;}
