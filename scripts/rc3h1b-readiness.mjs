/** Browser acceptance only: wait for the native ES-module workbench to initialize.
 * Never replace missing options or suppress an initialization failure. */
import assert from 'node:assert/strict';
import {locales} from '../dist/11-production/narration.js';
import {purposes} from '../dist/11-production/narration-custody.js';
import {buildNarrationBundle,narrationPath} from './prepare-rc3h1b.mjs';

// Only static, allowlisted file names and bounded diagnostic classifications are logged.
export function classifyNarrationError(message){
 const s=String(message);
 if(/content security policy|violates.*directive/i.test(s))return 'CSP_BLOCK';
 if(/mime type|module script.*mime/i.test(s))return 'MODULE_MIME';
 if(/failed to fetch|failed to load|importing a module|module specifier|module script/i.test(s))return 'MODULE_LOAD';
 if(/does not provide an export|not exported/i.test(s))return 'MODULE_EXPORT';
 if(/randomUUID|subtle|secure context/i.test(s))return 'CRYPTO_CONTEXT';
 if(/cannot read propert|is not defined|is not a function|syntaxerror/i.test(s))return 'SCRIPT_INITIALIZATION';
 return 'BROWSER_ERROR';
}
export async function observeNarration(page,origin){
 const bundle=await buildNarrationBundle(),assets=new Map(Object.keys(bundle.assets).map(k=>[origin+narrationPath+'/'+k,k]));
 const seen=new Map(),errors=new Set();
 const response=r=>{const key=assets.get(r.url());if(key)seen.set(key,{status:r.status(),mimeOK:(r.headers()['content-type']??'').split(';')[0].trim()===bundle.assets[key].type.split(';')[0]});};
 const failed=r=>{const key=assets.get(r.url());if(key)seen.set(key,{status:'REQUEST_FAILED',mimeOK:false});};
 const error=e=>errors.add(classifyNarrationError(e.message));
 const consoleEvent=m=>{if(m.type()==='error'){const message=m.text(),code=classifyNarrationError(message);if(code==='CSP_BLOCK'||code==='MODULE_MIME'||code==='MODULE_EXPORT'||/module script|module specifier|importing a module/i.test(message)||[...assets.keys()].some(url=>message.includes(url)))errors.add(code);}};
 page.on('response',response);page.on('requestfailed',failed);page.on('pageerror',error);page.on('console',consoleEvent);
 return {reset(){seen.clear();errors.clear();},report(){return {assets:Object.keys(bundle.assets).map(key=>({key,...(seen.get(key)??{status:'NOT_OBSERVED',mimeOK:false})})),errors:[...errors]};},stop(){page.off('response',response);page.off('requestfailed',failed);page.off('pageerror',error);page.off('console',consoleEvent);}};
}
export async function waitForNarrationReady(page,expect,observation){
 try{
  await expect(page.locator('h1')).toHaveText('Narration Workbench',{timeout:25000});
  await expect(page.locator('#locale option')).toHaveCount(locales.length,{timeout:25000});
  await expect(page.locator('#purpose option')).toHaveCount(purposes.length,{timeout:25000});
  await expect(page.locator('#segments textarea').first()).toBeVisible({timeout:25000});
  assert.deepEqual(await page.locator('#locale option').evaluateAll(nodes=>nodes.map(n=>n.value)),[...locales]);
  assert.deepEqual(await page.locator('#purpose option').evaluateAll(nodes=>nodes.map(n=>n.value)),[...purposes]);
  // Runtime script errors invalidate acceptance even if the initial DOM happened to be populated.
  const report=observation.report();assert.deepEqual(report.errors,[],'Native narration reported browser initialization errors');
  for(const a of report.assets){assert.equal(a.status,200,'Native narration asset not loaded: '+a.key);assert.equal(a.mimeOK,true,'Native narration asset MIME mismatch: '+a.key);}
 }catch(error){console.error('NARRATION_READINESS_BLOCKED '+JSON.stringify(observation.report()));throw error;}
}
