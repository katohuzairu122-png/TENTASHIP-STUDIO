import assert from 'node:assert/strict';
import {once} from './prepare-rc3c23.mjs';
const policyImport="import { localPublisherEnabled, publisherCommand, reviewedPath, exactReviewedText } from './tidcs-publisher-policy';";
const enabled="localPublisherEnabled(process.env.TIDCS_FULL_PUBLISHER_WEB_ENABLED, process.env.API_BASE_URL, process.env.TIDCS_STUDIO_WEB_ENABLED, process.env.TIDCS_COPY_REVIEW_WEB_ENABLED, process.env.TIDCS_DRAFT_HANDOFF_WEB_ENABLED)";
export function patchPage(s){
 assert.ok(!s.includes("./tidcs-publisher-policy"),"Publisher page already patched");
 s=once(s,"import { PublishingWorkspace, type PublicationItem, type EditorInitial } from './publishing-workspace';", "import { PublishingWorkspace, type PublicationItem, type EditorInitial } from './publishing-workspace';\nimport { localPublisherEnabled, reviewedPath } from './tidcs-publisher-policy';\nimport { parseDraftHandoff } from './tidcs-draft-handoff';");
 s=once(s,'tab?: string; edit?: string','tab?: string; edit?: string; reviewed?: string');
 s=once(s,'const { tab: rawTab, edit } = await searchParams;',`const { tab: rawTab, edit, reviewed } = await searchParams;\n  const draftOnly = ${enabled};\n  if (process.env.TIDCS_FULL_PUBLISHER_WEB_ENABLED === 'true' && !draftOnly) notFound();\n  if (reviewed !== undefined && (!draftOnly || edit !== undefined || !reviewedPath(reviewed))) notFound();`);
 s=once(s,'    if (edit && /^[A-Za-z0-9_-]{22}$/.test(edit)) {',`    if (reviewed !== undefined) {\n      const handoff = await apiFetch<{ handoff: unknown; publicationBlocked: boolean; releaseReady: boolean }>(reviewedPath(reviewed)!, { cache: 'no-store' });\n      if (handoff.publicationBlocked !== true || handoff.releaseReady !== false) notFound();\n      const copy = parseDraftHandoff(handoff.handoff);\n      initial = { handle: '', title: copy.title, body: copy.body, locale: copy.contentLocale, basedOn: 'reviewed-copy', reviewedId: reviewed };\n    }\n    if (edit && /^[A-Za-z0-9_-]{22}$/.test(edit)) {`);
 s=once(s,'    unavailable = true;','    if (reviewed !== undefined) notFound();\n    unavailable = true;');
 s=once(s,'capabilities={{ tidcsHandoffEnabled:', 'capabilities={{ tidcsDraftOnly: draftOnly, tidcsHandoffEnabled:');
 return s;
}
export function patchWorkspace(s){
 assert.ok(!s.includes("./tidcs-publisher-policy"),"Publisher workspace already patched");
 s=once(s,"import { parseDraftHandoff } from './tidcs-draft-handoff';","import { parseDraftHandoff } from './tidcs-draft-handoff';\nimport { rtlLocale } from './tidcs-publisher-policy';");
 s=once(s,'export interface PublishingCapabilities { tidcsHandoffEnabled?: boolean;', 'export interface PublishingCapabilities { tidcsDraftOnly?: boolean; tidcsHandoffEnabled?: boolean;');
 s=once(s,'basedOn: string }','basedOn: string; reviewedId?: string }');
 s=once(s,'const direct = capabilities.canPublish && capabilities.directEnabled;', 'const direct = !capabilities.tidcsDraftOnly && capabilities.canPublish && capabilities.directEnabled;');
 s=once(s,'capabilities.tidcsHandoffEnabled === true && !handle','capabilities.tidcsHandoffEnabled === true && !handle && !initial?.reviewedId');
 s=once(s,'        <input type="hidden" name="handle" value={handle} />',`        <input type="hidden" name="handle" value={handle} />\n        {initial?.reviewedId && <><input type="hidden" name="tidcsReviewedId" value={initial.reviewedId} /><p id="tidcs-reviewed-notice" role="note">{handle ? 'Reviewed copy saved as a draft. Publication remains blocked.' : 'Reviewed copy loaded from the server. No draft saved. Save draft explicitly; changes require a new reviewed import.'}</p></>}\n        {capabilities.tidcsDraftOnly && <p role="note" id="tidcs-publication-hold">Local draft-only rehearsal. Publication and review submission are blocked.</p>}`);
 s=once(s,'id="pub-title" name="title"','id="pub-title" dir={rtlLocale(locale) ? "rtl" : "auto"} name="title"');
 s=once(s,'id="pub-body" name="body"','id="pub-body" dir={rtlLocale(locale) ? "rtl" : "auto"} name="body"');
 s=once(s,'{!direct && (','{!direct && !capabilities.tidcsDraftOnly && (');
 s=once(s,'          {direct\n','          {!capabilities.tidcsDraftOnly && (direct\n');
 s=once(s,"{pending ? 'Working…' : 'Submit for review'}</Button>}","{pending ? 'Working…' : 'Submit for review'}</Button>)}");
 s=once(s,'      {capabilities.mediaAttachmentsEnabled && <OfficialAttachmentPanel',`      {capabilities.tidcsDraftOnly && handle && <p><Link className="underline" href={\x60\${moderationPath}/publishing/tidcs/studio\x60}>Continue in institutional Studio</Link> — select saved draft <code>{handle}</code>.</p>}\n      {capabilities.mediaAttachmentsEnabled && <OfficialAttachmentPanel`);
 s=once(s,'<section aria-labelledby="preview-title"','<section dir={rtlLocale(locale) ? "rtl" : "auto"} aria-labelledby="preview-title"');
 s=once(s,'function Row({ item }: { item: PublicationItem })','function Row({ item, draftOnly }: { item: PublicationItem; draftOnly: boolean })');
 s=once(s,'        <form action={act} className="flex flex-wrap items-center gap-2">','        {!draftOnly && <form action={act} className="flex flex-wrap items-center gap-2">');
 s=once(s,'        </form>\n      </div>','        </form>}\n      </div>');
 s=once(s,"key={initial?.handle ?? 'new'}","key={initial?.reviewedId ?? initial?.handle ?? 'new'}");
 s=once(s,'<Row key={i.handle} item={i} />','<Row key={i.handle} item={i} draftOnly={capabilities.tidcsDraftOnly === true} />');
 return s;
}
export function patchActions(s){
 assert.ok(!s.includes("./tidcs-publisher-policy"),"Publisher actions already patched");
 s=once(s,"import type { Finding, PublishApiResult } from './status';","import type { Finding, PublishApiResult } from './status';\n"+policyImport+"\nimport { parseDraftHandoff } from './tidcs-draft-handoff';");
 s=once(s,"  const operation = String(form.get('operation') ?? '');",`  const operation = String(form.get('operation') ?? '');\n  const localRequested = process.env.TIDCS_FULL_PUBLISHER_WEB_ENABLED === 'true';\n  const localEnabled = ${enabled};\n  if (!publisherCommand(operation, localRequested, localEnabled)) return { error: 'Publication is blocked in local draft-only rehearsal.' };`);
 s=once(s,"    if (!contentLocale) return { error: 'Choose a language.' };",`    if (!contentLocale) return { error: 'Choose a language.' };\n    const reviewedId = form.get('tidcsReviewedId');\n    if (reviewedId !== null) {\n      const path = reviewedPath(reviewedId);\n      if (!localEnabled || !path) return { error: 'Reviewed copy unavailable.' };\n      const receipt = await apiFetch<{ handoff: unknown; publicationBlocked: boolean; releaseReady: boolean }>(path, { cache: 'no-store' });\n      if (receipt.publicationBlocked !== true || receipt.releaseReady !== false || !exactReviewedText({ ...content, contentLocale }, parseDraftHandoff(receipt.handoff))) return { error: 'Reviewed copy changed. Reopen the reviewed import before saving.' };\n    }`);
 s=once(s,"  const action = String(form.get('action') ?? '');","  const action = String(form.get('action') ?? '');\n  if (process.env.TIDCS_FULL_PUBLISHER_WEB_ENABLED === 'true') return { error: 'Publication management is blocked in local draft-only rehearsal.' };");
 return s;
}
export function patchStudioRoute(s){
 assert.ok(!s.includes("tidcs-publisher-policy"),"Studio route already patched");
 s=once(s,"import { studioHtml, studioAssets } from './studio-bundle';","import { studioHtml, studioAssets } from './studio-bundle';\nimport { localPublisherEnabled } from '../../../tidcs-publisher-policy';");
 return once(s,`process.env.TIDCS_ATTACHMENTS_WEB_ENABLED === 'true' ? 'data-tidcs-attachments="on"' : 'data-tidcs-attachments="off"')`,`process.env.TIDCS_ATTACHMENTS_WEB_ENABLED === 'true' ? 'data-tidcs-attachments="on"' : 'data-tidcs-attachments="off"').replace('data-tidcs-full-publisher="off"',${enabled} ? 'data-tidcs-full-publisher="on"' : 'data-tidcs-full-publisher="off"')`);
}
export function patchBundle(s){
 const lines=s.split('\n'),hp='export const studioHtml = ',ap='export const studioAssets: Readonly<Record<string,{type:string;data:string}>> = ',hi=lines.findIndex(x=>x.startsWith(hp)),ai=lines.findIndex(x=>x.startsWith(ap));assert.ok(hi>=0&&ai>=0);
 let html=JSON.parse(lines[hi].slice(hp.length,-1));const assets=JSON.parse(lines[ai].slice(ap.length,-1));assert.equal(Object.keys(assets).length,43);
 html=once(html,'data-tidcs-attachments="off"','data-tidcs-attachments="off" data-tidcs-full-publisher="off"');
 html=once(html,'<button id="attach-check-copy"', '<a id="attach-open-reviewed" hidden href="/platform/network-moderation/publishing" target="_blank" rel="noopener noreferrer">Open reviewed copy in publisher</a><a id="attach-open-draft" hidden href="/platform/network-moderation/publishing" target="_blank" rel="noopener noreferrer">Open selected saved draft in publisher</a><button id="attach-check-copy"');
 const k='preview/attachment-library.mjs';let js=Buffer.from(assets[k].data,'base64').toString();js=once(js,"const update=()=>{for(const x of controls)",`const update=()=>{const reviewed=$('open-reviewed'),draftLink=$('open-draft');const copyId=$('copy').value;const full=document.documentElement.dataset.tidcsFullPublisher==='on';reviewed.hidden=!full||!uuid.test(copyId);if(!reviewed.hidden)reviewed.href='/platform/network-moderation/publishing?reviewed='+encodeURIComponent(copyId);draftLink.hidden=!full||!d;if(d)draftLink.href='/platform/network-moderation/publishing?edit='+encodeURIComponent(d.handle);for(const x of controls)`);assets[k].data=Buffer.from(js).toString('base64');
 lines[hi]=hp+JSON.stringify(html)+';';lines[ai]=ap+JSON.stringify(assets)+';';return lines.join('\n');
}
