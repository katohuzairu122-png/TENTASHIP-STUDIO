/** Host candidate: use the dedicated private R2 binding only, never ASSET_BUCKET/EVIDENCE_BUCKET.
 * Copy domain file into same folder at integration. Real host typecheck and local binding rehearsal pending. */
import type { PrivateInputStore, RasterType, ObjectBody } from './private-media-custody';
export class R2PrivateInputStore implements PrivateInputStore {
  private readonly bucket:R2Bucket;
  constructor(bucket:R2Bucket) {this.bucket=bucket;}
  async putIfAbsent(key:string,bytes:Uint8Array,contentType:RasterType,metadata:Record<string,string>) {
    const result=await this.bucket.put(key,new Uint8Array(bytes),{onlyIf:{etagDoesNotMatch:'*'},httpMetadata:{contentType,cacheControl:'private, no-store'},customMetadata:metadata});
    return result!==null;
  }
  async get(key:string):Promise<ObjectBody|null> {
    const object=await this.bucket.get(key);
    if(!object)return null;
    const contentType=object.httpMetadata?.contentType;
    return {size:object.size,body:object.body,...(contentType!==undefined?{httpMetadata:{contentType}}:{}),...(object.customMetadata!==undefined?{customMetadata:object.customMetadata}:{})};
  }
}
