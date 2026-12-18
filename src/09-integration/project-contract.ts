/** RC3A local concept contract. No assets, URLs, identity, approvals or publication authority. */
export const MAX_PROJECT_BYTES = 128 * 1024;
export const MAX_PROJECTS = 50;
export const MAX_REVISIONS = 100;
export const productIds = ['loyalty','business','b2b','community','shuffle','drops','cards','cashier','protection','complaints'] as const;
export const templateHeights: Readonly<Record<string,number>> = Object.freeze({'leaflet-dl':2291,'social-portrait':1350,'story-vertical':1920,'web-banner':540,'video-vertical':1920,'protection-guide':1532});
export const projectFamilies = ['lifestyle','corporate','product','application','premium','protection','procedural','educational'] as const;
export const projectLocales = ['en','ar','fr','es','de','hi','bn','ur','sw','tr','zh','tl'] as const;
const fail=():never=>{throw Error('INVALID_PROJECT');};
const record=(v:unknown):Record<string,unknown>=>{if(!v||typeof v!=='object'||Array.isArray(v))return fail();return v as Record<string,unknown>;};
const exact=(v:unknown,keys:readonly string[])=>{const o=record(v);if(Object.keys(o).length!==keys.length||!keys.every(k=>Object.hasOwn(o,k)))fail();return o;};
const str=(v:unknown,max:number):string=>{if(typeof v!=='string'||v.length>max||[...v].some(c=>{const n=c.charCodeAt(0);return (c.length===1&&n>=0xd800&&n<=0xdfff)||n===0||n===127||(n<32&&n!==9&&n!==10&&n!==13);}))return fail();return v;};
const num=(v:unknown,min:number,max:number):number=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)return fail();return v;};
const bool=(v:unknown)=>{if(typeof v!=='boolean')return fail();return v;};
const choice=<T extends string|number>(v:unknown,allowed:readonly T[]):T=>{if(!allowed.includes(v as T))return fail();return v as T;};
const color=(v:unknown)=>{const s=str(v,7);if(!/^#[0-9a-f]{6}$/i.test(s))return fail();return s;};
const layerId=(v:unknown)=>{const s=str(v,120);if(!/^[A-Za-z0-9-]+$/.test(s)||['constructor','prototype'].includes(s))return fail();return s;};
export function parseComposition(value:unknown){
 const d=exact(value,['productId','templateId','width','height','family','locale','palette','background','angle','layers']);
 const templateId=str(d.templateId,60);if(!Object.hasOwn(templateHeights,templateId)||d.width!==1080||d.height!==templateHeights[templateId])return fail();
 const palette=exact(d.palette,['base','secondary','accent','ink','muted']);
 if(!Array.isArray(d.layers)||d.layers.length<1||d.layers.length>40)return fail();const seen=new Set<string>();
 const layers=d.layers.map(v=>{const l=exact(v,['id','name','kind','rect','visible','locked','opacity','text','color','font','size','weight','align','assetId','fit','focusX','focusY']);const id=layerId(l.id);if(seen.has(id)||l.assetId!==null)return fail();seen.add(id);const kind=choice(l.kind,['text','art','shape'] as const);
 const r=exact(l.rect,['x','y','width','height']);const rect={x:num(r.x,0,100),y:num(r.y,0,100),width:num(r.width,1,100),height:num(r.height,1,100)};if(rect.x+rect.width>100.00001||rect.y+rect.height>100.00001)return fail();
 return {id,name:str(l.name,120),kind,rect,visible:bool(l.visible),locked:bool(l.locked),opacity:num(l.opacity,0,100),text:str(l.text,2000),color:color(l.color),font:choice(l.font,['sans','serif','mono'] as const),size:num(l.size,12,180),weight:choice(l.weight,[400,600,800] as const),align:choice(l.align,['left','center','right'] as const),assetId:null,fit:choice(l.fit,['cover','contain'] as const),focusX:num(l.focusX,0,100),focusY:num(l.focusY,0,100)};});
 if(!seen.has('brand')||!seen.has('headline'))return fail();
 return {productId:choice(d.productId,productIds),templateId,width:1080,height:d.height as number,family:choice(d.family,projectFamilies),locale:choice(d.locale,projectLocales),palette:{base:color(palette.base),secondary:color(palette.secondary),accent:color(palette.accent),ink:color(palette.ink),muted:color(palette.muted)},background:choice(d.background,['solid','gradient'] as const),angle:num(d.angle,0,360),layers};
}
export type ProjectComposition=ReturnType<typeof parseComposition>;
export function parseProjectCommand(value:unknown,update:boolean){
 const v=exact(value,update?['title','composition','expectedRevision']:['title','composition']);const title=str(v.title,120).trim();if(!title)return fail();const composition=parseComposition(v.composition);let expectedRevision=0;if(update){expectedRevision=num(v.expectedRevision,1,MAX_REVISIONS);if(!Number.isInteger(expectedRevision))return fail();}
 const result={title,composition,expectedRevision};if(new TextEncoder().encode(JSON.stringify(result)).byteLength>MAX_PROJECT_BYTES)return fail();return result;
}
export async function boundedProjectJson(request:Request):Promise<unknown>{
 if(request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()!=='application/json')throw Error('INVALID_CONTENT_TYPE');
 const reader=request.body?.getReader();if(!reader)throw Error('INVALID_PROJECT');const decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:false});let text='',size=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_PROJECT_BYTES){await reader.cancel().catch(()=>{});throw Error('BODY_TOO_LARGE');}text+=decoder.decode(value,{stream:true});}return JSON.parse(text+decoder.decode());}catch(e){if(e instanceof Error&&e.message==='BODY_TOO_LARGE')throw e;return fail();}finally{reader.releaseLock();}
}
export function localProjectDatabase(value:unknown,allowCustody=false):boolean {try{if(typeof value!=='string')return false;const u=new URL(value);return ['postgres:','postgresql:'].includes(u.protocol)&&u.hostname==='127.0.0.1'&&u.port==='55432'&&(u.pathname==='/tidcs_rc3_rehearsal'||(allowCustody&&u.pathname==='/tidcs_rc3c_rehearsal'))&&u.username==='tidcs'&&!!u.password&&!u.search&&!u.hash;}catch{return false;}}
export function projectEnabled(env:{ENVIRONMENT?:unknown;TIDCS_PROJECTS_API_ENABLED?:unknown;TIDCS_ASSETS_API_ENABLED?:unknown;NETWORK_FEED_ENABLED?:unknown;HYPERDRIVE?:{connectionString?:unknown}}){return env.ENVIRONMENT==='development'&&env.TIDCS_PROJECTS_API_ENABLED==='true'&&env.NETWORK_FEED_ENABLED==='true'&&localProjectDatabase(env.HYPERDRIVE?.connectionString,env.TIDCS_ASSETS_API_ENABLED==='true');}
