/** RC2: isolated browser rehearsal of the built host; synthetic API only. */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { randomUUID, createHash } from 'node:crypto';
import { readFile, writeFile, realpath, access } from 'node:fs/promises';
import { resolve, join, basename } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

import { configPath, studioPolicy } from './rc2-csp.mjs';
import { inspectSvg, assertSvgContent, assertPngContent } from './rc2-export-assertions.mjs';

const baseline = '050d269a414fd70acb62f992273234fe847c555b';
const pub = '/platform/network-moderation/publishing';
const root = await realpath(resolve(process.argv[2] || '.'));
assert.equal(basename(root).toLowerCase(), 'tidcs-host-rc2', 'Use only the isolated rehearsal directory');
const web = join(root, 'apps/web');
const manifest = JSON.parse(await readFile(join(root, 'TIDCS-RC2-OVERLAY.json'), 'utf8'));
assert.equal(manifest.baseline, baseline); assert.equal(manifest.mode,'LOCAL_FULL_STUDIO_OVERLAY'); assert.equal(manifest.publicationBlocked,true);
await access(join(web,'.next/BUILD_ID'));
for (const dir of [root, web]) for(const name of ['.env','.env.local','.env.production','.env.production.local']) {
  try { await access(join(dir,name)); throw Error(`Refusing to run with ${name} in rehearsal directory`); } catch(e) { if(e.code!=='ENOENT') throw e; }
}
const report = { gate:'RC2-BROWSER', baseline, mode:'LOCAL_BROWSER_SYNTHETIC_API_ONLY', publicationBlocked:true, releaseReady:false, results:[], draftWrites:0, hostFiles:[] };
const sha = x=>createHash('sha256').update(x).digest('hex');
const base='apps/web/src/app/platform/network-moderation/publishing/';
const allowed=new Set(['publishing-workspace.tsx','page.tsx','tidcs-draft-handoff.ts','tidcs/page.tsx','tidcs/studio/[[...asset]]/route.ts','tidcs/studio/[[...asset]]/studio-bundle.ts','tidcs/studio/[[...asset]]/studio-response.ts'].map(x=>base+x));
allowed.add(configPath);
assert.equal(manifest.files.length,allowed.size);
for (const item of manifest.files) {
  assert.ok(allowed.delete(item.path), 'Unexpected overlay path');
  const bytes=await readFile(join(root,item.path)); const actual=sha(bytes); 
  if (!item.path.endsWith('/tidcs-draft-handoff.ts')) assert.equal(actual,item.resultSha256,`Unexpected file change: ${item.path}`);
  else assert.equal(sha(bytes.toString().replaceAll('\r\n','\n')),'75255a28138c02b0dd84f8ad23127490c2617912f9f371ceac00d6d0e81884a6','Expected lint-corrected contract differs');
  report.hostFiles.push({path:item.path,sha256:actual});
}
const req = createRequire(join(web,'package.json'));
const { chromium, expect } = req('@playwright/test');
const next = req.resolve('next/dist/bin/next');
const fixture = {format:'tidcs-media-draft-v1',publicationBlocked:true,title:'RC-07 synthetic concept',body:'Synthetic acceptance copy. No public release.',contentLocale:'en'};
const handle='RC07syntheticDraft0001'; assert.equal(handle.length,22);
const identities = new Map(); for (const role of ['author','author2','unauthorized','impersonated','business']) identities.set('rc07-'+randomUUID(),role);
const tokenFor = role=>[...identities].find(([,v])=>v===role)[0];
const requests=[]; let saved=null; let unexpectedWrite=false;
const api=createServer(async (request,response)=>{
 const url=new URL(request.url,'http://127.0.0.1'); const role=identities.get((request.headers.authorization||'').replace(/^Bearer /,''));
 const path=url.pathname; const method=request.method; requests.push({method,path,role:role||'anonymous'});
 const send=(status,data)=>{response.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});response.end(JSON.stringify(status<400?{success:true,data}:{success:false,error:{code:'FIXTURE_DENIED',message:'Synthetic API denied request'}}));};
 try {
  if (method==='GET' && path==='/api/v1/auth/me') return role?send(200,{id:role==='author2'?'00000000-0000-4000-8000-000000000002':'00000000-0000-4000-8000-000000000001',email:'rc07@example.invalid',name:'RC-07 synthetic account',platformRole:role==='business'?null:'admin',impersonatedBy:role==='impersonated'?'synthetic-admin':null}):send(401);
  if (method==='GET' && path==='/api/v1/businesses') return send(200,[]);
  if (method==='GET' && path==='/api/v1/platform/network-moderation/access/me') return ['author','author2'].includes(role)?send(200,{isOwner:false,permissions:['network:author'],directPublishingEnabled:false,mediaAttachmentsEnabled:false,mediaPreflightEnabled:false}):send(200,{isOwner:false,permissions:[],directPublishingEnabled:false});
  if (method==='GET' && path==='/api/v1/platform/network-moderation/publications') return ['author','author2'].includes(role)?send(200,{items:[]}):send(403);
  if (method==='GET' && path===`/api/v1/platform/network-moderation/publications/${handle}` && saved && role==='author') return send(200,{handle,revisions:[{status:'draft',title:saved.title,body:saved.body,contentLocale:saved.contentLocale,revisionNo:1}]});
  if (method==='POST' && path==='/api/v1/platform/network-moderation/posts' && role==='author' && !saved) {
   let data='';for await (const chunk of request){data+=chunk;if(data.length>40000)throw Error('Oversize fixture request');}
   const body=JSON.parse(data);assert.deepEqual(body,{title:fixture.title,body:fixture.body,contentLocale:fixture.contentLocale});saved=body;report.draftWrites++;return send(201,{handle,revisionNo:1,state:'unpublished'});
  }
  if(method!=='GET') unexpectedWrite=true;
  return send(404);
 } catch { unexpectedWrite=true; if(!response.headersSent)send(422);else response.end(); }
});
const listen = server=>new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',()=>ok(server.address().port));});
const close = server=>new Promise(ok=>server.close(()=>ok()));
let browser, child, serverLog='', currentOrigin;
async function stopHost(){if(!child)return;const c=child;child=null;if(c.exitCode===null&&c.signalCode===null){const ended=new Promise(ok=>c.once('exit',ok));c.kill();await Promise.race([ended,sleep(3000)]);if(c.exitCode===null&&c.signalCode===null)c.kill('SIGKILL');}}
async function startHost(enabled,apiPort){
 const probe=createServer();const port=await listen(probe);await close(probe);
 currentOrigin=`http://127.0.0.1:${port}`;
 // Explicitly allowlist process variables; do not inherit live service credentials.
 const env={};for(const [key,value] of Object.entries(process.env))if(/^(PATH|PATHEXT|SYSTEMROOT|WINDIR|SYSTEMDRIVE|COMSPEC|TEMP|TMP|USERPROFILE|HOME|APPDATA|LOCALAPPDATA|PROGRAMFILES(?:\(X86\))?|PROGRAMDATA|HOMEDRIVE|HOMEPATH)$/i.test(key))env[key]=value;
 Object.assign(env,{NODE_ENV:'production',NEXT_TELEMETRY_DISABLED:'1',API_BASE_URL:`http://127.0.0.1:${apiPort}`,APP_URL:currentOrigin,TIDCS_DRAFT_HANDOFF_WEB_ENABLED:String(enabled),TIDCS_STUDIO_WEB_ENABLED:String(enabled),CASHIER_HOST:''});
 child=spawn(process.execPath,[next,'start','--hostname','127.0.0.1','--port',String(port)],{cwd:web,env,stdio:['ignore','pipe','pipe'],windowsHide:true});
 child.on('error',e=>{serverLog+=String(e);});for(const stream of [child.stdout,child.stderr])stream.on('data',d=>{serverLog=(serverLog+String(d)).slice(-16000);});
 for(let i=0;i<90;i++){if(child.exitCode!==null)throw Error('Local Next.js server exited');try{const r=await fetch(currentOrigin+pub,{redirect:'manual',signal:AbortSignal.timeout(1000)});if(r.status===307||r.status===308){assert.ok(r.headers.get('location')?.includes('/login'));return;}}catch{}await sleep(500);}
 throw Error('Local Next.js server did not become ready');
}
async function context(role){const c=await browser.newContext({serviceWorkers:'block',locale:'en-US',viewport:{width:1440,height:900},acceptDownloads:true});await c.route('**/*',r=>new URL(r.request().url()).origin===currentOrigin?r.continue():r.abort());if(role)await c.addCookies([{name:'ff_access_token',value:tokenFor(role),url:currentOrigin,httpOnly:true},{name:'ff_refresh_token',value:'rc07-synthetic-refresh',url:currentOrigin,httpOnly:true}]);return c;}
async function check(name,fn){await fn();report.results.push({name,result:'PASS'});console.log('PASS: '+name);}
const upload=(p,obj)=>p.locator('#tidcs-draft-import').setInputFiles({name:'concept.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
async function deny(p){const r=await p.goto(currentOrigin+pub+'/tidcs');await expect(p.getByRole('heading',{name:'Institutional Media — TIDCS',exact:true})).toHaveCount(0);assert.ok(r?.status()===404||await p.getByText(/This page could not be found|404/i).count()>0,'Expected explicit not-found view');}
try {
 const apiPort=await listen(api);
 try{browser=await chromium.launch({headless:true});}catch(first){try{browser=await chromium.launch({channel:'msedge',headless:true});}catch{throw Error('No usable Playwright Chromium or Microsoft Edge: '+first.message);}}
 await startHost(true,apiPort);
 await check('anonymous request redirected to login',async()=>{const r=await fetch(currentOrigin+pub+'/tidcs',{redirect:'manual'});assert.ok([307,308].includes(r.status));assert.ok(r.headers.get('location')?.includes('/login'));});
 await check('authenticated non-author rejected',async()=>{const c=await context('unauthorized');try{await deny(await c.newPage());}finally{await c.close();}});
 await check('impersonated account rejected',async()=>{const c=await context('impersonated');try{await deny(await c.newPage());}finally{await c.close();}});
 await check('business-only account cannot open TIDCS',async()=>{const c=await context('business');try{const p=await c.newPage();await p.goto(currentOrigin+pub+'/tidcs');await expect(p.getByRole('heading',{name:'Institutional Media — TIDCS',exact:true})).toHaveCount(0);assert.equal(report.draftWrites,0);}finally{await c.close();}});
 const studio=pub+'/tidcs/studio';
 await check('direct studio document rejects non-author, business and impersonation',async()=>{for(const role of ['unauthorized','business','impersonated']){const c=await context(role);try{const r=await (await c.newPage()).goto(currentOrigin+studio);assert.equal(r?.status(),404);}finally{await c.close();}}});
 const c=await context('author');try{
  const p=await c.newPage();p.setDefaultTimeout(20000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await check('full studio launches through authorized native entry',async()=>{const native=await p.goto(currentOrigin+pub+'/tidcs');assert.match((await native?.allHeaders())?.['content-security-policy']??'',/connect-src 'self'/);const studioNavigation=p.waitForResponse(r=>r.url()===currentOrigin+studio&&r.request().isNavigationRequest());await p.getByRole('link',{name:'Open full institutional studio (local rehearsal)'}).click();const nav=await studioNavigation;assert.equal((await nav.allHeaders())['content-security-policy'],studioPolicy);await expect(p.locator('#artboard .layer').first()).toBeVisible();await expect(p.locator('.identity')).toContainText('v1.0.0-RC2');assert.equal(await p.locator('[data-view]').count(),15);const response=await p.request.get(currentOrigin+studio);assert.equal(response.status(),200);assert.equal(response.headers()['content-security-policy'],studioPolicy);assert.match(response.headers()['cache-control']??'',/no-store/);const unknown=await p.request.get(currentOrigin+studio+'/dist/08-persistence/sql.js');assert.equal(unknown.status(),404);});
  await check('all fifteen departmental workspaces open',async()=>{for(const view of ['home','brand','products','video','publications','assets','projects','campaign','planning','education','intelligence','governance','quality','settings','design']){const b=p.locator(`[data-view="${view}"]`);await b.click();await expect(b).toHaveAttribute('aria-current','page');await expect(p.locator(view==='design'?'#studio':'#production')).toBeVisible();}assert.deepEqual(errors,[]);});
  await check('local design edit and account-namespaced recovery',async()=>{await p.locator('#artboard [data-id="headline"]').click();await p.locator('#layer-text').fill('RC2 studio acceptance headline');await p.locator('#layer-text').dispatchEvent('change');await p.locator('#save').click();await expect(p.locator('#save-status')).toHaveText('Saved locally');await p.reload();await expect(p.locator('#artboard [data-id="headline"]')).toContainText('RC2 studio acceptance headline');const scope=await p.locator('html').getAttribute('data-tidcs-scope');assert.match(scope,/^[a-f0-9]{64}$/);await c.addCookies([{name:'ff_access_token',value:tokenFor('author2'),url:currentOrigin,httpOnly:true}]);await p.reload();await expect(p.locator('#artboard .layer').first()).toBeVisible();assert.notEqual(await p.locator('html').getAttribute('data-tidcs-scope'),scope);await expect(p.locator('#artboard [data-id="headline"]')).not.toContainText('RC2 studio acceptance headline');await c.addCookies([{name:'ff_access_token',value:tokenFor('author'),url:currentOrigin,httpOnly:true}]);await p.reload();await expect(p.locator('#artboard [data-id="headline"]')).toContainText('RC2 studio acceptance headline');});
  await check('actual SVG and PNG exports from integrated studio',async()=>{
    const headline='RC2 studio acceptance headline';
    await expect(p.locator('#artboard [data-id="headline"]')).toHaveText(headline);
    const [svgDownload]=await Promise.all([p.waitForEvent('download'),p.locator('#export-svg').click()]);
    assert.equal(await svgDownload.failure(),null);
    const svg=await readFile(await svgDownload.path(),'utf8');
    const info=await p.evaluate(inspectSvg,svg);
    assertSvgContent(info,headline);
    const [pngDownload]=await Promise.all([p.waitForEvent('download'),p.locator('#export-png').click()]);
    assert.equal(await pngDownload.failure(),null);
    assertPngContent(await readFile(await pngDownload.path()),info);
  });
  await check('studio creates valid handoff file without API mutation',async()=>{await p.locator('[data-view="settings"]').click();await p.getByLabel('Draft title').fill(fixture.title);await p.getByLabel('Draft body').fill(fixture.body);await p.getByLabel('Publication language').selectOption('en');const [d]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'Export MEDIA draft text'}).click()]);assert.deepEqual(JSON.parse(await readFile(await d.path(),'utf8')),fixture);assert.equal(report.draftWrites,0);await p.getByRole('link',{name:'Return to Publisher'}).click();await expect(p.getByRole('heading',{name:'Institutional Media — TIDCS',exact:true})).toBeVisible();assert.deepEqual(errors,[]);});

  await check('authorized native institutional page and publisher import available',async()=>{await p.goto(currentOrigin+pub+'/tidcs');await expect(p.getByRole('heading',{name:'Institutional Media — TIDCS',exact:true})).toBeVisible();await p.getByRole('link',{name:'Open official draft composer'}).click();await expect(p.locator('#tidcs-draft-import')).toBeVisible();});
  await check('forged metadata rejected',async()=>{await upload(p,{...fixture,publicationBlocked:false});await expect(p.getByText('Import rejected: invalid TIDCS text or unsupported language. Nothing saved.')).toBeVisible();assert.equal(report.draftWrites,0);});
  await check('unsupported language rejected',async()=>{await p.reload();await expect(p.locator('#tidcs-draft-import')).toBeVisible();await upload(p,{...fixture,contentLocale:'de'});await expect(p.getByText('Import rejected: invalid TIDCS text or unsupported language. Nothing saved.')).toBeVisible();assert.equal(report.draftWrites,0);});
  await check('cancelled import preserves unsaved text',async()=>{await p.locator('#pub-title').fill('Keep this unsaved');const dismissed=p.waitForEvent('dialog').then(d=>d.dismiss());await upload(p,fixture);await dismissed;await expect(p.locator('#tidcs-draft-import')).toBeEnabled();await expect(p.locator('#pub-title')).toHaveValue('Keep this unsaved');assert.equal(report.draftWrites,0);});
  await check('accepted import populates title, content and locale without saving',async()=>{p.once('dialog',d=>d.accept());await upload(p,{...fixture,contentLocale:'ar',title:'اختبار',body:'نص تجريبي'});await expect(p.locator('#pub-lang')).toHaveValue('ar');await expect(p.locator('#pub-title')).toHaveValue('اختبار');await expect(p.locator('#pub-body')).toHaveValue('نص تجريبي');assert.equal(report.draftWrites,0);await expect(p.locator('#tidcs-draft-import')).toBeEnabled();p.once('dialog',d=>d.accept());await upload(p,fixture);await expect(p.locator('#pub-title')).toHaveValue(fixture.title);await expect(p.locator('#pub-lang')).toHaveValue('en');await expect(p.locator('#pub-body')).toHaveValue(fixture.body);await expect(p.getByText('Concept text loaded. No draft saved. Review claims, locale and content before using Save draft.')).toBeVisible();assert.equal(report.draftWrites,0);});
  await check('explicit Save draft calls only existing draft endpoint on fixture',async()=>{await p.getByRole('button',{name:'Save draft',exact:true}).click();await expect(p.getByText(/^Draft saved/)).toBeVisible();assert.equal(report.draftWrites,1);assert.equal(unexpectedWrite,false);await expect(p.locator('#tidcs-draft-import')).toHaveCount(0);});
  await check('editing existing draft cannot import a new concept',async()=>{await p.goto(currentOrigin+pub+'?edit='+handle);await expect(p.locator('#pub-title')).toHaveValue(fixture.title);await expect(p.locator('#tidcs-draft-import')).toHaveCount(0);});
 }finally{await c.close();}
 await stopHost();await startHost(false,apiPort);
 await check('disabled feature rejects entry and hides import',async()=>{const c=await context('author');try{const p=await c.newPage();await deny(p);const studioResponse=await p.goto(currentOrigin+pub+'/tidcs/studio');assert.equal(studioResponse?.status(),404);await p.goto(currentOrigin+pub);await expect(p.getByRole('heading',{name:'Official publishing',exact:true})).toBeVisible();await expect(p.locator('#tidcs-draft-import')).toHaveCount(0);}finally{await c.close();}});
 assert.equal(report.draftWrites,1);assert.equal(unexpectedWrite,false);report.status='PASS';
} catch(e){report.status='FAIL_OR_BLOCKED';report.error=String(e.message||e);process.exitCode=1;console.error(report.error);}
finally{if(browser)await browser.close().catch(()=>{});await stopHost();if(api.listening){api.closeAllConnections?.();await close(api);}report.requests=requests;report.unexpectedWrite=unexpectedWrite;report.serverLog=serverLog;const path=join(root,`TIDCS-RC2-BROWSER-${Date.now()}.json`);await writeFile(path,JSON.stringify(report,null,2),{flag:'wx'});console.log(JSON.stringify({...report,requests:undefined,serverLog:undefined},null,2));console.log('Evidence: '+path);}
