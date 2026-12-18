import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApiError, apiFetch } from '@/lib/api-client';
import { getCurrentUser } from '@/lib/platform';
import { rethrowControlFlow } from '@/lib/rethrow-control-flow';
import { canUsePlatform, locales, moderationPath } from '../../moderation';

/** Native, feature-gated entry in the existing Publishing department. No new API or authority. */
export default async function InstitutionalMediaPage() {
  if (process.env.TIDCS_DRAFT_HANDOFF_WEB_ENABLED !== 'true' || !canUsePlatform(await getCurrentUser())) notFound();
  let access: { permissions: string[]; mediaAttachmentsEnabled?: boolean };
  try {
    access = await apiFetch<typeof access>(`${moderationPath}/access/me`, { cache: 'no-store' });
  } catch (error) {
    rethrowControlFlow(error);
    if (error instanceof ApiError && [401, 403, 404].includes(error.status)) notFound();
    return <p role="alert">Official media access could not be verified. No operation is available.</p>;
  }
  if (!access || !Array.isArray(access.permissions) || !access.permissions.includes('network:author')) notFound();
  return (
    <div className="space-y-4">
      <Link className="underline" href={`${moderationPath}/publishing`}>Official Publisher</Link>
      <section className="space-y-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
        <h1 className="text-2xl font-semibold">Institutional Media — TIDCS</h1>
        <p>Prepare creative material in the isolated design studio. Export a concept text file, then open the official publisher and import it into a new composer.</p>
        <p>Supported publication languages: {locales.join(', ')}. Other local design languages are not yet accepted by MEDIA.</p>
        <p>Private media attachment workflow: {access.mediaAttachmentsEnabled === true ? 'Available through the existing publisher' : 'Unavailable'}. Local imagery is not automatically approved.</p>
        <p role="note">The handoff imports text only. It never saves, approves, schedules or publishes a post. Review product claims and media rights before using the existing authorized workflow.</p>
        <Link className="underline" href={`${moderationPath}/publishing?tab=drafts`}>Open official draft composer</Link>
      </section>
    </div>
  );
}
