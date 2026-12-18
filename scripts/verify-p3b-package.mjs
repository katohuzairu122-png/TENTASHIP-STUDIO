import assert from 'node:assert/strict';
import {readFile,readdir,lstat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));const m=JSON.parse(await readFile(join(root,'P3B-MANIFEST.json'),'utf8'));
assert.equal(m.status,'PARTIAL_IMPLEMENTATION_CANDIDATE');assert.equal(m.publicationBlocked,true);assert.equal(m.providerAuthorized,false);assert.equal(m.releaseReady,false);assert.equal(m.nativeP3Acceptance,false);assert.equal(m.actualGeneration,false);assert.equal(m.externalCalls,0);assert.equal(m.externalSpendMinor,0);
async function walk(dir,prefix=''){const all=[];for(const entry of await readdir(dir,{withFileTypes:true})){const path=prefix+entry.name;assert.ok(!entry.isSymbolicLink(),'Unexpected symlink');if(entry.isDirectory())all.push(...await walk(join(dir,entry.name),path+'/'));else{assert.ok(entry.isFile());if(path!=='P3B-MANIFEST.json')all.push(path);}}return all;}
assert.deepEqual((await walk(root)).sort(),Object.keys(m.files).sort(),'Unexpected or missing package files');
for(const [path,hash] of Object.entries(m.files)){assert.match(path,/^[\w./-]+$/);assert.ok(!path.startsWith('/')&&!path.split('/').includes('..'));assert.ok((await lstat(join(root,path))).isFile());assert.equal(createHash('sha256').update(await readFile(join(root,path))).digest('hex'),hash,'Package drift: '+path);}
assert.equal(createHash('sha256').update(await readFile(join(root,'P3A-AAC-FIX-MANIFEST.json'))).digest('hex'),'597d798e2a54e4f4cd67aa579484f7f0e0bd1acb87c8177bef0fa7b8135dcab3');
const prior=JSON.parse(await readFile(join(root,'P3A-AAC-FIX-MANIFEST.json'),'utf8'));assert.equal(Object.keys(prior.files).length,669);for(const [path,hash] of Object.entries(prior.files))assert.equal(m.files[path],hash,'Inherited file changed: '+path);
console.log('PASS: P3B package file hashes ('+Object.keys(m.files).length+' files)');
