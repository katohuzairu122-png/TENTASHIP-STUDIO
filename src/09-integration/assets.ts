import {rasterMime} from '../03-design/assets.js';
/** No storage binding or credentials here. Host must resolve an immutable approved object version. */
export interface ImmutableAsset { id:string; version:string; contentType:string; length:number; sha256:string }
export interface PrivateAssetReader { readVersion(id:string,version:string):Promise<Uint8Array|null> }
export async function verifyImmutableAsset(reader:PrivateAssetReader,ref:ImmutableAsset):Promise<Uint8Array>{
 if(!ref.id||!ref.version||!['image/png','image/jpeg','image/webp'].includes(ref.contentType)||!Number.isSafeInteger(ref.length)||ref.length<1||ref.length>8*1024*1024||!(/^[a-f0-9]{64}$/.test(ref.sha256)))throw Error('INVALID_ASSET_REFERENCE');const bytes=await reader.readVersion(ref.id,ref.version);if(!bytes||bytes.byteLength!==ref.length)throw Error('ASSET_VERSION_MISMATCH');const stable=new Uint8Array(bytes);const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',stable)),b=>b.toString(16).padStart(2,'0')).join('');if(hash!==ref.sha256)throw Error('ASSET_DIGEST_MISMATCH');let mime;try{mime=rasterMime(stable)}catch{throw Error('ASSET_FORMAT_MISMATCH')}if(mime!==ref.contentType)throw Error('ASSET_FORMAT_MISMATCH');return stable;
}
