import { randomUUID } from 'node:crypto';
import { Client } from 'pg';
import { Hono } from 'hono';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Bindings } from '../../src/config/env';
import { signAccessToken, signImpersonationToken, signCashierAccessToken } from '../../src/auth/jwt';
import { errorHandler } from '../../src/lib/error-handler';
import { platformTidcsProjectRoutes } from '../../src/tidcs/projects.routes';
import { localProjectDatabase } from '../../src/tidcs/project-contract';

const url=process.env.TIDCS_RC3_DB_URL;
const enabled=process.env.TIDCS_ALLOW_RC3_DB_REHEARSAL==='yes';
const base='/api/v1/platform/tidcs/projects';
const secret='synthetic-rc3-local-fixture-not-a-production-secret';
const doc={"productId":"loyalty","templateId":"social-portrait","width":1080,"height":1350,"palette":{"base":"#172d36","secondary":"#31545b","accent":"#d9bc83","ink":"#fff8ec","muted":"#dce8e8"},"background":"gradient","angle":150,"layers":[{"id":"hero","name":"Hero visual","kind":"art","rect":{"x":0,"y":29,"width":100,"height":43},"visible":true,"locked":false,"opacity":100,"text":"","color":"#d9bc83","font":"sans","size":36,"weight":400,"align":"left","assetId":null,"fit":"cover","focusX":50,"focusY":50},{"id":"brand","name":"Master identity","kind":"text","rect":{"x":8,"y":5,"width":84,"height":5},"visible":true,"locked":false,"opacity":100,"text":"TENTASHIP","color":"#fff8ec","font":"sans","size":42,"weight":800,"align":"left","assetId":null,"fit":"contain","focusX":50,"focusY":50},{"id":"product","name":"Product label","kind":"text","rect":{"x":8,"y":13,"width":84,"height":5},"visible":true,"locked":false,"opacity":100,"text":"Tentaship Loyalty","color":"#d9bc83","font":"sans","size":28,"weight":600,"align":"left","assetId":null,"fit":"cover","focusX":50,"focusY":50},{"id":"headline","name":"Headline","kind":"text","rect":{"x":8,"y":19,"width":84,"height":14},"visible":true,"locked":false,"opacity":100,"text":"Every visit has value.","color":"#fff8ec","font":"sans","size":54,"weight":800,"align":"left","assetId":null,"fit":"cover","focusX":50,"focusY":50},{"id":"description","name":"Supporting copy","kind":"text","rect":{"x":8,"y":74,"width":84,"height":9},"visible":true,"locked":false,"opacity":100,"text":"Discover the service and how participation works.","color":"#dce8e8","font":"sans","size":27,"weight":400,"align":"left","assetId":null,"fit":"cover","focusX":50,"focusY":50},{"id":"action","name":"Action · QR pending","kind":"text","rect":{"x":8,"y":84,"width":60,"height":5},"visible":true,"locked":false,"opacity":100,"text":"Explore the service  ↗","color":"#d9bc83","font":"sans","size":25,"weight":600,"align":"left","assetId":null,"fit":"cover","focusX":50,"focusY":50},{"id":"footer","name":"Institutional footer","kind":"text","rect":{"x":8,"y":91,"width":84,"height":4},"visible":true,"locked":false,"opacity":100,"text":"One account. Every loyalty.","color":"#fff8ec","font":"sans","size":25,"weight":800,"align":"left","assetId":null,"fit":"cover","focusX":50,"focusY":50},{"id":"conditions","name":"Conditions","kind":"text","rect":{"x":8,"y":96,"width":84,"height":3},"visible":true,"locked":false,"opacity":100,"text":"Concept only · Eligibility subject to verified policy.","color":"#dce8e8","font":"sans","size":17,"weight":400,"align":"left","assetId":null,"fit":"cover","focusX":50,"focusY":50}],"family":"lifestyle","locale":"en"};
function objectOf(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Expected JSON object');
  return value as Record<string, unknown>;
}
async function dataOf(response: Response) {
  const envelope = objectOf(await response.json());
  expect(response.ok).toBe(true);
  expect(envelope.success).toBe(true);
  return objectOf(envelope.data);
}
const cmd=(title='RC3 concept')=>({title,composition:doc});
describe.skipIf(!enabled)('RC3A real Hono, JWT, authority, Drizzle and PostgreSQL (local only)',()=>{
 let client:Client;
 let owner:string,other:string,support:string,business:string,token:string,otherToken:string,supportToken:string,businessToken:string,projectId:string;
 let postsBefore:number;
 const app=new Hono<{Bindings:Bindings}>();app.onError(errorHandler);app.route(base,platformTidcsProjectRoutes);
 async function call(method:string,path='',body?:unknown,auth:string|null=token,over:Partial<Bindings>={}){
  const headers=new Headers({'content-type':'application/json'});if(auth)headers.set('authorization','Bearer '+auth);
  const tasks:Promise<unknown>[]=[];const ctx={waitUntil:(p:Promise<unknown>)=>{tasks.push(p);},passThroughOnException:()=>{}} as unknown as ExecutionContext;
  const env={ENVIRONMENT:'development',NETWORK_FEED_ENABLED:'true',TIDCS_PROJECTS_API_ENABLED:'true',PLATFORM_IMPERSONATION_ENABLED:'true',JWT_ACCESS_SECRET:secret,HYPERDRIVE:{connectionString:url},...over} as unknown as Bindings;
  const response=await app.request(base+path,{method,headers,...(body===undefined?{}:{body:JSON.stringify(body)})},env,ctx);await Promise.all(tasks);return response;
 }
 async function fixture(role:string|null){return (await client.query<{id:string}>("insert into users(email,password_hash,full_name,status,platform_role) values ($1,'unused','Synthetic RC3 author','active',$2) returning id",[`rc3-${randomUUID()}@example.test`,role])).rows[0]!.id;}
 beforeAll(async()=>{
  if(!localProjectDatabase(url))throw Error('Refusing non-disposable database');client=new Client({connectionString:url!});await client.connect();
  const identity=(await client.query('select current_database() as db,current_user as actor')).rows[0];expect(identity).toEqual({db:'tidcs_rc3_rehearsal',actor:'tidcs'});
  expect((await client.query('select count(*)::int as n from drizzle.__drizzle_migrations')).rows[0]?.n).toBe(175);
  owner=await fixture('admin');other=await fixture('admin');support=await fixture('support');business=await fixture(null);
  token=await signAccessToken(owner,secret);otherToken=await signAccessToken(other,secret);supportToken=await signAccessToken(support,secret);businessToken=await signAccessToken(business,secret);
  postsBefore=(await client.query('select count(*)::int as n from network_posts')).rows[0]!.n;
 });
 afterAll(async()=>{if(client)await client.end();});
 it('fails closed for absent flag, production environment, non-local database and missing JWT',async()=>{
  for(const over of [{TIDCS_PROJECTS_API_ENABLED:'false'},{ENVIRONMENT:'production' as const},{NETWORK_FEED_ENABLED:'false'},{HYPERDRIVE:{connectionString:'postgresql://tidcs:x@example.test:55432/tidcs_rc3_rehearsal'} as Hyperdrive}])expect((await call('GET','',undefined,token,over)).status).toBe(404);
  expect((await call('GET','',undefined,null)).status).toBe(401);
 });
 it('denies support without author grant, business-only, impersonated and cashier tokens',async()=>{
  expect((await call('GET','',undefined,supportToken)).status).toBe(403);expect((await call('GET','',undefined,businessToken)).status).toBe(403);
  const impersonation=await signImpersonationToken(owner,other,secret);expect((await call('GET','',undefined,impersonation.token)).status).toBe(403);
  const cashier=await signCashierAccessToken(owner,secret,{sessionId:randomUUID(),businessId:randomUUID()});expect((await call('GET','',undefined,cashier)).status).toBe(403);
 });
 it('rejects forged ownership, approval fields, remote assets and oversized bodies',async()=>{
  for(const body of [{...cmd(),ownerId:other},{...cmd(),publicationApproved:true},{...cmd(),composition:{...doc,qrUrl:'https://example.test/'}},{...cmd(),composition:{...doc,layers:[{...doc.layers[0],assetId:'remote'}]}}])expect((await call('POST','',body)).status).toBe(400);
  expect((await call('POST','',{...cmd(),title:'a'.repeat(140000)})).status).toBe(413);
 });
 it('creates an owned project and reads its current revision and list through actual SQL',async()=>{
  const res=await call('POST','',cmd());expect(res.status).toBe(201);const data=await dataOf(res);expect(data).toMatchObject({revision:1,title:'RC3 concept',publicationBlocked:true});if(typeof data.id !== 'string')throw Error('Missing project ID');projectId=data.id;
  const detail=await call('GET','/'+projectId);expect(detail.status).toBe(200);expect(detail.headers.get('cache-control')).toContain('no-store');expect(await dataOf(detail)).toMatchObject({id:projectId,revision:1,composition:doc,publicationBlocked:true});
  expect((await dataOf(await call('GET'))).projects).toEqual(expect.arrayContaining([expect.objectContaining({id:projectId,revision:1})]));
 });
 it('prevents cross-author reads, revision history and edits even for another administrator',async()=>{
  for(const path of ['/'+projectId,'/'+projectId+'/revisions','/'+projectId+'/revisions/1'])expect((await call('GET',path,undefined,otherToken)).status).toBe(404);
  expect((await call('PATCH','/'+projectId,{...cmd('Not allowed'),expectedRevision:1},otherToken)).status).toBe(404);expect((await dataOf(await call('GET','',undefined,otherToken))).projects).toEqual([]);
 });
 it('serializes concurrent saves and rejects a stale revision without a duplicate event',async()=>{
  const responses=await Promise.all([call('PATCH','/'+projectId,{...cmd('Revision A'),expectedRevision:1}),call('PATCH','/'+projectId,{...cmd('Revision B'),expectedRevision:1})]);expect(responses.map(r=>r.status).sort()).toEqual([200,409]);
  expect((await call('PATCH','/'+projectId,{...cmd(),expectedRevision:1})).status).toBe(409);
  const list=(await dataOf(await call('GET','/'+projectId+'/revisions'))).revisions;if(!Array.isArray(list))throw Error('Missing revision list');expect(list.map(r=>objectOf(r).revision)).toEqual([2,1]);
  expect((await dataOf(await call('GET','/'+projectId+'/revisions/1'))).title).toBe('RC3 concept');
 });
 it('rechecks role revocation on the same signed session',async()=>{
  await client.query("update users set platform_role='support' where id=$1",[owner]);try{expect((await call('GET','/'+projectId)).status).toBe(403);}finally{await client.query("update users set platform_role='admin' where id=$1",[owner]);}
 });
 it('rolls back both head and revision when transactional audit insert fails',async()=>{
  // Synthetic failure injection, permitted only in the dedicated disposable RC3 database.
  expect(projectId).toMatch(/^[0-9a-f-]{36}$/i);
  const name='tidcs_rc3_audit_fixture_'+randomUUID().replaceAll('-','');
  await client.query(`alter table audit_log add constraint ${name} check (action <> 'tidcs.project_revision_saved' or entity_id <> '${projectId}'::uuid) not valid`);
  try{expect((await call('PATCH','/'+projectId,{...cmd('Must roll back'),expectedRevision:2})).status).toBe(500);}finally{await client.query(`alter table audit_log drop constraint ${name}`);}
  expect((await client.query('select current_revision from tidcs_projects where id=$1',[projectId])).rows[0]?.current_revision).toBe(2);
  expect((await client.query('select count(*)::int as n from tidcs_project_revisions where project_id=$1',[projectId])).rows[0]?.n).toBe(2);
 });
 it('commits exactly two revision records and two transactional host audit entries; cannot publish',async()=>{
  const history=(await client.query('select revision,actor_id from tidcs_project_revisions where project_id=$1 order by revision',[projectId])).rows;expect(history).toEqual([{revision:1,actor_id:owner},{revision:2,actor_id:owner}]);
  const audit=(await client.query('select action,actor_user_id,metadata from audit_log where entity_type=$1 and entity_id=$2 order by created_at',[ 'tidcs_project',projectId])).rows;expect(audit).toHaveLength(2);expect(audit.map(a=>a.action).sort()).toEqual(['tidcs.project_created','tidcs.project_revision_saved']);expect(audit.every(a=>a.actor_user_id===owner&&a.metadata.publicationBlocked===true)).toBe(true);
  expect((await call('POST','/'+projectId+'/publish',{})).status).toBe(404);expect((await client.query('select count(*)::int as n from network_posts')).rows[0]!.n).toBe(postsBefore);
 });
});
