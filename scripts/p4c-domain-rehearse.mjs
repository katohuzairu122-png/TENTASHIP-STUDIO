import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {syntheticStudio,presetCommand,motionCommand} from '../dist/11-production/av-studio-local.js';
import {MockGenerationCoordinator} from '../dist/11-production/ai-generation-job.js';
import {makeBrief} from '../dist/11-production/ai-generation-contract.js';
import {fixture} from './p4b-fixture.mjs';
import {inspectAssociation,inspectCommand} from '../dist/13-intelligence/governed-preview.js';
const [python,library,id,origin,state,...extra]=process.argv.slice(2);
assert.ok(python&&library&&/^[a-f0-9]{32}$/.test(id??'')&&/^[a-f0-9]{64}$/.test(origin??'')&&['confirmed','archived'].includes(state)&&!extra.length);
const read=()=>JSON.parse(execFileSync(python,['-B',fileURLToPath(new URL('p4b-local-custody-readback.py',import.meta.url)),'--library',library,'--asset',id,'--origin',origin],{encoding:'utf8',timeout:30000,maxBuffer:8192}));
const a=read();assert.equal(a.state,state);const f=await fixture(a);f.ports.readAsset=read;
const prepared=JSON.stringify(f.p);const r=await inspectAssociation(f.ports,f.ref);assert.equal(r.status,'BLOCKED_PREPARATION_ONLY');assert.equal(r.assetState,state);assert.equal(r.references.assetId,id);assert.equal(r.references.originDigest,origin);assert.ok(r.reasons.includes('AV_PROJECT_BINDING_UNVERIFIED'));assert.ok(r.reasons.includes('PUBLISHER_VIDEO_CAPABILITY_UNVERIFIED'));assert.equal(r.reasons.includes('AV_CUSTODY_NOT_CURRENT'),state==='archived');
f.head.revision++;f.head.sha256='c'.repeat(64);f.clock(101);const stale=await inspectAssociation(f.ports,f.ref);assert.equal(stale.currentness,'blocked');assert.ok(stale.reasons.includes('SOURCE_CURRENTNESS_BLOCKED'));assert.equal(stale.reviewItemIds.length,1);f.clock(102);assert.deepEqual((await inspectAssociation(f.ports,f.ref)).reviewItemIds,stale.reviewItemIds);assert.equal(JSON.stringify(f.p),prepared);assert.deepEqual(read(),a);
for(const z of [r,stale]){assert.equal(z.publicationBlocked,true);for(const key of ['draftSaved','attachmentStored','jobRegistered','actualModerationVerified','publicationAuthorized','submissionAuthorized','hostAcceptance','releaseReady','providerAuthorized','reviewEligible','productionInput'])assert.equal(z[key],false);assert.equal(z.externalCalls,0);assert.equal(z.externalSpendMinor,0);}
for(const op of ['save','attach','detach','publish','submit','schedule','delete'])assert.throws(()=>inspectCommand(op),/OPERATION_DENIED/);
// Separate six-scene editor fixture. This is NOT the two-scene renderer input.
const x=await syntheticStudio(),y=await syntheticStudio();assert.equal(x.editor.snapshot().timeline.durationSamples,1323000);assert.equal(x.editor.snapshot().timeline.scenes.length,6);
x.editor.edit(1,presetCommand('scene-1','custom-shape','motion-1',300,'slide'));
y.editor.edit(1,motionCommand('scene-1','custom-shape','motion-1',300,{property:'x',from:0,to:400,interpolation:'linear',startFrame:0,endFrame:300}));
const editDigest=await x.editor.contentDigest();assert.equal(editDigest,await y.editor.contentDigest());
const c=new MockGenerationCoordinator(()=>f.ctx,()=>1000);const b=makeBrief('image.decorative.v1');await assert.rejects(c.quote(b),/PROVIDER_DISABLED/);c.setMockEnabled(true);const q=await c.quote(b);assert.equal(q.maximumMinor,0);const j=c.reserve(q.id,q.requestDigest,true);const unknown=await c.dispatch(j.id,j.version,'timeout-after-submit');assert.equal(unknown.accounting,'uncertain');assert.throws(()=>c.preview(j.id));const q2=await c.quote(b);assert.throws(()=>c.reserve(q2.id,q2.requestDigest,true),/IN_FLIGHT_LIMIT/);const settled=await c.reconcile(j.id,unknown.version);assert.equal(settled.state,'cancelled-confirmed');assert.equal(settled.attempts,1);assert.equal(c.describe().externalCalls,0);assert.equal(c.describe().externalSpendMinor,0);c.setMockEnabled(false);
console.log(JSON.stringify({format:'tidcs-p4c-local-domain-v1',state,assetId:id,originDigest:origin,inspection:r,staleInspection:stale,editorFixture:{frames:1800,ticks:1323000,guidedAdvancedDigest:editDigest,rendered:false},mock:{outcome:unknown.state,reconciled:settled.state,attempts:1,externalCalls:0,externalSpendMinor:0},fixtureOnly:true,publicationBlocked:true,releaseReady:false}));
