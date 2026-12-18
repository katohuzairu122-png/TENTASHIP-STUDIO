import { ApiError, apiFetch } from '@/lib/api-client';
import { getCurrentUser } from '@/lib/platform';
import { rethrowControlFlow } from '@/lib/rethrow-control-flow';
import { canUsePlatform, moderationPath } from '../../../../moderation';
import { studioHtml, studioAssets } from './studio-bundle';
import { serveStudio, studioUnavailable } from './studio-response';

// RC2: local-only. The existing host API resolves permission for the document.
// Asset responses contain immutable application code, never user data or credentials.
export const dynamic = 'force-dynamic';
export async function GET(request: Request, { params }: { params: Promise<{ asset?: string[] }> }) {
  const enabled = process.env.TIDCS_DRAFT_HANDOFF_WEB_ENABLED === 'true' && process.env.TIDCS_STUDIO_WEB_ENABLED === 'true';
  try {
    return await serveStudio(request, (await params).asset, enabled, { html: studioHtml, assets: studioAssets }, async () => {
      const user = await getCurrentUser();
      if (!user || !canUsePlatform(user)) return null;
      const access = await apiFetch<{ permissions: string[] }>(`${moderationPath}/access/me`, { cache: 'no-store' });
      return Array.isArray(access?.permissions) && access.permissions.includes('network:author') ? user.id : null;
    });
  } catch (error) {
    rethrowControlFlow(error);
    if (error instanceof ApiError && [401, 403, 404].includes(error.status)) return studioUnavailable();
    return studioUnavailable(503);
  }
}
