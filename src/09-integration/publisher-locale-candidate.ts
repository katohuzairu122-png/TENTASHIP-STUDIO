import {locales} from '../05-campaign/planning.js';
import {hostDraftLocales} from './draft-handoff.js';
/** Rehearsal-only policy projection. Does not change the active policy or claim additional lexicon coverage. */
export function projectLocalePolicy<T extends {version:string; supportedLocales:readonly string[];lexiconLocales:readonly string[]}>(policy:T):Omit<T,"supportedLocales"|"lexiconLocales"> & {supportedLocales:readonly string[];lexiconLocales:readonly string[]} {
 const current=[...policy.supportedLocales].sort(), expected=[...hostDraftLocales].sort();
 if(!policy.version||JSON.stringify(current)!==JSON.stringify(expected)||new Set(policy.lexiconLocales).size!==policy.lexiconLocales.length||policy.lexiconLocales.some(x=>!current.includes(x)))throw Error('HOST_POLICY_CHANGED');
 return {...policy,supportedLocales:[...locales],lexiconLocales:[...policy.lexiconLocales]};
}
export function localeCandidateMatrix(policy:{supportedLocales:readonly string[];lexiconLocales:readonly string[]}){
 return locales.map(locale=>({locale,currentPublisher:(hostDraftLocales as readonly string[]).includes(locale),candidateParser:policy.supportedLocales.includes(locale),lexiconCoverage:policy.lexiconLocales.includes(locale),requiresHumanScreening:!policy.lexiconLocales.includes(locale),publicationBlocked:true as const}));
}
