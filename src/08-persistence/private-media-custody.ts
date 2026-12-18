/** RC3C.1: private input custody only. No preview, approval, publication or deletion API.
 * Registry and preflight are authoritative host ports. No client role/owner/key/status is accepted. */
export type RasterType = 'image/png' | 'image/jpeg' | 'image/webp';
export const MAX_CUSTODY_BYTES = 8 * 1024 * 1024; // absolute ceiling; host preflight may be stricter
export type Scope = {actorId:string;projectId:string;assetId:string};
export type Evidence = {contentType:RasterType;byteSize:number;sha256:string};
export type CustodyRecord = Scope & Evidence & {state:'reserved'|'quarantined'};
export type Receipt = {assetId:string;projectId:string;contentType:RasterType;byteSize:number;sha256:string;state:'quarantined';publicationBlocked:true};
export interface CustodyRegistry {
  /** Resolve the current signed actor and project ownership on each call. Throw on revocation. */
  authorize(actorId:string,projectId:string):Promise<void>;
  /** Atomic quota reservation and ownership check. Existing id must match ALL evidence or throw. */
  reserve(record:CustodyRecord):Promise<CustodyRecord>;
  /** Atomic owner/current-author check and state transition, including audit; idempotent. */
  confirm(record:CustodyRecord):Promise<CustodyRecord>;
  /** Scoped lookup; return null for inaccessible records. Must recheck current authority. */
  find(scope:Scope):Promise<CustodyRecord|null>;
}
export interface ObjectBody {size:number;body:ReadableStream<Uint8Array>;httpMetadata?:{contentType?:string};customMetadata?:Record<string,string>}
/** Narrow port to adapt Workers R2 conditional create. Not a second storage service. */
export interface PrivateInputStore {
  putIfAbsent(key:string,bytes:Uint8Array,contentType:RasterType,metadata:Record<string,string>):Promise<boolean>;
  get(key:string):Promise<ObjectBody|null>;
}
export type PreparedRaster = {bytes:Uint8Array;contentType:string};
export type RasterPreflight = (request:Request)=>Promise<PreparedRaster>;
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const digest=/^[a-f0-9]{64}$/;
const mime=(v:unknown):v is RasterType=>v==='image/png'||v==='image/jpeg'||v==='image/webp';
const fail=(code:string):never=>{throw Error(code);};
function validateScope(s:Scope){if(!uuid.test(s.actorId)||!uuid.test(s.projectId)||!uuid.test(s.assetId))fail('INVALID_SCOPE');}
function validateEvidence(e:Evidence){if(!mime(e.contentType)||!Number.isSafeInteger(e.byteSize)||e.byteSize<1||e.byteSize>MAX_CUSTODY_BYTES||!digest.test(e.sha256))fail('INVALID_EVIDENCE');}
function key(s:Scope){validateScope(s);return `tidcs/input/${s.assetId}`;}
function metadata(r:CustodyRecord){return {state:'quarantine',sha256:r.sha256,actorId:r.actorId,projectId:r.projectId,assetId:r.assetId,byteSize:String(r.byteSize)};}
function same(a:CustodyRecord,b:CustodyRecord){return a.actorId===b.actorId&&a.projectId===b.projectId&&a.assetId===b.assetId&&a.contentType===b.contentType&&a.byteSize===b.byteSize&&a.sha256===b.sha256;}
function validateRecord(r:CustodyRecord){validateScope(r);validateEvidence(r);if(r.state!=='reserved'&&r.state!=='quarantined')fail('INVALID_STATE');}
async function hash(b:Uint8Array){const stable=new Uint8Array(b);return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',stable)),x=>x.toString(16).padStart(2,'0')).join('');}
async function boundedRead(body:ReadableStream<Uint8Array>,size:number){const reader=body.getReader();const out=new Uint8Array(size);let offset=0;try{for(;;){const r=await reader.read();if(r.done)break;if(r.value.byteLength>size-offset){await reader.cancel().catch(()=>undefined);fail('OBJECT_INTEGRITY');}out.set(r.value,offset);offset+=r.value.byteLength;}}finally{reader.releaseLock();}if(offset!==size)fail('OBJECT_INTEGRITY');return out;}
async function verifiedObject(store:PrivateInputStore,r:CustodyRecord):Promise<Uint8Array|null>{
  const found=await store.get(key(r));if(!found)return null;
  const m=metadata(r);
  if(found.size!==r.byteSize||found.httpMetadata?.contentType!==r.contentType||Object.entries(m).some(([k,v])=>found.customMetadata?.[k]!==v)){await found.body.cancel().catch(()=>undefined);return fail('OBJECT_INTEGRITY');}
  const bytes=await boundedRead(found.body,r.byteSize);if(await hash(bytes)!==r.sha256)fail('OBJECT_INTEGRITY');return bytes;
}
function receipt(r:CustodyRecord):Receipt{if(r.state!=='quarantined')fail('CUSTODY_NOT_CONFIRMED');return {assetId:r.assetId,projectId:r.projectId,contentType:r.contentType,byteSize:r.byteSize,sha256:r.sha256,state:'quarantined',publicationBlocked:true};}
export class PrivateMediaCustody {
  constructor(private readonly registry:CustodyRegistry,private readonly store:PrivateInputStore,private readonly preflight:RasterPreflight){}
  /** Scope assetId is an opaque, server-issued upload intent identifier; it is never an R2 URL. */
  async stage(scope:Scope,request:Request):Promise<Receipt>{
    validateScope(scope);await this.registry.authorize(scope.actorId,scope.projectId);
    const declared=request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase();if(!mime(declared))fail('RASTER_ONLY');
    const prepared=await this.preflight(request);if(!mime(prepared.contentType)||prepared.contentType!==declared)throw Error('RASTER_ONLY');
    const bytes=new Uint8Array(prepared.bytes);if(!bytes.length||bytes.length>MAX_CUSTODY_BYTES)fail('ASSET_SIZE_LIMIT');
    const proposed:CustodyRecord={actorId:scope.actorId,projectId:scope.projectId,assetId:scope.assetId,contentType:prepared.contentType,byteSize:bytes.length,sha256:await hash(bytes),state:'reserved'};
    const row=await this.registry.reserve(proposed);validateRecord(row);if(!same(row,proposed))fail('INTENT_CONFLICT');
    // A completed intent is never silently repaired after object loss; it fails closed.
    if(row.state==='quarantined'){if(!await verifiedObject(this.store,row))fail('OBJECT_MISSING');await this.registry.authorize(scope.actorId,scope.projectId);return receipt(row);}
    // Reserve before I/O. If a put is ambiguous, keep the reservation for reconciliation, never delete.
    // Conditional creation is atomic; a collision must match the authoritative registry evidence.
    await this.store.putIfAbsent(key(row),bytes,row.contentType,metadata(row));
    if(!await verifiedObject(this.store,row))fail('OBJECT_MISSING');
    const confirmed=await this.registry.confirm(row);validateRecord(confirmed);if(!same(confirmed,row))fail('INTENT_CONFLICT');return receipt(confirmed);
  }
  /** Trusted recovery job only: reconcile an existing reserved record, without bytes from a client. */
  async reconcile(scope:Scope):Promise<Receipt|null>{
    validateScope(scope);await this.registry.authorize(scope.actorId,scope.projectId);const row=await this.registry.find(scope);if(!row)return null;validateRecord(row);
    if(row.actorId!==scope.actorId||row.projectId!==scope.projectId||row.assetId!==scope.assetId)fail('INTENT_CONFLICT');
    if(!await verifiedObject(this.store,row)){if(row.state==='quarantined')fail('OBJECT_MISSING');return null;}
    const confirmed=await this.registry.confirm(row);validateRecord(confirmed);if(!same(confirmed,row))fail('INTENT_CONFLICT');return receipt(confirmed);
  }
}
