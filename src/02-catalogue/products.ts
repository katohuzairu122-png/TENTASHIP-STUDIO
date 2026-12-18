import type { Audience } from '../01-identity/brand.js';
export type Availability = 'unverified'|'upcoming'|'available'|'paused'|'retired';
export interface ProductDefinition { id: string; name: string; audience: readonly Audience[]; family: 'lifestyle'|'professional'|'campaign'|'instructional'|'protection'; promise: string; serviceRef: string; availability: Availability; }
// Proposed taxonomy, NOT a production inventory or release evidence. All start unverified.
const define = (id: string, name: string, audience: readonly Audience[], family: ProductDefinition['family'], promise: string, serviceRef: string): ProductDefinition => ({id,name,audience,family,promise,serviceRef,availability:'unverified'});
export const proposedProducts: readonly ProductDefinition[] = [
  define('loyalty','Tentaship Loyalty',['customer','business'],'lifestyle','Every visit has value.','loyalty'),
  define('business','Tentaship Business',['business'],'professional','Build relationships that last.','business'),
  define('b2b','Tentaship B2B',['business'],'professional','Connect. Collaborate. Grow.','b2b'),
  define('community','Tentaship Community',['customer','business'],'lifestyle','Belong to something bigger.','community'),
  define('shuffle','Tenta Shuffle',['customer','business'],'campaign','Participation opens opportunities.','shuffle'),
  define('drops','Tenta Drops',['customer','business'],'campaign','Discover your next reward.','drops'),
  define('cards','Tentaship Digital Cards',['customer'],'instructional','Your memberships, together.','cards'),
  define('cashier','Tentaship Cashier',['cashier','business'],'instructional','Serve customers with confidence.','cashier'),
  define('protection','Tentaship Protection',['public'],'protection','Your participation. Your rights.','protection'),
  define('complaints','Complaints and Appeals',['public'],'protection','Your voice deserves to be heard.','governance')
];
export interface ReleasedProduct extends ProductDefinition { availability: 'available'; verifiedAt: string; releaseEvidenceRef: string; policyRef: string; }
export function assertReleased(p: ProductDefinition): asserts p is ReleasedProduct {
  const r = p as Partial<ReleasedProduct>;
  if (p.availability !== 'available' || !r.releaseEvidenceRef?.trim() || !r.policyRef?.trim() || !r.verifiedAt || !Number.isFinite(Date.parse(r.verifiedAt))) throw new Error('PRODUCT_NOT_VERIFIED');
}
