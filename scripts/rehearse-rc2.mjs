/** Build a fresh local host copy. No network, install, migration or deploy. */
import {readFile,writeFile,mkdir,realpath,lstat} from 'node:fs/promises';
import {resolve,join,dirname,relative,isAbsolute,basename} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {rehearse,validateOverlay} from './rehearse-host.mjs';
import {baseline,institutionalPagePath} from './prepare-host-draft.mjs';
import {buildStudio,bundleSource,linkStudio,studioRoute,bundlePath} from './prepare-host-studio.mjs';
import {configPath,scopeStudioHeaders} from './rc2-csp.mjs';
export const corePath=studioRoute.replace(/route\.ts$/,'studio-response.ts');
const sha=x=>createHash('sha256').update(x).digest('hex');
const inside=(root,p)=>{const rel=relative(root,p);return rel!==''&&!rel.startsWith('..')&&!isAbsolute(rel);};
export async function extendHost(destination){
 const root=await realpath(destination);
 const manifest=JSON.parse(await readFile(join(root,'TIDCS-OVERLAY.json'),'utf8'));
 if(manifest.baseline!==baseline||manifest.mode!=='LOCAL_OVERLAY_ONLY'||manifest.files.length!==4)throw Error('Expected RC1 overlay');
 await validateOverlay(root,manifest);
 const bundle=await buildStudio();
 const entry=join(root,institutionalPagePath);const old=await readFile(entry,'utf8');
 const extras=[[studioRoute,await readFile(new URL('../integration/host-studio/route.ts',import.meta.url),'utf8')],[bundlePath,bundleSource(bundle)],[corePath,await readFile(new URL('../src/09-integration/studio-response.ts',import.meta.url),'utf8')]];
 for(const [p] of extras){try{await lstat(join(root,p));throw Error('RC2 target exists: '+p);}catch(e){if(e.code!=='ENOENT')throw e;}}
 const linked=linkStudio(old);
 const config=join(root,configPath);const configBefore=await readFile(config,'utf8');if(!inside(root,await realpath(config)))throw Error('Config escaped rehearsal');const configAfter=scopeStudioHeaders(configBefore);
 for(const [p,data] of extras){const target=join(root,p);await mkdir(dirname(target),{recursive:true});if(!inside(root,await realpath(dirname(target))))throw Error('Target escaped rehearsal');await writeFile(target,data,{flag:'wx'});}
 await writeFile(entry,linked);
 await writeFile(config,configAfter);
 const files=manifest.files.map(f=>f.path===institutionalPagePath?{...f,rc1Sha256:f.resultSha256,resultSha256:sha(linked)}:f).concat(extras.map(([path,data])=>({path,resultSha256:sha(data)})));
 files.push({path:configPath,sourceSha256:sha(configBefore),resultSha256:sha(configAfter)});
 const receipt={version:'1.0.0-rc.2',baseline,mode:'LOCAL_FULL_STUDIO_OVERLAY',publicationBlocked:true,releaseReady:false,featureFlags:['TIDCS_DRAFT_HANDOFF_WEB_ENABLED','TIDCS_STUDIO_WEB_ENABLED'],browserAssets:Object.keys(bundle.assets).length,files};
 await writeFile(join(root,'TIDCS-RC2-OVERLAY.json'),JSON.stringify(receipt,null,2),{flag:'wx'});return receipt;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{const [host,out]=process.argv.slice(2);if(process.argv.length!==4||basename(resolve(out)).toLowerCase()!=='tidcs-host-rc2')throw Error('Usage: node scripts/rehearse-rc2.mjs CLEAN_HOST_BASELINE NEW_TIDCS-HOST-RC2');await rehearse(host,out);console.log(JSON.stringify(await extendHost(out),null,2));}catch(e){console.error(JSON.stringify({status:'FAIL_OR_BLOCKED',error:e.message,releaseReady:false},null,2));process.exitCode=1;}}
