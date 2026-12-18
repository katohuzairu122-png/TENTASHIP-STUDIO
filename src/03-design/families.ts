import { makeComposition, boundedRect, type Composition, type Rect, type Palette } from './composition.js';
import type { ProductDefinition } from '../02-catalogue/products.js';
import type { Template } from './templates.js';
import { direction } from '../01-identity/brand.js';
export const families = [
 {id:'lifestyle',name:'Lifestyle editorial',description:'Image-led everyday participation'},
 {id:'corporate',name:'Corporate network',description:'Business relationships and credibility'},
 {id:'product',name:'Product showcase',description:'Cards and product imagery'},
 {id:'application',name:'Application showcase',description:'Actual interface screenshots'},
 {id:'premium',name:'Premium rewards',description:'Campaign and reward opportunities'},
 {id:'protection',name:'Institutional protection',description:'Clear, accessible trust communications'},
 {id:'procedural',name:'Procedural guide',description:'Step-by-step instructions'},
 {id:'educational',name:'Educational introduction',description:'Explain participation and features'},
] as const;
export type FamilyId = typeof families[number]['id'];
export function defaultFamily(p:ProductDefinition):FamilyId {
 return ({loyalty:'lifestyle',community:'lifestyle',business:'corporate',b2b:'corporate',cards:'product',cashier:'application',shuffle:'premium',drops:'premium',protection:'protection',complaints:'procedural'} as Record<string,FamilyId>)[p.id]??'educational';
}
export const presets: Record<string,Palette> = {
 'host-dark':{base:'#031824',secondary:'#0a2a3c',accent:'#25e9b0',ink:'#eef7fb',muted:'#a3bfcd'},
 'host-light':{base:'#f4f7fb',secondary:'#ffffff',accent:'#047857',ink:'#0f2137',muted:'#475569'},
 editorial:{base:'#172d36',secondary:'#31545b',accent:'#d9bc83',ink:'#fff8ec',muted:'#dce8e8'},
 corporate:{base:'#14253d',secondary:'#324b68',accent:'#9fcee8',ink:'#f4f8fc',muted:'#d4e2ed'},
 paper:{base:'#f9f6ef',secondary:'#e2eae5',accent:'#286257',ink:'#153331',muted:'#385953'},
 premium:{base:'#241c35',secondary:'#534064',accent:'#f3cd8f',ink:'#fff7ed',muted:'#e8deed'},
};
const arabic:Record<string,[string,string]>={loyalty:['ولاء تنتاشيب','لكل زيارة قيمة.'],business:['تنتاشيب للأعمال','ابنِ علاقات تدوم.'],b2b:['شبكة الأعمال','تواصل. تعاون. انمُ.'],community:['مجتمع تنتاشيب','كن جزءًا من مجتمع أكبر.'],shuffle:['تنتا شَفِل','المشاركة تفتح الفرص.'],drops:['تنتا دروبس','اكتشف مكافأتك القادمة.'],cards:['بطاقات تنتاشيب الرقمية','عضوياتك في مكان واحد.'],cashier:['تنتاشيب للكاشير','اخدم العملاء بثقة.'],protection:['حماية المشاركين','مشاركتك. حقوقك.'],complaints:['الشكاوى والتظلمات','صوتك يستحق أن يُسمع.']};
export function makeFamilyComposition(p:ProductDefinition,t:Template,family:FamilyId,locale='en'):Composition {
 if(!families.some(f=>f.id===family))throw Error('INVALID_FAMILY');
 const c=makeComposition(p,t);const wide=c.width>c.height;
 const rect=(x:number,y:number,width:number,height:number):Rect=>boundedRect({x,y,width,height});
 const get=(id:string)=>c.layers.find(l=>l.id===id)!;
 const put=(id:string,r:Rect)=>{get(id).rect=r;};
 const short=c.height/c.width<1.45;
 c.family=family;c.locale=locale;
 const setPalette=(key:string)=>{const old=c.palette;c.palette={...presets[key]!};for(const l of c.layers){const k=(['ink','muted','accent'] as const).find(k=>old[k]===l.color);if(k)l.color=c.palette[k];}};
 if(['protection','procedural','educational'].includes(family))setPalette('paper');else if(family==='premium')setPalette('premium');else if(family==='corporate')setPalette('corporate');else if(family==='lifestyle')setPalette('editorial');
 if(!wide){
  const top:Record<FamilyId,[number,number,number,number]>={lifestyle:[0,29,100,43],corporate:[8,36,84,36],product:[8,22,84,42],application:[18,24,64,41],premium:[0,28,100,43],protection:[21,33,58,34],procedural:[8,37,84,35],educational:[8,36,84,36]};
  put('hero',rect(...top[family]));
  if(family==='product'||family==='application'){put('headline',rect(8,66,84,10));put('description',rect(8,77,84,7));}
  else{put('headline',rect(8,19,84,14));put('product',rect(8,13,84,5));put('description',rect(8,74,84,9));}
  if(short){get('headline').size=54;get('product').size=28;get('description').size=27;get('footer').size=25;get('conditions').size=17;get('action').size=25;}
  put('action',rect(8,84,60,5));put('footer',rect(8,91,84,4));put('conditions',rect(8,96,84,3));
 }else{put('hero',rect(family==='lifestyle'||family==='premium'?50:56,0,family==='lifestyle'||family==='premium'?50:44,100));put('brand',rect(5,5,43,9));put('product',rect(5,19,43,8));put('headline',rect(5,30,43,27));put('description',rect(5,58,43,15));put('action',rect(5,76,40,6));put('footer',rect(5,86,43,6));put('conditions',rect(5,94,43,5));}
 if(family==='procedural'){get('description').size=wide?20:short?23:30;}
 if(family==='procedural')get('description').text='1. Identify the issue.\n2. Review the applicable policy.\n3. Use the authorized support channel.';
 if(family==='educational')get('description').text='Discover the service. Understand eligibility. Choose how to participate.';
 if(locale.split('-')[0]==='ar'){
  const copy=arabic[p.id];if(copy){get('product').text=copy[0];get('headline').text=copy[1];}
  get('description').text=family==='procedural'?'١. حدد المشكلة.\n٢. راجع السياسة المعمول بها.\n٣. استخدم قناة الدعم المعتمدة.':'اكتشف الخدمة وتعرّف على طريقة المشاركة.';
  get('action').text='تعرّف على الخدمة';get('footer').text='حساب واحد. لكل برامج الولاء.';get('conditions').text='تصميم مبدئي. تخضع الأهلية للسياسة المعتمدة.';
 }
 if(direction(locale)==='rtl')for(const l of c.layers){l.rect.x=100-l.rect.x-l.rect.width;if(l.kind==='text')l.align='right';}
 return c;
}
