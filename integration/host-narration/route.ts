import { ApiError, apiFetch } from '@/lib/api-client';
import { getCurrentUser } from '@/lib/platform';
import { rethrowControlFlow } from '@/lib/rethrow-control-flow';
import { canUsePlatform, moderationPath } from '../../../../moderation';
import { localPublisherEnabled } from '../../../tidcs-publisher-policy';
import { serveStudio, studioUnavailable } from '../../studio/[[...asset]]/studio-response';
import { narrationBundle } from './narration-bundle';
export const dynamic = 'force-dynamic';
export async function GET(request: Request, { params }: { params: Promise<{ asset?: string[] }> }) {
 const enabled = process.env.TIDCS_NARRATION_WEB_ENABLED === 'true' && process.env.TIDCS_PROJECTS_WEB_ENABLED === 'true' && localPublisherEnabled(process.env.TIDCS_FULL_PUBLISHER_WEB_ENABLED, process.env.API_BASE_URL, process.env.TIDCS_STUDIO_WEB_ENABLED, process.env.TIDCS_COPY_REVIEW_WEB_ENABLED, process.env.TIDCS_DRAFT_HANDOFF_WEB_ENABLED);
 try {
  if (new URL(request.url).search) return studioUnavailable();
  return await serveStudio(request, (await params).asset, enabled, narrationBundle, async () => {
   const user = await getCurrentUser();
   if (!user || !canUsePlatform(user)) return null;
   const access = await apiFetch<{ permissions: string[] }>(`${moderationPath}/access/me`, { cache: 'no-store' });
   return Array.isArray(access?.permissions) && access.permissions.includes('network:author') ? user.id : null;
  });
 } catch (error) {
  rethrowControlFlow(error);
  if (error instanceof ApiError && [401,403,404].includes(error.status)) return studioUnavailable();
  return studioUnavailable(503);
 }
}
