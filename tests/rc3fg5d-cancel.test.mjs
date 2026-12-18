import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
import {createHash} from 'node:crypto';
const source=n=>readFile(new URL('../integration/host-attachment-library/'+n,import.meta.url),'utf8');
const code=await source('gateway-policy.ts');
const moduleUrl='data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(code)).toString('base64');
const {emptyLifecycleBody,safeAttachmentError}=await import(moduleUrl);
const url='http://127.0.0.1:1234/cancel';
const request=(body,headers={})=>new Request(url,{method:'POST',headers,...(body===undefined?{}:{body,duplex:'half'})});
const stream=(chunks)=>new ReadableStream({start(c){for(const v of chunks)c.enqueue(new Uint8Array(v));c.close();}});
test('bodyless and zero-byte stream POST commands are accepted',async()=>{
 for(const req of [request(),request(undefined,{'content-length':'0'}),request(stream([])),request(stream([[],[]]),{'content-length':'0'}),request('')])assert.equal(await emptyLifecycleBody(req),true);
});
test('reject payloads including whitespace, JSON, forged length and endless empty chunks',async()=>{
 for(const req of [request('{}'),request(' '),request(stream([[0]]),{'content-length':'0'}),request(undefined,{'content-length':'1'}),request(undefined,{'content-length':'invalid'}),request(stream(Array.from({length:33},()=>[])))])assert.equal(await emptyLifecycleBody(req),false);
});
test('reader failure refuses the command without authorization',async()=>{
 const req=request(new ReadableStream({start(c){c.error(Error('private transport failure'));}}));assert.equal(await emptyLifecycleBody(req),false);
});
test('actual route template normalizes empty stream, forwards no payload and preserves closed error codes',async()=>{
 // Execute actual gateway template with explicit dependency doubles, not a live Next/Hono runtime.
 const route=await source('route.ts');const imports=route.split('\n').filter(l=>!l.startsWith('import ')).join('\n');
 const shim=`import {attachmentTarget,emptyLifecycleBody,safeAttachmentError} from ${JSON.stringify(moduleUrl)};\nclass ApiError extends Error{constructor(status,code){super('private detail');this.status=status;this.code=code;}}const API_BASE_URL='http://127.0.0.1:1',apiFetch=(...a)=>globalThis.__fg5dCancel.fetch(...a),getCurrentUser=async()=>({id:'actor'}),rethrowControlFlow=()=>{},canUsePlatform=()=>true,actorScope=async()=> 'scope',boundedBody=async r=>r.text(),browserRequest=()=>true,localApi=()=>true;\nexport {ApiError};\n`;
 const actual=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(shim+imports)).toString('base64'));
 const keys=['TIDCS_ATTACHMENTS_WEB_ENABLED','TIDCS_PROJECTS_WEB_ENABLED','TIDCS_STUDIO_WEB_ENABLED','TIDCS_DRAFT_HANDOFF_WEB_ENABLED'];const old=keys.map(k=>process.env[k]);for(const k of keys)process.env[k]='true';let calls=[];const opts={params:Promise.resolve({parts:['jobs','A'.repeat(22),'00000000-0000-4000-8000-000000000001','cancel']})};
 globalThis.__fg5dCancel={fetch:async(...a)=>{calls.push(a);return {detached:true,publicationBlocked:true,releaseReady:false};}};
 try{
  const req=body=>request(body,{'x-tidcs-scope':'scope'});const r=await actual.POST(req(stream([])),opts);assert.equal(r.status,200);assert.equal((await r.json()).data.detached,true);assert.equal(calls.length,1);assert.equal(calls[0][1].body,undefined);assert.equal(calls[0][1].headers,undefined);
  const refused=await actual.POST(req('{}'),opts);assert.equal(refused.status,400);assert.equal((await refused.json()).error.code,'INVALID_BODY');assert.equal(calls.length,1);
  globalThis.__fg5dCancel.fetch=async()=>{throw new actual.ApiError(400,'INVALID_ATTACHMENT_COMMAND');};const bad=await actual.POST(req(undefined),opts);assert.equal(bad.status,400);assert.deepEqual(await bad.json(),{success:false,error:{code:'INVALID_ATTACHMENT_COMMAND'}});
  assert.equal(safeAttachmentError('private detail'),'ATTACHMENT_REQUEST_FAILED');
 }finally{delete globalThis.__fg5dCancel;keys.forEach((k,i)=>old[i]===undefined?delete process.env[k]:process.env[k]=old[i]);}
});
test('legacy templates preserve exact accepted hashes and browser validates actual lifecycle responses and committed audit',async()=>{
 const sha=s=>createHash('sha256').update(s).digest('hex');assert.equal(sha(await source('pre-cancel-fix/route.ts')),'d5e9c79f5eddfd628bb2c57d12fd0e2a0aa93a6e1b0902d6c56546b27751cc30');assert.equal(sha(await source('pre-cancel-fix/gateway-policy.ts')),'d965ddd130fa35131fa67a4aa505e2eb8ea0f8d0973ad28ba0cc2ec0625f613d');
 const b=await readFile(new URL('../scripts/rc3fg5d-browser.mjs',import.meta.url),'utf8');assert.match(b,/p\.waitForResponse\(r=>r\.url\(\)===target&&r\.request\(\)\.method\(\)==='POST'/);assert.match(b,/await lifecycle\('retry'\)/);assert.match(b,/await lifecycle\('cancel'\)/);assert.match(b,/network\.official_media_retry_requested/);assert.match(b,/tidcs\.attachment_cancelled/);assert.match(b,/cancelled\.detached,true/);
});
