/** P4B: read-only, synthetic association inspection. Never a host authorization or handoff. */
import {assess,type Prepared,type Ports} from './institutional-templates.js';
import {parseDraftHandoff,hostDraftLocales} from '../09-integration/draft-handoff.js';
import {fields,identifier,int,digest,fail} from '../11-production/av-timeline.js';
import {sha256} from '../11-production/narration.js';
const flags=Object.freeze({fixtureOnly:true as const,publicationBlocked:true as const,releaseReady:false as const,providerAuthorized:false as const,hostAcceptance:false as const,draftSaved:false as const,jobRegistered:false as const,attachmentStored:false as const,actualModerationVerified:false as const,submissionAuthorized:false as const,publicationAuthorized:false as const,reviewEligible:false as const,productionInput:false as const,externalCalls:0 as const,externalSpendMinor:0 as const});
function uuid(v:unknown){if(typeof v!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v))return fail('INVALID_REFERENCE');return v;}
function assetId(v:unknown){if(typeof v!=='string'||!/^[a-f0-9]{32}$/.test(v))return fail('INVALID_ASSET_ID');return v;}
function request(v:unknown){const x=fields(v,['preparationDigest','assetId','originDigest','draftId','draftRevision','draftContentDigest','reviewId']);return {preparationDigest:digest(x.preparationDigest),assetId:assetId(x.assetId),originDigest:digest(x.originDigest),draftId:uuid(x.draftId),draftRevision:int(x.draftRevision,1,100),draftContentDigest:digest(x.draftContentDigest),reviewId:uuid(x.reviewId)};}
function asset(v:unknown){const x=fields(v,['assetId','state','originDigest','bytes','fixtureOnly','publicationBlocked','providerAuthorized','reviewEligible','productionInput']);if(x.fixtureOnly!==true||x.publicationBlocked!==true||x.providerAuthorized!==false||x.reviewEligible!==false||x.productionInput!==false||!['confirmed','archived'].includes(x.state as string))return fail('ASSET_NOT_RETRIEVABLE');return {assetId:assetId(x.assetId),state:x.state,originDigest:digest(x.originDigest),bytes:int(x.bytes,1,205*1024*1024)};}
function copy(v:unknown){const x=fields(v,['format','publicationBlocked','title','body','contentLocale']);if(!(hostDraftLocales as readonly unknown[]).includes(x.contentLocale))return fail('EXTENDED_PARSER_NOT_MOUNTED');const p=parseDraftHandoff(x);if(!p.title||p.title!==x.title||p.body!==x.body||/[\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(p.title+p.body))fail('COPY_NOT_EXACT');return p;}
export async function localCopyDigest(v:unknown){return sha256(new TextEncoder().encode(JSON.stringify(['tidcs-p4b-fixture-copy-v1',copy(v)])));}
function draft(v:unknown){const x=fields(v,['id','scopeId','projectId','projectRevision','compositionDigest','authorId','revision','contentDigest','state','copy','fixtureOnly']);if(x.fixtureOnly!==true||x.state!=='draft')fail('DRAFT_SCOPE_OR_STATE');return {id:uuid(x.id),scopeId:identifier(x.scopeId),projectId:uuid(x.projectId),projectRevision:int(x.projectRevision,1,100),compositionDigest:digest(x.compositionDigest),authorId:identifier(x.authorId),revision:int(x.revision,1,100),contentDigest:digest(x.contentDigest),copy:copy(x.copy)};}
function review(v:unknown){const x=fields(v,['id','scopeId','projectId','authorId','reviewerId','reviewerActive','preparationDigest','copyDigest','copy','state','fixtureOnly']);if(x.fixtureOnly!==true||x.state!=='copy-reviewed-fixture'||x.reviewerActive!==true||x.reviewerId===x.authorId)fail('COPY_REVIEW_REQUIRED');return {id:uuid(x.id),scopeId:identifier(x.scopeId),projectId:uuid(x.projectId),authorId:identifier(x.authorId),reviewerId:identifier(x.reviewerId),preparationDigest:digest(x.preparationDigest),copyDigest:digest(x.copyDigest),copy:copy(x.copy)};}
/** These ports are trusted *local fixture* functions only. No host or browser adapter. */
export type PreviewPorts=Ports&{readPreparation:()=>Prepared;readAsset:()=>unknown;readDraft:()=>unknown;readReview:()=>unknown};
export async function inspectAssociation(ports:PreviewPorts,input:unknown){
 const ref=request(input);const p=structuredClone(ports.readPreparation());if(p.sha256!==ref.preparationDigest)fail('SOURCE_OR_AUTHORITY_CHANGED');
 const current=await assess(ports,p); // authorization and exact preparation hash first
 const a=asset(ports.readAsset()),d=draft(ports.readDraft()),r=review(ports.readReview());const ctx=p.source;
 if(a.assetId!==ref.assetId||a.originDigest!==ref.originDigest)fail('AV_ORIGIN_MISMATCH');
 if(d.id!==ref.draftId||d.revision!==ref.draftRevision||d.contentDigest!==ref.draftContentDigest||d.scopeId!==ctx.scopeId||d.projectId!==ctx.projectId||d.projectRevision!==ctx.projectRevision||d.compositionDigest!==ctx.compositionDigest||d.authorId!==ctx.actorId)fail('DRAFT_REVISION_OR_SCOPE');
 if(r.id!==ref.reviewId||r.scopeId!==ctx.scopeId||r.projectId!==ctx.projectId||r.authorId!==ctx.actorId||r.preparationDigest!==p.sha256||r.copy.contentLocale!==p.selection.locale)fail('COPY_REVIEW_STALE');
 if(JSON.stringify(r.copy)!==JSON.stringify(d.copy)||await localCopyDigest(d.copy)!==d.contentDigest||r.copyDigest!==d.contentDigest)fail('COPY_CONTENT_MISMATCH');
 // Cross-record freshness is only a diagnostic readback, not atomic authorization.
 const again=await assess(ports,p);
 if(JSON.stringify(ports.readPreparation())!==JSON.stringify(p)||JSON.stringify(asset(ports.readAsset()))!==JSON.stringify(a)||JSON.stringify(draft(ports.readDraft()))!==JSON.stringify(d)||JSON.stringify(review(ports.readReview()))!==JSON.stringify(r)||JSON.stringify(current.observations)!==JSON.stringify(again.observations))fail('EVIDENCE_CHANGED_DURING_INSPECTION');
 const reasons=['AV_PROJECT_BINDING_UNVERIFIED','CLAIM_EVIDENCE_BLOCKED','COPY_REVIEW_FIXTURE_ONLY','HOST_AUTHORITY_UNVERIFIED','PUBLISHER_VIDEO_CAPABILITY_UNVERIFIED','CAPTION_CHANNEL_UNVERIFIED','MODERATION_UNVERIFIED','CANDIDATE_PUBLICATION_BLOCKED'];
 if(a.state==='archived')reasons.push('AV_CUSTODY_NOT_CURRENT');if(again.currentness!=='fixture-unchanged')reasons.push('SOURCE_CURRENTNESS_BLOCKED');
 const manifest={format:'tidcs-p4b-association-inspection-v1',status:'BLOCKED_PREPARATION_ONLY',references:ref,assetState:a.state,assetBytes:a.bytes,copyComparison:'exact-fixture-match',currentness:again.currentness,reviewItemIds:again.reviewItems.map(x=>x.id),reasons:reasons.sort(),...flags};
 return {...manifest,inspectionDigest:await sha256(new TextEncoder().encode(JSON.stringify(manifest)))};
}
/** Existing raster bridge cannot handle P3C AV. No transfer or side effect is implemented. */
export function inspectCommand(v:unknown){if(v!=='inspect')fail('OPERATION_DENIED');return 'inspect' as const;}
