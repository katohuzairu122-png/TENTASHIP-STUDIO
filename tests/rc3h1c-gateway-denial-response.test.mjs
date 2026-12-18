import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {stripTypeScriptTypes} from 'node:module';
import {audioTarget,boundedBytes,emptyCommand,maxWireBytes,maxAudioBytes} from '../integration/host-audio-library/gateway-policy.ts';
const source=await readFile(new URL('../integration/host-audio-library/route.ts',import.meta.url),'utf8');
// Execute the exact candidate handler, substituting only the external host imports.
const imports=source.match(/^import .*;$/gm);assert.equal(imports.length,11);
// Inject names in the lexical scope instead of modifying route branches.
const code=stripTypeScriptTypes(source.replace(/^import .*;\r?\n/gm,'').replace('export const dynamic','const dynamic').replace('export const GET','const GET').replace('export const POST','const POST'));
const compile=new Function('deps',`const {ApiError,API_BASE_URL,apiFetch,getAccessToken,onCashierHost,isCashierSurface,signedAttributionHeadersSafe,getCurrentUser,rethrowControlFlow,canUsePlatform,moderationPath,localPublisherEnabled,actorScope,browserRequest,localApi,audioTarget,boundedBytes,emptyCommand,maxWireBytes,maxAudioBytes,fetch,process}=deps;\n${code}\nreturn GET;`);
const id='00000000-0000-0000-0000-000000000001',scope='a'.repeat(64),parts=[id,id,'audio'];
async function invoke(upstream,{authorized=true}={}){
 let calls=0;const env=Object.fromEntries(['TIDCS_NARRATION_CUSTODY_WEB_ENABLED','TIDCS_NARRATION_WEB_ENABLED','TIDCS_PROJECTS_WEB_ENABLED','TIDCS_FULL_PUBLISHER_WEB_ENABLED','TIDCS_STUDIO_WEB_ENABLED','TIDCS_COPY_REVIEW_WEB_ENABLED','TIDCS_DRAFT_HANDOFF_WEB_ENABLED'].map(k=>[k,'true']));
 const handle=compile({ApiError:class extends Error{},API_BASE_URL:'http://127.0.0.1:1234',apiFetch:async()=>({permissions:authorized?['network:author']:[]}),getAccessToken:async()=>'synthetic',onCashierHost:async()=>false,isCashierSurface:()=>false,signedAttributionHeadersSafe:async()=>({}),getCurrentUser:async()=>({id}),rethrowControlFlow:()=>{},canUsePlatform:()=>true,moderationPath:'/platform/network-moderation',localPublisherEnabled:()=>true,actorScope:async()=>scope,browserRequest:()=>true,localApi:()=>true,audioTarget,boundedBytes,emptyCommand,maxWireBytes,maxAudioBytes,fetch:async()=>{calls++;return upstream;},process:{env}});
 const response=await handle(new Request('http://127.0.0.1:1234/audio',{headers:{'x-tidcs-scope':scope}}),{params:Promise.resolve({parts})});return {response,calls};
}
function pendingBody(){let cancelled=0;let release;const body=new ReadableStream({cancel(){cancelled++;return new Promise(resolve=>{release=resolve;});}});return {body,get cancelled(){return cancelled;},release:()=>release?.()};}
async function bounded(p){let timer;try{return await Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Gateway response blocked by upstream cleanup')),1000);})]);}finally{clearTimeout(timer);}}
test('actual gateway returns sanitized private 404 before pending upstream cancellation completes',async()=>{const b=pendingBody();try{const {response,calls}=await bounded(invoke(new Response(b.body,{status:404,headers:{'content-type':'application/json'}})));assert.equal(calls,1);assert.equal(b.cancelled,1);assert.equal(response.status,404);assert.equal(response.headers.get('cache-control'),'private, no-store');assert.deepEqual(await response.json(),{success:false,error:{code:'AUDIO_REQUEST_FAILED'}});}finally{b.release();}});
test('actual gateway rejects wrong upstream MIME before pending cancellation completes',async()=>{const b=pendingBody();try{const {response}=await bounded(invoke(new Response(b.body,{headers:{'content-type':'text/html'}})));assert.equal(response.status,503);assert.deepEqual(await response.json(),{success:false,error:{code:'AUDIO_RESPONSE_INVALID'}});assert.equal(b.cancelled,1);}finally{b.release();}});
test('actual gateway never dispatches upstream for a revoked author',async()=>{const {response,calls}=await invoke(null,{authorized:false});assert.equal(response.status,403);assert.equal(calls,0);});
test('actual gateway still returns exact bounded WAV for an authorized successful request',async()=>{const wav=new Uint8Array(44).fill(1);const {response,calls}=await invoke(new Response(wav,{headers:{'content-type':'audio/wav','content-length':'44'}}));assert.equal(calls,1);assert.equal(response.status,200);assert.deepEqual(new Uint8Array(await response.arrayBuffer()),wav);assert.equal(response.headers.get('cache-control'),'private, no-store');});
