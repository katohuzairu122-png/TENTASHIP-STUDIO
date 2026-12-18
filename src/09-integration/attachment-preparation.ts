/** Server-side, read-only bridge candidate. No attachment transaction or publication.
 * Ports MUST be supplied by trusted host code, never deserialized from a request.
 * This receipt is diagnostic, not a grant and not a substitute for MEDIA revalidation.
 */
import type { CustodyRegistry, PrivateInputStore, CustodyRecord, Scope, RasterPreflight } from '../08-persistence/private-media-custody.js';
import {uuidPattern,digestPattern} from './host-catalogue.js';
export type PreparationScope=Scope & {projectRevision:number;compositionDigest:string;officialRevisionId:string;officialContentDigest:string};
export type CurrentScope=PreparationScope & {officialState:'draft';authorAuthorized:true};
export type PreparationPorts={registry:Pick<CustodyRegistry,'find'|'authorize'>;store:Pick<PrivateInputStore,'get'>;resolve:()=>Promise<CurrentScope|null>;preflight:RasterPreflight};
const cap=3*1024*1024;
const keys=['actorId','projectId','assetId','projectRevision','compositionDigest','officialRevisionId','officialContentDigest'] as const;
const fail=(code:string):never=>{throw Error(code);};
function valid(s:PreparationScope){return s&&[s.actorId,s.projectId,s.assetId,s.officialRevisionId].every(x=>typeof x==='string'&&uuidPattern.test(x))&&[s.compositionDigest,s.officialContentDigest].every(x=>typeof x==='string'&&digestPattern.test(x))&&Number.isInteger(s.projectRevision)&&s.projectRevision>=1&&s.projectRevision<=100;}
function same(a:PreparationScope,b:PreparationScope){return keys.every(k=>a[k]===b[k]);}
function sameRecord(a:CustodyRecord,b:CustodyRecord){return ['actorId','projectId','assetId','state','contentType','byteSize','sha256'].every(k=>a[k as keyof CustodyRecord]===b[k as keyof CustodyRecord]);}
const mime=(v:unknown)=>v==='image/png'||v==='image/jpeg'||v==='image/webp';
async function sha(bytes:Uint8Array){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(bytes))),n=>n.toString(16).padStart(2,'0')).join('');}
async function readBytes(store:PreparationPorts['store'],r:CustodyRecord){const object=await store.get('tidcs/input/'+r.assetId);if(!object)return fail('OBJECT_MISSING');const metadata={state:'quarantine',actorId:r.actorId,projectId:r.projectId,assetId:r.assetId,byteSize:String(r.byteSize),sha256:r.sha256};if(object.size!==r.byteSize||object.httpMetadata?.contentType!==r.contentType||Object.entries(metadata).some(([k,v])=>object.customMetadata?.[k]!==v)){await object.body.cancel().catch(()=>undefined);return fail('OBJECT_INTEGRITY');}const reader=object.body.getReader();const out=new Uint8Array(r.byteSize);let offset=0;try{for(;;){const {done,value}=await reader.read();if(done)break;if(value.byteLength>out.length-offset){await reader.cancel().catch(()=>undefined);return fail('OBJECT_INTEGRITY');}out.set(value,offset);offset+=value.byteLength;}}finally{reader.releaseLock();}if(offset!==out.length||await sha(out)!==r.sha256)return fail('OBJECT_INTEGRITY');return out;}
async function verifiedPreparation(scope:PreparationScope,ports:PreparationPorts){
 if(!valid(scope))return fail('INVALID_SCOPE');const bound:PreparationScope={actorId:scope.actorId,projectId:scope.projectId,assetId:scope.assetId,projectRevision:scope.projectRevision,compositionDigest:scope.compositionDigest,officialRevisionId:scope.officialRevisionId,officialContentDigest:scope.officialContentDigest};
 const check=async()=>{await ports.registry.authorize(bound.actorId,bound.projectId);const live=await ports.resolve();if(!live||!valid(live)||live.authorAuthorized!==true||live.officialState!=='draft'||!same(bound,live))return fail('STALE_OR_DENIED_SCOPE');};
 await check();const row=await ports.registry.find(bound);if(!row||row.actorId!==bound.actorId||row.projectId!==bound.projectId||row.assetId!==bound.assetId||row.state!=='quarantined'||!mime(row.contentType)||!Number.isSafeInteger(row.byteSize)||row.byteSize<1||row.byteSize>cap||!digestPattern.test(row.sha256))return fail('CUSTODY_NOT_CONFIRMED');const record={...row};
 const bytes=await readBytes(ports.store,record);await check();
 const prepared=await ports.preflight(new Request('http://127.0.0.1/tidcs-attachment-preparation',{method:'POST',headers:{'content-type':record.contentType,'content-length':String(bytes.length)},body:new Uint8Array(bytes)}));
 if(!prepared||prepared.contentType!==record.contentType||!(prepared.bytes instanceof Uint8Array)||!prepared.bytes.length||prepared.bytes.length>cap)return fail('PREFLIGHT_INVALID');const normalized=new Uint8Array(prepared.bytes);const preparedSha256=await sha(normalized);
 await check();const current=await ports.registry.find(bound);if(!current||!sameRecord(record,current))return fail('CUSTODY_CHANGED');await check();
 const receipt={scope:bound,sourceSha256:record.sha256,preparedSha256,contentType:record.contentType,byteSize:normalized.length,preflight:'prepared_only' as const,malware:'UNVERIFIED' as const,visualModeration:'UNVERIFIED' as const,attachmentCreated:false as const,publicationBlocked:true as const,releaseReady:false as const};
 return {receipt,record,normalized};
}
/** The previous metadata-only contract remains unchanged. */
export async function prepareOfficialAttachment(scope:PreparationScope,ports:PreparationPorts){return (await verifiedPreparation(scope,ports)).receipt;}
/** Trusted in-process bridge only. The registrar must recheck scope and custody under its own reservation and confirmation locks. No bytes are returned. */
export async function registerPreparedAttachment<T>(scope:PreparationScope,ports:PreparationPorts,registrar:(scope:PreparationScope,record:CustodyRecord,request:Request)=>Promise<T>){
 const {receipt,record,normalized}=await verifiedPreparation(scope,ports);
 const job=await registrar({...receipt.scope},{...record},new Request('http://127.0.0.1/tidcs-attachment-registration',{method:'POST',headers:{'content-type':receipt.contentType,'content-length':String(normalized.length)},body:new Uint8Array(normalized)}));
 return {job,sourceSha256:receipt.sourceSha256,preparedSha256:receipt.preparedSha256,publicationBlocked:true as const,releaseReady:false as const};
}
