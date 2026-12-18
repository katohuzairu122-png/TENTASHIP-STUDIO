import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {assembleFg5dRouter} from '../scripts/rc3fg5d-router.mjs';
// Lifecycle model only: actual Hono is exercised by the Windows host runner.
class LockedMatcher {
 constructor(){this.routes=new Map();this.built=false;}
 onError(fn){this.errorHandler=fn;}
 route(path,router){if(this.built)throw Error('Can not add a route since the matcher is already built.');assert.ok(router);assert.ok(!this.routes.has(path));this.routes.set(path,router);}
 async request(path){this.built=true;return this.routes.has(path)?200:404;}
}
const base='/api/v1/platform/';
const entries=[['tidcs/copy-review.routes.ts','platformTidcsCopyReviewRoutes','tidcs-copy-review'],['tidcs/projects.routes.ts','platformTidcsProjectRoutes','tidcs/projects'],['tidcs/attachment-selection.routes.ts','platformTidcsAttachmentSelectionRoutes','tidcs-attachment-selection']];
test('all four real route module names are loaded and mounted before the first fixture request',async()=>{
 const router=new LockedMatcher(),modules=new Map(entries.map(([file,key])=>[file,{[key]:{key}}]));const errorHandler=()=>{};
 const app=await assembleFg5dRouter({load:async path=>{assert.ok(modules.has(path));return modules.get(path);},router,errorHandler});
 assert.equal(app.errorHandler,errorHandler);assert.equal(app.built,false);assert.equal(app.routes.size,4);assert.equal(app.routes.get(base+'tidcs-attachments'),router);
 for(const [file,key,suffix] of entries)assert.equal(app.routes.get(base+suffix),modules.get(file)[key]);
 // Copy fixtures build the matcher before the browser uses discovery.
 assert.equal(await app.request(base+'tidcs-copy-review'),200);assert.equal(await app.request(base+'tidcs-attachment-selection'),200);assert.equal(await app.request(base+'tidcs/projects'),200);assert.equal(await app.request(base+'tidcs-attachments'),200);
 assert.throws(()=>app.route(base+'late',router),/matcher is already built/);
});
test('missing module fails assembly before any fixture request',async()=>{
 await assert.rejects(()=>assembleFg5dRouter({load:async path=>{throw Error('missing '+path);},router:new LockedMatcher(),errorHandler:()=>{}}),/missing tidcs\/copy-review.routes.ts/);
});
test('host harness awaits complete assembly and does not mount anything after fixture calls; browser does not mutate the router',async()=>{
 const host=await readFile(new URL('../scripts/rc3fg5d-host-check.mjs',import.meta.url),'utf8');const browser=await readFile(new URL('../scripts/rc3fg5d-browser.mjs',import.meta.url),'utf8');
 const at=host.indexOf('const app=await assembleFg5dRouter(');assert.ok(at>=0&&at<host.indexOf('app.request(')&&at<host.indexOf("await copyCall('GET','',actor)"));
 assert.doesNotMatch(host,/app\.(route|use|get|post|put|patch|delete|all|on)\s*\(/);assert.doesNotMatch(browser,/app\.(route|use|get|post|put|patch|delete|all|on)\s*\(/);
});
