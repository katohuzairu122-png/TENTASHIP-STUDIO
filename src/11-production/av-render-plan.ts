/** P3A: closed synthetic render plan, no arbitrary project, authority or provider input. */
import {effectsFixture} from './av-effects-fixture.js';
import {blendComponent,transitions} from './av-effects.js';
import {composeCaptions} from './av-captions.js';
import {FRAME,TICKS,fail} from './av-timeline.js';
import {sha256} from './narration.js';
const enc=new TextEncoder();
export const profiles=['landscape','portrait','square'] as const;
export async function syntheticRenderPlan(profile:unknown,preset:unknown){
 if(!profiles.includes(profile as typeof profiles[number])||!transitions.includes(preset as typeof transitions[number]))return fail('RENDER_PROFILE');
 const f=await effectsFixture(profile as typeof profiles[number]);
 const e=await f.effects.replace(1,{boundaries:[{id:'boundary-1',outgoingSceneId:'scene-1',incomingSceneId:'scene-2',preset,durationFrames:preset==='cut-v1'?0:30}],annotations:[{id:'annotation-1',sceneId:'scene-2',target:'SYNTHETIC_TARGET',preset:'focus-marker-v1',startFrame:40,endFrame:300,stroke:6}]});
 await e.assertCurrent(f.timeline);const sub=await composeCaptions(f.timeline,f.sync),effect=e.snapshot(),sync=f.sync.snapshot(),pcm=f.sync.syntheticPcm();
 const frames=f.timeline.durationSamples/FRAME;if(frames!==600||pcm.length!==441000||TICKS!==22050||FRAME!==735||effect.mode!=='SYNTHETIC_LOCAL')return fail('RENDER_FIXTURE');
 const states=Array.from({length:frames},(_,n)=>{const v=e.frame(n);if(!v)return fail('RENDER_FRAME');const colors=(p:typeof v.incoming,x:number)=>({background:p.background,targetColor:p.targetColor,x});let layers:{background:number[];targetColor:number[];x:number}[]=[colors(v.incoming,0)];if(v.transition?.preset==='crossfade-v1'){const tr=v.transition,blend=(a:number[],b:number[])=>a.map((x,i)=>blendComponent(x,b[i],tr.weight));layers=[{background:blend(tr.outgoing.background,v.incoming.background),targetColor:blend(tr.outgoing.targetColor,v.incoming.targetColor),x:0}];}else if(v.transition)layers=[colors(v.transition.outgoing,v.transition.outgoingX),colors(v.incoming,v.transition.incomingX)];return {frame:n,layers,overlays:v.overlays.map(a=>({preset:a.preset,bounds:a.bounds,stroke:a.stroke})),caption:v.cue?.caption??null};});
 if(e.frame(frames)!==null)return fail('RENDER_TERMINAL');
 const bytes=new Uint8Array(pcm.length*2),dv=new DataView(bytes.buffer);for(let i=0;i<pcm.length;i++)dv.setInt16(i*2,pcm[i]!,true);
 const srt=sub.sidecar('srt'),vtt=sub.sidecar('vtt');
 const manifest={format:'tidcs-p3a-synthetic-input-v1',mode:'SYNTHETIC_LOCAL',profile,preset,canvas:f.timeline.canvas,frames,sourceRate:TICKS,sourceSamples:pcm.length,outputRate:48000,outputSamples:frames*1600,timelineDigest:effect.timelineDigest,syncDigest:sync.evidenceDigest,effectDigest:effect.evidenceDigest,framePlanDigest:await sha256(enc.encode(JSON.stringify(states))),sourcePcmSha256:await sha256(bytes),srtSha256:await sha256(enc.encode(srt)),vttSha256:await sha256(enc.encode(vtt)),notice:'LOCAL CANDIDATE — NOT APPROVED FOR PUBLICATION',geometry:effect.geometry,publicationBlocked:true,providerAuthorized:false,releaseReady:false,speechOriginVerified:false} as const;
 return {manifest,states,pcm:bytes,srt,vtt,transcript:sub.snapshot().cues.map(c=>c.caption).join('\n')+'\n'};
}
