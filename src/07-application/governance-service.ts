import {authorize,deny,evidenceDigest,type Principal,type ReleaseEvidence} from '../04-policy/governance.js';
export type GovernanceStatus='draft'|'submitted'|'approved'|'changes_requested'|'archived';
export interface ReviewRecord { campaignId:string; productId:string; locale:string; audience:string; authorId:string; revision:number; status:GovernanceStatus; submittedDigest:string|null; approval:{actorId:string;digest:string;at:number}|null; updatedAt:number }
export type ReviewAction='submit'|'approve'|'request_changes'|'release_check'|'archive';
export interface AuditEvent { campaignId:string; actorId:string; action:ReviewAction; beforeRevision:number; afterRevision:number; at:number; reason:string; evidenceDigest:string|null }
/** Future adapter must resolve principal, locked record, current evidence and clock from trusted sources in a single consistent transaction. commit must persist state and event atomically; throws roll back. No network publish inside transaction. */
export interface GovernanceTransaction { principal():Promise<Principal>; getForUpdate(id:string):Promise<ReviewRecord|null>; evidence(record:ReviewRecord):Promise<ReleaseEvidence>; now():number; commit(record:ReviewRecord,event:AuditEvent):Promise<void> }
export interface GovernanceStore { transaction<T>(work:(tx:GovernanceTransaction)=>Promise<T>):Promise<T> }
export interface ReviewCommand { campaignId:string; expectedRevision:number; action:ReviewAction; reason:string }
export interface ReviewResult { record:ReviewRecord; evidenceMatched:boolean; publicationBlocked:true }
export async function executeGovernance(store:GovernanceStore,cmd:ReviewCommand):Promise<ReviewResult>{
 if(!cmd||!['submit','approve','request_changes','release_check','archive'].includes(cmd.action)||typeof cmd.campaignId!=='string'||!cmd.campaignId.trim()||cmd.campaignId.length>120||!Number.isSafeInteger(cmd.expectedRevision)||cmd.expectedRevision<1||typeof cmd.reason!=='string'||!cmd.reason.trim()||cmd.reason.length>1000)deny('INVALID_COMMAND');
 return store.transaction(async tx=>{
  const actor=await tx.principal();authorize(actor,cmd.action);
  const record=await tx.getForUpdate(cmd.campaignId);if(!record)return deny('NOT_FOUND');
  if(record.campaignId!==cmd.campaignId||record.revision!==cmd.expectedRevision||!Number.isSafeInteger(record.revision+1))deny('REVISION_CONFLICT');
  const now=tx.now();if(!Number.isSafeInteger(now)||now<0||now<record.updatedAt)deny('INVALID_SERVER_CLOCK');
  let next:ReviewRecord={...structuredClone(record),revision:record.revision+1,updatedAt:now};let digest:string|null=null;
  const currentDigest=async()=>{const e=await tx.evidence(record);if(e.campaignId!==record.campaignId||e.productId!==record.productId||e.locale!==record.locale||e.audience!==record.audience)deny('EVIDENCE_SCOPE_MISMATCH');return evidenceDigest(e);};
  switch(cmd.action){
   case 'submit':if(actor.id!==record.authorId||!['draft','changes_requested'].includes(record.status))deny('INVALID_TRANSITION');digest=await currentDigest();next={...next,status:'submitted',submittedDigest:digest,approval:null};break;
   case 'approve':if(record.status!=='submitted'||!record.submittedDigest)deny('INVALID_TRANSITION');if(actor.id===record.authorId)deny('SEPARATION_OF_DUTIES');digest=await currentDigest();if(digest!==record.submittedDigest)deny('STALE_EVIDENCE');next={...next,status:'approved',approval:{actorId:actor.id,digest,at:now}};break;
   case 'request_changes':if(!['submitted','approved'].includes(record.status))deny('INVALID_TRANSITION');if(actor.id===record.authorId)deny('SEPARATION_OF_DUTIES');next={...next,status:'changes_requested',submittedDigest:null,approval:null};break;
   case 'release_check':{const approval=record.approval;if(record.status!=='approved'||!approval||approval.actorId===record.authorId||approval.digest!==record.submittedDigest)return deny('APPROVAL_REQUIRED');if(actor.id===record.authorId||actor.id===approval.actorId)deny('SEPARATION_OF_DUTIES');digest=await currentDigest();if(digest!==approval.digest)deny('STALE_EVIDENCE');break;}
   case 'archive':if(record.status==='archived')deny('INVALID_TRANSITION');next={...next,status:'archived',submittedDigest:null,approval:null};break;
  }
  await tx.commit(next,{campaignId:record.campaignId,actorId:actor.id,action:cmd.action,beforeRevision:record.revision,afterRevision:next.revision,at:now,reason:cmd.reason.trim(),evidenceDigest:digest});
  return {record:next,evidenceMatched:digest!==null,publicationBlocked:true};
 });
}
