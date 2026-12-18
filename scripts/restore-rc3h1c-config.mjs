/** Recover only the known RC3B next.config.ts drift in the isolated RC3 host.
 * No manifest edits. Preserve the observed file, and roll back if the full H1B chain fails. */
import assert from 'node:assert/strict';
import {readFile,writeFile,realpath,lstat,mkdtemp,rename,unlink} from 'node:fs/promises';
import {join,dirname,basename,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {randomUUID} from 'node:crypto';
import {sha,inside,baseline} from './prepare-rc3c23.mjs';
import {configPath} from './rc2-csp.mjs';
import {configPatch} from './prepare-rc3b.mjs';
import {patchNarrationConfig} from './rc3h1c-media-policy.mjs';
import {verifyH1B} from './prepare-rc3h1b.mjs';
export const acceptedHash='e0a70dc78028762843275974d66c4df632fe0a5c05a2ec3860b69bf951a9a886';
export const sourceHash='826f2439a73efbfd3982035e35df36634c1f31315843b5dd8bfd91e7ed4e714e';
export const reportedDrift='6857a9b4814978f9162ed02e2abe2ec7476c1d5723eb139c7120dfc40930d70b';
const backupPath='TIDCS-RC3A-PRESERVED/'+configPath;
const manifestPath='TIDCS-RC3B-OVERLAY.json';
export function reconstructConfig(source,m,ownerEvidence,{expected=acceptedHash,original=sourceHash}={}){
 assert.equal(m.baseline,baseline);assert.equal(m.status,'PATCH_APPLIED');assert.equal(m.mode,'LOCAL_PROJECT_LIBRARY_OVERLAY');assert.equal(m.publicationBlocked,true);assert.equal(m.releaseReady,false);
 assert.equal(ownerEvidence.baseline,baseline);assert.equal(ownerEvidence.status,'PASS');assert.equal(ownerEvidence.publicationBlocked,true);assert.equal(ownerEvidence.releaseReady,false);
 const rows=m.files.filter(f=>f.path===configPath),owner=ownerEvidence.hostFiles.filter(f=>f.path===configPath);assert.equal(rows.length,1);assert.equal(owner.length,1);assert.equal(rows[0].sourceSha256,original);assert.equal(rows[0].sha256,expected);assert.equal(owner[0].sha256,expected);
 assert.equal(sha(source),original,'RC3A preserved config hash mismatch');const next=Buffer.from(configPatch(source.toString('utf8')));assert.equal(sha(next),expected,'Reconstruction did not match accepted RC3B hash');return next;
}
export function driftClass(current,accepted,reported=reportedDrift){
 if(current.equals(accepted))return 'ALREADY_ACCEPTED';
 if(sha(current)===reported)return 'REPORTED_EXACT_DRIFT';
 if(current.equals(Buffer.from(patchNarrationConfig(accepted.toString('utf8')))))return 'EXACT_TEMPORARY_MEDIA_OVERLAY';
 if(current.toString('utf8').replaceAll('\r\n','\n')===accepted.toString('utf8').replaceAll('\r\n','\n'))return 'LINE_ENDING_ONLY';
 throw Error('Unrecognized config drift; no changes made. Current SHA-256: '+sha(current));
}
async function regular(root,p){const path=join(root,p),info=await lstat(path);assert.ok(info.isFile()&&!info.isSymbolicLink(),'Expected regular file: '+p);const full=await realpath(path);assert.ok(inside(root,full),'Path escapes isolated host: '+p);assert.equal(full,path,'Unexpected redirected path: '+p);return full;}
async function replaceExact(path,prior,next){
 const tmp=join(dirname(path),'.tidcs-config-'+randomUUID()+'.tmp');
 try{await writeFile(tmp,next,{flag:'wx'});assert.ok((await readFile(path)).equals(prior),'Config changed concurrently; refusing overwrite');await rename(tmp,path);}
 finally{await unlink(tmp).catch(e=>{if(e.code!=='ENOENT')throw e;});}
}
export async function restoreConfig(host,{verify=verifyH1B,expected=acceptedHash,original=sourceHash,reported=reportedDrift,ownerEvidence}={}){
 const root=await realpath(host);assert.equal(basename(root).toLowerCase(),'tidcs-host-rc3');
 try{await lstat(join(root,'TIDCS-RC3H1C-STUDIO-RESTORE'));throw Error('Unresolved native overlay backup exists; no changes made');}catch(e){if(e.code!=='ENOENT')throw e;}
 const path=await regular(root,configPath),source=await readFile(await regular(root,backupPath)),m=JSON.parse(await readFile(await regular(root,manifestPath),'utf8'));
 ownerEvidence??=JSON.parse(await readFile(new URL('../evidence/rc3b-owner-reported.json',import.meta.url),'utf8'));
 const accepted=reconstructConfig(source,m,ownerEvidence,{expected,original}),current=await readFile(path),kind=driftClass(current,accepted,reported);
 if(kind==='ALREADY_ACCEPTED'){await verify(root);return {status:'PASS',kind,sha256:expected};}
 const hold=await mkdtemp(join(root,'TIDCS-RC3H1C-CONFIG-DRIFT-'));await writeFile(join(hold,'next.config.observed.ts'),current,{flag:'wx'});
 const evidence={status:'PRESERVED_BEFORE_RESTORE',kind,observedSha256:sha(current),acceptedSha256:expected,publicationBlocked:true,releaseReady:false};await writeFile(join(hold,'evidence.json'),JSON.stringify(evidence,null,2)+'\n',{flag:'wx'});
 await replaceExact(path,current,accepted);
 try{assert.equal(sha(await readFile(path)),expected);await verify(root);}
 catch(e){try{await replaceExact(path,accepted,current);}catch(rollback){throw new AggregateError([e,rollback],'Full chain verification and rollback failed; observed config preserved at '+hold);}throw Error('Full H1B chain rejected restored config; observed config rolled back and preserved at '+hold,{cause:e});}
 return {status:'PASS',kind,sha256:expected,preserved:hold};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{assert.equal(process.argv.length,4);assert.equal(process.argv[3],'--restore-known-drift');const r=await restoreConfig(process.argv[2]);console.log('PASS: exact RC3B config and full H1B overlay verified '+JSON.stringify(r));}catch(e){console.error('CONFIG RECOVERY BLOCKED: '+e.message);if(e.cause)console.error('CHAIN: '+String(e.cause.message).slice(0,240));process.exitCode=1;}}
