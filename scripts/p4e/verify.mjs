/** P4E incremental Git verifier: preserve the exact validated MIG-07 source and gate ledger. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {root,sha,blob,verifyTracked,verifyBuild} from '../mig07/verify.mjs';
const read=p=>readFileSync(join(root,p));
const baseRaw=read('MIG07-BASELINE.json'), base=JSON.parse(baseRaw), manifest=JSON.parse(read('P4E-MANIFEST.json'));
assert.equal(blob(baseRaw),'5f39877b8284ff2d67669a256328f8089cbfd35b','IMMUTABLE_MIG07');
assert.equal(manifest.format,'tidcs-p4e-incremental-v1');
assert.equal(manifest.predecessor,'ca0c9d8e8a9dc2944a8968d574af4e65b6eaa62f');
assert.equal(manifest.formalAcceptance,'BLOCKED');assert.equal(manifest.formalGatesPassed,0);assert.equal(manifest.publicationBlocked,true);
for(const k of ['hostAcceptance','actualAVAttachment','fullAudiovisualAcceptance','releaseReady','providerAuthorized'])assert.equal(manifest[k],false);
assert.deepEqual(Object.keys(manifest.replacements),['.github/workflows/studio-ci.yml']);
assert.equal(manifest.replacements['.github/workflows/studio-ci.yml'].predecessorSha256,base.files['.github/workflows/studio-ci.yml'].sha256);
const files={...base.files};
for(const [p,e] of Object.entries(manifest.replacements)){files[p]={mode:e.mode,sha256:e.sha256};}
for(const [p,e] of Object.entries(manifest.additions)){assert.ok(!Object.hasOwn(files,p),'NOT_ADDITIVE');files[p]=e;}
const n=verifyTracked(root,files,['MIG07-BASELINE.json','P4E-MANIFEST.json']);
const archive=JSON.parse(read('P4D-GOVERNANCE-MANIFEST.json'));
assert.equal(sha(read('evidence/P4C-GATE-REGISTER.json')),'50ea67ae727cf62e620c64a89e02b91d73182cb7faa6fc475abab060488ba422');
const gates=JSON.parse(read('evidence/P4C-GATE-REGISTER.json')).gates;
assert.equal(gates.length,227);assert.equal(gates.filter(x=>x.status==='REVIEW_REQUIRED').length,206);assert.equal(gates.filter(x=>x.status==='BLOCKED').length,21);
for(const [p,expected] of Object.entries(manifest.hostContractBlobs))assert.equal(blob(read(p)),expected,'HOST_CONTRACT_SNAPSHOT_DRIFT');
const build=process.argv.includes('--build')?verifyBuild(root,archive.files,base.buildOverrides):'NOT_REQUESTED';
assert.ok(process.argv.length<=3&&(!process.argv[2]||process.argv[2]==='--build'));
console.log(JSON.stringify({status:'PASS_P4E_INCREMENTAL_BASELINE',trackedFiles:n,formalGatesPassed:0,formalAcceptance:'BLOCKED',publicationBlocked:true,hostAcceptance:false,actualAVAttachment:false,releaseReady:false,build},null,2));
