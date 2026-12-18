import test from 'node:test';
import assert from 'node:assert/strict';
import {makeSvg} from '../preview/export.mjs';
import {makeFamilyComposition,defaultFamily} from '../dist/03-design/families.js';
import {templates} from '../dist/03-design/templates.js';
import {proposedProducts} from '../dist/02-catalogue/products.js';
import {assertSvgContent,assertPngContent} from '../scripts/rc2-export-assertions.mjs';
const headline='RC2 studio acceptance headline';
const marker='LOCAL CONCEPT · NOT APPROVED FOR PUBLICATION';
test('real exporter wraps long headline into tspans; semantic verification preserves every word',async()=>{
 const old=globalThis.document;
 // Deterministic canvas metrics exercise the same real export and wrapping code.
 globalThis.document={createElement:()=>({getContext:()=>({measureText:text=>({width:text.length*40})})})};
 try{
  const template=templates[0], product=proposedProducts[0];
  const doc=makeFamilyComposition(product,template,defaultFamily(product));
  const layer=doc.layers.find(l=>l.id==='headline');layer.text=headline;
  const svg=await makeSvg(doc,template,new Map(),{children:[]});
  assert.ok(!svg.includes(headline),'Fixture must reproduce original raw-string assertion failure');
  // Extract the controlled plain-text fixture for this node-only test. Browser
  // acceptance uses a DOMParser and checks the actual downloaded SVG.
  const texts=[...svg.matchAll(/<text\b[^>]*>(.*?)<\/text>/gs)].map(([,content])=>{const spans=[...content.matchAll(/<tspan\b[^>]*>(.*?)<\/tspan>/gs)].map(m=>m[1]);return spans.length?spans:[content];});
  const matched=texts.find(lines=>lines.join(' ')===headline);
  assert.ok(matched && matched.length>1);
  assertSvgContent({width:1169,height:2480,text:texts},headline);
 }finally{if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});
test('semantic assertion rejects missing, incomplete, reordered or cross-layer text and absent watermark',()=>{
 const info=text=>({width:100,height:200,text});
 assert.doesNotThrow(()=>assertSvgContent(info([['RC2 studio','acceptance headline'],[marker]]),headline));
 for(const text of [[['RC2 studio'],['acceptance headline'],[marker]],[['RC2 studio','headline'],[marker]],[['headline RC2 studio acceptance'],[marker]],[[headline]]])assert.throws(()=>assertSvgContent(info(text),headline));
});
test('PNG header checks reject invalid signatures, missing IHDR and mismatched output dimensions',()=>{
 // Synthetic header fixture only, actual PNG bytes come from Playwright download.
 const bytes=Buffer.alloc(40);Buffer.from([137,80,78,71,13,10,26,10]).copy(bytes);bytes.writeUInt32BE(13,8);bytes.write('IHDR',12);bytes.writeUInt32BE(100,16);bytes.writeUInt32BE(200,20);
 assert.doesNotThrow(()=>assertPngContent(bytes,{width:100,height:200}));
 assert.throws(()=>assertPngContent(bytes,{width:101,height:200}));assert.throws(()=>assertPngContent(bytes.subarray(0,8),{width:100,height:200}));
 const bad=Buffer.from(bytes);bad.write('IDAT',12);assert.throws(()=>assertPngContent(bad,{width:100,height:200}));
});
