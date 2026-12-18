/** Reuse existing MEDIA bounded image sanitizer. No parallel moderation/preflight engine. */
import { prepareOfficialMedia } from '../network/official-media-preflight';
import type { RasterPreflight } from './private-media-custody';
export const prepareTidcsRaster:RasterPreflight=async request=>{
  const type=request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase();
  if(type!=='image/png'&&type!=='image/jpeg'&&type!=='image/webp')throw Error('RASTER_ONLY');
  const result=await prepareOfficialMedia(request);
  if(result.verdict.kind!=='image')throw Error('RASTER_ONLY');
  return {bytes:result.bytes,contentType:result.verdict.contentType};
};
