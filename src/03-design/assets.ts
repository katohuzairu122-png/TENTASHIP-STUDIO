export const MAX_ASSET_BYTES=8*1024*1024;
export const MAX_ASSET_PIXELS=32_000_000;
export type RasterMime='image/png'|'image/jpeg'|'image/webp';
export interface LocalAsset {id:string; name:string; mime:RasterMime; url:string; width:number;height:number; status:'local-unverified'}
// Inspect signatures instead of relying on the filename. Server-side scanning is separate and pending.
export function rasterMime(bytes:Uint8Array):RasterMime {
  if(bytes.length>=8 && [137,80,78,71,13,10,26,10].every((n,i)=>bytes[i]===n)) return 'image/png';
  if(bytes.length>=3 && bytes[0]===255 && bytes[1]===216 && bytes[2]===255) return 'image/jpeg';
  if(bytes.length>=12 && String.fromCharCode(...bytes.subarray(0,4))==='RIFF' && String.fromCharCode(...bytes.subarray(8,12))==='WEBP') return 'image/webp';
  throw new Error('USE_PNG_JPEG_OR_WEBP');
}
export function validateAssetSize(size:number):void {if(!Number.isFinite(size)||size<1||size>MAX_ASSET_BYTES) throw new Error('ASSET_SIZE_LIMIT');}
export function validateDimensions(width:number,height:number):void {if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>MAX_ASSET_PIXELS) throw new Error('ASSET_DIMENSION_LIMIT');}
