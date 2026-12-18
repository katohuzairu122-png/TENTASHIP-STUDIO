/** Git-aware reconciliation. The original strict ZIP validators remain immutable. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync,lstatSync,readdirSync} from 'node:fs';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
export const root=fileURLToPath(new URL('../../',import.meta.url));
export const sha=b=>createHash('sha256').update(b).digest('hex');
export const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const manifestPath='MIG07-BASELINE.json', archivePath='P4D-GOVERNANCE-MANIFEST.json';
const digestPattern=/^[0-9a-f]{64}$/;
const validPath=p=>typeof p==='string'&&/^[\w./-]+$/.test(p)&&!p.startsWith('/')&&p.split('/').every(s=>s&&s!=='.'&&s!=='..')&&!p.startsWith('.git/');
function git(cwd,args) {return execFileSync('git',args,{cwd,encoding:'utf8',maxBuffer:8*1024*1024,windowsHide:true});}
function readRegular(cwd,p){
 assert.ok(validPath(p),'INVALID_PATH '+p);
 let parent=cwd;for(const s of p.split('/').slice(0,-1)){parent=join(parent,s);assert.ok(lstatSync(parent).isDirectory(),'NOT_DIRECTORY '+p);}
 const f=join(cwd,p);assert.ok(lstatSync(f).isFile(),'NOT_REGULAR '+p);return readFileSync(f);
}
export function indexFiles(cwd){
 const entries={};for(const l of git(cwd,['ls-files','--stage','-z']).split('\0').filter(Boolean)){
  const m=/^(100644|100755) ([0-9a-f]{40}) 0\t(.+)$/.exec(l);
  assert.ok(m&&validPath(m[3])&&!Object.hasOwn(entries,m[3]),'INVALID_INDEX_ENTRY');
  entries[m[3]]={mode:m[1],blob:m[2]};
 }return entries;
}
export function verifyTracked(cwd,expected,metadata=[]){
 const index=indexFiles(cwd),paths=Object.keys(expected).concat(metadata);
 assert.equal(new Set(paths).size,paths.length,'DUPLICATE_EXPECTATION');
 assert.deepEqual(Object.keys(index).sort(),paths.sort(),'TRACKED_INVENTORY_DRIFT');
 assert.equal(git(cwd,['ls-files','--others','--exclude-standard','-z']),'','UNTRACKED_SOURCE');
 for(const [p,e] of Object.entries(index)){
  const b=readRegular(cwd,p);assert.equal(blob(b),e.blob,'WORKTREE_INDEX_DRIFT '+p);
  if(Object.hasOwn(expected,p)){
   assert.ok(digestPattern.test(expected[p].sha256),'INVALID_DIGEST '+p);
   assert.equal(e.mode,expected[p].mode,'TRACKED_MODE_DRIFT '+p);
   assert.equal(sha(b),expected[p].sha256,'TRACKED_BYTES_DRIFT '+p);
  }
 }
 return Object.keys(index).length;
}
function filesUnder(cwd,dir){
 const out=[];for(const f of readdirSync(join(cwd,dir),{withFileTypes:true})){
  const p=dir+'/'+f.name;assert.ok(!f.isSymbolicLink(),'BUILD_SYMLINK '+p);
  if(f.isDirectory())out.push(...filesUnder(cwd,p));else{assert.ok(f.isFile(),'BUILD_NONFILE '+p);out.push(p);}
 }return out;
}
export function verifyBuild(cwd,archived,override){
 assert.ok(lstatSync(join(cwd,'dist')).isDirectory(),'BUILD_DIRECTORY_REQUIRED');
 const outputs=Object.fromEntries(Object.entries(archived).filter(([p])=>p.startsWith('dist/')));
 assert.equal(Object.keys(outputs).length,112,'ARCHIVE_OUTPUT_COUNT');
 assert.deepEqual(filesUnder(cwd,'dist').sort(),Object.keys(outputs).sort(),'BUILD_INVENTORY_DRIFT');
 assert.deepEqual(Object.keys(override),['dist/11-production/ai-generation-mock.d.ts'],'BUILD_EXCEPTIONS');
 const p=Object.keys(override)[0];assert.equal(override[p].archivedSha256,outputs[p]);
 for(const [name,d] of Object.entries(outputs)){
  assert.equal(sha(readRegular(cwd,name)),override[name]?.rebuiltSha256??d,'BUILD_BYTES_DRIFT '+name);
 }
 return {outputs:112,archiveIdentical:111,documentedDeclarationDifference:1};
}
export function verifyRepository(cwd=root,{build=false}={}){
 cwd=resolve(cwd);assert.equal(resolve(git(cwd,['rev-parse','--show-toplevel']).trim()),cwd,'REPOSITORY_ROOT_REQUIRED');
 const raw=readRegular(cwd,archivePath),archive=JSON.parse(raw);assert.equal(sha(raw),'7a9b1862d9f7766eaed3ec1c2887bea0cc486425072d0c45fdc84800524c917c','ARCHIVE_MANIFEST_CHANGED');
 const m=JSON.parse(readRegular(cwd,manifestPath));assert.equal(m.format,'tidcs-mig07-repository-baseline-v1');assert.equal(m.importedCommit,'443387af33f7807af38ceeac498a51153857e060');
 assert.equal(archive.formalAcceptance,'BLOCKED');assert.equal(archive.formalGatesPassed,0);assert.equal(archive.publicationBlocked,true);
 for(const k of ['actualAVAttachment','releaseReady','providerAuthorized','hostAcceptance','nativeCombinedAcceptance'])assert.equal(archive[k],false,'AUTHORITY_DRIFT');
 const source=archive.files;assert.equal(Object.keys(source).length,765);
 const dist=Object.keys(source).filter(p=>p.startsWith('dist/'));assert.equal(dist.length,112);
 assert.deepEqual(Object.keys(m.archiveOverrides).sort(),['.gitignore','README.md','package.json'],'SOURCE_EXCEPTIONS');
 for(const [p,old] of Object.entries(source)){
  if(p.startsWith('dist/')){assert.ok(!Object.hasOwn(m.files,p),'GENERATED_OUTPUT_TRACKED');continue;}
  const next=m.files[p];assert.ok(next,'INHERITED_FILE_MISSING '+p);
  if(Object.hasOwn(m.archiveOverrides,p)){
   const diff=m.archiveOverrides[p];assert.equal(diff.archivedSha256,old);assert.equal(diff.repositorySha256,next.sha256);assert.ok(diff.reason);
  }else assert.equal(next.sha256,old,'INHERITED_SOURCE_CHANGED '+p);
 }
 assert.equal(m.files[archivePath].sha256,sha(raw));
 const gate=readRegular(cwd,'evidence/P4C-GATE-REGISTER.json');assert.equal(sha(gate),'50ea67ae727cf62e620c64a89e02b91d73182cb7faa6fc475abab060488ba422');
 const gates=JSON.parse(gate).gates;assert.equal(gates.length,227);assert.equal(gates.filter(g=>g.status==='REVIEW_REQUIRED').length,206);assert.equal(gates.filter(g=>g.status==='BLOCKED').length,21);
 const n=verifyTracked(cwd,m.files,[manifestPath]);
 const result={status:'PASS_REPOSITORY_BASELINE',trackedFiles:n,archiveSourceFiles:654,excludedGeneratedFiles:112,formalAcceptance:'BLOCKED',formalGatesPassed:0,publicationBlocked:true,releaseReady:false,providerAuthorized:false,hostAcceptance:false,actualAVAttachment:false,build:build?verifyBuild(cwd,source,m.buildOverrides):'NOT_REQUESTED'};
 return result;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 assert.ok(process.argv.length<=3&&(!process.argv[2]||process.argv[2]==='--build'),'USAGE: node scripts/mig07/verify.mjs [--build]');
 console.log(JSON.stringify(verifyRepository(root,{build:process.argv[2]==='--build'}),null,2));
}
