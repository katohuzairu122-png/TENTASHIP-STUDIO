import type {Scene} from './production.js';
/** Local silent concept video: only captured canvases, never synthetic app imagery. */
export function videoTimeline(scenes: readonly Scene[]) {
 if(!scenes.length||scenes.length>24)throw Error('Capture 1–24 scenes first.');
 let total=0; const seen=new Set<string>();
 const segments=scenes.map(s=>{if(!s.doc||!s.id||seen.has(s.id)||!Number.isInteger(s.duration)||s.duration<1||s.duration>120)throw Error('Each scene needs a captured canvas and valid duration.');seen.add(s.id);const start=total;total+=s.duration*1000;return {id:s.id,start,end:total};});
 if(total>120_000)throw Error('Local video export is limited to 120 seconds per run.');
 return {segments,totalMs:total,width:720,height:1280,fps:24} as const;
}
export function segmentAt(segments:readonly {start:number;end:number}[],elapsed:number):number {
 if(!Number.isFinite(elapsed)||elapsed<0)return -1;
 return segments.findIndex(s=>elapsed>=s.start&&elapsed<s.end);
}
