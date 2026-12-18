/** RC3FG: preparation only. No network, storage, publication, or grant mutations.
 * The host must resolve every identity, project/revision and visual policy on the server.
 * A copy review is not a legal translation approval or a publication approval. */
import { locales } from '../05-campaign/planning.js';
import { digest, digestPattern, uuidPattern } from './host-catalogue.js';
import { parseDraftHandoff, hostDraftLocales, type DraftHandoff } from './draft-handoff.js';
export type Locale = typeof locales[number];
export type Copy = {locale:Locale;title:string;body:string};
export type Source = Copy & {projectId:string;revision:number;compositionDigest:string};
export type Variant = Copy & {sourceDigest:string;authorId:string};
export type CopyReview = {sourceDigest:string;variantDigest:string;reviewerId:string;result:'copy_reviewed'};
const fail=(s:string):never=>{throw Error(s)};
const uuid=(v:unknown):v is string=>typeof v==='string'&&uuidPattern.test(v);
const sha=(v:unknown):v is string=>typeof v==='string'&&digestPattern.test(v);
function exact(v:unknown,keys:string[]):Record<string,unknown>{if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length!==keys.length||keys.some(k=>!Object.hasOwn(v,k)))return fail('INVALID_COPY');return v as Record<string,unknown>;}
function text(v:unknown,max:number,single=false):string{if(typeof v!=='string'||v.length>max*2)return fail('INVALID_COPY');const s=v.normalize('NFC').trim();if(!s||[...s].length>max||/[<>\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(s)||(single&&/[\r\n\t]/.test(s))||[...s].some(c=>c.length===1&&c.charCodeAt(0)>=0xd800&&c.charCodeAt(0)<=0xdfff))return fail('INVALID_COPY');return s;}
function copy(v:Record<string,unknown>):Copy{if(!locales.includes(v.locale as Locale))return fail('UNSUPPORTED_LOCALE');return {locale:v.locale as Locale,title:text(v.title,120,true),body:text(v.body,4000)};}
export async function bindSource(input:unknown){const v=exact(input,['projectId','revision','compositionDigest','locale','title','body']);if(!uuid(v.projectId)||typeof v.revision!=='number'||!Number.isInteger(v.revision)||v.revision<1||v.revision>100||!sha(v.compositionDigest))return fail('INVALID_SOURCE');const c=copy(v);const source:Source={projectId:v.projectId,revision:v.revision,compositionDigest:v.compositionDigest,...c};return {...source,sourceDigest:await digest(source)};}
export async function bindVariant(input:unknown,source:Awaited<ReturnType<typeof bindSource>>){const v=exact(input,['locale','title','body','sourceDigest','authorId']);if(v.sourceDigest!==source.sourceDigest||!uuid(v.authorId))return fail('STALE_OR_INVALID_VARIANT');const c=copy(v);if(c.locale===source.locale)return fail('SOURCE_LOCALE_NOT_TRANSLATION');const variant:Variant={...c,sourceDigest:source.sourceDigest,authorId:v.authorId};return {...variant,variantDigest:await digest(variant)};}
export function languageMatrix(source:Locale){if(!locales.includes(source))return fail('UNSUPPORTED_LOCALE');return locales.map(locale=>({locale,source:locale===source,direction:['ar','ur'].includes(locale)?'rtl':'ltr',mediaCompatibility:(hostDraftLocales as readonly string[]).includes(locale)?'supported':'preparation_only',publicationBlocked:true as const}));}
/** Trusted caller must resolve reviewer identity and authorization separately. The output is a v1 draft, never a moderation or release receipt. */
export async function reviewedHandoff(current:Source,variantInput:unknown,reviewInput:unknown,reviewerAuthorized:boolean):Promise<DraftHandoff>{const source=await bindSource(current);const variant=await bindVariant(variantInput,source);const r=exact(reviewInput,['sourceDigest','variantDigest','reviewerId','result']);if(reviewerAuthorized!==true||!uuid(r.reviewerId)||r.reviewerId===variant.authorId||r.sourceDigest!==source.sourceDigest||r.variantDigest!==variant.variantDigest||r.result!=='copy_reviewed')return fail('COPY_REVIEW_REQUIRED');if(!(hostDraftLocales as readonly string[]).includes(variant.locale))return fail('HOST_LOCALE_UNSUPPORTED');return parseDraftHandoff({format:'tidcs-media-draft-v1',publicationBlocked:true,title:variant.title,body:variant.body,contentLocale:variant.locale});}

export type OfficialScope={authorUserId:string;revisionId:string;contentDigest:string};
export type Quarantined={bytes:Uint8Array;checksum:string;contentType:string;byteSize:number;readyForPublication:false};
export type Screened={scope:OfficialScope;inputSha256:string;outputSha256:string;contentType:string;bytes:Uint8Array;durationMs:number|null;policyVersion:string;readyForPublication:false};
export type ScreenPort=(scope:OfficialScope,source:Quarantined)=>Promise<Screened>;
const mimeCap=(t:string)=>t==='video/mp4'?5*1024*1024:['image/png','image/jpeg','image/webp'].includes(t)?3*1024*1024:0;
async function byteHash(b:Uint8Array){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(b))),n=>n.toString(16).padStart(2,'0')).join('');}
/** Only for already verified official quarantine bytes, never arbitrary TIDCS asset identifiers.
 * The caller's authorize() must check a real owned official draft, current scope and Owner-approved policy.
 * Recheck after processing, refuse stale scope. No bytes or provider endpoint escape this adapter. */
export async function screenForPreparation(scope:OfficialScope,source:Quarantined,policyVersion:string,authorize:()=>Promise<boolean>,screen:ScreenPort){
 const locked={...scope};if(!uuid(locked.authorUserId)||!uuid(locked.revisionId)||!sha(locked.contentDigest)||typeof policyVersion!=='string'||!policyVersion.trim()||policyVersion!==policyVersion.trim()||policyVersion.length>128||!await authorize())return fail('MEDIA_AUTHORITY_OR_POLICY_REQUIRED');
 const cap=mimeCap(source.contentType);if(!cap||!(source.bytes instanceof Uint8Array)||!source.bytes.length||source.bytes.length>cap||source.byteSize!==source.bytes.length||source.readyForPublication!==false||!sha(source.checksum))return fail('INVALID_QUARANTINE');const input={...source,bytes:source.bytes.slice()};if(await byteHash(input.bytes)!==input.checksum)return fail('INVALID_QUARANTINE');const response=await screen({...locked},{...input,bytes:input.bytes.slice()});const checked=response&&response.bytes instanceof Uint8Array?{...response,scope:{...response.scope},bytes:response.bytes.slice()}:response;
 if(!checked||checked.scope?.authorUserId!==locked.authorUserId||checked.scope.revisionId!==locked.revisionId||checked.scope.contentDigest!==locked.contentDigest||checked.inputSha256!==input.checksum||checked.contentType!==input.contentType||checked.policyVersion!==policyVersion||checked.readyForPublication!==false||!(checked.bytes instanceof Uint8Array)||!checked.bytes.length||checked.bytes.length>cap||!sha(checked.outputSha256)||await byteHash(checked.bytes)!==checked.outputSha256||(checked.contentType==='video/mp4'?typeof checked.durationMs!=='number'||!Number.isInteger(checked.durationMs)||checked.durationMs<1||checked.durationMs>10000:checked.durationMs!==null))return fail('SCREENING_EVIDENCE_INVALID');
 if(!await authorize())return fail('MEDIA_AUTHORITY_REVOKED');return {scope:locked,inputSha256:input.checksum,outputSha256:checked.outputSha256,contentType:checked.contentType,byteSize:checked.bytes.length,policyVersion,screeningEvidence:'verified_port_result' as const,publicationBlocked:true as const,attachmentCreated:false as const};
}
