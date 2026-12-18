/** The host's wildcard CSP does not allow blob: media. Scope the already-accepted
 * Studio policy to the exact narration document, only during this local rehearsal. */
import assert from 'node:assert/strict';
import {studioPolicy} from './rc2-csp.mjs';
import {once} from './prepare-rc3c23.mjs';
export const narrationDocument='/platform/network-moderation/publishing/tidcs/narration';
export const narrationMediaPolicy=studioPolicy.replace("connect-src 'none'","connect-src 'self'");
const anchor='      // CX-16: the service worker script must never be served from a CDN or HTTP cache, or installed apps would keep an';
const flags=['TIDCS_NARRATION_WEB_ENABLED','TIDCS_NARRATION_CUSTODY_WEB_ENABLED','TIDCS_PROJECTS_WEB_ENABLED','TIDCS_FULL_PUBLISHER_WEB_ENABLED','TIDCS_STUDIO_WEB_ENABLED','TIDCS_COPY_REVIEW_WEB_ENABLED','TIDCS_DRAFT_HANDOFF_WEB_ENABLED'];
export function patchNarrationConfig(source){
 assert.ok(source.includes("source: '/:path*'")&&source.includes("source: '/platform/network-moderation/publishing/tidcs/studio/:path*'"),'Accepted host header rules missing');
 assert.ok(!source.includes('TIDCS-H1C-MEDIA-CSP')&&!source.includes(`source: '${narrationDocument}'`),'Existing narration CSP override; refusing drift');
 const rule=`      // TIDCS-H1C-MEDIA-CSP: temporary exact-document local narration override.\n      ...(${flags.map(f=>`process.env.${f} === 'true'`).join(' && ')} && /^http:\\/\\/127\\.0\\.0\\.1:[0-9]{1,5}$/.test(process.env.API_BASE_URL ?? '') ? [{\n        source: '${narrationDocument}',\n        headers: [{ key: 'Content-Security-Policy', value: ${JSON.stringify(narrationMediaPolicy)} }],\n      }] : []),\n`;
 return once(source,anchor,rule+anchor);
}
export function assertNarrationMediaPolicy(value){
 // Multiple enforcing policies are intersected by the browser. Do not accept a
 // permissive second policy or a report-only policy as proof of usable playback.
 assert.equal(typeof value,'string','NARRATION_DOCUMENT_CSP_MISSING');
 assert.ok(value===narrationMediaPolicy,'NARRATION_DOCUMENT_CSP_MISMATCH');
}
export async function playVerifiedAudio(locator,expect){
 const outcome=await locator.evaluate(async a=>{
  try{await a.play();return {ok:true};}catch(e){return {ok:false,kind:['NotSupportedError','NotAllowedError','AbortError'].includes(e?.name)?e.name:'MEDIA_ERROR',code:a.error?.code??0,ready:a.readyState,network:a.networkState,blob:a.getAttribute('src')?.startsWith('blob:')===true,wav:a.canPlayType('audio/wav')!==''};}
 });
 if(!outcome.ok)throw Error('NARRATION_PLAYBACK_BLOCKED '+JSON.stringify(outcome));
 await expect.poll(()=>locator.evaluate(a=>a.currentTime)).toBeGreaterThan(0);
 await locator.evaluate(a=>a.pause());
}
