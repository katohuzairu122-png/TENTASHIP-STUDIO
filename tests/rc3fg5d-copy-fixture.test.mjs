import test from 'node:test';import assert from 'node:assert/strict';
import {callCopyFixture} from '../scripts/rc3fg5d-copy-fixture.mjs';
const id='00000000-0000-4000-8000-000000000001',base='/api/v1/platform/tidcs-copy-review';
const json=(data,status)=>Response.json(data,{status});
function fixture(handler){return {app:{request:handler},env:{},signAccessToken:async()=> 'local-fixture-token',secret:'local'};}
test('copy fixture uses strict mount root and unchanged review and handoff paths',async()=>{
 const calls=[];const f=fixture(async(path,opt)=>{calls.push([path,opt.method]);return json({success:true,data:{ok:true}},opt.method==='POST'&&path===base?201:200);});
 for(const [method,path] of [['GET',''],['POST','/'],['POST','/'+id+'/review'],['GET','/'+id+'/handoff']])assert.deepEqual(await callCopyFixture(f,method,path,id),{ok:true});
 assert.deepEqual(calls,[[base,'GET'],[base,'POST'],[base+'/'+id+'/review','POST'],[base+'/'+id+'/handoff','GET']]);
 await assert.rejects(()=>callCopyFixture(f,'POST','/'+id+'/publish',id),/Unexpected copy fixture route/);
});
test('plain 404 yields safe stage/status diagnostic rather than JSON parse failure',async()=>{
 await assert.rejects(()=>callCopyFixture(fixture(async()=>new Response('404 Not Found',{status:404})),'POST','',id),/submit: HTTP 404, non-JSON response/);
});
test('JSON error exposes only safe code, never arbitrary body or credentials',async()=>{
 await assert.rejects(()=>callCopyFixture(fixture(async()=>json({success:false,error:{code:'COPY_CONFLICT',message:'private content'}},409)),'GET','/'+id+'/handoff',id),e=>e.message==='Copy fixture handoff: HTTP 409, COPY_CONFLICT');
 await assert.rejects(()=>callCopyFixture(fixture(async()=>json({success:false,error:{code:'secret url: abc'}},403)),'GET','',id),e=>e.message==='Copy fixture list: HTTP 403, INVALID_ENVELOPE');
});
test('malformed or successful but untrusted envelopes fail closed',async()=>{
 await assert.rejects(()=>callCopyFixture(fixture(async()=>new Response('{',{headers:{'content-type':'application/json'}})),'GET','',id),/malformed JSON envelope/);
 await assert.rejects(()=>callCopyFixture(fixture(async()=>json({success:true},200)),'GET','',id),/INVALID_ENVELOPE/);
});
