/** Recover the exact previous runner's retained build, without deleting either build. */
import assert from 'node:assert/strict';
import {realpath,lstat,rename} from 'node:fs/promises';
import {join,basename,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {verifyH1B} from './prepare-rc3h1b.mjs';
import {portFree} from './rc3h1c-studio-process.mjs';
async function directory(path){try{const s=await lstat(path);assert.ok(s.isDirectory()&&!s.isSymbolicLink(),'Not a plain build directory: '+path);return true;}catch(e){if(e.code==='ENOENT')return false;throw e;}}
export async function restoreRetainedBuild(web,port,{free=portFree,stamp=Date.now}={}){
 const build=join(web,'.next'),saved=join(web,'.next-tidcs-h1c-restore');
 assert.ok(await free(port),'Previous rehearsal port is still occupied. Stop only the previous isolated Next server; do not restore while it is running.');
 if(!await directory(saved))return {restored:false};
 const failed=join(web,'.next-tidcs-h1c-failed-'+stamp());
 const exists=await directory(build);if(exists){assert.ok(!await directory(failed),'Failed build preservation path already exists');await rename(build,failed);}
 try{await rename(saved,build);}catch(e){if(exists)await rename(failed,build);throw e;}
 return {restored:true,preserved:exists?failed:null};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{
 assert.equal(process.argv.length,4);assert.equal(process.argv[3],'--restore-after-port-56819-stopped');
 const root=await realpath(process.argv[2]);assert.equal(basename(root).toLowerCase(),'tidcs-host-rc3');await verifyH1B(root);
 const web=await realpath(join(root,'apps/web'));assert.equal(web,join(root,'apps/web'),'Unexpected host web path');
 const result=await restoreRetainedBuild(web,56819);console.log(result.restored?'PASS: original build restored; failed candidate preserved at '+(result.preserved??'(no candidate directory)'):'PASS: no retained build backup; existing build untouched');
}catch(e){console.error('H1C build recovery blocked:',e.message);process.exitCode=1;}}
