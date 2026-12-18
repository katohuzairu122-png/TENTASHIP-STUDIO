/** Recover an interrupted H1C native overlay without rebasing any accepted hash.
 * Only the explicitly stopped, isolated RC3 host is eligible. Preserve all
 * observed bytes, the original backup directory and any known gateway files. */
import assert from 'node:assert/strict';
import {readFile,writeFile,realpath,lstat,readdir,mkdtemp,rename,unlink} from 'node:fs/promises';
import {join,dirname,basename,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {randomUUID} from 'node:crypto';
import {sha,inside,baseline} from './prepare-rc3c23.mjs';
import {configPath} from './rc2-csp.mjs';
import {manifest,buildNarrationBundle,verifyH1B} from './prepare-rc3h1b.mjs';
import {patchNarrationRoute,buildServerNarrationBundle} from './prepare-rc3h1c-studio.mjs';
import {reconstructConfig,driftClass,acceptedHash,sourceHash,reportedDrift} from './restore-rc3h1c-config.mjs';
import {portFree} from './rc3h1c-studio-process.mjs';
const pub='apps/web/src/app/platform/network-moderation/publishing/tidcs/';
export const routePath=pub+'narration/[[...asset]]/route.ts';
export const bundlePath=pub+'narration/[[...asset]]/narration-bundle.ts';
export const gatewayRoot=pub+'narration-api';
export const backupRoot='TIDCS-RC3H1C-STUDIO-RESTORE';
const gatewayLeaf='[[...parts]]', knownPorts=[56819,52081];
const pkg=p=>readFile(new URL('../'+p,import.meta.url));
async function checked(root,rel,kind,{optional=false}={}){
 const p=join(root,rel);let info;
 try{info=await lstat(p);}catch(e){if(optional&&e.code==='ENOENT')return null;throw e;}
 assert.ok(!info.isSymbolicLink()&&(kind==='dir'?info.isDirectory():info.isFile()),'Unexpected path type: '+rel);
 const full=await realpath(p);assert.ok(inside(root,full)&&full===p,'Redirected path: '+rel);return p;
}
async function read(root,rel){return readFile(await checked(root,rel,'file'));}
async function json(root,rel){return JSON.parse(await read(root,rel));}
async function absent(root,rel){try{await lstat(join(root,rel));throw Error('Path already exists: '+rel);}catch(e){if(e.code!=='ENOENT')throw e;}}
async function replaceExact(path,prior,next){
 const tmp=join(dirname(path),'.tidcs-native-'+randomUUID()+'.tmp');
 try{await writeFile(tmp,next,{flag:'wx'});assert.ok((await readFile(path)).equals(prior),'Concurrent file change: '+basename(path));await rename(tmp,path);}
 finally{await unlink(tmp).catch(e=>{if(e.code!=='ENOENT')throw e;});}
}
export async function acceptedNativeFiles(){
 const route=await pkg('integration/host-narration/route.ts');
 const bundle=Buffer.from('export const narrationBundle = '+JSON.stringify(await buildNarrationBundle())+';\n');
 return [{path:routePath,name:'route.ts',original:route,candidate:Buffer.from(patchNarrationRoute(route.toString()))},{path:bundlePath,name:'narration-bundle.ts',original:bundle,candidate:Buffer.concat([bundle,Buffer.from('\nexport const serverNarrationBundle = '+JSON.stringify(await buildServerNarrationBundle())+';\n')])}];
}
async function inspectDirectory(root,rel,allowed){
 const dir=await checked(root,rel,'dir',{optional:true});if(!dir)return null;
 const names=(await readdir(dir)).sort();for(const name of names){assert.ok(allowed.has(name),'Unexpected retained file: '+rel+'/'+name);const bytes=await read(root,rel+'/'+name);assert.ok(bytes.equals(allowed.get(name)),'Unrecognized retained bytes: '+rel+'/'+name);}return names;
}
async function inspectGateway(root,allowed){
 const dir=await checked(root,gatewayRoot,'dir',{optional:true});if(!dir)return null;
 const names=await readdir(dir);assert.ok(names.every(x=>x===gatewayLeaf),'Unexpected gateway directory contents');
 return names.length?{leaf:await inspectDirectory(root,gatewayRoot+'/'+gatewayLeaf,allowed)}:{leaf:null};
}
export async function assertNoNativeResidue(host){
 const root=await realpath(host);assert.equal(basename(root).toLowerCase(),'tidcs-host-rc3');
 await absent(root,backupRoot);await absent(root,gatewayRoot);await absent(root,'apps/web/.next-tidcs-h1c-restore');
}
export async function recoverNativeOverlay(host,{verify=verifyH1B,free=portFree,expected=acceptedHash,original=sourceHash,reported=reportedDrift,ownerEvidence}={}){
 const root=await realpath(host);assert.equal(basename(root).toLowerCase(),'tidcs-host-rc3');
 for(const port of knownPorts)assert.ok(await free(port),'Previous rehearsal port still active: '+port);
 // Build recovery is independent; the source transaction never moves or deletes a build.
 const retainedBuild=!!await checked(root,'apps/web/.next-tidcs-h1c-restore','dir',{optional:true});
 ownerEvidence??=JSON.parse(await pkg('evidence/rc3b-owner-reported.json'));
 const source=await read(root,'TIDCS-RC3A-PRESERVED/'+configPath),rc3b=await json(root,'TIDCS-RC3B-OVERLAY.json');
 const config=reconstructConfig(source,rc3b,ownerEvidence,{expected,original});
 const files=await acceptedNativeFiles();const h1b=await json(root,manifest);
 assert.equal(h1b.mode,'LOCAL_NATIVE_NARRATION');assert.equal(h1b.baseline,baseline);assert.equal(h1b.publicationBlocked,true);assert.equal(h1b.releaseReady,false);
 for(const f of files){const rows=h1b.files.filter(x=>x.path===f.path);assert.equal(rows.length,1);assert.equal(rows[0].sha256,sha(f.original),'Retained H1B manifest differs from exact package: '+f.path);}
 files.push({path:configPath,name:'next.config.ts',original:config});
 for(const f of files){f.absolute=await checked(root,f.path,'file');f.current=await readFile(f.absolute);f.kind=f.path===configPath?driftClass(f.current,f.original,reported):f.current.equals(f.original)?'ALREADY_ACCEPTED':f.current.equals(f.candidate)?'EXACT_NATIVE_CANDIDATE':null;assert.ok(f.kind,'Unrecognized native source drift: '+f.path);}
 const allowedBackup=new Map(files.map(f=>[f.name,f.original]));
 const allowedGateway=new Map(await Promise.all(['route.ts','gateway-policy.ts'].map(async n=>[n,await pkg('integration/host-audio-library/'+n)])));
 // Legacy backup may contain only route/bundle, or be partially cleaned up.
 // Every present byte must be an exact accepted original. No arbitrary file removal.
 const backup=await inspectDirectory(root,backupRoot,allowedBackup),gateway=await inspectGateway(root,allowedGateway);
 const changed=files.filter(f=>!f.current.equals(f.original));
 if(backup===null&&gateway===null&&!changed.length){await verify(root);return {status:'PASS',kind:'ALREADY_ACCEPTED',retainedBuild};}
 // Candidate route/gateway without its restore record is not assumed to belong to us.
 if(backup===null&&(gateway!==null||changed.some(f=>f.path!==configPath)))throw Error('Native candidate present without its retained restore directory; no changes made');
 const hold=await mkdtemp(join(root,'TIDCS-RC3H1C-NATIVE-RECOVERED-'));
 for(const f of files)await writeFile(join(hold,f.name+'.observed'),f.current,{flag:'wx'});
 const evidence={status:'PRESERVED_BEFORE_RESTORE',baseline,publicationBlocked:true,releaseReady:false,files:files.map(f=>({path:f.path,observedSha256:sha(f.current),acceptedSha256:sha(f.original),kind:f.kind})),backupFiles:backup,gatewayFiles:gateway,retainedBuild};
 await writeFile(join(hold,'evidence.json'),JSON.stringify(evidence,null,2)+'\n',{flag:'wx'});
 const restored=[];let movedGateway=false,movedBackup=false;
 try{
  assert.deepEqual(await inspectDirectory(root,backupRoot,allowedBackup),backup,'Backup changed concurrently');assert.deepEqual(await inspectGateway(root,allowedGateway),gateway,'Gateway changed concurrently');
  for(const f of changed){await replaceExact(f.absolute,f.current,f.original);restored.push(f);}
  if(gateway!==null){assert.deepEqual(await inspectGateway(root,allowedGateway),gateway);await rename(join(root,gatewayRoot),join(hold,'candidate-gateway'));movedGateway=true;}
  for(const f of files)assert.ok((await read(root,f.path)).equals(f.original),'Restoration verification failed: '+f.path);
  // Full unmodified historical verification, before clearing the active backup marker.
  await verify(root);
  if(backup!==null){assert.deepEqual(await inspectDirectory(root,backupRoot,allowedBackup),backup);await rename(join(root,backupRoot),join(hold,'original-restore-backup'));movedBackup=true;}
  await writeFile(join(hold,'verified.json'),JSON.stringify({status:'PASS',publicationBlocked:true,releaseReady:false},null,2)+'\n',{flag:'wx'});
 }catch(e){
  const failures=[];const undo=async fn=>{try{await fn();}catch(x){failures.push(x);}};
  if(movedBackup)await undo(async()=>{await absent(root,backupRoot);await rename(join(hold,'original-restore-backup'),join(root,backupRoot));});
  if(movedGateway)await undo(async()=>{await absent(root,gatewayRoot);await rename(join(hold,'candidate-gateway'),join(root,gatewayRoot));});
  for(const f of restored.reverse())await undo(()=>replaceExact(f.absolute,f.original,f.current));
  if(failures.length)throw new AggregateError([e,...failures],'Recovery rollback incomplete; preserved evidence at '+hold);
  throw Error('Recovery rolled back; preserved evidence at '+hold,{cause:e});
 }
 return {status:'PASS',kind:'RECOVERED_NATIVE_OVERLAY',retainedBuild,preserved:hold,changed:changed.map(f=>f.path)};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{
 assert.equal(process.argv.length,4);assert.equal(process.argv[3],'--restore-stopped-isolated-host');
 const r=await recoverNativeOverlay(process.argv[2]);console.log('PASS: exact RC3B configuration and full H1B overlay verified '+JSON.stringify(r));
 if(r.retainedBuild){console.error('BUILD RECOVERY REQUIRED: retained .next backup; source recovery succeeded, do not start Studio runner yet.');process.exitCode=1;}
 else await assertNoNativeResidue(process.argv[2]);
}catch(e){console.error('NATIVE OVERLAY RECOVERY BLOCKED: '+e.message);if(e.cause)console.error('CHAIN: '+String(e.cause.message).slice(0,240));process.exitCode=1;}}
