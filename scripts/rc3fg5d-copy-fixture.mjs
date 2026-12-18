/** Fixture-only caller: match the existing strict Hono mount and report safe failure details. */
import assert from 'node:assert/strict';
const base='/api/v1/platform/tidcs-copy-review';
const uuid='[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}';
export async function callCopyFixture({app,env,signAccessToken,secret},method,path,id,body){
 const suffix=path==='/'?'':path;
 const valid=(suffix===''&&['GET','POST'].includes(method))||(method==='POST'&&new RegExp('^/'+uuid+'/review$').test(suffix))||(method==='GET'&&new RegExp('^/'+uuid+'/handoff$').test(suffix));
 assert.ok(valid,'Unexpected copy fixture route');
 const stage=suffix===''?(method==='POST'?'submit':'list'):suffix.endsWith('/review')?'review':'handoff';
 const tasks=[];
 const res=await app.request(base+suffix,{method,headers:{authorization:'Bearer '+await signAccessToken(id,secret),'content-type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})},env,{waitUntil:p=>tasks.push(p),passThroughOnException:()=>{}});
 await Promise.all(tasks);
 const type=res.headers.get('content-type')??'';
 if(!type.toLowerCase().startsWith('application/json'))throw Error(`Copy fixture ${stage}: HTTP ${res.status}, non-JSON response (expected strict mounted copy route)`);
 let envelope;try{envelope=await res.json();}catch{throw Error(`Copy fixture ${stage}: HTTP ${res.status}, malformed JSON envelope`);}
 if(!res.ok||envelope?.success!==true||!envelope.data||typeof envelope.data!=='object'){
  const code=envelope?.error?.code;
  throw Error(`Copy fixture ${stage}: HTTP ${res.status}, ${typeof code==='string'&&/^[A-Z0-9_]{1,80}$/.test(code)?code:'INVALID_ENVELOPE'}`);
 }
 assert.equal(res.status,stage==='submit'?201:200,`Copy fixture ${stage}: unexpected success status`);
 return envelope.data;
}
