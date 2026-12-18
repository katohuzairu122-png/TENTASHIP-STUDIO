/** Local-only, closed project gateway. Never forward arbitrary paths or methods. */
export const maxProjectBytes = 128 * 1024;
const id = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function projectTarget(method: string, parts: readonly string[] | undefined, search: string): string | null {
  if (search) return null;
  const p = parts ?? [];
  if (!p.length && ['GET','POST'].includes(method)) return '/platform/tidcs/projects';
  if (!p[0] || !id.test(p[0])) return null;
  const base = '/platform/tidcs/projects/' + p[0];
  if (p.length === 1 && ['GET','PATCH'].includes(method)) return base;
  if (method !== 'GET' || p[1] !== 'revisions') return null;
  if (p.length === 2) return base + '/revisions';
  if (p.length === 3 && /^(?:[1-9]|[1-9][0-9]|100)$/.test(p[2] ?? '')) return base + '/revisions/' + p[2];
  return null;
}
export function localApi(value: string): boolean {
  try { const u = new URL(value); return /^http:\/\/(localhost|127\.0\.0\.1):[0-9]{1,5}$/.test(value) && u.protocol === 'http:' && ['localhost','127.0.0.1'].includes(u.hostname) && !!u.port && u.pathname === '/' && !u.username && !u.password && !u.search && !u.hash; } catch { return false; }
}
export function browserRequest(request: Request): boolean {
  const host = request.headers.get('host') ?? '';
  if (!/^(localhost|127\.0\.0\.1):[0-9]{1,5}$/.test(host)) return false;
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return false;
  if (!/^[0-9a-f]{64}$/.test(request.headers.get('x-tidcs-scope') ?? '')) return false;
  const origin = request.headers.get('origin');
  return request.method === 'GET' ? origin === null || origin === `http://${host}` : origin === `http://${host}`;
}
export async function actorScope(id: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tidcs-host-v1:'+id.toLowerCase()));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('');
}
export async function boundedBody(request: Request): Promise<string> {
  if (request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json') throw Error('INVALID_BODY');
  const reader = request.body?.getReader(); if (!reader) throw Error('INVALID_BODY');
  const decoder = new TextDecoder('utf-8',{fatal:true,ignoreBOM:false}); let size = 0, text = '';
  try { for (;;) { const {done,value} = await reader.read(); if (done) break; size += value.byteLength; if(size > maxProjectBytes) { await reader.cancel().catch(()=>{}); throw Error('BODY_TOO_LARGE'); } text += decoder.decode(value,{stream:true}); } return text + decoder.decode(); } finally { reader.releaseLock(); }
}
