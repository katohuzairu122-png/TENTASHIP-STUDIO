import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,readdir,rm,lstat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {sha,baseline} from '../scripts/prepare-rc3c23.mjs';
import {configPath,scopeStudioHeaders} from '../scripts/rc2-csp.mjs';
import {configPatch} from '../scripts/prepare-rc3b.mjs';
import {patchNarrationConfig} from '../scripts/rc3h1c-media-policy.mjs';
import {manifest} from '../scripts/prepare-rc3h1b.mjs';
import {acceptedNativeFiles,backupRoot,gatewayRoot,recoverNativeOverlay,assertNoNativeResidue} from '../scripts/restore-rc3h1c-native-overlay.mjs';
const source=Buffer.from(scopeStudioHeaders(`[
      {source: '/:path*', headers: []},
      // CX-16: the service worker script must never be served from a CDN or HTTP cache, or installed apps would keep an
      {source: '/sw.js',headers: []},
]`));
const config=Buffer.from(configPatch(source.toString())),drift=Buffer.from(patchNarrationConfig(config.toString()));
const original=sha(source),expected=sha(config),reported=sha(drift),ownerEvidence={baseline,status:'PASS',publicationBlocked:true,releaseReady:false,hostFiles:[{path:configPath,sha256:expected}]};
const rc3b={baseline,status:'PATCH_APPLIED',mode:'LOCAL_PROJECT_LIBRARY_OVERLAY',publicationBlocked:true,releaseReady:false,files:[{path:configPath,sourceSha256:original,sha256:expected}]};
const native=await acceptedNativeFiles();const h1b={baseline,mode:'LOCAL_NATIVE_NARRATION',publicationBlocked:true,releaseReady:false,files:native.map(f=>({path:f.path,sha256:sha(f.original)}))};
const gatewayFiles=new Map(await Promise.all(['route.ts','gateway-policy.ts'].map(async n=>[n,await readFile(new URL('../integration/host-audio-library/'+n,import.meta.url))])));
const missing=async p=>assert.rejects(lstat(p),{code:'ENOENT'});
async function fixture(t,{backup='legacy',candidate=true,gateway=true,current=drift}={}){
 const dir=await mkdtemp(join(tmpdir(),'tidcs-native-recovery-')),root=join(dir,'TIDCS-HOST-RC3');t.after(()=>rm(dir,{recursive:true,force:true}));
 const put=async(p,b)=>{const full=join(root,p);await mkdir(dirname(full),{recursive:true});await writeFile(full,b);};const read=p=>readFile(join(root,p));
 await put('TIDCS-RC3A-PRESERVED/'+configPath,source);await put('TIDCS-RC3B-OVERLAY.json',JSON.stringify(rc3b));await put(manifest,JSON.stringify(h1b));await put(configPath,current);
 for(const f of native)await put(f.path,candidate?f.candidate:f.original);
 if(backup!==null){await mkdir(join(root,backupRoot));if(backup!=='empty')for(const f of native)await put(backupRoot+'/'+f.name,f.original);if(backup==='media')await put(backupRoot+'/next.config.ts',config);}
 if(gateway)for(const [name,b] of gatewayFiles)await put(gatewayRoot+'/[[...parts]]/'+name,b);
 const verify=async()=>{assert.deepEqual(await read(configPath),config);for(const f of native)assert.deepEqual(await read(f.path),f.original);await missing(join(root,gatewayRoot));assert.deepEqual(JSON.parse(await read(manifest)),h1b);assert.deepEqual(JSON.parse(await read('TIDCS-RC3B-OVERLAY.json')),rc3b);};
 const opts={expected,original,reported,ownerEvidence,free:async()=>true,verify};return {root,put,read,opts};
}
test('recovers known partial native overlay, preserves original backup and gateway, revalidates full chain before clearing marker',async t=>{
 const {root,read,opts}=await fixture(t);let checks=0;const verify=async()=>{await opts.verify();assert.ok((await lstat(join(root,backupRoot))).isDirectory());checks++;};
 const r=await recoverNativeOverlay(root,{...opts,verify});assert.equal(r.status,'PASS');assert.equal(r.kind,'RECOVERED_NATIVE_OVERLAY');assert.equal(r.changed.length,3);assert.equal(checks,1);
 await assertNoNativeResidue(root);for(const f of native){assert.deepEqual(await read(f.path),f.original);assert.deepEqual(await readFile(join(r.preserved,'original-restore-backup',f.name)),f.original);assert.deepEqual(await readFile(join(r.preserved,f.name+'.observed')),f.candidate);}
 for(const [n,b] of gatewayFiles)assert.deepEqual(await readFile(join(r.preserved,'candidate-gateway','[[...parts]]',n)),b);
 assert.deepEqual(await readFile(join(r.preserved,'next.config.ts.observed')),drift);assert.equal((await recoverNativeOverlay(root,opts)).kind,'ALREADY_ACCEPTED');
});
test('media-version backup with all three originals and empty legacy marker both recover without deleting evidence',async t=>{
 for(const backup of ['media','empty']){const {root,opts}=await fixture(t,{backup,candidate:false,gateway:false});const r=await recoverNativeOverlay(root,opts);assert.equal(r.changed.length,1);assert.equal((await readdir(join(r.preserved,'original-restore-backup'))).length,backup==='media'?3:0);await assertNoNativeResidue(root);}
});
test('unknown backup or gateway bytes block before any mutation; no force deletion',async t=>{
 const {root,put,read,opts}=await fixture(t);await put(backupRoot+'/unexpected.txt','unknown');await assert.rejects(recoverNativeOverlay(root,opts),/Unexpected retained file/);assert.deepEqual(await read(configPath),drift);await rm(join(root,backupRoot,'unexpected.txt'));await put(gatewayRoot+'/[[...parts]]/route.ts','modified');await assert.rejects(recoverNativeOverlay(root,opts),/Unrecognized retained bytes/);assert.deepEqual(await read(native[0].path),native[0].candidate);assert.equal((await readdir(root)).filter(n=>n.startsWith('TIDCS-RC3H1C-NATIVE-RECOVERED-')).length,0);
});
test('backup originals and native accepted manifest must match exact bundled H1B files',async t=>{
 const {root,put,opts}=await fixture(t);await put(backupRoot+'/'+native[0].name,'bad backup');await assert.rejects(recoverNativeOverlay(root,opts),/Unrecognized retained bytes/);await put(backupRoot+'/'+native[0].name,native[0].original);await put(manifest,JSON.stringify({...h1b,files:h1b.files.map(f=>({...f,sha256:'0'.repeat(64)}))}));await assert.rejects(recoverNativeOverlay(root,opts),/manifest differs/);
});
test('unknown current source or candidate without original restore marker is not overwritten',async t=>{
 const {root,put,read,opts}=await fixture(t);await put(native[0].path,'unknown');await assert.rejects(recoverNativeOverlay(root,opts),/Unrecognized native source drift/);assert.equal((await read(native[0].path)).toString(),'unknown');await put(native[0].path,native[0].candidate);await rm(join(root,backupRoot),{recursive:true});await assert.rejects(recoverNativeOverlay(root,opts),/without its retained restore directory/);assert.deepEqual(await read(configPath),drift);
});
test('unrelated full-chain failure rolls back exact observed files, gateway and backup marker',async t=>{
 const {root,read,opts}=await fixture(t);await assert.rejects(recoverNativeOverlay(root,{...opts,verify:async()=>{await opts.verify();throw Error('other historical drift');}}),/Recovery rolled back/);
 assert.deepEqual(await read(configPath),drift);for(const f of native){assert.deepEqual(await read(f.path),f.candidate);assert.deepEqual(await read(backupRoot+'/'+f.name),f.original);}for(const [n,b] of gatewayFiles)assert.deepEqual(await read(gatewayRoot+'/[[...parts]]/'+n),b);const hold=(await readdir(root)).find(n=>n.startsWith('TIDCS-RC3H1C-NATIVE-RECOVERED-'));assert.deepEqual(await readFile(join(root,hold,'next.config.ts.observed')),drift);
});
test('active rehearsal port blocks mutation; retained build remains untouched and blocks runner preflight',async t=>{
 const {root,put,read,opts}=await fixture(t);await assert.rejects(recoverNativeOverlay(root,{...opts,free:async p=>p!==52081}),/port still active: 52081/);assert.deepEqual(await read(configPath),drift);await put('apps/web/.next-tidcs-h1c-restore/BUILD_ID','original build');const r=await recoverNativeOverlay(root,opts);assert.equal(r.retainedBuild,true);assert.equal((await read('apps/web/.next-tidcs-h1c-restore/BUILD_ID')).toString(),'original build');await assert.rejects(assertNoNativeResidue(root),/Path already exists: apps\/web\/.next-tidcs-h1c-restore/);
});
test('runner rejects unresolved native backups before environment isolation and database preparation',async()=>{const s=await readFile(new URL('../scripts/run-rc3h1c-studio.sh',import.meta.url),'utf8');assert.ok(s.indexOf('assert-rc3h1c-native-clean.mjs')<s.indexOf('HOLD="$(mktemp'));assert.ok(s.indexOf('assert-rc3h1c-native-clean.mjs')<s.indexOf('docker start'));assert.match(s,/DB=tidcs_rc3h1c_studio_retry06/);});
