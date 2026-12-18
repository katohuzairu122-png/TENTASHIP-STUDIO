/** TIDCS L04: proposed authority contract. Never grant these permissions in the browser. */
export const governancePermissions = ['tidcs:read','tidcs:author','tidcs:review','tidcs:publish','tidcs:archive','tidcs:asset-review','tidcs:audit-read'] as const;
export type GovernancePermission = typeof governancePermissions[number];
export interface Principal { id:string; scope:'platform'|'business'|'customer'; active:boolean; impersonating:boolean; permissions:readonly GovernancePermission[] }
export const operations = { inspect:'tidcs:read', submit:'tidcs:author', approve:'tidcs:review', request_changes:'tidcs:review', release_check:'tidcs:publish', archive:'tidcs:archive', asset_review:'tidcs:asset-review', audit_read:'tidcs:audit-read' } as const;
export type Operation = keyof typeof operations;
export const deny = (code:string):never => {throw new Error(code)};
export function authorize(p:Principal,op:Operation):void {
 if(!p||typeof p.id!=='string'||!p.id.trim()||p.scope!=='platform'||p.active!==true||p.impersonating!==false||!Array.isArray(p.permissions)||!Object.hasOwn(operations,op)||!p.permissions.includes(operations[op]))deny('PLATFORM_PERMISSION_DENIED');
}
export interface ApprovedAsset { id:string; sha256:string; rightsRef:string; approvalRef:string; status:'approved'|'pending'|'revoked' }
export interface ReleaseEvidence {
 campaignId:string; productId:string; locale:string; audience:string;
 /** Digest of complete canonical campaign content + immutable output bytes, calculated by trusted adapter. */
 contentSha256:string; productVersion:string; releaseRef:string; available:boolean;
 policyVersion:string; policyActive:boolean; brandVersion:string; brandApproved:boolean;
 destinationVersion:string; destinationApproved:boolean;
 moderationRef:string; moderationContentSha256:string; moderationPassed:boolean;
 assets:ApprovedAsset[];
}
const sha=(s:string)=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const ref=(s:string)=>typeof s==='string'&&s.trim().length>0&&s.length<=500;
export function evidenceIssues(e:ReleaseEvidence):string[]{
 if(!e||typeof e!=='object')return ['INVALID_CONTENT_IDENTITY','PRODUCT_RELEASE_UNVERIFIED','POLICY_NOT_ACTIVE','BRAND_NOT_APPROVED','DESTINATION_NOT_APPROVED','MODERATION_NOT_CURRENT','ASSETS_NOT_APPROVED'];
 const issues:string[]=[];
 if(!ref(e.campaignId)||!ref(e.productId)||!ref(e.locale)||!ref(e.audience)||!sha(e.contentSha256))issues.push('INVALID_CONTENT_IDENTITY');
 if(e.available!==true||!ref(e.productVersion)||!ref(e.releaseRef))issues.push('PRODUCT_RELEASE_UNVERIFIED');
 if(e.policyActive!==true||!ref(e.policyVersion))issues.push('POLICY_NOT_ACTIVE');
 if(e.brandApproved!==true||!ref(e.brandVersion))issues.push('BRAND_NOT_APPROVED');
 if(e.destinationApproved!==true||!ref(e.destinationVersion))issues.push('DESTINATION_NOT_APPROVED');
 if(e.moderationPassed!==true||!ref(e.moderationRef)||e.moderationContentSha256!==e.contentSha256)issues.push('MODERATION_NOT_CURRENT');
 if(!Array.isArray(e.assets)||!e.assets.length||e.assets.length>256||e.assets.some(a=>!a||typeof a!=='object')||new Set(e.assets.map(a=>a.id)).size!==e.assets.length||e.assets.some(a=>!ref(a.id)||!sha(a.sha256)||!ref(a.rightsRef)||!ref(a.approvalRef)||a.status!=='approved'))issues.push('ASSETS_NOT_APPROVED');
 return issues;
}
/** Canonical serialization of an explicit evidence contract; ignores no security-relevant fields. */
export async function evidenceDigest(e:ReleaseEvidence):Promise<string>{
 const issues=evidenceIssues(e);if(issues.length)deny(issues.join(','));
 const ordered=[e.campaignId,e.productId,e.locale,e.audience,e.contentSha256,e.productVersion,e.releaseRef,e.available,e.policyVersion,e.policyActive,e.brandVersion,e.brandApproved,e.destinationVersion,e.destinationApproved,e.moderationRef,e.moderationContentSha256,e.moderationPassed,[...e.assets].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0).map(a=>[a.id,a.sha256,a.rightsRef,a.approvalRef,a.status])];
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(ordered)));
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
}
export const localReleaseBlockers=Object.freeze(['No authenticated platform authority adapter','No authoritative product release and current policy evidence','No approved brand, immutable assets and moderation evidence','No authoritative destination registry','No transactional audit and durable approval store','No authorized publication integration']);
