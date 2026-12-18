/** Narrow disposable database re-targeting. Never rewrite the accepted host files. */
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,readdir,realpath} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {walk} from './prepare-rc3c23.mjs';
import {publisherTransport} from './rc3fg5db-fixtures.mjs';
export const database='tidcs_rc3h1c_combined01';
const prior='tidcs_rc3fg5c2_rehearsal';
export const guardPaths=Object.freeze(['project-contract.ts','campaign/09-integration/copy-review-contract.ts','attachment-origin.ts']);
export function assertCombinedDatabase(value){const u=new URL(value);assert.ok(['postgres:','postgresql:'].includes(u.protocol)&&u.hostname==='127.0.0.1'&&u.port==='55432'&&u.pathname==='/'+database&&u.username==='tidcs'&&u.password&&!u.search&&!u.hash,'Exact isolated combined database required');}
export function retargetGuard(path,source){assert.ok(guardPaths.includes(path));const anchor="u.pathname==='/"+prior+"'";assert.equal(source.split(anchor).length,2,'Expected one exact local guard: '+path);return source.replace(anchor,"u.pathname==='/"+database+"'");}
const sha=b=>createHash('sha256').update(b).digest('hex');
export async function assertNoCombinedResidue(api){const src=join(api,'src');for(const n of await readdir(src))assert.ok(!n.startsWith('tidcs-p0-combined-'),'Retained combined module copy; preserve and inspect before retry');for(const n of await readdir(join(src,'tidcs')))assert.ok(!n.startsWith('rc3h1c-studio-p0-'),'Retained narration module; preserve and inspect before retry');}
export async function copyPublisherModules(api,destination){const root=await realpath(join(api,'src/tidcs'));const files=await walk(root),hashes=new Map();assert.ok(guardPaths.every(x=>files.includes(x)));for(const path of files){const bytes=await readFile(join(root,path));hashes.set(path,sha(bytes));if(path.startsWith('rc3h1c-studio-'))continue;const target=join(destination,path);await mkdir(dirname(target),{recursive:true});await writeFile(target,guardPaths.includes(path)?retargetGuard(path,bytes.toString('utf8')):bytes,{flag:'wx'});}return async()=>{assert.deepEqual(await walk(root),files);for(const [path,hash] of hashes)assert.equal(sha(await readFile(join(root,path))),hash,'Accepted host API changed: '+path);};}
const uuid='[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}',handle='[A-Za-z0-9_-]{22}';
export function combinedPublisherTransport(method,url){const path=url.pathname;const mode=publisherTransport(method,path,url.search);if(mode)return mode;if(url.search)return null;
 const base='/api/v1/platform/';
 if(method==='GET'&&new RegExp('^'+base+'tidcs-copy-review(?:/'+uuid+'(?:/handoff)?)?$').test(path))return 'json';
 if(method==='GET'&&new RegExp('^'+base+'tidcs/projects(?:/'+uuid+')?$').test(path))return 'json';
 if(method==='GET'&&new RegExp('^'+base+'tidcs-attachment-selection/(?:projects(?:/'+uuid+')?|drafts(?:/'+handle+')?)$').test(path))return 'json';
 if(method==='GET'&&new RegExp('^'+base+'tidcs-attachments/'+handle+'/'+uuid+'$').test(path))return 'json';
 if(method==='POST'&&new RegExp('^'+base+'tidcs-attachments/'+handle+'(?:/'+uuid+'/(?:cancel|retry|recover))?$').test(path))return 'json';
 return null;
}
