import { proposedProducts } from '../02-catalogue/products.js';
import { inspectPlan } from '../05-campaign/planning.js';
import { inspectGuide, sourceStatus } from '../12-education/guides.js';
import { quality, type Production } from '../11-production/production.js';
import type { Composition } from '../03-design/composition.js';
/** Only counts local workspace records; no telemetry collection or claims of customer engagement. */
export function productionAnalytics(state:Production,sessions:readonly Composition[],assetCount:number){
 const ctx={outputs:state.outputs,notes:state.notes};const guides=state.guides;const all=[...sessions,...state.pages.map(p=>p.doc),...state.outputs.map(p=>p.doc),...state.scenes.flatMap(s=>s.doc?[s.doc]:[])];
 const perProduct=proposedProducts.map(p=>{const docs=all.filter(d=>d.productId===p.id);const plans=state.planning.plans.filter(x=>x.productId===p.id);return {id:p.id,name:p.name,savedDesigns:sessions.filter(d=>d.productId===p.id).length,publicationPages:state.pages.filter(x=>x.doc.productId===p.id).length,mediaOutputs:state.outputs.filter(x=>x.doc.productId===p.id).length,storyboardFrames:state.scenes.filter(s=>s.doc?.productId===p.id).length,guideDrafts:guides.filter(g=>g.productId===p.id&&g.status==='draft').length,campaignPlans:plans.length,staleReviews:plans.filter(x=>inspectPlan(state.planning,x,ctx).stale).length,qrCompositions:docs.filter(d=>Boolean(d.qrUrl)).length};});
 return {scope:'local-workspace-inventory' as const,publicationBlocked:true as const,liveMeasurement:'not-connected' as const,counts:{assets:assetCount,savedDesigns:sessions.length,publicationPages:state.pages.length,mediaOutputs:state.outputs.length,videoScenes:state.scenes.length,campaignPlans:state.planning.plans.length,localReviews:state.planning.plans.filter(p=>p.status==='reviewed'&&!inspectPlan(state.planning,p,ctx).stale).length,staleReviews:state.planning.plans.filter(p=>inspectPlan(state.planning,p,ctx).stale).length,guideDrafts:guides.filter(g=>g.status==='draft').length,staleGuides:guides.filter(g=>g.status==='draft'&&inspectGuide(g,state.planning).stale).length,staleGuidePages:state.pages.filter(p=>p.guideSource&&sourceStatus(p.guideSource,guides,state.planning)==='stale-concept').length,qrCompositions:all.filter(d=>Boolean(d.qrUrl)).length},perProduct};
}
export const measurementMetrics=['qr_visits','product_page_views','registration_completions','participation_completions'] as const;
export type MeasurementMetric=typeof measurementMetrics[number];
export interface ApprovedAttribution {campaignId:string;productId:string;destinationId:string;active:boolean}
/** Candidate host contract. Accept only already-aggregated trusted counts for fixed campaign/day buckets.
 * No raw IP, user ID, device ID, cookies, location, session, URL, individual event or browser submissions. */
export interface AggregateBucket {campaignId:string;destinationId:string;day:string;metric:MeasurementMetric;count:number}
const ident=(x:unknown):x is string=>typeof x==='string'&&/^[A-Za-z0-9-]{1,120}$/.test(x);
const day=(x:unknown):x is string=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
export function privacyReport(buckets:readonly AggregateBucket[],registry:ReadonlyMap<string,ApprovedAttribution>,minimum=10){
 if(!Number.isSafeInteger(minimum)||minimum<10||buckets.length>10000)throw Error('INVALID_MEASUREMENT_POLICY');const keys=new Set<string>();
 const rows=buckets.map(b=>{if(!b||typeof b!=='object'||Object.keys(b).length!==5||!['campaignId','destinationId','day','metric','count'].every(k=>Object.hasOwn(b,k))||!ident(b.campaignId)||!ident(b.destinationId)||!day(b.day)||!measurementMetrics.includes(b.metric)||!Number.isSafeInteger(b.count)||b.count<0)throw Error('INVALID_AGGREGATE_BUCKET');const r=registry.get(b.destinationId);if(r?.active!==true||r.destinationId!==b.destinationId||r.campaignId!==b.campaignId||!proposedProducts.some(p=>p.id===r.productId))throw Error('ATTRIBUTION_NOT_AUTHORIZED');const key=[b.campaignId,b.destinationId,b.day,b.metric].join(':');if(keys.has(key))throw Error('DUPLICATE_BUCKET');keys.add(key);return {campaignId:b.campaignId,destinationId:b.destinationId,productId:r.productId,day:b.day,metric:b.metric,count:b.count>=minimum?b.count:null,suppressed:b.count<minimum};});
 // No totals or flexible slicing: those could reveal suppressed cells by subtraction.
 return {scope:'trusted-aggregate-candidate' as const,minimum,rows};
}

/** Integrated local diagnostics across existing saved production, catalogue, planning and guide records. */
export function workspaceAssessment(state:Production,sessions:readonly Composition[],assetIds:ReadonlySet<string>){
 const findings:{area:string;record:string;issues:string[]}[]=[];const add=(area:string,record:string,issues:string[])=>{if(issues.length)findings.push({area,record,issues});};
 for(const [i,d] of sessions.entries())add('saved-design',`${i+1}:${d.productId}`,quality(d,state.notes,assetIds).issues);
 for(const [area,records] of [['publication',state.pages],['campaign-output',state.outputs]] as const)for(const p of records){const issues=quality(p.doc,state.notes,assetIds).issues;if(p.guideSource&&sourceStatus(p.guideSource,state.guides,state.planning)==='stale-concept')issues.push('Captured guide source is stale; regenerate from the reviewed local guide.');add(area,p.id,issues);}
 if(new Set(state.pages.map(p=>p.doc.templateId)).size>1)add('publication','format',['Mixed page formats prevent a single multi-page PDF print.']);
 for(const s of state.scenes)add('storyboard',s.id,[...(!s.doc?['No captured frame.']:quality(s.doc,state.notes,assetIds).issues),...(!s.narration.trim()?['No narration text.']:[])]);
 for(const p of state.planning.plans){if(p.status==='archived')continue;const q=inspectPlan(state.planning,p,{outputs:state.outputs,notes:state.notes});add('campaign',p.id,[...q.issues,...(q.stale?['Local review is stale.']:[])]);}
 for(const g of state.guides)if(g.status==='draft')add('guide',g.id,inspectGuide(g,state.planning).issues);
 return {scope:'local-structural-assessment' as const,findings,publicationBlocked:true as const,stagingReady:false as const,unverified:['Official brand and policy evidence','Actual host permissions and media moderation','Real database and host API integration','Live measurement, scheduling and publication','Browser and export acceptance','Owner authorization and target branch']};
}
