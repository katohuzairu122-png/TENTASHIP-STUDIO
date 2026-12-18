// Explicit opt-in, disposable localhost-only database. No host or staging connection.
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {postgresDatabase} from '../dist/08-persistence/postgres.js';
import {initializeReview,createGovernanceStore} from '../dist/08-persistence/governance-store.js';
import {executeGovernance} from '../dist/07-application/governance-service.js';
import {appendProductProposal,listProductHistory} from '../dist/08-persistence/product-history.js';
import {governancePermissions} from '../dist/04-policy/governance.js';
import {freshPlanning} from '../dist/05-campaign/planning.js';
if(process.env.TIDCS_ALLOW_DISPOSABLE_REHEARSAL!=='yes')throw Error('Explicit disposable rehearsal authorization required.');
const url=new URL(process.env.TIDCS_REHEARSAL_URL??'');
if(!['postgres:','postgresql:'].includes(url.protocol)||!['127.0.0.1','[::1]','localhost'].includes(url.hostname)||url.pathname!=='/tidcs_rehearsal'||url.search||url.hash)throw Error('Use only a dedicated local database named tidcs_rehearsal, without connection options.');
const {Client}=await import('pg');const client=new Client({connectionString:url.href});const schema='tidcs_rehearsal_'+randomUUID().replaceAll('-','');let created=false;await client.connect();
try{
 const identity=await client.query('select current_database() as name');assert.equal(identity.rows[0].name,'tidcs_rehearsal');await client.query(`CREATE SCHEMA ${schema}`);created=true;await client.query(`SET search_path TO ${schema}, pg_catalog`);
 const ddl=await readFile(new URL('../integration/candidates/UNNUMBERED-preparation-schema.sql',import.meta.url),'utf8');await client.query(ddl);
 const db=postgresDatabase(client);let actorId='author',clock=10;const principal=async()=>({id:actorId,scope:'platform',active:true,impersonating:false,permissions:governancePermissions});
 const evidence=async()=>({campaignId:'c1',productId:'loyalty',locale:'en',audience:'customer',contentSha256:'a'.repeat(64),productVersion:'p1',releaseRef:'r1',available:true,policyVersion:'policy1',policyActive:true,brandVersion:'b1',brandApproved:true,destinationVersion:'d1',destinationApproved:true,moderationRef:'m1',moderationContentSha256:'a'.repeat(64),moderationPassed:true,assets:[{id:'logo',sha256:'b'.repeat(64),rightsRef:'r',approvalRef:'a',status:'approved'}]});
 const resolvers={principal,evidence,campaign:async(_tx,id)=>id==='c1'?{campaignId:id,productId:'loyalty',locale:'en',audience:'customer',authorId:'author'}:null,now:()=>clock++};const store=createGovernanceStore(db,resolvers);const run=(action,expectedRevision)=>executeGovernance(store,{campaignId:'c1',action,expectedRevision,reason:'Disposable fixture'});
 await initializeReview(db,resolvers,'c1');await run('submit',1);actorId='reviewer';await run('approve',2);actorId='operator';assert.equal((await run('release_check',3)).publicationBlocked,true);await assert.rejects(()=>run('release_check',3),/REVISION_CONFLICT/);assert.equal(Number((await client.query('SELECT count(*) FROM tidcs_preparation_events')).rows[0].count),4);
 const p=freshPlanning().products[0];await appendProductProposal(db,resolvers,p,0);await appendProductProposal(db,resolvers,{...p,revision:2,claim:'available',releaseEvidenceRef:'fake'},1);const versions=await listProductHistory(db,resolvers,p.id);assert.equal(versions[0].record.claim,'unverified');assert.equal(versions[0].record.releaseEvidenceRef,'');
 await assert.rejects(()=>client.query("INSERT INTO tidcs_preparation_reviews VALUES ('bad',1,'{\"campaignId\":null,\"revision\":1}'::jsonb)"));
 // Force an audit insert failure and verify the state change is rolled back.
 await client.query("ALTER TABLE tidcs_preparation_events ADD CONSTRAINT rehearsal_audit_failure CHECK (revision < 5)");await assert.rejects(()=>run('archive',4));assert.equal((await client.query("SELECT revision FROM tidcs_preparation_reviews WHERE campaign_id='c1'")).rows[0].revision,4);
 console.log('PASS: isolated PostgreSQL candidate DDL, revision history, independent review, stale revision, JSON null rejection and audit rollback. Publication blocked.');
}finally{try{if(created)await client.query(`DROP SCHEMA ${schema} CASCADE`);}finally{await client.end();}}
