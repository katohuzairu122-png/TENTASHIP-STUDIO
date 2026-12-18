/** Rehearsal-only composition. Never replace real host authentication or its error contract. */
export function assembleNarrationRehearsal(router, errorHandler, base) {
 if (typeof errorHandler !== 'function') throw new TypeError('Host error handler required');
 // CJS/ESM Hono defaults have different identities. Explicitly use the host
 // handler for both levels before route() captures a child error boundary.
 const app = new router.constructor();
 router.onError(errorHandler);
 app.onError(errorHandler);
 app.route(base, router);
 return app;
}
export async function expectRehearsalStatus(res, expected, label='request', expectedCode) {
 if (res.status === expected && !expectedCode) return res;
 let code='UNAVAILABLE';
 // Only bounded diagnostic classification; never emit response content or credentials.
 if ((res.headers.get('content-type')||'').includes('application/json')) {
  try { const r=await res.clone().json(); const v=r?.error?.code; if(typeof v==='string'&&/^[A-Z][A-Z0-9_]{0,63}$/.test(v))code=v; } catch {}
 }
 if(res.status!==expected || (expectedCode && code!==expectedCode)) {
  throw Error(`${label}: expected HTTP ${expected}${expectedCode?' '+expectedCode:''}; received HTTP ${res.status} ${code}`);
 }
 return res;
}
