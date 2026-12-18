/** Synthetic tone only; no actual speech, artwork or host data. */
import {fromCapturedScenes,TICKS,FRAME,int,fail} from './av-timeline.js';
import {assemble,receipt,parsePlan,rate} from './narration.js';
import {syntheticSync} from './av-sync.js';
export const ASSET='00000000-0000-4000-8000-000000000002';
export const CUE_A='00000000-0000-4000-8000-000000000003',CUE_B='00000000-0000-4000-8000-000000000004';
export function fixtureTimeline(){return fromCapturedScenes({id:'synthetic-sync',source:{projectId:'00000000-0000-4000-8000-000000000001',projectRevision:1,compositionDigest:'a'.repeat(64)},locale:'en',canvas:{width:1920,height:1080,fpsNumerator:30,fpsDenominator:1},captures:[{id:'scene1',sourceSceneId:'capture1',sourceDigest:'b'.repeat(64),durationSeconds:10}]});}
export async function fixtureAudio(){const p=parsePlan({format:'tidcs-narration-v1',id:'00000000-0000-4000-8000-000000000005',revision:1,source:{kind:'manual',sha256:null,projectId:null,projectRevision:null},locale:'en',engine:'espeak',voice:'en',speed:150,segments:[{id:CUE_A,caption:'Synthetic signal A — not speech',spoken:'',pauseMs:1000},{id:CUE_B,caption:'Synthetic signal B — not speech',spoken:'',pauseMs:1000}],publicationBlocked:true,providerAuthorized:false});const tone=(n:number,hz:number)=>Int16Array.from({length:n},(_,i)=>Math.round(2048*Math.sin(2*Math.PI*hz*i/rate)));const a=assemble(p,[tone(3*rate,330),tone(4*rate,440)]);return {assetId:ASSET,receipt:await receipt(p,a),wav:a.bytes};}
export function fixtureAssignments(){return [{clipId:'narr1',cueId:CUE_A,sceneId:'scene1',startSample:0,endSample:3*TICKS,target:'SYNTHETIC_MOUTH',mouth:'energy'},{clipId:'narr1',cueId:CUE_B,sceneId:'scene1',startSample:4*TICKS,endSample:8*TICKS,target:'SYNTHETIC_MOUTH',mouth:'energy'}];}
export async function fixtureSync(){return syntheticSync(fixtureTimeline(),1,[{clipId:'narr1',assetId:ASSET,startSample:0}],fixtureAssignments(),await fixtureAudio());}
/** Derive position from an audio-clock anchor, never frame accumulation. */
export function audioClockTick(offset:unknown,anchor:unknown,now:unknown,duration:unknown){const d=int(duration,FRAME,120*TICKS),o=int(offset,0,d);if(typeof anchor!=='number'||typeof now!=='number'||!Number.isFinite(anchor)||!Number.isFinite(now)||anchor<0||now<anchor)fail('AUDIO_CLOCK');return Math.min(d,o+Math.floor(((now as number)-(anchor as number))*TICKS));}
