/** Closed transport contract. Actor is always supplied by authenticated host. */
export type RegistrationInput={projectId:string;projectRevision:number;compositionDigest:string;assetId:string;officialRevisionId:string;officialContentDigest:string};
export const uuid=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v);
export const handle=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9_-]{22}$/.test(v);
const hash=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const keys=['assetId','compositionDigest','officialContentDigest','officialRevisionId','projectId','projectRevision'];
export function registrationInput(value:unknown):RegistrationInput|null{
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).sort().join(',')!==keys.join(','))return null;
 const v=value as Record<string,unknown>;
 if(!uuid(v.projectId)||!uuid(v.assetId)||!uuid(v.officialRevisionId)||!hash(v.compositionDigest)||!hash(v.officialContentDigest)||typeof v.projectRevision!=='number'||!Number.isInteger(v.projectRevision)||v.projectRevision<1||v.projectRevision>100)return null;
 return {projectId:v.projectId,assetId:v.assetId,officialRevisionId:v.officialRevisionId,compositionDigest:v.compositionDigest,officialContentDigest:v.officialContentDigest,projectRevision:v.projectRevision};
}
export async function boundedRegistration(request:Request):Promise<RegistrationInput|null>{
 if(request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()!=='application/json'||!request.body)return null;
 const cap=4096,reader=request.body.getReader(),out=new Uint8Array(cap);let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(value.byteLength>cap-n){await reader.cancel().catch(()=>{});return null;}out.set(value,n);n+=value.byteLength;}return registrationInput(JSON.parse(new TextDecoder('utf-8',{fatal:true,ignoreBOM:false}).decode(out.subarray(0,n))));}catch{return null;}finally{reader.releaseLock();}
}
export function recoveryAction(state:string,uploaded:boolean,cancelled:boolean,attempts:number){
 if(cancelled)return 'deny';if(state==='VALIDATING'&&!uploaded&&attempts===0)return 'verify_raw';
 if(state==='FAILED'&&!uploaded)return 'cancel_and_register';
 if(state==='UPLOADED'&&uploaded&&attempts<3)return 'retry';return 'deny';
}
