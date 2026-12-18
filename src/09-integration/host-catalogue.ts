import {proposedProducts} from '../02-catalogue/products.js';
import type {SqlTransaction} from '../08-persistence/sql.js';
/** Evidence of installed schema only. Neither installed tables nor a policy version grants product release or publication authority. */
export const productSources: Readonly<Record<string,readonly string[]>>=Object.freeze({
 loyalty:['loyalty_programs','loyalty_accounts'],business:['businesses','business_subscriptions'],b2b:['b2b_participations','b2b_partnerships','b2b_commercial_listings'],community:['community_customer_posts','network_posts'],shuffle:['shuffle_campaigns','shuffle_entries'],drops:['drop_inventory','drop_reservations'],cards:['loyalty_card_designs','business_customer_memberships'],cashier:['user_business_roles','loyalty_purchase_events'],protection:['legal_document_versions','privacy_rights_requests'],complaints:['gov_eng_support_cases','community_appeals']
});
export const policySlugs=['terms-of-service','privacy-policy','loyalty-rewards-terms','community-participation-terms','community-standards','business-services-agreement','b2b-participation-terms','moderation-appeals-policy'] as const;
export const policyLocales=['en','fr','es','ar'] as const;
export const snapshotSql=Object.freeze({
 tables:"SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name=ANY($1::text[]) ORDER BY table_name",
 legal:"SELECT d.slug,v.id::text AS id,v.locale,v.version_no,v.content_digest,v.effective_date::text AS effective_date FROM public.legal_documents d JOIN public.legal_document_versions v ON v.document_id=d.id WHERE d.slug=ANY($1::text[]) AND v.locale=ANY($2::text[]) AND v.jurisdiction='GLOBAL' AND v.status='published' AND v.effective_date<=CURRENT_DATE AND (v.locale='en' OR v.translation_status='approved') ORDER BY d.slug,v.locale",
 bundle:"SELECT id::text AS id,version,content_policy_version,screening_rules_version,eligibility_rules_version,parameters_digest FROM public.publication_policy_bundles WHERE state='active' AND activated_at<=CURRENT_TIMESTAMP AND length(btrim(owner_approval_reference))>0 AND length(btrim(counsel_review_reference))>0 ORDER BY version LIMIT 2"
});
export const digestPattern=/^[a-f0-9]{64}$/;
export const uuidPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
function text(v:unknown,max=200):v is string{return typeof v==='string'&&v.trim().length>0&&v.length<=max&&!/[\x00-\x1f\x7f]/.test(v);}
export async function digest(value:unknown){const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(value)));return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');}
export async function readHostCatalogue(tx:SqlTransaction){
 const required=[...new Set(Object.values(productSources).flat())].sort();
 const tables=await tx.query(snapshotSql.tables,[required]);const found=new Set(tables.rows.map(r=>r.table_name));
 const products=proposedProducts.map(p=>({id:p.id,name:p.name,audience:[...p.audience],schemaEvidence:(productSources[p.id]??[]).map(table=>({table,present:found.has(table)})),availability:'unverified' as const}));
 const legal=(await tx.query(snapshotSql.legal,[[...policySlugs],[...policyLocales]])).rows.map(r=>{
  if(!policySlugs.includes(r.slug as typeof policySlugs[number])||!policyLocales.includes(r.locale as typeof policyLocales[number])||typeof r.id!=='string'||!uuidPattern.test(r.id)||!Number.isSafeInteger(r.version_no)||Number(r.version_no)<1||typeof r.content_digest!=='string'||!digestPattern.test(r.content_digest)||typeof r.effective_date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.effective_date))throw Error('INVALID_POLICY_EVIDENCE');
  return {slug:r.slug as string,id:r.id,locale:r.locale as string,version:Number(r.version_no),contentDigest:r.content_digest,effectiveDate:r.effective_date};
 });
 if(new Set(legal.map(p=>p.slug+':'+p.locale)).size!==legal.length)throw Error('AMBIGUOUS_POLICY');
 const rows=(await tx.query(snapshotSql.bundle)).rows;if(rows.length>1)throw Error('AMBIGUOUS_POLICY_BUNDLE');
 const b=rows[0];let bundle=null;if(b){if(typeof b.id!=='string'||!uuidPattern.test(b.id)||![b.version,b.content_policy_version,b.screening_rules_version,b.eligibility_rules_version].every(v=>text(v))||typeof b.parameters_digest!=='string'||!digestPattern.test(b.parameters_digest))throw Error('INVALID_POLICY_BUNDLE');bundle={id:b.id,version:b.version as string,contentPolicyVersion:b.content_policy_version as string,screeningRulesVersion:b.screening_rules_version as string,eligibilityRulesVersion:b.eligibility_rules_version as string,parametersDigest:b.parameters_digest,scope:'community_direct_publication_metadata_only' as const};}
 const data={products,legal,bundle,publicationBlocked:true as const,releaseReady:false as const};
 return {...data,sha256:await digest(data)};
}
export type HostCatalogue=Awaited<ReturnType<typeof readHostCatalogue>>;
