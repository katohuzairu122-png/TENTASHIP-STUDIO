/** RC3C.2/3 additive local-only overlay. Preserve all RC3B files and migration bytes. */
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,realpath,readdir,lstat,copyFile} from 'node:fs/promises';
import {join,dirname,relative,isAbsolute,basename,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {verifyRc3b} from './verify-rc3b.mjs';
const pkg=new URL('../',import.meta.url);
export const sha=x=>createHash('sha256').update(x).digest('hex');
export const baseline='050d269a414fd70acb62f992273234fe847c555b';
export const manifestName='TIDCS-RC3C23-OVERLAY.json';
export function once(s,a,b){assert.equal(s.split(a).length,2,'Unexpected anchor: '+a);return s.replace(a,b);}
export function patchIndex(s){assert.ok(!s.includes("platformTidcsAssetRoutes"),"Asset router already mounted");return once(once(s,"import { platformTidcsProjectRoutes } from './tidcs/projects.routes';","import { platformTidcsProjectRoutes } from './tidcs/projects.routes';\nimport { platformTidcsAssetRoutes } from './tidcs/assets.routes';"),"api.route('/platform/tidcs/projects', platformTidcsProjectRoutes);","api.route('/platform/tidcs/projects', platformTidcsProjectRoutes);\napi.route('/platform/tidcs-assets', platformTidcsAssetRoutes);");}
export function patchEnv(s){assert.ok(!s.includes("TIDCS_ASSETS_API_ENABLED"),"Asset flag already present");return once(s,'  TIDCS_PROJECTS_API_ENABLED?: string | undefined;','  TIDCS_PROJECTS_API_ENABLED?: string | undefined;\n  /** RC3C disposable development only. No live binding provisioned. */\n  TIDCS_ASSETS_API_ENABLED?: string | undefined;\n  TIDCS_PRIVATE_INPUT_BUCKET?: R2Bucket | undefined;');}
export function patchSchema(s){assert.ok(!s.includes("'./tidcs-private-assets'"));return s.trimEnd()+"\n\nexport * from './tidcs-private-assets';\n";}
export async function walk(root,sub=''){const paths=[];for(const e of await readdir(join(root,sub),{withFileTypes:true})){const p=sub?sub+'/'+e.name:e.name;if(e.isDirectory())paths.push(...await walk(root,p));else if(e.isFile())paths.push(p);else throw Error('Unexpected symlink: '+p);}return paths.sort();}
export function inside(root,path){const r=relative(root,path);return r&&!r.startsWith('..')&&!isAbsolute(r);}
export async function read(root,p){const full=await realpath(join(root,p));assert.ok(inside(root,full),'Path escapes host');return readFile(full);}
export async function verifyOverlay(root){const m=JSON.parse(await read(root,manifestName));assert.equal(m.baseline,baseline);assert.equal(m.mode,'LOCAL_PRIVATE_ASSET_OVERLAY');assert.equal(m.publicationBlocked,true);assert.equal(m.releaseReady,false);for(const f of m.files){assert.equal(sha(await read(root,f.path)),f.sha256,'Host drift: '+f.path);if(f.sourceSha256)assert.equal(sha(await read(root,'TIDCS-RC3B-PRESERVED/'+f.path)),f.sourceSha256);}return m;}
export async function prepare(host){const root=await realpath(host);assert.equal(basename(root).toLowerCase(),'tidcs-host-rc3');await verifyRc3b(root);
 const paths={
 'apps/api/src/db/schema/tidcs-private-assets.ts':'integration/host-private-media/schema.ts',
 'apps/api/src/tidcs/assets.routes.ts':'integration/host-private-media/routes.ts',
 'apps/api/src/tidcs/registry.ts':'integration/host-private-media/registry.ts',
 'apps/api/src/tidcs/private-media-custody.ts':'src/08-persistence/private-media-custody.ts',
 'apps/api/src/tidcs/asset-contract.ts':'src/09-integration/asset-contract.ts',
 'apps/api/src/tidcs/r2-adapter.ts':'integration/host-private-media/r2-adapter.ts',
 'apps/api/src/tidcs/preflight-adapter.ts':'integration/host-private-media/preflight-adapter.ts',
 'apps/api/test/integration/tidcs-assets.integration.test.ts':'integration/host-private-media/assets.integration.test.ts',
 };
 const entries=[];for(const [p,source] of Object.entries(paths))entries.push({path:p,content:await readFile(new URL(source,pkg)),newFile:true});
 for(const [p,patch] of [['apps/api/src/index.ts',patchIndex],['apps/api/src/config/env.ts',patchEnv],['apps/api/src/db/schema/index.ts',patchSchema]]){const before=await read(root,p);entries.push({path:p,before,content:Buffer.from(patch(before.toString('utf8')))});}
 for(const e of entries){const t=join(root,e.path);assert.ok(inside(root,await realpath(dirname(t))));if(e.newFile){try{await lstat(t);throw Error('Target already exists: '+e.path);}catch(err){if(err.code!=='ENOENT')throw err;}}}
 for(const p of [manifestName,'TIDCS-RC3B-PRESERVED']){try{await lstat(join(root,p));throw Error('Already exists: '+p);}catch(e){if(e.code!=='ENOENT')throw e;}}
 const migrations=await walk(join(root,'apps/api/drizzle'));const prior=[];for(const p of migrations)prior.push({path:p,sha256:sha(await read(root,'apps/api/drizzle/'+p))});
 const previous=JSON.parse(await read(root,'TIDCS-RC3B-OVERLAY.json'));const expected=JSON.parse(await readFile(new URL('evidence/rc3b-owner-reported.json',pkg),'utf8'));const changed=new Set(entries.map(e=>e.path));
 await mkdir(join(root,'TIDCS-RC3B-PRESERVED'));const written=[];try{
 for(const e of entries.filter(e=>e.before)){const dest=join(root,'TIDCS-RC3B-PRESERVED',e.path);await mkdir(dirname(dest),{recursive:true});await writeFile(dest,e.before,{flag:'wx'});}
 for(const e of entries){await writeFile(join(root,e.path),e.content,e.newFile?{flag:'wx'}:undefined);written.push(e);}
 const m={status:'PATCH_APPLIED',version:'1.0.0-rc.3-c.2-3',baseline,mode:'LOCAL_PRIVATE_ASSET_OVERLAY',publicationBlocked:true,releaseReady:false,priorMigrationSha256:previous.migrationSha256,priorMigrations:prior,priorJournal:JSON.parse(await read(root,'apps/api/drizzle/meta/_journal.json')),files:[...expected.hostFiles.filter(f=>!changed.has(f.path)),...entries.map(e=>({path:e.path,sha256:sha(e.content),...(e.before?{sourceSha256:sha(e.before)}:{})}))]};await writeFile(join(root,manifestName),JSON.stringify(m,null,2),{flag:'wx'});return {...m,priorMigrations:prior.length};
 }catch(e){console.error('Overlay interrupted; original changed files preserved in TIDCS-RC3B-PRESERVED. Do not rerun blindly.');throw e;}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{assert.equal(process.argv.length,3,'Usage: prepare-rc3c23.mjs RC3_HOST');console.log(JSON.stringify(await prepare(process.argv[2]),null,2));}catch(e){console.error('RC3C overlay blocked: '+e.message);process.exitCode=1;}}
