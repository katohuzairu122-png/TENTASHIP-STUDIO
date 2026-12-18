/** P4D local portable workspace. Integrity only, not host authentication. */
import {LocalSceneEditor,readLocalCapture} from '../../dist/11-production/av-scene-editor.js';
import {parseTimeline,fields,items,digest,fail,identifier,unique,int,FRAME} from '../../dist/11-production/av-timeline.js';
import {sha256} from '../../dist/11-production/narration.js';
const enc=new TextEncoder(), hash=o=>sha256(enc.encode(JSON.stringify(o)));
export const MAX_WORKSPACE=4*1024*1024;
export async function sealWorkspace(snapshot,captures){
 const body={format:'tidcs-p4d-workspace-v1',snapshot,captures,publicationBlocked:true,providerAuthorized:false,hostAuthorityVerified:false};
 const sealed={...body,workspaceDigest:await hash(body)};
 await openWorkspace(sealed);return sealed;
}
export async function captureStudio(studio){
 const snapshot=studio.editor.snapshot(), ids=[...new Set(snapshot.timeline.scenes.map(s=>s.sourceSceneId))];
 const captures=await Promise.all(ids.map(async id=>{const text=JSON.stringify(studio.source(id));return {id,sha256:await sha256(enc.encode(text)),text};}));
 return sealWorkspace(snapshot,captures);
}
export async function openWorkspace(raw){
 const r=fields(raw,['format','snapshot','captures','publicationBlocked','providerAuthorized','hostAuthorityVerified','workspaceDigest']);
 if(r.format!=='tidcs-p4d-workspace-v1'||r.publicationBlocked!==true||r.providerAuthorized!==false||r.hostAuthorityVerified!==false)fail('WORKSPACE_AUTHORITY');
 const {workspaceDigest,...body}=r;if(enc.encode(JSON.stringify(raw)).length>MAX_WORKSPACE||await hash(body)!==digest(workspaceDigest))fail('WORKSPACE_DIGEST');
 const snap=fields(r.snapshot,['format','timeline','scenes','synchronization','publicationBlocked','providerAuthorized']);
 if(snap.format!=='tidcs-av-local-editor-v1'||snap.synchronization!=='UNRESOLVED'||snap.publicationBlocked!==true||snap.providerAuthorized!==false)fail('SNAPSHOT_CONTRACT');
 const timeline=parseTimeline(snap.timeline),captures=[],docs=new Map();
 for(const x of items(r.captures,1,24)){
  const c=fields(x,['id','sha256','text']);if(typeof c.text!=='string'||enc.encode(c.text).length>128*1024)fail('CAPTURE_LIMIT');
  const bytes=enc.encode(c.text), parsed=await readLocalCapture(c.id,c.sha256,bytes);
  if(docs.has(parsed.id))fail('DUPLICATE_CAPTURE');docs.set(parsed.id,parsed.doc);captures.push({id:parsed.id,sha256:parsed.sha256,bytes});
 }
 const edits=items(snap.scenes,timeline.scenes.length,timeline.scenes.length).map((e,i)=>{const x=fields(e,['sceneId','motion']);if(x.sceneId!==timeline.scenes[i].id)fail('SCENE_ORDER');items(x.motion,0,128);return x;});
 const changed=edits.filter(e=>e.motion.length);
 if(timeline.revision<=changed.length)fail('INVALID_SNAPSHOT_REVISION');
 // Reuse the original complete per-frame motion/occlusion validation; preserve final revision exactly.
 const editor=await LocalSceneEditor.create({...timeline,revision:timeline.revision-changed.length},captures);
 for(const e of changed)editor.edit(editor.snapshot().timeline.revision,{op:'motion',sceneId:e.sceneId,motion:e.motion});
 if(JSON.stringify(editor.snapshot())!==JSON.stringify(snap))fail('SNAPSHOT_NOT_CANONICAL');
 return {editor,source:id=>{if(!docs.has(id))fail('UNKNOWN_CAPTURE');return structuredClone(docs.get(id));},captures:structuredClone(r.captures),workspaceDigest};
}
export async function reseal(studio){
 return studio.captures?sealWorkspace(studio.editor.snapshot(),studio.captures):captureStudio(studio);
}
export function parseWorkspaceText(text){if(typeof text!=='string'||enc.encode(text).length>MAX_WORKSPACE)fail('WORKSPACE_LIMIT');return JSON.parse(text);}
