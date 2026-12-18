import { institution } from '../01-identity/brand.js';
import type { ProductDefinition } from '../02-catalogue/products.js';
import type { Template } from './templates.js';

export type LayerKind = 'text' | 'image' | 'art' | 'shape';
export type Fit = 'cover' | 'contain';
export type Alignment = 'left' | 'center' | 'right';
export type Font = 'sans' | 'serif' | 'mono';
export interface Rect { x: number; y: number; width: number; height: number }
export interface Layer {
  id: string; name: string; kind: LayerKind; rect: Rect; visible: boolean; locked: boolean;
  opacity: number; text: string; color: string; font: Font; size: number; weight: 400 | 600 | 800;
  align: Alignment; assetId: string | null; fit: Fit; focusX: number; focusY: number;
}
export interface Palette { base: string; secondary: string; accent: string; ink: string; muted: string }
export interface Composition {
  productId: string; templateId: string; width: number; height: number;
  family?: string; locale?: string; qrUrl?: string;
  palette: Palette; background: 'solid' | 'gradient'; angle: number; layers: Layer[];
}
// Concept swatches only: these are not the existing institutional tokens.
export const conceptPalettes: Record<ProductDefinition['family'], Palette> = {
  lifestyle: { base:'#172e38', secondary:'#315b60', accent:'#d5bd86', ink:'#fff8e9', muted:'#d0dfdc' },
  professional: { base:'#14253d', secondary:'#345578', accent:'#9fcee8', ink:'#f4f8fc', muted:'#d4e2ed' },
  campaign: { base:'#29203e', secondary:'#674567', accent:'#f5cb92', ink:'#fff8ee', muted:'#e4d6ef' },
  instructional: { base:'#e3edf0', secondary:'#b5d0d5', accent:'#306b75', ink:'#142f3d', muted:'#315463' },
  protection: { base:'#f1efe7', secondary:'#d9e4df', accent:'#316d62', ink:'#172f31', muted:'#3b5958' },
};
export const isColor = (value: string): boolean => /^#[0-9a-f]{6}$/i.test(value);
export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));
export function boundedRect(rect: Rect): Rect {
  if (!Object.values(rect).every(Number.isFinite)) throw new Error('INVALID_RECT');
  const width = clamp(rect.width, 1, 100), height = clamp(rect.height, 1, 100);
  return { x:clamp(rect.x,0,100-width), y:clamp(rect.y,0,100-height), width, height };
}
export function makeComposition(product: ProductDefinition, template: Template): Composition {
  const palette = {...conceptPalettes[product.family]};
  const width = 1080, height = Math.round(width * template.height / template.width);
  const wide = width > height;
  const layers: Layer[] = [];
  function layer(id: string, name: string, kind: LayerKind, rect: Rect, options: Partial<Layer> = {}) {
    layers.push({id,name,kind,rect:boundedRect(rect),visible:true,locked:false,opacity:100,text:'',color:palette.ink,font:'sans',size:36,weight:400,align:'left',assetId:null,fit:'cover',focusX:50,focusY:50,...options});
  }
  const pos = (x:number,y:number,w:number,h:number): Rect => ({x,y,width:w,height:h});
  // Bottom to top. Geometry uses normalized percentages, typography uses artboard units.
  layer('hero','Hero visual','art',wide?pos(55,5,42,89):pos(8,35,84,38),{color:palette.accent});
  layer('brand','Master identity','text',wide?pos(5,5,48,10):pos(8,5,84,5),{text:'TENTASHIP',weight:800,size:42,fit:'contain'});
  layer('product','Product label','text',wide?pos(5,22,48,9):pos(8,16,84,6),{text:product.name,color:palette.accent,size:38,weight:600});
  layer('headline','Headline','text',wide?pos(5,32,48,25):pos(8,23,84,12),{text:product.promise,size:wide?40:Math.min(78,Math.floor(height*.045)),weight:800});
  layer('description','Supporting copy','text',wide?pos(5,59,48,14):pos(8,75,84,7),{text:'Discover the service and how participation works.',size:wide?26:38,color:palette.muted});
  layer('action','Action · QR pending','text',wide?pos(5,74,48,7):pos(8,83,84,4),{text:'Explore the service  ↗',size:wide?26:38,weight:600,color:palette.accent});
  layer('footer','Institutional footer','text',wide?pos(5,83,48,8):pos(8,90,84,4),{text:institution.promise,size:wide?24:35,weight:800});
  layer('conditions','Conditions','text',wide?pos(5,92,48,7):pos(8,95,84,4),{text:'Concept only · Eligibility subject to verified policy.',size:wide?17:22,color:palette.muted});
  return {productId:product.id,templateId:template.id,width,height,palette,background:'gradient',angle:150,layers};
}
export function updateLayer(doc: Composition, id: string, patch: Partial<Omit<Layer,'id'>>): Composition {
  const target = doc.layers.find(l=>l.id===id);
  if (!target) throw new Error('LAYER_NOT_FOUND');
  if (target.locked && Object.keys(patch).some(k=>k!=='locked')) throw new Error('LAYER_LOCKED');
  const next: Layer = {...target,...patch,rect:boundedRect(patch.rect??target.rect)};
  if (!isColor(next.color) || !Number.isFinite(next.size) || next.size<12 || next.size>180 || ![400,600,800].includes(next.weight) || !['sans','serif','mono'].includes(next.font) || !['left','center','right'].includes(next.align) || !['cover','contain'].includes(next.fit) || !['text','image','art','shape'].includes(next.kind) || ![next.opacity,next.focusX,next.focusY].every(v=>Number.isFinite(v)&&v>=0&&v<=100) || typeof next.text!=='string' || next.text.length>2000) throw new Error('INVALID_LAYER');
  return {...doc,layers:doc.layers.map(l=>l.id===id?next:l)};
}
export function moveLayer(doc: Composition,id: string,delta: -1|1): Composition {
  const layers=[...doc.layers], i=layers.findIndex(l=>l.id===id), j=i+delta;
  if(i<0) throw new Error('LAYER_NOT_FOUND');
  const current=layers[i]!, other=layers[j];
  if(current.locked||!other||other.locked) return doc;
  layers[i]=other; layers[j]=current; return {...doc,layers};
}
export function applyPalette(doc: Composition,palette: Palette): Composition {
  if(!Object.values(palette).every(isColor)) throw new Error('INVALID_PALETTE');
  const old=doc.palette;
  return {...doc,palette:{...palette},layers:doc.layers.map(l=>{
    if(l.locked) return l;
    const key=(['ink','muted','accent'] as const).find(k=>l.color.toLowerCase()===old[k].toLowerCase());
    return key?{...l,color:palette[key]}:l;
  })};
}
export function addLayer(doc: Composition,id: string,kind: 'text'|'shape'|'image'): Composition {
  if(!id || doc.layers.some(l=>l.id===id) || doc.layers.length>=40) throw new Error('INVALID_LAYER_ID_OR_LIMIT');
  return {...doc,layers:[...doc.layers,{id,name:kind==='text'?'Custom text':kind==='shape'?'Colour block':'Image',kind,rect:{x:15,y:40,width:70,height:kind==='text'?8:20},visible:true,locked:false,opacity:100,text:kind==='text'?'Your text':'',color:kind==='shape'?doc.palette.accent:doc.palette.ink,font:'sans',size:40,weight:600,align:'left',assetId:null,fit:'cover',focusX:50,focusY:50}]};
}
export function deleteCustomLayer(doc: Composition,id: string): Composition {
  const l=doc.layers.find(l=>l.id===id);
  if(!l||l.locked||!id.startsWith('custom-')) throw new Error('PROTECTED_LAYER');
  return {...doc,layers:doc.layers.filter(x=>x.id!==id)};
}
