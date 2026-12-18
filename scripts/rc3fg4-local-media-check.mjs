import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {deflateSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {localRasterBinding,policy} from '../integration/local-media-provider/binding.mjs';
export const hash=b=>createHash('sha256').update(b).digest('hex');
const crc=b=>{let c=0xffffffff;for(const n of b){c^=n;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
const uint=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b;};
const chunk=(type,payload)=>{const b=Buffer.concat([Buffer.from(type),payload]);return Buffer.concat([uint(payload.length),b,uint(crc(b))]);};
export function png(){const ihdr=Buffer.concat([uint(300),uint(300),Buffer.from([8,2,0,0,0])]);return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('tEXt',Buffer.from('Comment\0synthetic private metadata')),chunk('IDAT',deflateSync(Buffer.alloc(300*(1+300*3)))),chunk('IEND',Buffer.alloc(0))]);}
export async function checkLocalMedia(python='python',pass=console.log){
 const binding=localRasterBinding(python),raw=png();const request=(route,bytes=raw,mime='image/png',sha=hash(bytes),origin='https://official-media.internal')=>new Request(origin+route,{method:'POST',body:bytes,headers:{'content-type':mime,'x-input-sha256':sha}});
 let response=await binding.fetch(request('/normalize'));assert.equal(response.status,200,'Python/Pillow decoder unavailable or failed');const cleaned=Buffer.from(await response.arrayBuffer());assert.notEqual(hash(raw),hash(cleaned));assert.equal(response.headers.get('x-output-sha256'),hash(cleaned));assert.equal(response.headers.get('x-input-sha256'),hash(raw));assert.equal(response.headers.get('x-decoded'),'true');assert.equal(response.headers.get('x-metadata-removed'),'true');assert.ok(!cleaned.includes(Buffer.from('synthetic private metadata')));pass('real child-process raster decode and metadata removal');
 for(const r of [request('/normalize',raw,'image/jpeg'),request('/normalize',raw,'image/png','0'.repeat(64)),request('/normalize',raw,'image/svg+xml'),request('/normalize',raw.subarray(0,40)),request('/normalize',raw,'image/png',hash(raw),'https://example.invalid'),request('/publish')])assert.notEqual((await binding.fetch(r)).status,200);pass('invalid bytes, digest, format, origin and publication command refused');
 response=await binding.fetch(request('/screen',cleaned));assert.equal(response.status,200);const screen=await response.json();assert.equal(screen.policyVersion,policy);assert.equal(screen.checksum,hash(cleaned));assert.equal(screen.content,'UNAVAILABLE');assert.ok(['PASS','BLOCKED','UNAVAILABLE'].includes(screen.malware));pass('real scanner availability reported without fabricated visual approval');return screen;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){checkLocalMedia(process.env.TIDCS_PYTHON||'python',s=>console.log('PASS: '+s)).then(screen=>console.log(JSON.stringify({status:'PASS',malware:screen.malware,content:screen.content,providerAuthorized:false,publicationBlocked:true,releaseReady:false},null,2))).catch(e=>{console.error(e.message);process.exitCode=1;});}
