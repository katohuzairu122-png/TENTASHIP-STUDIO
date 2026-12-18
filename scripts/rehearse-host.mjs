/** Local-only host rehearsal: read pinned committed source; create a separate copy, never push, fetch, deploy or migrate. */
import {readFile,writeFile,mkdir,realpath,copyFile,stat,rm,mkdtemp,open} from 'node:fs/promises';
import {resolve,join,dirname,relative,isAbsolute} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {baseline,prepare,composerPath,publisherPagePath,contractPath,institutionalPagePath} from './prepare-host-draft.mjs';
const inside=(root,p)=>{const rel=relative(root,p);return rel===''||(!rel.startsWith('..')&&!isAbsolute(rel));};
const sha=v=>createHash('sha256').update(v).digest('hex');
const expected=new Set([composerPath,publisherPagePath,contractPath,institutionalPagePath]);
export async function validateOverlay(overlay,manifest){
 if(manifest.baseline!==baseline||manifest.mode!=='LOCAL_OVERLAY_ONLY'||manifest.publicationBlocked!==true||manifest.featureFlag!=='TIDCS_DRAFT_HANDOFF_WEB_ENABLED'||!Array.isArray(manifest.files)||manifest.files.length!==expected.size)throw Error('Invalid overlay manifest');
 const paths=new Set();for(const f of manifest.files){if(!expected.has(f.path)||paths.has(f.path))throw Error('Unexpected overlay file');paths.add(f.path);const p=join(overlay,f.path);if(!inside(await realpath(overlay),await realpath(p))||sha(await readFile(p))!==f.resultSha256)throw Error('Overlay integrity mismatch');}
}
export async function rehearse(host,destination,{typecheck=false}={}){
 host=await realpath(host);destination=resolve(destination);const parent=await realpath(dirname(destination));destination=join(parent,relative(dirname(destination),destination));
 if(inside(host,destination)||inside(destination,host))throw Error('Destination must be separate from the host checkout');
 const git=(...args)=>execFileSync('git',['-C',host,...args],{encoding:'utf8'}).trim();
 if(await realpath(git('rev-parse','--show-toplevel'))!==host)throw Error('Specify the host repository root');
 if(git('rev-parse','HEAD')!==baseline)throw Error('Host revision differs from inspected baseline; reconcile first');
 if(git('status','--porcelain')!=='')throw Error('Host checkout has uncommitted files; use a clean checkout');
 const temp=await mkdtemp(join(tmpdir(),'tidcs-host-rehearsal-'));let report={version:'1.0.0-rc.1',baseline,mode:'ISOLATED_LOCAL_HOST_COPY',publicationBlocked:true,releaseReady:false,overlay:'NOT_RUN',hostTypecheck:'NOT_RUN',hostBuild:'NOT_RUN',databaseRehearsal:'NOT_RUN'};
 try{
  const overlay=join(temp,'overlay');const manifest=await prepare(host,overlay);await validateOverlay(overlay,manifest);
  await mkdir(destination,{recursive:false});const archive=join(temp,'host.tar');
  execFileSync('git',['-C',host,'archive','--format=tar',`--output=${archive}`,baseline],{stdio:'inherit'});
  const archiveHandle=await open(archive,'r');
  try{execFileSync('tar',['-xf','-'],{cwd:destination,stdio:[archiveHandle.fd,'inherit','inherit']});}finally{await archiveHandle.close();}
  for(const f of manifest.files){const target=join(destination,f.path);if(f.sourceSha256){if(sha((await readFile(target,'utf8')).replaceAll('\r\n','\n'))!==f.sourceSha256)throw Error('Archived source mismatch');}else{try{await stat(target);throw Error('New overlay target already exists');}catch(e){if(e.code!=='ENOENT')throw e;}}
   await mkdir(dirname(target),{recursive:true});if(!inside(await realpath(destination),await realpath(dirname(target))))throw Error('Overlay target escaped host copy');if(f.sourceSha256&&!inside(await realpath(destination),await realpath(target)))throw Error('Overlay file escaped host copy');await copyFile(join(overlay,f.path),target);
  }
  report.overlay='PASS';report.files=manifest.files;await writeFile(join(destination,'TIDCS-OVERLAY.json'),JSON.stringify(manifest,null,2));
  if(typecheck){const run=args=>spawnSync('pnpm',args,{cwd:destination,stdio:'inherit',shell:process.platform==='win32'});const install=run(['install','--offline','--frozen-lockfile','--ignore-scripts']);if(install.status!==0)throw Error('Offline host dependency installation failed; no network fallback attempted');const result=run(['--filter','@echo-grid-feedback/web','typecheck']);report.hostTypecheck=result.status===0?'PASS':'FAIL';if(result.status!==0)throw Error('Host web typecheck failed');}
  if(git('status','--porcelain')!==''||git('rev-parse','HEAD')!==baseline)throw Error('Original host changed during rehearsal');
  return report;
 }catch(e){report.error=String(e.message??e);throw Object.assign(Error(report.error),{report});}
 finally{await rm(temp,{recursive:true,force:true});}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{const [host,out,mode]=process.argv.slice(2);if(!host||!out||(mode!==undefined&&mode!=='--typecheck')||process.argv.length>5)throw Error('Usage: node scripts/rehearse-host.mjs CLEAN_HOST_CHECKOUT NEW_LOCAL_COPY [--typecheck]');console.log(JSON.stringify(await rehearse(host,out,{typecheck:mode==='--typecheck'}),null,2));}catch(e){console.error(JSON.stringify(e.report??{error:e.message,releaseReady:false},null,2));process.exitCode=1;}}
