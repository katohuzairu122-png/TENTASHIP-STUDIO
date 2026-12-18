/** Unmounted server-internal adapter candidate. Never call with browser actor or expose result to client.
 * Re-resolve via existing live custody service for each use; this snapshot grants no lease or production right.
 */
import {resolveCustodySync} from '../dist/11-production/av-sync.js';
import {encodeWav,decodeWav,sha256} from '../dist/11-production/narration.js';
import {fail} from '../dist/11-production/av-timeline.js';
import {parseAudio} from './p4d-plan.mjs';
export async function resolveCurrentHostNarration(custody,actorId,w,placements,resolveAuthorizedSource){
 const timeline=w.raw.snapshot.timeline,bytes=new Map();
 if(typeof resolveAuthorizedSource!=='function')fail('HOST_SOURCE_RESOLVER_REQUIRED');
 const checkSource=async()=>{const current=await resolveAuthorizedSource(actorId,timeline.source.projectId);
 // The source resolver must be actual trusted host logic and independently resolve the exact captures;
 // a project revision alone does not authenticate captured scene bytes.
 if(!current||JSON.stringify(current.source)!==JSON.stringify(timeline.source)||current.locale!==timeline.locale||JSON.stringify(current.captures)!==JSON.stringify(w.raw.captures.map(({id,sha256})=>({id,sha256}))))fail('HOST_CAPTURE_SOURCE_MISMATCH');};
 await checkSource();
 const port={async productionInput(scope){const x=await custody.productionInput(scope);const copy=new Uint8Array(x.bytes);bytes.set(scope.assetId,copy);return {...x,bytes:copy};}};
 const sync=await resolveCustodySync(port,actorId,timeline,timeline.revision,placements,[]);
 const e=sync.snapshot(),pcm=new Int16Array(timeline.durationSamples),cues=[];
 for(const clip of e.clips){const wav=bytes.get(clip.assetId);if(!wav||await sha256(wav)!==clip.binding.audioDigest)fail('HOST_AUDIO_CHANGED');pcm.set(decodeWav(wav),clip.startSample);}
 for(const c of e.cues){const scene=timeline.scenes.find(s=>s.startSample<=c.startSample&&c.endSample<=s.endSample);if(!scene)fail('HOST_CUE_REQUIRES_EXPLICIT_SCENE_FIT');cues.push({id:c.id,sceneId:scene.id,sourceDigest:scene.sourceDigest,startSample:c.startSample,endSample:c.endSample,caption:c.caption});}
 const wav=encodeWav(pcm),binding={format:'tidcs-p4d-local-audio-v1',workspaceDigest:w.workspaceDigest,wavSha256:await sha256(wav),cues,publicationBlocked:true,providerAuthorized:false,speechOriginVerified:false};
 const verified=await parseAudio(w,binding,wav);await checkSource();
 return {verified,wav,binding,originEvidence:e,publicationBlocked:true,hostAcceptance:false};
}
