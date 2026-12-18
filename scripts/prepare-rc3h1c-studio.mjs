/** Temporary native overlay; preserve H1B manifest and exact accepted source. */
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,realpath,lstat,rmdir,unlink} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {buildNarrationBundle,narrationPath,verifyH1B} from './prepare-rc3h1b.mjs';
import {once,sha,inside} from './prepare-rc3c23.mjs';
import {configPath} from './rc2-csp.mjs';
import {patchNarrationConfig} from './rc3h1c-media-policy.mjs';
const pkg=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
const rootPath='apps/web/src/app/platform/network-moderation/publishing/tidcs/';
const route=rootPath+'narration/[[...asset]]/route.ts',bundle=route.replace('route.ts','narration-bundle.ts'),gateway=rootPath+'narration-api/[[...parts]]';
export async function buildServerNarrationBundle(){
 const b=await buildNarrationBundle();b.html=once(b.html,'<html lang="en">','<html lang="en" data-tidcs-scope="__TIDCS_ACTOR_SCOPE__">');
 b.html=once(b.html,'Your drafts and audio are not uploaded.','Audio stays local until you explicitly save it to private server custody.');
 b.html=once(b.html,'</section></div><p id="status"',`${await pkg('integration/host-audio-library/panel.html')}</section></div><p id="status"`);
 const js='preview/narration/narration.mjs';let code=Buffer.from(b.assets[js].data,'base64').toString();
 // Reopening the same file is a legitimate user action; resetting input after read allows another change event.
 code=once(code,"const p=parsePlan(json(await bytes('plan',128*1024)));","const p=parsePlan(json(await bytes('plan',128*1024)));$('plan').value='';");
 // Snapshot the verified inputs. An async file read or user edit cannot substitute another plan.
 code="import {initAudioLibrary} from './server-audio-library.mjs';\n"+code+`\ninitAudioLibrary({project:()=>source.kind==='project_snapshot'?source.projectId:null,async capture(){if(!verified||!verifiedWav||source.kind!=='project_snapshot')throw Error('Verify source-bound local audio first.');const check=epoch,p=current(),r=verified,wav=verifiedWav,purpose=$('purpose').value;const src=await bytes('custody-source',512*1024);if(check!==epoch||purpose!==$('purpose').value)throw Error('Plan changed. Retry.');await verifyReceipt(r,wav,p);return {project:p.source.projectId,receipt:r,wav,source:src,purpose,valid:()=>check===epoch&&purpose===$('purpose').value};}});\n`;
 b.assets[js].data=Buffer.from(code).toString('base64');const module='preview/narration/server-audio-library.mjs';b.assets[module]={type:'text/javascript; charset=utf-8',data:Buffer.from(await pkg(module)).toString('base64')};
 const css=b.assets['preview/narration/narration.css'];css.data=Buffer.from(Buffer.from(css.data,'base64').toString()+'\n#server-audio-library{margin-top:1.2rem}#server-audio-library pre{white-space:pre-wrap;overflow-wrap:anywhere}#server-audio-library select,#server-audio-library input,#server-audio-library audio{max-width:100%;box-sizing:border-box}#server-audio-library audio[hidden]{display:none}\n').toString('base64');return b;
}
export function patchNarrationRoute(s){
 s=once(s,"import { narrationBundle } from './narration-bundle';","import { narrationBundle, serverNarrationBundle } from './narration-bundle';\nimport { localApi } from '../../projects-api/[[...parts]]/gateway-policy';");
 s=once(s,'  return await serveStudio(request, (await params).asset, enabled, narrationBundle, async () => {',`  const serverEnabled = enabled && process.env.TIDCS_NARRATION_CUSTODY_WEB_ENABLED === 'true' && localApi(process.env.API_BASE_URL ?? '');
  const response = await serveStudio(request, (await params).asset, enabled, serverEnabled ? serverNarrationBundle : narrationBundle, async () => {`);
 return once(s,'  });\n } catch (error)',`  });
  if (serverEnabled && response.status === 200 && response.headers.get('Content-Type')?.startsWith('text/html')) {
   const csp = response.headers.get('Content-Security-Policy');
   if (!csp || !csp.includes("connect-src 'none'")) return studioUnavailable(503);
   response.headers.set('Content-Security-Policy', csp.replace("connect-src 'none'", "connect-src 'self'"));
  }
  return response;
 } catch (error)`);
}
export async function withNativeOverlay(host,fn){
 const root=await realpath(host);await verifyH1B(root);
 const beforeRoute=await readFile(join(root,route)),beforeBundle=await readFile(join(root,bundle)),beforeConfig=await readFile(join(root,configPath));
 const nextConfig=Buffer.from(patchNarrationConfig(beforeConfig.toString()));
 const nextRoute=Buffer.from(patchNarrationRoute(beforeRoute.toString())),nextBundle=Buffer.concat([beforeBundle,Buffer.from('\nexport const serverNarrationBundle = '+JSON.stringify(await buildServerNarrationBundle())+';\n')]);
 const dir=join(root,gateway);assert.ok(inside(root,await realpath(dirname(dirname(dir)))));try{await lstat(dirname(dir));throw Error('Existing narration API directory; refusing overwrite');}catch(e){if(e.code!=='ENOENT')throw e;}
 const gatewayFiles=['route.ts','gateway-policy.ts'];const source=await Promise.all(gatewayFiles.map(async f=>Buffer.from(await pkg('integration/host-audio-library/'+f))));
 // On-disk backup is preserved if restoration fails. Never overwrite concurrent edits.
 const backup=join(root,'TIDCS-RC3H1C-STUDIO-RESTORE');await mkdir(backup);await writeFile(join(backup,'route.ts'),beforeRoute,{flag:'wx'});await writeFile(join(backup,'narration-bundle.ts'),beforeBundle,{flag:'wx'});await writeFile(join(backup,'next.config.ts'),beforeConfig,{flag:'wx'});
 const changed=[];let created=false;try{await mkdir(dir,{recursive:true});created=true;for(let i=0;i<gatewayFiles.length;i++)await writeFile(join(dir,gatewayFiles[i]),source[i],{flag:'wx'});for(const [path,original,next] of [[route,beforeRoute,nextRoute],[bundle,beforeBundle,nextBundle],[configPath,beforeConfig,nextConfig]]){assert.equal(sha(await readFile(join(root,path))),sha(original));changed.push([path,original,next]);await writeFile(join(root,path),next);}return await fn();}
 finally{for(const [path,original,next] of changed.reverse()){const current=await readFile(join(root,path));assert.ok(current.equals(next)||current.equals(original),'Restore conflict: '+path+'; backup retained');await writeFile(join(root,path),original);}if(created){for(let i=0;i<gatewayFiles.length;i++){const path=join(dir,gatewayFiles[i]);try{assert.equal(sha(await readFile(path)),sha(source[i]),'Gateway restore conflict');await unlink(path);}catch(e){if(e.code!=='ENOENT')throw e;}}await rmdir(dir);await rmdir(dirname(dir));}await verifyH1B(root);await unlink(join(backup,'route.ts'));await unlink(join(backup,'narration-bundle.ts'));await unlink(join(backup,'next.config.ts'));await rmdir(backup);console.log('PASS: exact H1B native source restored');}
}
