import type {Actor} from '../04-policy/authority.js';
import {transition,type Campaign,type Action,type Change,type PublishEvidence} from '../05-campaign/lifecycle.js';
/** Adapter must perform compare-and-swap and audit insertion in ONE durable transaction. */
export interface CampaignStore { get(id:string):Promise<Campaign|null>; commit(expectedRevision:number,change:Change):Promise<boolean>; }
export interface TrustedContext { actor():Promise<Actor>; now():number; publicationEvidence(c:Campaign):Promise<PublishEvidence>; }
export async function executeCampaignAction(store:CampaignStore,context:TrustedContext,id:string,action:Action,expectedRevision:number):Promise<Campaign> {
  // Historical simulation must never become a bypass of the trusted MEDIA release path.
  if(action==='publish') throw new Error('PUBLICATION_BLOCKED');
  const actor=await context.actor(); const c=await store.get(id); if(!c) throw new Error('NOT_FOUND');
  const change=transition(c,action,actor,context.now(),expectedRevision,undefined);
  if(!await store.commit(expectedRevision,change)) throw new Error('REVISION_CONFLICT'); return change.campaign;
}
