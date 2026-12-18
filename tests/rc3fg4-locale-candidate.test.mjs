import {test} from 'node:test';import assert from 'node:assert/strict';
import {projectLocalePolicy,localeCandidateMatrix} from '../dist/09-integration/publisher-locale-candidate.js';
import {parseDraftHandoff} from '../dist/09-integration/draft-handoff.js';
const original=()=>({version:'builtin-provisional-1',supportedLocales:['en','fr','es','ar'],lexiconLocales:['en','fr','es'],lexicon:[{id:'existing'}]});
test('candidate expands parser only and preserves original policy version, rules and locale lists',()=>{const p=original(),before=structuredClone(p),q=projectLocalePolicy(p);assert.deepEqual(p,before);assert.equal(q.supportedLocales.length,12);assert.deepEqual(q.lexiconLocales,p.lexiconLocales);assert.deepEqual(q.lexicon,p.lexicon);assert.equal(q.version,p.version);});
test('nine languages require human screening and all remain publication blocked',()=>{const m=localeCandidateMatrix(projectLocalePolicy(original()));assert.equal(m.filter(x=>x.requiresHumanScreening).length,9);assert.equal(m.filter(x=>x.currentPublisher).length,4);assert.ok(m.every(x=>x.candidateParser&&x.publicationBlocked));});
test('unexpected active locale contract fails closed',()=>{assert.throws(()=>projectLocalePolicy({...original(),supportedLocales:['en','fr','es','ar','de']}),/HOST_POLICY_CHANGED/);});
test('unexpected lexicon scope fails closed',()=>{assert.throws(()=>projectLocalePolicy({...original(),lexiconLocales:['en','de']}),/HOST_POLICY_CHANGED/);});
test('candidate cannot activate unsupported draft handoff',()=>{assert.throws(()=>parseDraftHandoff({format:'tidcs-media-draft-v1',publicationBlocked:true,title:'Test',body:'Test',contentLocale:'de'}));});
