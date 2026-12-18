/** Acceptance-only evidence for streamed Next.js notFound responses. Never relax API status. */
import assert from 'node:assert/strict';
const pathPattern=/^\/api\/v1\/platform\/tidcs-copy-review\/([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})\/handoff$/;
export function handoffObservation(method,path,actor,status,body){
 const match=pathPattern.exec(path);if(method!=='GET'||!match)return null;
 let envelope;try{envelope=JSON.parse(body);}catch{}
 // Store only bounded evidence; never store the token or copy body.
 return {actor,copyId:match[1],status,denied:envelope?.success===false&&typeof envelope?.error?.code==='string'&&!Object.hasOwn(envelope,'data')};
}
export function assertDeniedHandoff({observations,actor,copyId,expectedStatus,pageStatus,notFoundMarker,noindex,composerCount,fieldCount,noticeCount,postsBefore,postsAfter}){
 assert.ok([403,404,409].includes(expectedStatus),'Unexpected denial contract');
 const exact=observations.filter(x=>x.actor===actor&&x.copyId===copyId);
 assert.ok(exact.length>0,'No authoritative handoff response observed during denied navigation');
 assert.ok(exact.every(x=>x.status===expectedStatus&&x.denied),`Handoff denial mismatch: expected ${expectedStatus}, observed ${exact.map(x=>x.status).join(',')}`);
 assert.ok([200,404].includes(pageStatus),`Unexpected denial page status ${pageStatus}`);
 assert.equal(composerCount,0,'Denied page rendered publisher composer');
 assert.equal(fieldCount,0,'Denied page rendered editor fields');
 assert.equal(noticeCount,0,'Denied page rendered reviewed import');
 assert.equal(postsBefore,postsAfter,'Denied navigation changed post count');
 if(pageStatus===200){assert.equal(notFoundMarker,true,'HTTP 200 without explicit Next not-found evidence');assert.equal(noindex,true,'Streamed not-found page missing noindex');}
}
export async function deniedReviewedPage({page,expect,origin,publisher,actor,copyId,expectedStatus,observations,client,forbiddenText=[]}){
 const count=async()=> (await client.query('select count(*)::int n from network_posts where author_user_id=$1',[actor])).rows[0].n;
 const postsBefore=await count(),start=observations.length;
 const response=await page.goto(origin+publisher+'?reviewed='+copyId,{waitUntil:'load'});assert.ok(response,'Missing navigation response');
 await response.finished();const html=await response.text();
 // For streamed 200, require the actual Next notFound digest or its visible default fallback, not merely an empty page.
 if(response.status()===200){await expect.poll(async()=>html.includes('NEXT_HTTP_ERROR_FALLBACK;404')||await page.getByText('This page could not be found.',{exact:true}).isVisible(),{timeout:15000}).toBe(true);}
 const notFoundMarker=html.includes('NEXT_HTTP_ERROR_FALLBACK;404')||await page.getByText('This page could not be found.',{exact:true}).isVisible();
 await expect(page.locator('section[aria-labelledby="compose-title"],#pub-title,#pub-body,#pub-lang,#tidcs-reviewed-notice')).toHaveCount(0);
 const noindex=await page.locator('meta[name="robots"][content*="noindex"]').count()>0||/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html);
 const visible=await page.locator('body').innerText();for(const text of forbiddenText){assert.ok(!visible.includes(text),'Denied page disclosed reviewed content');assert.ok(!html.includes(text),'Denied response disclosed reviewed content');}
 assertDeniedHandoff({observations:observations.slice(start),actor,copyId,expectedStatus,pageStatus:response.status(),notFoundMarker,noindex,composerCount:await page.locator('section[aria-labelledby="compose-title"]').count(),fieldCount:await page.locator('#pub-title,#pub-body,#pub-lang').count(),noticeCount:await page.locator('#tidcs-reviewed-notice').count(),postsBefore,postsAfter:await count()});
 console.log(`PASS: reviewed import denied by API HTTP ${expectedStatus}; rendered not-found HTTP ${response.status()}; no editor or draft write`);
}
