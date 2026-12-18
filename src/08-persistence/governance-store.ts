import {authorize, type Principal, type ReleaseEvidence} from '../04-policy/governance.js';
import type {GovernanceStore, ReviewRecord} from '../07-application/governance-service.js';
import {sql,one,type SqlDatabase,type SqlTransaction} from './sql.js';
/** Server-side only. Resolve all authority and evidence inside the same transaction; no browser fields. */
export interface TrustedResolvers {
 principal(tx:SqlTransaction):Promise<Principal>;
 evidence(tx:SqlTransaction,record:ReviewRecord):Promise<ReleaseEvidence>;
 /** Existing authoritative campaign identity, not a local imported plan. */
 campaign(tx:SqlTransaction,id:string):Promise<Pick<ReviewRecord,'campaignId'|'productId'|'locale'|'audience'|'authorId'>|null>;
 now():number;
}
const validId=(x:unknown):x is string=>typeof x==='string'&&x.trim().length>0&&x.length<=120;
const digest=(x:unknown):x is string=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const timestamp=(x:unknown):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0;
export function readReview(row:Record<string,unknown>,id:string):ReviewRecord {
 const r=row.record as ReviewRecord;
 if(!r||r.campaignId!==id||![r.productId,r.locale,r.audience,r.authorId].every(validId)||!Number.isSafeInteger(r.revision)||r.revision<1||r.revision!==Number(row.revision)||!timestamp(r.updatedAt)||!['draft','submitted','approved','changes_requested','archived'].includes(r.status))throw Error('CORRUPT_REVIEW');
 if(r.status==='submitted'||r.status==='approved'){if(!digest(r.submittedDigest))throw Error('CORRUPT_REVIEW');}else if(r.submittedDigest!==null)throw Error('CORRUPT_REVIEW');
 if(r.status==='approved'){if(!r.approval||!validId(r.approval.actorId)||r.approval.actorId===r.authorId||r.approval.digest!==r.submittedDigest||!timestamp(r.approval.at)||r.approval.at>r.updatedAt)throw Error('CORRUPT_REVIEW');}else if(r.approval!==null)throw Error('CORRUPT_REVIEW');
 return structuredClone(r);
}
export function createGovernanceStore(db:SqlDatabase,resolvers:TrustedResolvers):GovernanceStore {
 return {transaction:work=>db.transaction(async tx=>{
  let locked:ReviewRecord|null=null,committed=false,looked=false;
  const principal=await resolvers.principal(tx);const now=resolvers.now();
  return work({principal:async()=>structuredClone(principal),now:()=>now,
   getForUpdate:async id=>{if(looked)throw Error('MULTIPLE_REVIEW_LOCKS');looked=true;const result=await tx.query(sql.lockReview,[id]);if(result.rows.length>1)throw Error('CORRUPT_REVIEW');locked=result.rows[0]?readReview(result.rows[0],id):null;return structuredClone(locked);},
   evidence:async record=>{if(!locked||locked.campaignId!==record.campaignId||locked.revision!==record.revision)throw Error('REVIEW_NOT_LOCKED');return resolvers.evidence(tx,structuredClone(locked));},
   commit:async (record,event)=>{if(committed||!locked||record.campaignId!==locked.campaignId||record.revision!==locked.revision+1||event.beforeRevision!==locked.revision||event.afterRevision!==record.revision||event.actorId!==principal.id||event.campaignId!==record.campaignId||event.at!==now)throw Error('INVALID_REVIEW_COMMIT');readReview({revision:record.revision,record},record.campaignId);one(await tx.query(sql.updateReview,[record.campaignId,record.revision,JSON.stringify(record),locked.revision]),'REVISION_CONFLICT');one(await tx.query(sql.insertEvent,[record.campaignId,record.revision,JSON.stringify(event)]),'AUDIT_FAILURE');committed=true;},
  });
 })};
}
/** Initialize preparation record only from an existing host campaign. No publication authority. */
export async function initializeReview(db:SqlDatabase,resolvers:TrustedResolvers,id:string):Promise<ReviewRecord>{
 if(!validId(id))throw Error('INVALID_COMMAND');
 return db.transaction(async tx=>{const actor=await resolvers.principal(tx);authorize(actor,'submit');const source=await resolvers.campaign(tx,id);if(!source||source.campaignId!==id)throw Error('NOT_FOUND');if(source.authorId!==actor.id)throw Error('PLATFORM_PERMISSION_DENIED');const now=resolvers.now();const record:ReviewRecord={campaignId:source.campaignId,productId:source.productId,locale:source.locale,audience:source.audience,authorId:source.authorId,revision:1,status:'draft',submittedDigest:null,approval:null,updatedAt:now};readReview({revision:1,record},id);one(await tx.query(sql.insertReview,[id,1,JSON.stringify(record)]),'REVISION_CONFLICT');one(await tx.query(sql.insertEvent,[id,1,JSON.stringify({campaignId:id,actorId:actor.id,action:'initialize',beforeRevision:0,afterRevision:1,at:now,reason:'Preparation record initialized from host campaign',evidenceDigest:null})]),'AUDIT_FAILURE');return record;});
}
