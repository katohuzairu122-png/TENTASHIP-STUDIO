/** Exact two-file compiler compatibility repair. Preserve all accepted earlier overlays. */
import assert from 'node:assert/strict';
import {readFile,writeFile,realpath,lstat} from 'node:fs/promises';
import {join,basename,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,sha,inside} from './prepare-rc3c23.mjs';
import {manifest,verify5C2B} from './prepare-rc3fg5c2b.mjs';
const prefix='apps/api/src/';
const expected={
 [prefix+'index.ts']:'08d1b203d7ea476f22ae5918e86943490270c247676e837ceb1d3330c3c6cd76',
 [prefix+'config/env.ts']:'07666ebc128f6023c245782e18cf4972aaf5b69794840f8cf300d3658b03c2cd',
 [prefix+'tidcs/attachment-api-contract.ts']:'5a69195b9e3fbf0cd6d222c2e2dd4b11f9c9638abe748e0120c5cebf24d258d2',
 [prefix+'tidcs/attachment-api-service.ts']:'2448161c4811c5ff8cf28da219c9a1c9001e472138b1601c25b352e98b89c031',
 [prefix+'tidcs/attachment-api.routes.ts']:'9cd1fa51a5bf241a774e760e8034ec3d3b635713abeee69aefca938466913823'
};
const changed={ [prefix+'tidcs/attachment-api-contract.ts']:'contract.ts',[prefix+'tidcs/attachment-api.routes.ts']:'routes.ts' };
export async function repairPlan(m,readAt){
 assert.equal(m.mode,'LOCAL_AUTHENTICATED_ATTACHMENT_API');assert.equal(m.baseline,'050d269a414fd70acb62f992273234fe847c555b');assert.equal(m.previousSha256,'98911353fd50aef9e66711f0d0676b80a606afc4f140ce2ee8c687ad68d19902');assert.equal(m.publicationBlocked,true);assert.equal(m.releaseReady,false);
 assert.deepEqual(m.files.map(f=>f.path).sort(),Object.keys(expected).sort());
 const edits=[];
 for(const f of m.files){const before=await readAt(f.path);assert.equal(f.sha256,expected[f.path],'Unexpected original manifest '+f.path);assert.equal(sha(before),f.sha256,'Unexpected host source '+f.path);if(Object.hasOwn(changed,f.path)){const after=await readFile(new URL('../integration/host-attachment-api/'+changed[f.path],import.meta.url));assert.notEqual(sha(after),sha(before));edits.push({path:f.path,before,after});}}
 const next={...m,files:m.files.map(f=>{const edit=edits.find(e=>e.path===f.path);return edit?{...f,sha256:sha(edit.after)}:f;})};return {edits,next};
}
export async function repair(host){
 const root=await realpath(host);assert.equal(basename(root).toLowerCase(),'tidcs-host-rc3');
 // Idempotent only after the entire repaired overlay has been verified.
 try{await verify5C2B(root);return 'PASS: corrected FG5C2B overlay already verified';}catch{}
 const original=await read(root,manifest);const m=JSON.parse(original);const {edits,next}=await repairPlan(m,p=>read(root,p));
 for(const p of [manifest,...edits.map(e=>e.path)]){const full=join(root,p);assert.ok(inside(root,await realpath(full)));assert.ok((await lstat(full)).isFile());}
 const touched=[];try{for(const e of edits){touched.push(e);await writeFile(join(root,e.path),e.after);}await writeFile(join(root,manifest),JSON.stringify(next,null,2));await verify5C2B(root);}catch(e){for(const edit of touched.reverse())await writeFile(join(root,edit.path),edit.before);await writeFile(join(root,manifest),original);throw e;}
 return 'PASS: two compiler fixes applied; full repaired overlay, prior acceptance and migration hashes verified';
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{assert.equal(process.argv.length,3);console.log(await repair(process.argv[2]));}catch(e){console.error('FG5C2B typecheck repair blocked:',e.message);process.exitCode=1;}}
