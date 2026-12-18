import test from 'node:test';
import assert from 'node:assert/strict';
import {digest} from '../dist/09-integration/host-catalogue.js';
import {saveFixtureComposition,fixtureOfficialContent} from '../scripts/rc3fg5c1-fixture.mjs';
test('fixture binds to persisted JSONB representation rather than original key order',async()=>{
 const original={longKey:'source',a:1,layers:[{longKey:'layer',a:2}]};
 const stored={a:1,layers:[{a:2,longKey:'layer'}],longKey:'source'};
 assert.deepEqual(original,stored);assert.notEqual(await digest(original),await digest(stored));
 let called=0;const client={async query(sql,args){called++;assert.match(sql,/returning composition$/);assert.deepEqual(args,['project','Synthetic FG5C composition',original,'actor']);return {rows:[{composition:stored}]};}};
 assert.equal(await saveFixtureComposition(client,'project','actor',original),await digest(stored));assert.equal(called,1);
});
test('missing or ambiguous saved composition fails closed',async()=>{
 for(const rows of [[],[{composition:null}],[{composition:'invalid'}],[{composition:{}},{composition:{}}]])await assert.rejects(()=>saveFixtureComposition({query:async()=>({rows})},'p','a',{}));
});

test('all official fixtures have unique deterministic alphabetic labels and no numeric or contact data',()=>{
 const fixtures=Array.from({length:26},(_,i)=>fixtureOfficialContent(i+1));
 assert.equal(new Set(fixtures.map(f=>f.body)).size,26);
 for(const [i,f] of fixtures.entries()){
  assert.deepEqual(f,fixtureOfficialContent(i+1));
  assert.equal(f.contentLocale,'de');
  assert.doesNotMatch(f.title+' '+f.body,/[0-9@]/);
  assert.match(f.body,/Testfall [A-Z]$/);
 }
});
test('fixture generator rejects invalid indices',()=>{
 for(const i of [0,-1,27,1.5,NaN,'1',null])assert.throws(()=>fixtureOfficialContent(i));
});
