/** Brand identifiers are fixed; real visual assets must be resolved from Tentaship's existing approved asset registry. */
export const institution = Object.freeze({ name: 'Tentaship', owner: 'INFINICUS LLC', promise: 'One account. Every loyalty.', brandAssetRef: 'tentaship:approved-master-logo', tokenRef: 'tentaship:existing-brand-tokens' });
export const audiences = ['customer','business','cashier','public'] as const;
export type Audience = typeof audiences[number];
export type Locale = string;
export function canonicalLocale(input: string, supported: readonly string[]): Locale {
  let locale: string;
  try { locale = Intl.getCanonicalLocales(input)[0] ?? ''; } catch { throw new Error('INVALID_LOCALE'); }
  if (!supported.includes(locale)) throw new Error('UNSUPPORTED_LOCALE');
  return locale;
}
export function direction(locale: Locale): 'rtl'|'ltr' { return /^(ar|fa|he|ur)(-|$)/i.test(locale) ? 'rtl' : 'ltr'; }
