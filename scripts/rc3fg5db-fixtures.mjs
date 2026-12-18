/** Synthetic content only; not translation or legal acceptance. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
export const locales=['en','fr','es','ar','de','hi','bn','ur','sw','tr','zh','tl'];
const titles=['Private media test','Essai de média privé','Prueba de contenido privado','اختبار وسائط خاصة','Privater Medientest','निजी मीडिया परीक्षण','ব্যক্তিগত মিডিয়া পরীক্ষা','نجی میڈیا آزمائش','Jaribio la media binafsi','Özel medya denemesi','私有媒体测试','Pagsubok ng pribadong media'];
const bodies=['This is an isolated draft test.','Ceci est un essai de brouillon isolé.','Esta es una prueba de borrador aislada.','هذه مسودة اختبار معزولة.','Dies ist ein isolierter Entwurfstest.','यह एक अलग मसौदा परीक्षण है।','এটি একটি বিচ্ছিন্ন খসড়া পরীক্ষা।','یہ ایک الگ مسودے کی آزمائش ہے۔','Hili ni jaribio la rasimu pekee.','Bu yalnızca yalıtılmış bir taslak denemesidir.','这是隔离的草稿测试。','Ito ay isang hiwalay na pagsubok ng burador.'];
export const contentFor=locale=>{const i=locales.indexOf(locale);assert.ok(i>=0);return {title:titles[i],body:bodies[i],contentLocale:locale};};
export const syntheticPolicy='TIDCS-SYNTHETIC-FG5DB-NOT-PROVIDER-APPROVAL';
/** Only explicitly selected fixture processing calls use this binding. All HTTP requests retain unavailable moderation. */
export function syntheticScreening(decoder){return {async fetch(r){const u=new URL(r.url);if(u.origin!=='https://official-media.internal'||u.search||u.hash||r.method!=='POST')return new Response(null,{status:400});if(u.pathname==='/normalize')return decoder.fetch(r);if(u.pathname!=='/screen')return new Response(null,{status:404});const b=new Uint8Array(await r.arrayBuffer());const checksum=createHash('sha256').update(b).digest('hex');assert.equal(checksum,r.headers.get('x-input-sha256'));return Response.json({checksum,policyVersion:syntheticPolicy,malware:'PASS',content:'PASS'});}};}
/** Closed rehearsal bridge: no publication, moderation decision, detach, or unrelated route writes. */
export function publisherTransport(method,path,search){
 const h='[A-Za-z0-9_-]{22}',id='[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}',base='/api/v1/platform/network-moderation';
 if(!path.startsWith(base+'/'))return null;const suffix=path.slice(base.length);
 if(method==='GET'&&suffix==='/publications'&&/^\?tab=(all|drafts|published|pending|restricted|rejected|archived|withdrawn)$/.test(search))return 'json';
 if(search)return null;
 if(method==='GET'&&(suffix==='/access/me'||new RegExp('^/publications/'+h+'$').test(suffix)||new RegExp('^/posts/'+h+'/media$').test(suffix)))return 'json';
 if(method==='GET'&&new RegExp('^/media/'+id+'/author-preview$').test(suffix))return 'bytes';
 if(method==='POST'&&(suffix==='/posts'||suffix==='/preview'))return 'json';
 if(method==='PUT'&&new RegExp('^/posts/'+h+'/draft$').test(suffix))return 'json';
 return null;
}
