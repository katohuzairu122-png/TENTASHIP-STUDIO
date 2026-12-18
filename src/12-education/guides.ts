import { proposedProducts } from '../02-catalogue/products.js';
import { locales, type Planning } from '../05-campaign/planning.js';
import { makeFamilyComposition } from '../03-design/families.js';
import { templates } from '../03-design/templates.js';
import type { Composition } from '../03-design/composition.js';
import type { Page } from '../11-production/production.js';
export const guideKinds = ['participation','customer-protection','business-protection','complaints-appeals','account-security','privacy'] as const;
export type GuideKind=typeof guideKinds[number];
export const guideLabels:Record<GuideKind,string>={participation:'Product participation guide','customer-protection':'Customer protection guide','business-protection':'Business protection guide','complaints-appeals':'Complaints and appeals guide','account-security':'Account security guide',privacy:'Privacy guide'};
export interface GuideSection {heading:string; body:string}
export interface Guide {id:string;revision:number;kind:GuideKind;productId:string;productRevision:number;policyRef:string;locale:string;title:string;sections:GuideSection[];status:'draft'|'archived'}
export interface GuideSource {guideId:string;guideRevision:number;productRevision:number}
const id=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9-]{1,120}$/.test(v)&&!['constructor','prototype'].includes(v);
const rev=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=1&&v<=10000;
const text=(v:unknown,n:number,required=false):v is string=>typeof v==='string'&&v.length<=n&&(!required||v.trim().length>0);
const obj=(v:unknown):v is Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const exact=(v:Record<string,unknown>,keys:string[])=>Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
export function validateGuide(v:unknown):Guide {
 if(!obj(v)||!exact(v,['id','revision','kind','productId','productRevision','policyRef','locale','title','sections','status'])||!id(v.id)||!rev(v.revision)||!guideKinds.includes(v.kind as GuideKind)||!proposedProducts.some(p=>p.id===v.productId)||!rev(v.productRevision)||!text(v.policyRef,500)||!locales.includes(v.locale as typeof locales[number])||!text(v.title,80,true)||!(v.status==='draft'||v.status==='archived')||!Array.isArray(v.sections)||v.sections.length<1||v.sections.length>5||!v.sections.every(s=>obj(s)&&exact(s,['heading','body'])&&text(s.heading,80,true)&&text(s.body,600)&&s.body.split(/\r?\n/).length<=12))throw Error('INVALID_GUIDE');
 return structuredClone(v) as unknown as Guide;
}
export function validateGuides(value:unknown):Guide[]{if(!Array.isArray(value)||value.length>50)throw Error('INVALID_GUIDE_LIBRARY');const guides=value.map(validateGuide);if(new Set(guides.map(g=>g.id)).size!==guides.length)throw Error('DUPLICATE_GUIDE');return guides;}
export function validateGuideSource(v:unknown):GuideSource{if(!obj(v)||!exact(v,['guideId','guideRevision','productRevision'])||!id(v.guideId)||!rev(v.guideRevision)||!rev(v.productRevision))throw Error('INVALID_GUIDE_SOURCE');return structuredClone(v) as unknown as GuideSource;}
const headings:Record<GuideKind,string[]>={participation:['What the service does','Eligibility and participation','Help and applicable conditions'],'customer-protection':['Rights and responsibilities','Privacy and account protection','How to request assistance'],'business-protection':['Business responsibilities','Fair participation and records','Disputes and support'],'complaints-appeals':['Submitting a complaint','Review and response','Appeals and further assistance'],'account-security':['Protect your account','Report suspicious activity','Account recovery'],privacy:['Information handling','Your choices and rights','Questions and assistance']};
/** Starter sections are headings only. No invented rights, SLAs, eligibility, channels or legal text. */
export function createGuide(list:readonly Guide[],planning:Planning,guideId:string,kind:GuideKind,productId:string,locale:string,title:string):Guide[]{
 const product=planning.products.find(p=>p.id===productId);if(!product||!product.locales.includes(locale)||!guideKinds.includes(kind)||list.length>=50||list.some(g=>g.id===guideId))throw Error('GUIDE_CREATION_BLOCKED');
 const sections=locale==='en'?headings[kind].map(heading=>({heading,body:''})):[{heading:title,body:''}];
 return [...list,validateGuide({id:guideId,revision:1,kind,productId,productRevision:product.revision,policyRef:product.policyRef,locale,title,sections,status:'draft'})];
}
function current(list:readonly Guide[],guideId:string,expected:number){const g=list.find(x=>x.id===guideId);if(!g||g.revision!==expected||g.status!=='draft')throw Error('GUIDE_REVISION_OR_STATUS_CONFLICT');return g;}
export function saveGuide(list:readonly Guide[],guideId:string,expected:number,title:string,sections:GuideSection[]):Guide[]{const g=current(list,guideId,expected);const next=validateGuide({...g,revision:expected+1,title,sections});return list.map(x=>x.id===guideId?next:x);}
export function rebindGuide(list:readonly Guide[],planning:Planning,guideId:string,expected:number):Guide[]{const g=current(list,guideId,expected);const p=planning.products.find(x=>x.id===g.productId);if(!p||!p.locales.includes(g.locale))throw Error('GUIDE_PRODUCT_LANGUAGE_UNAVAILABLE');const next=validateGuide({...g,revision:expected+1,productRevision:p.revision,policyRef:p.policyRef});return list.map(x=>x.id===guideId?next:x);}
export function archiveGuide(list:readonly Guide[],guideId:string,expected:number):Guide[]{const g=current(list,guideId,expected);const next=validateGuide({...g,revision:expected+1,status:'archived'});return list.map(x=>x.id===guideId?next:x);}
export function inspectGuide(g:Guide,planning:Planning){const p=planning.products.find(x=>x.id===g.productId);const stale=!p||p.revision!==g.productRevision||p.policyRef!==g.policyRef||!p.locales.includes(g.locale);const issues:string[]=[];if(stale)issues.push('Product or policy reference changed; review and rebind the guide.');if(!g.policyRef.trim())issues.push('No policy reference recorded in the local catalogue.');if(g.sections.some(s=>!s.body.trim()))issues.push('Complete all section text.');if(g.status==='archived')issues.push('Guide archived.');return {stale,issues,canCompose:!stale&&g.status==='draft'&&g.sections.every(s=>s.body.trim()),publicationBlocked:true as const};}
export function sourceStatus(source:GuideSource,guides:readonly Guide[],planning:Planning):'current-concept'|'stale-concept'{const g=guides.find(x=>x.id===source.guideId);return g&&g.status==='draft'&&g.revision===source.guideRevision&&g.productRevision===source.productRevision&&!inspectGuide(g,planning).stale?'current-concept':'stale-concept';}
/** Connect guide content to existing publication pages. No duplicate publication engine. */
export function composeGuidePages(existing:readonly Page[],g:Guide,planning:Planning,ids:readonly string[],logo:Composition['layers'][number]|null=null):Page[]{
 validateGuide(g);if(!inspectGuide(g,planning).canCompose||existing.length+g.sections.length>12||ids.length!==g.sections.length||new Set(ids).size!==ids.length||ids.some(x=>!id(x)||existing.some(p=>p.id===x)))throw Error('GUIDE_COMPOSITION_BLOCKED');
 const p=proposedProducts.find(x=>x.id===g.productId)!;const t=templates.find(x=>x.id==='protection-guide')!;
 const family=g.kind==='complaints-appeals'?'procedural':g.kind==='participation'?'educational':'protection';
 const pages=g.sections.map((s,i)=>{const d=makeFamilyComposition(p,t,family,g.locale);const get=(key:string)=>d.layers.find(l=>l.id===key)!;const set=(key:string,x:number,y:number,width:number,height:number,copy:string,size:number)=>{const l=get(key);l.kind='text';l.assetId=null;l.rect={x,y,width,height};l.text=copy;l.size=size;};
 d.background='solid';get('hero').visible=false;
 if(logo?.kind==='image'&&logo.assetId){Object.assign(get('brand'),{kind:'image',assetId:logo.assetId,fit:'contain',focusX:50,focusY:50});}
 set('product',8,14,84,9,g.title,32);set('headline',8,24,84,15,s.heading,48);set('description',8,40,84,40,s.body,30);set('action',8,81,84,5,`${i+1} / ${g.sections.length}`,28);
 // This is a concept guide, not approved policy. Neutral numbered footer is language-independent.
 set('footer',8,88,84,4,'TENTASHIP',30);set('conditions',8,94,84,5,g.locale==='ar'?'مسودة غير معتمدة': 'LOCAL CONCEPT · POLICY NOT VERIFIED',21);
 return {id:ids[i]!,title:`${i+1}. ${s.heading}`.slice(0,120),doc:d,guideSource:{guideId:g.id,guideRevision:g.revision,productRevision:g.productRevision}};});return [...existing,...pages];
}
export function guideManifest(g:Guide,planning:Planning){return {format:'tidcs-guide-concept-v1',guide:validateGuide(g),readiness:inspectGuide(g,planning),publicationBlocked:true,policyVerified:false};}
