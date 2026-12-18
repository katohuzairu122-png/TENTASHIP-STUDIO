import type { Guide, GuideSource } from '../12-education/guides.js';
import {freshPlanning,type Planning} from '../05-campaign/planning.js';
import type { Composition } from '../03-design/composition.js';
import { proposedProducts } from '../02-catalogue/products.js';
import { templates } from '../03-design/templates.js';

export const assetKinds = ['logo','lifestyle','product','screenshot','illustration','other'] as const;
export type AssetKind = typeof assetKinds[number];
export interface AssetNote { kind: AssetKind; productId: string; source: string; rights: string; }
export interface Page { id:string; title:string; doc:Composition; guideSource?:GuideSource }
export interface Scene { id:string; title:string; duration:number; narration:string; visual:string; doc?:Composition }
export interface Production { title:string; pages:Page[]; scenes:Scene[]; campaignTitle:string; campaignBrief:string; outputs:Page[]; notes:Record<string,AssetNote>; planning:Planning; guides:Guide[] }
export const freshProduction=():Production=>({title:'Untitled publication',pages:[],scenes:[],campaignTitle:'Untitled campaign',campaignBrief:'',outputs:[],notes:{},planning:freshPlanning(),guides:[]});
export function addPage(list:readonly Page[],id:string,title:string,doc:Composition,limit=12):Page[]{
 if(list.length>=limit||list.some(p=>p.id===id)||!id||!title.trim()||title.length>120)throw Error('PAGE_LIMIT_OR_INVALID');
 return [...list,{id,title,doc:structuredClone(doc)}];
}
export function reorder<T extends {id:string}>(list:readonly T[],id:string,delta:-1|1):T[]{const next=[...list],i=next.findIndex(x=>x.id===id),j=i+delta;if(i<0||j<0||j>=next.length)return next;[next[i],next[j]]=[next[j]!,next[i]!];return next;}
export function addScene(scenes:readonly Scene[],scene:Scene):Scene[]{if(scenes.length>=24||scenes.some(s=>s.id===scene.id)||!scene.id||!scene.title.trim()||scene.title.length>120||!Number.isInteger(scene.duration)||scene.duration<1||scene.duration>120||scene.narration.length>2000||scene.visual.length>1000)throw Error('INVALID_SCENE');return [...scenes,structuredClone(scene)];}
export function runtime(scenes:readonly Scene[]):number{return scenes.reduce((s,x)=>s+x.duration,0);}
export function quality(doc:Composition,notes:Record<string,AssetNote>,assetIds:ReadonlySet<string>){
 const issues:string[]=[];
 const required=['brand','product','headline','hero','action','footer','conditions'];
 for(const id of required){const l=doc.layers.find(x=>x.id===id);if(!l?.visible||l.opacity===0||(l.kind==='text'&&!l.text.trim()))issues.push(`Missing visible ${id}`);}
 for(const l of doc.layers.filter(x=>x.visible&&x.kind==='image')){if(!l.assetId||!assetIds.has(l.assetId))issues.push(`Missing image: ${l.name}`);else{const n=notes[l.assetId];if(!n?.source.trim()||!n?.rights.trim())issues.push(`Document source and rights: ${l.name}`);}}
 if(doc.layers.find(l=>l.id==='brand')?.kind!=='image')issues.push('Official logo reference not supplied');
 if(doc.layers.find(l=>l.id==='hero')?.kind!=='image')issues.push('Hero is concept art, not a verified product or licensed image');
 if(!doc.qrUrl)issues.push('No candidate QR destination');
 return {issues,publicationBlocked:true as const,blockers:['Authoritative product release evidence unavailable','Official branding, asset rights and moderation not verified','Server-side review and destination approval unavailable']};
}
export function brief(doc:Composition,notes:Record<string,AssetNote>){const p=proposedProducts.find(x=>x.id===doc.productId),t=templates.find(x=>x.id===doc.templateId);return {type:'tentaship-local-creative-brief',product:p?.name??doc.productId,format:t?.channel,locale:doc.locale??'en',family:doc.family,headline:doc.layers.find(l=>l.id==='headline')?.text??'',direction:'Produce an original composition with one master identity, clear benefit, genuine product imagery, action and conditions. Use only supplied and authorized assets. Do not invent UI, logos, payment cards, benefits or eligibility.',assetReferences:doc.layers.filter(l=>l.assetId).map(l=>({layer:l.name,assetId:l.assetId,note:notes[l.assetId!]??null})),status:'local-concept',externalGeneration:false};}
