/** RC3B initial gateway + explicit server library. Apply only on the accepted local RC3A host. */
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,realpath,readdir,access} from 'node:fs/promises';
import {join,dirname,basename,relative,isAbsolute,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {buildStudio,bundleSource,bundlePath,studioRoute} from './prepare-host-studio.mjs';
import {studioPolicy,configPath} from './rc2-csp.mjs';
const root=new URL('../',import.meta.url);
const baseline='050d269a414fd70acb62f992273234fe847c555b';
const migrationHash='873bbdc4feb9e34c0354bd7aec2877584869cd2b408bc0045f6992ece7014c80';
const sha=x=>createHash('sha256').update(x).digest('hex');
const replace=(s,a,b)=>{assert.equal(s.split(a).length,2,'Unexpected anchor: '+a);return s.replace(a,b);};
const source=p=>readFile(new URL(p,root),'utf8');
export const gatewayPath=studioRoute.replace('studio/[[...asset]]/route.ts','projects-api/[[...parts]]/route.ts');
const entryPath=studioRoute.replace('studio/[[...asset]]/route.ts','page.tsx');
const library=`<details id="server-library" hidden><summary>Server projects <span>RC3B</span></summary><div class="section-body"><p class="hint">Local rehearsal only. Explicit saves of text and vector concepts; images and QR destinations remain local.</p><label for="server-title">Project title</label><input id="server-title" type="text" maxlength="120"><div class="layer-tools"><button id="server-create" type="button">Create server project</button><button id="server-save" type="button">Save revision</button><button id="server-detach" type="button">Detach</button></div><label for="server-projects">My server projects</label><select id="server-projects"></select><div class="layer-tools"><button id="server-refresh" type="button">Refresh list</button><button id="server-open" type="button">Open</button><button id="server-history" type="button">History</button></div><label for="server-revisions">Historical revisions</label><select id="server-revisions"></select><button id="server-recover" type="button">Load historical revision</button><p class="hint" id="server-status" role="status" aria-live="polite">Select Refresh list or create a project. Publication blocked.</p></div></details>`;
export async function enhancedBundle(){
 const original=await buildStudio();const originalHash=sha(bundleSource(original));assert.equal(originalHash,'abc4c6ae9a029572e75df3ae418e4b66dc249e39e368260b72a4f57887e89982');
 const {assets}=original;
 const update=(key,fn)=>{assets[key].data=Buffer.from(fn(Buffer.from(assets[key].data,'base64').toString('utf8'))).toString('base64');};
 const add=(key,code)=>{assert.ok(!Object.hasOwn(assets,key));assets[key]={type:'text/javascript; charset=utf-8',data:Buffer.from(code).toString('base64')};};
 const contract=await source('dist/09-integration/project-contract.js');assert.equal(contract.split('export function parseProjectCommand').length,2);
 add('preview/project-validation.mjs',contract.split('export function parseProjectCommand')[0]);
 add('preview/project-library.mjs',await source('integration/host-project-library/project-library.mjs'));
 update('preview/app.mjs',s=>`import {initProjectLibrary} from './project-library.mjs';\nimport {parseComposition} from './project-validation.mjs';\n`+s+`\ninitProjectLibrary({read:()=>doc,load:loadComposition,slot:sessionKey,validate:parseComposition,flush:async()=>{await saveNow();return $('save-status').textContent==='Saved locally';}});\n`);
 update('preview/style.css',s=>s+'\n#server-library[hidden]{display:none!important}#server-library .layer-tools{flex-wrap:wrap}#server-title,#server-projects,#server-revisions{width:100%;max-width:100%;box-sizing:border-box}\n');
 original.html=replace(original.html,'data-tidcs-scope="__TIDCS_ACTOR_SCOPE__"','data-tidcs-scope="__TIDCS_ACTOR_SCOPE__" data-tidcs-projects="off"');
 original.html=replace(original.html,'<details open><summary>Product family',library+'<details open><summary>Product family');
 original.html=replace(original.html,'Institutional design studio · v1.0.0-RC2 · local host concepts','Institutional design studio · RC3B · local rehearsal');
 return original;
}
export function configPatch(s){return replace(s,JSON.stringify(studioPolicy),`(process.env.TIDCS_PROJECTS_WEB_ENABLED === 'true' ? ${JSON.stringify(studioPolicy.replace("connect-src 'none'","connect-src 'self'"))} : ${JSON.stringify(studioPolicy)})`);}
export function routePatch(s){return replace(s,'{ html: studioHtml, assets: studioAssets }',`{ html: process.env.TIDCS_PROJECTS_WEB_ENABLED === 'true' ? studioHtml.replace('data-tidcs-projects="off"','data-tidcs-projects="on"') : studioHtml, assets: studioAssets }`);}
export function entryPatch(s){return replace(s,'<p>Studio projects remain on this browser, separated by account namespace. Use portable backup to transfer earlier local projects. No server-side project persistence or publication is enabled.</p>',`<p>{process.env.TIDCS_PROJECTS_WEB_ENABLED === 'true' ? 'Local rehearsal: the server project library supports explicit saves of text and vector concepts. Images and QR destinations remain local. Publication is blocked.' : 'Studio projects remain on this browser, separated by account namespace. Use portable backup to transfer earlier local projects. No server-side project persistence or publication is enabled.'}</p>`);}
export async function apply(host){
 host=await realpath(host);assert.equal(basename(host).toLowerCase(),'tidcs-host-rc3');
 async function existing(p){const f=await realpath(join(host,p)),r=relative(host,f);assert.ok(r&&!r.startsWith('..')&&!isAbsolute(r));return readFile(f);}
 const manifest=JSON.parse(await existing('TIDCS-RC3A-OVERLAY.json'));assert.equal(manifest.baseline,baseline);assert.equal(manifest.mode,'LOCAL_PROJECT_API_OVERLAY');assert.equal(manifest.publicationBlocked,true);assert.equal(manifest.releaseReady,false);assert.equal(manifest.files.length,15);
 for(const f of manifest.files)assert.equal(sha(await existing(f.path)),f.sha256,'RC3A drift: '+f.path);
 const migration=await existing('apps/api/drizzle/0174_tidcs_projects.sql');assert.equal(sha(migration),migrationHash);const journal=JSON.parse(await existing('apps/api/drizzle/meta/_journal.json'));assert.equal(journal.entries.length,175);assert.equal(journal.entries.at(-1).tag,'0174_tidcs_projects');
 const receipts=(await readdir(host)).filter(p=>/^TIDCS-RC3A-DB-\d+\.json$/.test(p));let match=false;for(const p of receipts){const d=JSON.parse(await existing(p));if(d.status==='PASS'&&d.baseline===baseline&&d.applied===175&&d.migrationSha256===migrationHash&&d.publicationBlocked===true&&d.releaseReady===false)match=true;}assert.ok(match,'RC3A DB acceptance receipt missing');
 const generated=await enhancedBundle();const edits=new Map([[bundlePath,bundleSource(generated)],[studioRoute,routePatch((await existing(studioRoute)).toString('utf8'))],[configPath,configPatch((await existing(configPath)).toString('utf8'))],[entryPath,entryPatch((await existing(entryPath)).toString('utf8'))]]);
 const newFiles=new Map([[gatewayPath,await source('integration/host-project-library/route.ts')],[gatewayPath.replace('route.ts','gateway-policy.ts'),await source('integration/host-project-library/gateway-policy.ts')]]);
 for(const p of [...newFiles.keys(),'TIDCS-RC3B-OVERLAY.json','TIDCS-RC3A-PRESERVED']){try{await access(join(host,p));throw Error('Target exists: '+p);}catch(e){if(e.code!=='ENOENT')throw e;}}
 const backup=join(host,'TIDCS-RC3A-PRESERVED');await mkdir(backup);
 const files=[];for(const [p,s] of edits){const original=await existing(p);const copy=join(backup,p);await mkdir(dirname(copy),{recursive:true});await writeFile(copy,original,{flag:'wx'});files.push({path:p,sourceSha256:sha(original),sha256:sha(s)});}
 for(const [p,s] of newFiles)files.push({path:p,sha256:sha(s)});
 try{for(const [p,s] of edits)await writeFile(join(host,p),s);for(const [p,s] of newFiles){await mkdir(dirname(join(host,p)),{recursive:true});await writeFile(join(host,p),s,{flag:'wx'});}}catch(e){throw Error('Partial overlay; original changed files retained in TIDCS-RC3A-PRESERVED. Do not rerun blindly. '+e.message);}
 const receipt={status:'PATCH_APPLIED',baseline,version:'1.0.0-rc.3-b.1',mode:'LOCAL_PROJECT_LIBRARY_OVERLAY',files,browserAssets:Object.keys(generated.assets).length,migrationSha256:migrationHash,publicationBlocked:true,releaseReady:false,featureFlag:'TIDCS_PROJECTS_WEB_ENABLED'};await writeFile(join(host,'TIDCS-RC3B-OVERLAY.json'),JSON.stringify(receipt,null,2),{flag:'wx'});return receipt;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{assert.equal(process.argv.length,3,'Usage: node scripts/prepare-rc3b.mjs RC3_HOST');console.log(JSON.stringify(await apply(process.argv[2]),null,2));}catch(e){console.error('RC3B overlay blocked: '+e.message);process.exitCode=1;}}
