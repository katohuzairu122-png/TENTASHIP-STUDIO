/** RC3A: preserve verified RC2; clone the pinned archive locally, never copy credentials or node_modules. */
import assert from 'node:assert/strict';
import {readFile,writeFile,realpath,mkdir,copyFile,lstat} from 'node:fs/promises';
import {resolve,join,dirname,basename,relative,isAbsolute} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {rehearse} from './rehearse-host.mjs';
import {verifyRc2} from './verify-rc2.mjs';
import {baseline} from './prepare-host-draft.mjs';
const root=new URL('../',import.meta.url);const sha=b=>createHash('sha256').update(b).digest('hex');
const inside=(root,p)=>{const r=relative(root,p);return r&&!r.startsWith('..')&&!isAbsolute(r);};
export function insertOnce(source,anchor,replacement){assert.equal(source.split(anchor).length,2,'Host source anchor drift');return source.replace(anchor,replacement);}
export const addedFiles={
 'apps/api/src/db/schema/tidcs-projects.ts':'integration/host-projects/schema.ts',
 'apps/api/src/tidcs/projects.routes.ts':'integration/host-projects/routes.ts',
 'apps/api/src/tidcs/project-contract.ts':'src/09-integration/project-contract.ts',
 'apps/api/test/integration/tidcs-projects.integration.test.ts':'integration/host-projects/projects.integration.test.ts',
};
export function patchApiIndex(source){return insertOnce(insertOnce(source,"import { platformNetworkModerationRoutes } from './platform/network-moderation.routes';","import { platformNetworkModerationRoutes } from './platform/network-moderation.routes';\nimport { platformTidcsProjectRoutes } from './tidcs/projects.routes';"),"api.route('/platform/network-moderation', platformNetworkModerationRoutes);","api.route('/platform/network-moderation', platformNetworkModerationRoutes);\napi.route('/platform/tidcs/projects', platformTidcsProjectRoutes);");}
export async function prepareRc3(base,rc2,out){
 base=await realpath(base);rc2=await realpath(rc2);out=resolve(out);assert.equal(basename(out).toLowerCase(),'tidcs-host-rc3');assert.ok(out!==rc2&&!inside(rc2,out)&&!inside(out,rc2));await verifyRc2(rc2);
 await rehearse(base,out);const dest=await realpath(out);const rc2Manifest=JSON.parse(await readFile(join(rc2,'TIDCS-RC2-OVERLAY.json'),'utf8'));const files=[];
 async function target(p){const t=join(dest,p);await mkdir(dirname(t),{recursive:true});assert.ok(inside(dest,await realpath(dirname(t))));return t;}
 for(const f of rc2Manifest.files){const from=await realpath(join(rc2,f.path));assert.ok(inside(rc2,from));assert.equal(sha(await readFile(from)),f.resultSha256);const to=await target(f.path);await copyFile(from,to);files.push({path:f.path,sha256:sha(await readFile(to)),origin:'RC2'});}
 for(const [p,source] of Object.entries(addedFiles)){const t=await target(p);try{await lstat(t);throw Error('Target already exists: '+p);}catch(e){if(e.code!=='ENOENT')throw e;}const content=await readFile(new URL(source,root));await writeFile(t,content,{flag:'wx'});files.push({path:p,sha256:sha(content),origin:'RC3A'});}
 for(const [p,patch] of [['apps/api/src/index.ts',patchApiIndex],['apps/api/src/db/schema/index.ts',s=>{assert.ok(!s.includes("'./tidcs-projects'"));return s.trimEnd()+"\n\nexport * from './tidcs-projects';\n";}],['apps/api/src/config/env.ts',s=>insertOnce(s,'export interface Bindings {',"export interface Bindings {\n  /** RC3A local-only concept storage; no deployment activation. */\n  TIDCS_PROJECTS_API_ENABLED?: string | undefined;")]]){const t=await target(p);const before=await readFile(t,'utf8');const content=patch(before.replaceAll('\r\n','\n'));await writeFile(t,content);files.push({path:p,sha256:sha(content),origin:'RC3A',sourceSha256:sha(before)});}
 const receipt={version:'1.0.0-rc.3-a',baseline,mode:'LOCAL_PROJECT_API_OVERLAY',publicationBlocked:true,releaseReady:false,files,featureFlag:'TIDCS_PROJECTS_API_ENABLED',migration:'NOT_GENERATED'};await writeFile(join(dest,'TIDCS-RC3A-OVERLAY.json'),JSON.stringify(receipt,null,2),{flag:'wx'});return receipt;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{assert.equal(process.argv.length,5,'Usage: node scripts/rehearse-rc3.mjs CLEAN_BASELINE ACCEPTED_RC2_HOST NEW_TIDCS-HOST-RC3');console.log(JSON.stringify(await prepareRc3(...process.argv.slice(2)),null,2));}catch(e){console.error('RC3A overlay blocked: '+e.message);process.exitCode=1;}}
