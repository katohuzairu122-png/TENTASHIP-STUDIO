/** Official MEDIA only. The customer/business policy and its four locales are not changed. */
export const OFFICIAL_PUBLISHER_LOCALES = ['en','fr','es','ar','de','hi','bn','ur','sw','tr','zh','tl'] as const;
export const OFFICIAL_EXTENDED_LOCALES = ['de','hi','bn','ur','sw','tr','zh','tl'] as const;
export const OFFICIAL_AUTOMATED_LOCALES = ['en','fr','es'] as const;
export type OfficialPublisherLocale = typeof OFFICIAL_PUBLISHER_LOCALES[number];
export function isExtendedOfficialLocale(locale:string):boolean { return (OFFICIAL_EXTENDED_LOCALES as readonly string[]).includes(locale); }
/** Do not invent coverage or alter the active stored policy. Missing supported legacy locales
 * indicate unexpected policy drift; fail closed rather than expanding an administrator restriction. */
export function officialPublisherPolicy<T extends {version:string;supportedLocales:readonly string[];lexiconLocales:readonly string[]}>(policy:T):T {
  const legacy=['en','fr','es','ar'];
  if(!policy.version || policy.supportedLocales.length!==legacy.length || !legacy.every(l=>policy.supportedLocales.includes(l)) || new Set(policy.lexiconLocales).size!==policy.lexiconLocales.length || policy.lexiconLocales.some(l=>!legacy.includes(l))) throw Error('OFFICIAL_PUBLISHER_POLICY_DRIFT');
  return {...policy,supportedLocales:[...OFFICIAL_PUBLISHER_LOCALES],lexiconLocales:policy.lexiconLocales.filter(l=>(OFFICIAL_AUTOMATED_LOCALES as readonly string[]).includes(l))};
}
