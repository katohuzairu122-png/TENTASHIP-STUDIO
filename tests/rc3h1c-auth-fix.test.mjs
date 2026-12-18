import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {assembleNarrationRehearsal,expectRehearsalStatus} from '../scripts/rc3h1c-rehearsal-router.mjs';
test('rehearsal mounts child and parent with same constructor and host error handler before route',()=>{
 const calls=[];class Router{onError(fn){this.handler=fn;calls.push(['handler',this]);}route(base,child){assert.equal(this.handler,child.handler);assert.equal(this.constructor,child.constructor);calls.push(['mount',base]);}}
 const child=new Router(),handler=()=>{};const app=assembleNarrationRehearsal(child,handler,'/api');assert.equal(app.handler,handler);assert.equal(child.handler,handler);assert.deepEqual(calls,[['handler',child],['handler',app],['mount','/api']]);assert.throws(()=>assembleNarrationRehearsal(child,null,'/api'));
});
test('auth status and code must both match, failures preserve only safe diagnostics',async()=>{
 const reply=(status,code)=>Response.json({success:false,error:{code,message:'SECRET NEVER LOG'}},{status});const res=reply(401,'UNAUTHENTICATED');assert.equal(await expectRehearsalStatus(res,401,'GET :id','UNAUTHENTICATED'),res);assert.equal((await res.json()).error.code,'UNAUTHENTICATED');await assert.rejects(expectRehearsalStatus(reply(500,'INTERNAL_ERROR'),401,'GET :id','UNAUTHENTICATED'),e=>e.message==='GET :id: expected HTTP 401 UNAUTHENTICATED; received HTTP 500 INTERNAL_ERROR');await assert.rejects(expectRehearsalStatus(reply(401,'WRONG_CODE'),401,'GET :id','UNAUTHENTICATED'),/WRONG_CODE/);await assert.rejects(expectRehearsalStatus(reply(500,'secret token'),401,'GET :id','UNAUTHENTICATED'),/UNAVAILABLE/);
});
test('retry runner and API gate bind the same exact new database; original database is never reset',async()=>{
 const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');const [runner,host,route]=await Promise.all(['scripts/run-rc3h1c.sh','scripts/rc3h1c-host-check.mjs','integration/host-server-audio/routes.ts'].map(read));const db='tidcs_rc3h1c_rehearsal_retry01';assert.ok(runner.includes('DB='+db+'\n'));assert.ok(host.includes("u.pathname==='/"+db+"'"));assert.ok(route.includes("u.pathname==='/"+db+"'"));assert.doesNotMatch(runner,/dropdb|DROP DATABASE|TRUNCATE/i);assert.match(host,/New H1C database must be empty/);assert.match(host,/assembleNarrationRehearsal\(platformTidcsNarrationRoutes,errorHandler,base\)/);assert.match(host,/401,'UNAUTHENTICATED'/);assert.match(route,/authenticate,requirePlatformRole/);
});
