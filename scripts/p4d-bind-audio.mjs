/** Bind explicit user/operator cue intervals to the exact saved workspace and WAV. Local integrity only. */
import {writeFile} from 'node:fs/promises';
import {bounded,loadWorkspace} from './p4d-workspace.mjs';
import {parseAudio} from './p4d-plan.mjs';
import {fields,items,fail} from '../dist/11-production/av-timeline.js';
import {sha256,maxBytes} from '../dist/11-production/narration.js';
const [workspace,wav,cues,output,...extra]=process.argv.slice(2);
if(!workspace||!wav||!cues||!output||extra.length)throw Error('WORKSPACE WAV CUE_INTERVALS.json NEW_BINDING.json');
const w=await loadWorkspace(workspace),bytes=await bounded(wav,maxBytes),input=JSON.parse(await bounded(cues,256*1024));
const binding={format:'tidcs-p4d-local-audio-v1',workspaceDigest:w.workspaceDigest,wavSha256:await sha256(bytes),cues:items(input,1,256).map(v=>{const c=fields(v,['id','sceneId','startSample','endSample','caption']),s=w.raw.snapshot.timeline.scenes.find(s=>s.id===c.sceneId);if(!s)fail('UNKNOWN_SCENE');return {...c,sourceDigest:s.sourceDigest};}),publicationBlocked:true,providerAuthorized:false,speechOriginVerified:false};
await parseAudio(w,binding,bytes);await writeFile(output,JSON.stringify(binding,null,2),{flag:'wx'});console.log('PASS: local WAV and cue intervals bound to exact workspace digest');
