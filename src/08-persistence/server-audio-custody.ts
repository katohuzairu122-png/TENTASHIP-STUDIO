/** RC3H1-C: private audio integrity custody, not verified speech or release authority. */
import {maxBytes,verifyReceipt,verifySource,sha256,rate,parsePlan,type Receipt} from '../11-production/narration.js';
import {purposes,type Purpose} from '../11-production/narration-custody.js';
import {digest} from '../09-integration/host-catalogue.js';
export const maxSourceBytes=512*1024,maxReceiptBytes=128*1024,maxAudioAssets=24;
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const fail=(s:string):never=>{throw Error(s);};
export type Scope={actorId:string;projectId:string;assetId:string};
export type Head={revision:number;composition:unknown};
export type Origin={projectRevision:number;compositionDigest:string;purpose:Purpose;receipt:Receipt;captionDigest:string;scriptDigest:string;sourceDigest:string;originDigest:string};
export type Row=Scope&{state:'issued'|'reserved'|'confirmed'|'archived';origin:Origin|null;createdAt:string;confirmedAt:string|null};
export interface Registry {
 // Implement with signed session, live authority, owned project lock and transactional audit.
 head(actor:string,project:string):Promise<Head>;
 issue(actor:string,project:string):Promise<Row>;
 find(s:Scope):Promise<Row|null>;
 reserve(s:Scope,origin:Origin):Promise<Row>;
 confirm(s:Scope,origin:Origin):Promise<Row>;
 archive(s:Scope):Promise<Row>;
 list(actor:string,project:string):Promise<Row[]>;
}
export interface Store {
 putIfAbsent(key:string,bytes:Uint8Array,metadata:Record<string,string>):Promise<boolean>;
 get(key:string):Promise<{size:number;body:ReadableStream<Uint8Array>;mime:string;metadata:Record<string,string>}|null>;
}
function scope(s:Scope){if(![s.actorId,s.projectId,s.assetId].every(x=>typeof x==='string'&&uuid.test(x)))fail('INVALID_SCOPE');}
function key(s:Scope){scope(s);return `tidcs/narration/${s.assetId}`;}
function stable(x:unknown):string{if(x===null||typeof x!=='object')return JSON.stringify(x);if(Array.isArray(x))return '['+x.map(stable).join(',')+']';const r=x as Record<string,unknown>;return '{'+Object.keys(r).sort().map(k=>JSON.stringify(k)+':'+stable(r[k])).join(',')+'}';}
export async function buildOrigin(s:Scope,h:Head,raw:unknown,wav:Uint8Array,source:Uint8Array,purpose:unknown):Promise<Origin>{
 scope(s);if(!purposes.includes(purpose as Purpose))fail('INVALID_PURPOSE');if(!source.length||source.length>maxSourceBytes||wav.length>maxBytes)fail('CUSTODY_LIMIT');
 const r=await verifyReceipt(raw,wav);const plan=parsePlan(r.plan);await verifySource(plan,source);
 if(plan.source.kind!=='project_snapshot'||plan.source.projectId!==s.projectId||plan.source.projectRevision!==h.revision)fail('SOURCE_REVISION_CONFLICT');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(source).replace(/^\ufeff/,''));
 if(stable(doc.composition)!==stable(h.composition))fail('SOURCE_COMPOSITION_CONFLICT');
 const base={projectRevision:h.revision,compositionDigest:await digest(h.composition),purpose:purpose as Purpose,receipt:{...r,plan},captionDigest:await digest(r.cues),scriptDigest:await digest(plan.segments),sourceDigest:await sha256(source)};
 return {...base,originDigest:await sha256(new TextEncoder().encode(stable(base)))};
}
function match(s:Scope,r:Row|null):Row{if(!r||r.actorId!==s.actorId||r.projectId!==s.projectId||r.assetId!==s.assetId)return fail('NOT_FOUND');return r;}
function meta(s:Scope,o:Origin){return {actorId:s.actorId,projectId:s.projectId,assetId:s.assetId,originDigest:o.originDigest,sha256:o.receipt.audioSha256};}
async function checkOrigin(o:Origin){const {originDigest,...base}=o;if(await sha256(new TextEncoder().encode(stable(base)))!==originDigest)fail('ORIGIN_INTEGRITY');}
async function readObject(store:Store,s:Scope,o:Origin):Promise<Uint8Array|null>{await checkOrigin(o);const x=await store.get(key(s));if(!x)return null;const n=o.receipt.byteSize;if(!Number.isInteger(n)||n<44||n>maxBytes||x.size!==n||x.mime!=='audio/wav'||Object.entries(meta(s,o)).some(([k,v])=>x.metadata[k]!==v)){await x.body.cancel().catch(()=>undefined);return fail('OBJECT_INTEGRITY');}const bytes=new Uint8Array(n),reader=x.body.getReader();let at=0;try{for(;;){const r=await reader.read();if(r.done)break;if(!r.value.length||at+r.value.length>n){await reader.cancel().catch(()=>undefined);return fail('OBJECT_INTEGRITY');}bytes.set(r.value,at);at+=r.value.length;}}finally{reader.releaseLock();}if(at!==n)fail('OBJECT_INTEGRITY');await verifyReceipt(o.receipt,bytes);return bytes;}
async function current(h:Head,o:Origin){return h.revision===o.projectRevision&&await digest(h.composition)===o.compositionDigest;}
export async function summary(r:Row,h:Head){const o=r.origin;if(o)await checkOrigin(o);return {assetId:r.assetId,projectId:r.projectId,state:r.state,createdAt:r.createdAt,confirmedAt:r.confirmedAt,provenance:o?{projectRevision:o.projectRevision,compositionDigest:o.compositionDigest,originDigest:o.originDigest,sourceDigest:o.sourceDigest,planDigest:o.receipt.planSha256,scriptDigest:o.scriptDigest,captionDigest:o.captionDigest,locale:o.receipt.plan.locale,purpose:o.purpose,engine:o.receipt.plan.engine,voice:o.receipt.plan.voice,speed:o.receipt.plan.speed,samples:o.receipt.samples,sampleRate:rate,durationMs:o.receipt.samples*1000/rate,byteSize:o.receipt.byteSize,audioDigest:o.receipt.audioSha256}:null,stale:o?!await current(h,o):false,publicationBlocked:true as const,providerAuthorized:false as const,speechOriginVerified:false as const};}
export class ServerAudioCustody {
 constructor(private registry:Registry,private store:Store){}
 async authorize(s:Scope){scope(s);await this.registry.head(s.actorId,s.projectId);match(s,await this.registry.find(s));}
 async issue(actor:string,project:string){const h=await this.registry.head(actor,project);return summary(await this.registry.issue(actor,project),h);}
 async list(actor:string,project:string){const h=await this.registry.head(actor,project);return Promise.all((await this.registry.list(actor,project)).map(r=>summary(r,h)));}
 async stage(s:Scope,raw:unknown,wav:Uint8Array,source:Uint8Array,purpose:unknown){scope(s);const h=await this.registry.head(s.actorId,s.projectId);const prior=match(s,await this.registry.find(s));if(prior.state==='archived')fail('ARCHIVED');const bytes=new Uint8Array(wav),o=await buildOrigin(s,h,raw,bytes,new Uint8Array(source),purpose);const r=match(s,await this.registry.reserve(s,o));if(r.origin?.originDigest!==o.originDigest||!['reserved','confirmed'].includes(r.state))fail('INTENT_CONFLICT');if(r.state==='reserved')await this.store.putIfAbsent(key(s),bytes,meta(s,o));if(!await readObject(this.store,s,o))fail('OBJECT_MISSING');const done=match(s,await this.registry.confirm(s,o));if(done.state!=='confirmed'||done.origin?.originDigest!==o.originDigest)fail('INTENT_CONFLICT');return summary(done,await this.registry.head(s.actorId,s.projectId));}
 async reconcile(s:Scope){scope(s);const h=await this.registry.head(s.actorId,s.projectId),r=match(s,await this.registry.find(s));if(!r.origin||!['reserved','confirmed'].includes(r.state))return fail('INVALID_STATE');if(!await current(h,r.origin))fail('SOURCE_REVISION_CONFLICT');if(!await readObject(this.store,s,r.origin))fail('OBJECT_MISSING');const done=match(s,await this.registry.confirm(s,r.origin));if(done.state!=='confirmed'||done.origin?.originDigest!==r.origin.originDigest)fail('INTENT_CONFLICT');return summary(done,await this.registry.head(s.actorId,s.projectId));}
 async retrieve(s:Scope){scope(s);await this.registry.head(s.actorId,s.projectId);const r=match(s,await this.registry.find(s));if(!r.origin||!['confirmed','archived'].includes(r.state))return fail('INVALID_STATE');const bytes=await readObject(this.store,s,r.origin);if(!bytes)return fail('OBJECT_MISSING');const h=await this.registry.head(s.actorId,s.projectId),last=match(s,await this.registry.find(s));if(last.origin?.originDigest!==r.origin.originDigest||!['confirmed','archived'].includes(last.state))fail('INTENT_CONFLICT');return {bytes,cues:r.origin.receipt.cues,metadata:await summary(last,h)};}
 async archive(s:Scope){scope(s);await this.registry.head(s.actorId,s.projectId);return summary(match(s,await this.registry.archive(s)),await this.registry.head(s.actorId,s.projectId));}
 async productionInput(s:Scope){const x=await this.retrieve(s);if(x.metadata.stale||x.metadata.state!=='confirmed')fail('PRODUCTION_INPUT_BLOCKED');return x;}
}
/** Closed binary wire envelope: header length, source length, UTF-8 JSON, source JSON, WAV. */
export const maxWireBytes=8+maxReceiptBytes+maxSourceBytes+maxBytes;
export async function boundedAudioBody(request:Request){
 if(request.headers.get('content-type')!=='application/octet-stream'||!request.body)return fail('INVALID_BODY');
 const declared=request.headers.get('content-length');if(declared!==null&&(!/^\d{1,8}$/.test(declared)||Number(declared)>maxWireBytes||Number(declared)<9))return fail('BODY_LIMIT');
 const reader=request.body.getReader(),chunks:Uint8Array[]=[];let n=0;try{for(;;){const r=await reader.read();if(r.done)break;if(!r.value.length||n+r.value.length>maxWireBytes||chunks.length>=16384){await reader.cancel().catch(()=>undefined);return fail('BODY_LIMIT');}chunks.push(new Uint8Array(r.value));n+=r.value.length;}}finally{reader.releaseLock();}if(n<9||(declared!==null&&Number(declared)!==n))return fail('INVALID_BODY');const b=new Uint8Array(n);let at=0;for(const c of chunks){b.set(c,at);at+=c.length;}const v=new DataView(b.buffer),m=v.getUint32(0),s=v.getUint32(4);if(!m||m>maxReceiptBytes||!s||s>maxSourceBytes||8+m+s>=n||n-8-m-s>maxBytes)return fail('INVALID_BODY');const h=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b.slice(8,8+m)));if(!h||typeof h!=='object'||Array.isArray(h)||Object.keys(h).length!==2||!Object.hasOwn(h,'receipt')||!Object.hasOwn(h,'purpose'))return fail('INVALID_BODY');return {receipt:h.receipt,purpose:h.purpose,source:b.slice(8+m,8+m+s),wav:b.slice(8+m+s)};
}
export async function emptyAudioCommand(request:Request){if(!request.body)return;const r=request.body.getReader();try{for(let i=0;i<32;i++){const x=await r.read();if(x.done)return;if(x.value.length)break;}await r.cancel().catch(()=>undefined);return fail('INVALID_BODY');}finally{r.releaseLock();}}
