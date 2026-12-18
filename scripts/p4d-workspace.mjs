import {readFile,writeFile,lstat} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {syntheticStudio,presetCommand} from '../dist/11-production/av-studio-local.js';
import {captureStudio,openWorkspace,sealWorkspace,parseWorkspaceText,MAX_WORKSPACE} from '../preview/av-production/workspace.mjs';
export async function bounded(path,limit){const s=await lstat(path);if(!s.isFile()||s.isSymbolicLink()||s.size<1||s.size>limit)throw Error('INPUT_FILE_LIMIT');const b=await readFile(path);if(b.length!==s.size)throw Error('INPUT_CHANGED');return b;}
export async function loadWorkspace(path){const bytes=await bounded(path,MAX_WORKSPACE),raw=parseWorkspaceText(new TextDecoder('utf-8',{fatal:true}).decode(bytes));return {raw,...await openWorkspace(raw)};}
export async function createFromCaptures(indexPath){
 const {fields,items,identifier,int,fromCapturedScenes}=await import('../dist/11-production/av-timeline.js'),{LocalSceneEditor}=await import('../dist/11-production/av-scene-editor.js'),{sha256}=await import('../dist/11-production/narration.js');
 const raw=fields(JSON.parse(await bounded(indexPath,128*1024)),['format','id','projectId','projectRevision','locale','canvas','captures']);if(raw.format!=='tidcs-p4d-local-capture-index-v1')throw Error('CAPTURE_INDEX_FORMAT');
 const captures=[],references=[];
 for(const v of items(raw.captures,1,24)){const c=fields(v,['id','sceneId','durationSeconds']);const id=identifier(c.id),sceneId=identifier(c.sceneId);const bytes=await bounded(join(dirname(indexPath),id+'.json'),128*1024),sha=await sha256(bytes);captures.push({id,sha256:sha,text:new TextDecoder('utf-8',{fatal:true}).decode(bytes)});references.push({id:sceneId,sourceSceneId:id,sourceDigest:sha,durationSeconds:int(c.durationSeconds,1,120)});}
 const compositionDigest=await sha256(new TextEncoder().encode(JSON.stringify(captures.map(c=>({id:c.id,sha256:c.sha256})))));
 const timeline=fromCapturedScenes({id:raw.id,source:{projectId:raw.projectId,projectRevision:raw.projectRevision,compositionDigest},locale:raw.locale,canvas:raw.canvas,captures:references});const editor=await LocalSceneEditor.create(timeline,captures.map(c=>({id:c.id,sha256:c.sha256,bytes:new TextEncoder().encode(c.text)})));return sealWorkspace(editor.snapshot(),captures);
}
export async function demo(profile,seconds){
 const dims={landscape:[1920,1080],portrait:[1080,1920],square:[1080,1080]}[profile];if(!dims||![60,120].includes(seconds))throw Error('DEMO_PROFILE_DURATION');
 const studio=await syntheticStudio(...dims);const id='scene-1';studio.editor.edit(1,presetCommand(id,'custom-shape','motion-demo',300,'slide'));
 if(seconds===120){for(const s of studio.editor.snapshot().timeline.scenes){const snap=studio.editor.snapshot(),clips=snap.timeline.tracks.flatMap(t=>t.clips.filter(c=>c.sceneId===s.id)),motions=snap.scenes.find(e=>e.sceneId===s.id).motion;studio.editor.edit(snap.timeline.revision,{op:'duplicate',sceneId:s.id,newSceneId:s.id+'-repeat',clipIds:clips.map(c=>c.id+'-repeat'),motionIds:motions.map(c=>c.id+'-repeat')});}}
 return captureStudio(studio);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const [cmd,a,b,c,...extra]=process.argv.slice(2);if(extra.length)throw Error('ARGUMENTS');
 if(cmd==='demo'&&a&&b&&c){const w=await demo(a,Number(b));await writeFile(c,JSON.stringify(w),{flag:'wx'});console.log(w.workspaceDigest);}
 else if(cmd==='create'&&a&&b&&!c){const w=await createFromCaptures(a);await writeFile(b,JSON.stringify(w),{flag:'wx'});console.log(w.workspaceDigest);}
 else if(cmd==='inspect'&&a&&!b&&!c){const w=await loadWorkspace(a);console.log(JSON.stringify({workspaceDigest:w.workspaceDigest,revision:w.raw.snapshot.timeline.revision,frames:w.raw.snapshot.timeline.durationSamples/735,scenes:w.raw.snapshot.timeline.scenes.map(s=>s.id),publicationBlocked:true}));}
 else throw Error('Usage: demo PROFILE 60|120 NEW_WORKSPACE.json | create CAPTURE_INDEX.json NEW_WORKSPACE.json | inspect WORKSPACE.json');
}
