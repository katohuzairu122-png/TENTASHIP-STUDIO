/** P1C isolated visual-only Studio. Synthetic captures only; no authority or persistence. */
import {LocalSceneEditor,readLocalCapture} from './av-scene-editor.js';
import {FRAME,MAX_FRAMES,fromCapturedScenes,int,fail,identifier,fields} from './av-timeline.js';
import {parseChannel,type MotionClip,type Property} from './av-motion.js';
import {sha256} from './narration.js';
import type {ProjectComposition} from '../09-integration/project-contract.js';
const labels=['Introduction','Membership','Purchase','Rewards','Community','Closing'];
export const presets=Object.freeze({slide:{property:'x',from:0,to:400},rise:{property:'y',from:0,to:-300},turn:{property:'rotation',from:0,to:10000}} as const);
export async function syntheticStudio(canvasWidth=1920,canvasHeight=1080){
 const docs:Record<string,ProjectComposition>=Object.create(null);const captures=[];
 for(let i=0;i<labels.length;i++){
 const layer=(id:string,kind:'text'|'shape',x:number,y:number,width:number,height:number,text:string,color:string,size:number)=>({id,name:id,kind,rect:{x,y,width,height},visible:true,locked:kind==='text',opacity:100,text,color,font:'sans' as const,size,weight:400 as const,align:'left' as const,assetId:null,fit:'contain' as const,focusX:50,focusY:50});
 const doc:ProjectComposition={productId:'loyalty',templateId:'web-banner',width:1080,height:540,family:'corporate',locale:'en',palette:{base:'#10252c',secondary:'#163b44',accent:'#47c1ab',ink:'#ffffff',muted:'#bed5d6'},background:'solid',angle:0,layers:[layer('brand','text',10,10,43,10,'SYNTHETIC STUDIO', '#bed5d6',24),layer('headline','text',10,30,42,18,labels[i]!, '#ffffff',48),layer('conditions','text',10,70,45,15,'Illustrative only — no product claims', '#bed5d6',20),layer('custom-shape','shape',65,40,12,18,'','#47c1ab',24)]};
 const id='capture-'+(i+1),bytes=new TextEncoder().encode(JSON.stringify(doc)),hash=await sha256(bytes);const capture=await readLocalCapture(id,hash,bytes);docs[id]=capture.doc;captures.push({id,sha256:hash,bytes});
 }
 const timeline=fromCapturedScenes({id:'synthetic-studio',source:{projectId:'00000000-0000-4000-8000-000000000001',projectRevision:1,compositionDigest:await sha256(new TextEncoder().encode(JSON.stringify(captures.map(c=>c.sha256))))},locale:'en',canvas:{width:canvasWidth,height:canvasHeight,fpsNumerator:30,fpsDenominator:1},captures:captures.map((c,i)=>({id:'scene-'+(i+1),sourceSceneId:c.id,sourceDigest:c.sha256,durationSeconds:10}))});
 const editor=await LocalSceneEditor.create(timeline,captures);return {editor,source:(id:string)=>{if(!Object.hasOwn(docs,id))return fail('UNKNOWN_CAPTURE');return structuredClone(docs[id]!);}};
}
/** Both modes construct exactly the same closed motion command; no implicit overwrite. */
export function motionCommand(sceneId:unknown,targetId:unknown,clipId:unknown,frames:unknown,raw:unknown){
 const n=int(frames,1,MAX_FRAMES),r=fields(raw,['property','from','to','interpolation','startFrame','endFrame']);const start=int(r.startFrame,0,n-1),end=int(r.endFrame,start+1,n);const span=end-start;if(span===1&&r.from!==r.to)fail('SINGLE_FRAME_VALUE');
 const channel=parseChannel({property:r.property,keys:span===1?[{frame:0,value:r.from,interpolation:'hold'}]:[{frame:0,value:r.from,interpolation:r.interpolation},{frame:span-1,value:r.to,interpolation:'hold'}]},span);if(r.interpolation!=='linear'&&r.interpolation!=='hold')fail('INTERPOLATION');
 const clip:MotionClip={id:identifier(clipId),targetId:identifier(targetId),startSample:start*FRAME,endSample:end*FRAME,channels:[channel]};return {op:'motion' as const,sceneId:identifier(sceneId),motion:[clip]};
}
export function presetCommand(sceneId:unknown,targetId:unknown,clipId:unknown,frames:unknown,name:unknown){if(typeof name!=='string'||!Object.hasOwn(presets,name))return fail('PRESET');const n=int(frames,2,MAX_FRAMES);return motionCommand(sceneId,targetId,clipId,n,{...presets[name as keyof typeof presets],interpolation:'linear',startFrame:0,endFrame:n});}
export function replaceTargetMotion(existing:readonly MotionClip[],command:ReturnType<typeof motionCommand>){return {...command,motion:[...existing.filter(c=>c.targetId!==command.motion[0]!.targetId),...command.motion]};}
export function frameSelection(frame:unknown,frames:unknown){return int(frame,0,int(frames,1,MAX_FRAMES)-1)*FRAME;}
export function moveScene(order:readonly string[],id:unknown,offset:unknown){const key=identifier(id),step=int(offset,-1,1);if(!step)fail('MOVE_DIRECTION');const index=order.indexOf(key),to=index+step;if(index<0||to<0||to>=order.length)fail('MOVE_BOUNDARY');const next=[...order];[next[index],next[to]]=[next[to]!,next[index]!];return {op:'reorder' as const,order:next};}
