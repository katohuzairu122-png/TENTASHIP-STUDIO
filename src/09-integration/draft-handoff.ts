/** Text-only handoff into existing MEDIA composer. No approval, targeting, media or release authority. */
export const hostDraftLocales = ['en', 'fr', 'es', 'ar'] as const;
export type HostDraftLocale = typeof hostDraftLocales[number];
export interface DraftHandoff { format:'tidcs-media-draft-v1'; publicationBlocked:true; title:string; body:string; contentLocale:HostDraftLocale }
const validText = (v:unknown, max:number, singleLine:boolean):v is string => typeof v==='string' && v.length<=max*2 && [...v.normalize('NFC')].length<=max && ![...v].some(ch => { const n = ch.charCodeAt(0); return n === 60 || n === 62 || n <= 8 || n === 11 || n === 12 || (n >= 14 && n <= 31) || n === 127; }) && (!singleLine||!/[\r\n\t]/u.test(v));
export function parseDraftHandoff(v:unknown):DraftHandoff {
 if(!v||typeof v!=='object'||Array.isArray(v))throw Error('INVALID_DRAFT_HANDOFF');
 const r=v as Record<string,unknown>;
 if(Object.keys(r).length!==5||!['format','publicationBlocked','title','body','contentLocale'].every(k=>Object.hasOwn(r,k))||r.format!=='tidcs-media-draft-v1'||r.publicationBlocked!==true||!validText(r.title,120,true)||!validText(r.body,4000,false)||!r.body.trim()||!hostDraftLocales.includes(r.contentLocale as HostDraftLocale))throw Error('INVALID_DRAFT_HANDOFF');
 return {format:'tidcs-media-draft-v1',publicationBlocked:true,title:r.title.normalize('NFC').trim(),body:r.body.normalize('NFC').trim(),contentLocale:r.contentLocale as HostDraftLocale};
}
export function createDraftHandoff(title:string,body:string,contentLocale:string):DraftHandoff {
 return parseDraftHandoff({format:'tidcs-media-draft-v1',publicationBlocked:true,title,body,contentLocale});
}

/** Export only the visible copy of the current concept. Never import a destination,
 * approval, media or release claim. The publisher must verify the copy independently. */
export function draftCopyFromComposition(doc: {locale?:string;layers:readonly {id:string;kind:string;visible:boolean;text:string}[]}): {title:string;body:string;contentLocale:string} {
 const get=(id:string)=>doc.layers.find(l=>l.id===id&&l.kind==='text'&&l.visible)?.text.trim()??'';
 return {title:get('headline'),body:[get('description'),get('conditions')].filter(Boolean).join('\n\n'),contentLocale:doc.locale??'en'};
}
