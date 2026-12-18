import { requireAuthority, differentActor, type Actor } from '../04-policy/authority.js';
import { assertReleased, type ProductDefinition } from '../02-catalogue/products.js';
import { canonicalLocale, type Audience } from '../01-identity/brand.js';
export type Status = 'draft'|'in_review'|'approved'|'published'|'archived';
export interface Copy { headline: string; description: string; conditions: string; assetRef: string; }
export interface Campaign { id: string; productId: string; locale: string; audience: Audience; copy: Copy; status: Status; revision: number; authorId: string; reviewerId: string|null; publishedAt: number|null; archivedAt: number|null; }
export interface Change { campaign: Campaign; event: { campaignId: string; actorId: string; action: string; at: number; revision: number }; }
const checkedCopy = (c: Copy): Copy => { for(const [v,max] of [[c.headline,120],[c.description,4000],[c.conditions,4000],[c.assetRef,200]] as const) if(!v.trim()||v.length>max) throw new Error('INVALID_COPY'); return {...c}; };
export function draft(input: {id:string; product:ProductDefinition; locale:string; supportedLocales:readonly string[]; audience:Audience; copy:Copy}, actor:Actor): Campaign {
  requireAuthority(actor,'tidcs:author'); if(!input.id.trim()||!input.product.audience.includes(input.audience)) throw new Error('INVALID_CAMPAIGN');
  return {id:input.id,productId:input.product.id,locale:canonicalLocale(input.locale,input.supportedLocales),audience:input.audience,copy:checkedCopy(input.copy),status:'draft',revision:1,authorId:actor.id,reviewerId:null,publishedAt:null,archivedAt:null};
}
export type Action = 'submit'|'approve'|'publish'|'archive';
export interface PublishEvidence { product:ProductDefinition; approvedAssetRef:string; approvedRevision:number; moderationPassed:boolean; }
export function transition(c:Campaign, action:Action, actor:Actor, now:number, expectedRevision:number, evidence?:PublishEvidence): Change {
  if (!Number.isFinite(now)||now<0||c.revision!==expectedRevision) throw new Error('STALE_OR_INVALID_REQUEST');
  const n={...c,copy:{...c.copy},revision:c.revision+1};
  switch(action){
    case 'submit': requireAuthority(actor,'tidcs:author'); if(c.status!=='draft'||actor.id!==c.authorId) throw new Error('INVALID_TRANSITION'); n.status='in_review'; break;
    case 'approve': requireAuthority(actor,'tidcs:review'); if(c.status!=='in_review') throw new Error('INVALID_TRANSITION'); differentActor(actor,c.authorId); n.status='approved'; n.reviewerId=actor.id; break;
    case 'publish': requireAuthority(actor,'tidcs:publish'); if(c.status!=='approved'||!c.reviewerId||!evidence||evidence.product.id!==c.productId||evidence.approvedAssetRef!==c.copy.assetRef||evidence.approvedRevision!==c.revision||!evidence.moderationPassed) throw new Error('PUBLICATION_BLOCKED'); differentActor(actor,c.authorId); assertReleased(evidence.product); if(!evidence.product.audience.includes(c.audience)) throw new Error('INVALID_AUDIENCE'); n.status='published'; n.publishedAt=now; break;
    case 'archive': requireAuthority(actor,'tidcs:archive'); if(c.status!=='published') throw new Error('INVALID_TRANSITION'); n.status='archived'; n.archivedAt=now; break;
    default: throw new Error('INVALID_ACTION');
  }
  return {campaign:n,event:{campaignId:c.id,actorId:actor.id,action,at:now,revision:n.revision}};
}
/** Existing official-post API remains authoritative. This helper models the 24h UI eligibility, not publication authorization. */
export const EDIT_WINDOW_MS=24*60*60*1000;
export function canRequestPublishedEdit(originalPublishedAt:number|null, now:number):boolean { return originalPublishedAt!==null&&Number.isFinite(originalPublishedAt)&&Number.isFinite(now)&&originalPublishedAt>=0&&now>=originalPublishedAt&&now-originalPublishedAt<EDIT_WINDOW_MS; }
