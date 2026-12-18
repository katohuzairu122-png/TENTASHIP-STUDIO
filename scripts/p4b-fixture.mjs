import {prepare} from '../dist/13-intelligence/institutional-templates.js';
import {localCopyDigest} from '../dist/13-intelligence/governed-preview.js';
export async function fixture(asset){
 const ctx={scopeId:'fixture-scope',actorId:'fixture-author',projectId:'11111111-1111-4111-8111-111111111111',projectRevision:1,compositionDigest:'a'.repeat(64),active:true,author:true,synthetic:true,impersonating:false};
 const head={key:'fixture-claim',scopeId:ctx.scopeId,productId:'loyalty',audience:'customer',locale:'en',revision:1,sha256:'b'.repeat(64),status:'fixture-current',effectiveFrom:0,effectiveUntil:200,wording:'Synthetic claim marker — not a product claim',condition:'Synthetic condition — not policy'};
 let now=100;const ports={context:()=>ctx,now:()=>now,resolve:()=>head};
 const p=await prepare(ports,{selection:{templateId:'customer-onboarding-av',productId:'loyalty',audience:'customer',locale:'en',profile:'landscape'},claimKeys:[head.key],occurrences:['visible-text','narration','caption','publisher-copy'].map((representation,i)=>({id:`occurrence-${i}`,representation,claimKey:head.key,wording:head.wording,condition:head.condition})),creativeCopy:[]});
 const copy={format:'tidcs-media-draft-v1',publicationBlocked:true,title:'Synthetic fixture — not approved for publication',body:head.wording+'\n'+head.condition,contentLocale:'en'};
 const contentDigest=await localCopyDigest(copy);const draft={id:'22222222-2222-4222-8222-222222222222',scopeId:ctx.scopeId,projectId:ctx.projectId,projectRevision:ctx.projectRevision,compositionDigest:ctx.compositionDigest,authorId:ctx.actorId,revision:1,contentDigest,state:'draft',copy:structuredClone(copy),fixtureOnly:true};
 const review={id:'33333333-3333-4333-8333-333333333333',scopeId:ctx.scopeId,projectId:ctx.projectId,authorId:ctx.actorId,reviewerId:'fixture-reviewer',reviewerActive:true,preparationDigest:p.sha256,copyDigest:contentDigest,copy:structuredClone(copy),state:'copy-reviewed-fixture',fixtureOnly:true};
 const ref={preparationDigest:p.sha256,assetId:asset.assetId,originDigest:asset.originDigest,draftId:draft.id,draftRevision:draft.revision,draftContentDigest:contentDigest,reviewId:review.id};
 return {ctx,head,p,draft,review,asset,ref,ports:{...ports,readPreparation:()=>p,readAsset:()=>asset,readDraft:()=>draft,readReview:()=>review},clock:v=>now=v};
}
