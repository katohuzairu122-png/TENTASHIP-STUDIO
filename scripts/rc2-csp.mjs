/** RC2-CSP-01: match only the studio route; leave every other host header intact. */
export const configPath='apps/web/next.config.ts';
export const studioPolicy="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob: data:; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'";
const anchor='      // CX-16: the service worker script must never be served from a CDN or HTTP cache, or installed apps would keep an';
const rule=`      // TIDCS-RC2-CSP-01: later, studio-only override of the global host headers.
      {
        source: '/platform/network-moderation/publishing/tidcs/studio/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: ${JSON.stringify(studioPolicy)} },
          { key: 'Cache-Control', value: 'private, no-store' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
        ],
      },
`;
export function scopeStudioHeaders(source){
 const normalized=source.replaceAll('\r\n','\n');
 if(normalized.includes('TIDCS-RC2-CSP-01')){
  if(normalized.split(rule).length===2&&normalized.includes(rule+anchor))return normalized;
  throw Error('Unexpected existing studio header override');
 }
 if(normalized.split(anchor).length!==2||!normalized.includes("source: '/:path*'"))throw Error('Host header anchor mismatch');
 return normalized.replace(anchor,rule+anchor);
}
