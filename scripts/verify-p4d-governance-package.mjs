import assert from 'node:assert/strict';
import {readFile,readdir,lstat} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url)),sha=b=>createHash('sha256').update(b).digest('hex'),read=p=>readFile(join(root,p));
const priorBytes=await read('P4D-MANIFEST.json');assert.equal(sha(priorBytes),'4a38df115b980165d6990a06f02367f69b1a7866b34e77c92c57d832c64e38bf');
const prior=JSON.parse(priorBytes),m=JSON.parse(await read('P4D-GOVERNANCE-MANIFEST.json'));assert.equal(m.status,'LOCAL_GOVERNED_INTEGRATION_CANDIDATE');assert.equal(m.formalAcceptance,'BLOCKED');assert.equal(m.formalGatesPassed,0);assert.equal(m.publicationBlocked,true);
for(const x of ['providerAuthorized','releaseReady','hostAcceptance','nativeCombinedAcceptance','actualAVAttachment','approvedCharacterVerified','speechOriginVerified'])assert.equal(m[x],false);
assert.equal(Object.keys(prior.files).length,753);for(const [p,h] of Object.entries(prior.files))assert.equal(m.files[p],h,'INHERITED_FILE_CHANGED '+p);
assert.equal(m.files['P4D-MANIFEST.json'],sha(priorBytes));assert.equal(m.files['evidence/P4C-GATE-REGISTER.json'],'50ea67ae727cf62e620c64a89e02b91d73182cb7faa6fc475abab060488ba422');
async function walk(dir,prefix=''){const out=[];for(const f of await readdir(dir,{withFileTypes:true})){const p=prefix+f.name;assert.ok(!f.isSymbolicLink(),'SYMLINK');if(f.isDirectory())out.push(...await walk(join(dir,f.name),p+'/'));else{assert.ok(f.isFile());if(p!=='P4D-GOVERNANCE-MANIFEST.json')out.push(p);}}return out;}
assert.deepEqual((await walk(root)).sort(),Object.keys(m.files).sort());for(const [p,h] of Object.entries(m.files)){assert.ok(/^[\w./-]+$/.test(p)&&!p.startsWith('/')&&!p.split('/').includes('..'));assert.ok((await lstat(join(root,p))).isFile());assert.equal(sha(await read(p)),h,'PACKAGE_DRIFT '+p);}
const gates=JSON.parse(await read('evidence/P4C-GATE-REGISTER.json')).gates;assert.equal(gates.length,227);assert.equal(gates.filter(g=>g.status==='BLOCKED').length,21);assert.equal(gates.filter(g=>g.status==='REVIEW_REQUIRED').length,206);
console.log('PASS: P4D governance package '+Object.keys(m.files).length+' hashes; all 753 predecessor entries and P4D manifest unchanged; 227 formal gates remain unaccepted');
