/** Candidate local overlay only. No new routes, bindings, migrations or deployment. */
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,realpath,lstat,unlink} from 'node:fs/promises';
import {join,dirname,basename,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {verify5B} from './prepare-rc3fg5b.mjs';
import {read,sha,inside} from './prepare-rc3c23.mjs';
import {jobPath,attachmentPath,pins,patchJobs,patchAttachments,hostPreparation} from './rc3fg5c-patches.mjs';
export const manifest='TIDCS-RC3FG5C1-OVERLAY.json',backup='TIDCS-RC3FG5B-PRESERVED-FG5C1';
const prep='apps/api/src/tidcs/attachment-preparation.ts',reg='apps/api/src/tidcs/attachment-registration.ts';
const paths=[jobPath,attachmentPath,prep,reg];
const norm=b=>b.toString('utf8').replaceAll('\r\n','\n');
const blob=b=>createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
const pinned=(b,h)=>blob(b)===h||blob(Buffer.from(norm(b)))===h;
const pkg=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
async function absent(p){try{await lstat(p);throw Error('Unexpected existing path: '+p);}catch(e){if(e.code!=='ENOENT')throw e;}}
async function baseline(root,readAt=read){const m=await verify5B(root,readAt);const r=JSON.parse(await readAt(root,'TIDCS-RC3FG5B-HOST-1797429151828.json'));assert.equal(r.status,'PASS');assert.equal(r.gate,'RC3FG5B-HOST');assert.equal(r.baseline,m.baseline);assert.equal(r.migrations,179);assert.equal(r.migrationSha256,'4991926ac152a6c7cddc994125c356d9e0693de8f4b2c077043ec5704a8fa93f');assert.equal(r.publicationBlocked,true);assert.equal(r.releaseReady,false);const t=JSON.parse(await readAt(root,'TIDCS-RC3FG5B-COPY-REGRESSION-1797429738705.json'));assert.equal(t.numPassedTests,9);assert.equal(t.numTotalTests,9);assert.equal(t.numFailedTests,0);assert.equal(t.numPendingTests,0);return m;}
async function candidates(root,prior,readAt=read){const original=async p=>readAt(root,prior?backup+'/'+p:p);const files=[];for(const [path,fn] of [[jobPath,patchJobs],[attachmentPath,patchAttachments]]){const b=await original(path);assert.ok(pinned(b,pins[path]),'Pinned source drift: '+path);files.push({path,original:b,content:Buffer.from(fn(norm(b)))});}for(const [path,h] of Object.entries(pins))if(![jobPath,attachmentPath].includes(path))assert.ok(pinned(await readAt(root,path),h),'Pinned source drift: '+path);files.push({path:prep,content:Buffer.from(hostPreparation(await pkg('src/09-integration/attachment-preparation.ts')))},{path:reg,content:Buffer.from(await pkg('integration/host-attachment-registration/registration.ts'))});return files;}
export async function verify5C1(root,readAt=read){const prior=await baseline(root,readAt);const m=JSON.parse(await readAt(root,manifest));assert.equal(m.baseline,prior.baseline);assert.equal(m.mode,'LOCAL_ONLY_ATTACHMENT_CANDIDATE');assert.equal(m.publicationBlocked,true);assert.equal(m.releaseReady,false);assert.deepEqual(m.files.map(f=>f.path).sort(),[...paths].sort());for(const f of await candidates(root,true,readAt)){const recorded=m.files.find(x=>x.path===f.path);assert.equal(recorded.sha256,sha(f.content));assert.ok((await readAt(root,f.path)).equals(f.content),'FG5C1 source drift: '+f.path);if(f.original)assert.equal(recorded.originalSha256,sha(f.original));}return m;}
export async function prepare(host){const root=await realpath(host);assert.equal(basename(root).toLowerCase(),'tidcs-host-rc3');try{await lstat(join(root,manifest));return verify5C1(root);}catch(e){if(e.code!=='ENOENT')throw e;}const prior=await baseline(root);const files=await candidates(root,false);await absent(join(root,backup));for(const f of files){assert.ok(inside(root,await realpath(dirname(join(root,f.path)))));if(!f.original)await absent(join(root,f.path));}
 const m={baseline:prior.baseline,mode:'LOCAL_ONLY_ATTACHMENT_CANDIDATE',publicationBlocked:true,releaseReady:false,files:files.map(f=>({path:f.path,sha256:sha(f.content),...(f.original?{originalSha256:sha(f.original)}:{})}))};
 for(const f of files.filter(x=>x.original)){const p=join(root,backup,f.path);await mkdir(dirname(p),{recursive:true});await writeFile(p,f.original,{flag:'wx'});}
 const written=[];try{for(const f of files){await writeFile(join(root,f.path),f.content,{flag:f.original?'w':'wx'});written.push(f);}await writeFile(join(root,manifest),JSON.stringify(m,null,2),{flag:'wx'});return await verify5C1(root);}catch(e){for(const f of written.reverse()){if(f.original)await writeFile(join(root,f.path),f.original);else await unlink(join(root,f.path));}await unlink(join(root,manifest)).catch(()=>{});throw e;}}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{assert.equal(process.argv.length,3);const m=await prepare(process.argv[2]);console.log(JSON.stringify({status:'PATCH_APPLIED',...m},null,2));}catch(e){console.error('FG5C1 overlay blocked: '+String(e.message));process.exitCode=1;}}
