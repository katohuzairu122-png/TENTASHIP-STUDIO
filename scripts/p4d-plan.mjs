/** Local pipeline. No browser-supplied approval or live-host authority. */
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {bounded,loadWorkspace} from './p4d-workspace.mjs';
import {fields,items,identifier,int,digest,fail,FRAME,unique} from '../dist/11-production/av-timeline.js';
import {decodeWav,sha256,maxBytes} from '../dist/11-production/narration.js';
import {parseMappedCues,serializeCaptions,readability} from '../dist/11-production/av-captions.js';
import {mouthEnergy} from '../dist/11-production/av-sync.js';
import {parseCharacter,characterDigest} from '../dist/11-production/av-character-registry.js';
import {evaluateRig} from '../dist/11-production/character-rig.js';
import {sampleChannel} from '../dist/11-production/av-motion.js';
const json=async (p,n=256*1024)=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await bounded(p,n)));
const hash=x=>sha256(new TextEncoder().encode(JSON.stringify(x)));
export async function parseAudio(w,raw,bytes){
 const t=w.raw.snapshot.timeline,r=fields(raw,['format','workspaceDigest','wavSha256','cues','publicationBlocked','providerAuthorized','speechOriginVerified']);
 if(r.format!=='tidcs-p4d-local-audio-v1'||r.workspaceDigest!==w.workspaceDigest||r.publicationBlocked!==true||r.providerAuthorized!==false||r.speechOriginVerified!==false||await sha256(bytes)!==digest(r.wavSha256))fail('AUDIO_SOURCE_MISMATCH');
 const pcm=decodeWav(bytes);if(pcm.length!==t.durationSamples)fail('EXACT_TIMELINE_PCM_REQUIRED');
 let last=0;const cues=items(r.cues,1,256).map((v,i)=>{const c=fields(v,['id','sceneId','sourceDigest','startSample','endSample','caption']),scene=t.scenes.find(s=>s.id===c.sceneId);if(!scene||c.sourceDigest!==scene.sourceDigest)fail('CUE_CAPTURE_MISMATCH');const startSample=int(c.startSample,Math.max(scene.startSample,last),scene.endSample-23),endSample=int(c.endSample,startSample+23,scene.endSample);
 if(pcm.subarray(last,startSample).some(x=>x!==0)||!pcm.subarray(startSample,endSample).some(x=>x!==0))fail('UNBOUND_OR_EMPTY_AUDIO');last=endSample;
 return {clipId:'wav-'+i,id:c.id,caption:c.caption,sourceStartSample:startSample,sourceEndSample:endSample,startSample,endSample};
 });
 if(pcm.subarray(last).some(x=>x!==0))fail('UNBOUND_AUDIO_TAIL');
 const mapped=parseMappedCues(cues,t.durationSamples);unique(mapped.map(c=>c.id));if(mapped.some(c=>readability(c,t.locale).hardErrors.length))fail('CAPTION_NO_VISIBLE_FRAME');
 return {pcm,cues:mapped,sourceAudioSha256:r.wavSha256,bindingDigest:await hash(raw)};
}
export async function loadRig(dir){
 const r=await json(join(dir,'definition.json')),c=await parseCharacter(r);if(c.parts.some(p=>p.mime!=='image/png')||c.parts.length>16)fail('LOCAL_RIG_PNG_ONLY');
 // The candidate never accepts or infers approved rights, even for owner-supplied parts.
 const open=c.expressions.find(e=>e.expressionId==='open'),closed=c.expressions.find(e=>e.expressionId==='closed'),gesture=c.gestures.find(g=>g.gestureId==='speak'),pose=c.poses.find(p=>p.poseId==='neutral');
 if(!open||!closed||!pose||!gesture||open.partIds.some(p=>closed.partIds.includes(p)))fail('RIG_EXPRESSION_CONTRACT');
 let total=0;const seen=new Set();for(const p of c.parts){if(seen.has(p.assetRef))fail('DUPLICATE_PART_ASSET');seen.add(p.assetRef);const b=await bounded(join(dir,p.assetRef+'.png'),4*1024*1024);total+=b.length;if(total>16*1024*1024||await sha256(b)!==p.sha256)fail('RIG_ASSET_DIGEST');if(b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||b.length<24||b.readUInt32BE(16)!==p.width||b.readUInt32BE(20)!==p.height)fail('RIG_PNG_GEOMETRY');}
 return {definition:c,definitionDigest:await characterDigest(c),pose,open,closed,gesture};
}
export async function buildPlan(w,a,rig){
 const t=w.raw.snapshot.timeline,frames=t.durationSamples/FRAME,scenes=t.scenes.map(s=>({id:s.id,sourceDigest:s.sourceDigest,doc:w.source(s.sourceSceneId)}));
 // No silent substitution of unsupported artwork, gradient or font families.
 for(const s of scenes){if(s.doc.background!=='solid'||s.doc.layers.some(l=>l.visible&&(l.kind==='art'||l.kind==='text'&&l.font!=='sans')))fail('UNSUPPORTED_CAPTURE_LAYER_OR_STYLE');}
 const states=[];for(let f=0;f<frames;f++){const tick=f*FRAME,s=t.scenes.find(x=>tick>=x.startSample&&tick<x.endSample),visual=w.editor.evaluate(tick);
 const cue=a.cues.find(c=>c.startSample<=tick&&tick<c.endSample),mouth=cue?mouthEnergy(a.pcm,tick,Math.min(tick+FRAME,cue.endSample,s.endSample)):'closed';
 const pose=structuredClone(rig.pose.joints);if(cue){const g=rig.gesture,k=Math.floor((tick-cue.startSample)/FRAME)%g.frames;for(const j of g.joints){const target=pose.find(p=>p.id===j.jointId);for(const ch of j.channels)target.transform[ch.property]=sampleChannel(ch,g.frames,k);}}
 const joints=evaluateRig(rig.definition.rig,pose);const hide=new Set((mouth==='open'?rig.closed:rig.open).partIds);
 states.push({frame:f,sceneId:s.id,objects:visual.objects,caption:cue?.caption??null,mouth,parts:rig.definition.parts.filter(p=>!hide.has(p.partId)).map(p=>({id:p.partId,matrix:joints.find(j=>j.id===p.jointId).matrix,opacity:joints.find(j=>j.id===p.jointId).opacity}))});
 }
 const srt=serializeCaptions(a.cues,t.durationSamples,'srt'),vtt=serializeCaptions(a.cues,t.durationSamples,'vtt'),transcript=a.cues.map(c=>c.caption).join('\n')+'\n';
 const manifest={format:'tidcs-p4d-render-plan-v1',workspaceDigest:w.workspaceDigest,source:t.source,timelineRevision:t.revision,locale:t.locale,canvas:t.canvas,frames,sourceSamples:t.durationSamples,outputSamples:frames*1600,audioSha256:a.sourceAudioSha256,audioBindingDigest:a.bindingDigest,rigDigest:rig.definitionDigest,framePlanDigest:await hash(states),srtSha256:await sha256(new TextEncoder().encode(srt)),vttSha256:await sha256(new TextEncoder().encode(vtt)),publicationBlocked:true,providerAuthorized:false,releaseReady:false,hostAuthorityVerified:false,approvedCharacterVerified:false,speechOriginVerified:false};
 return {manifest,scenes,parts:rig.definition.parts,states,srt,vtt,transcript,cues:a.cues};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const [workspace,audio,wav,rig,...extra]=process.argv.slice(2);if(!workspace||!audio||!wav||!rig||extra.length)throw Error('WORKSPACE AUDIO_BINDING WAV RIG_DIRECTORY');
 const w=await loadWorkspace(workspace),a=await parseAudio(w,await json(audio),await bounded(wav,maxBytes)),r=await loadRig(rig);
 process.stdout.write(JSON.stringify(await buildPlan(w,a,r)));
}
