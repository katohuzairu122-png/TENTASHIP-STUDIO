/** Child-process adapter for loopback rehearsal; never register this as a deployed service. */
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
export const policy='TIDCS-LOCAL-RASTER-REHEARSAL-NOT-APPROVED';
const cap=3*1024*1024;
const hash=b=>createHash('sha256').update(b).digest('hex');
const mimeTypes=['image/png','image/jpeg','image/webp'];
const script=fileURLToPath(new URL('./provider.py',import.meta.url));
export function localRasterBinding(python='python'){
 const env={};for(const k of ['PATH','Path','SystemRoot','WINDIR','TEMP','TMP','TMPDIR','HOME','USERPROFILE','APPDATA','LOCALAPPDATA'])if(process.env[k]!==undefined)env[k]=process.env[k];
 env.PYTHONDONTWRITEBYTECODE='1';env.PYTHONUTF8='1';
 return {async fetch(r){try{
  const url=new URL(r.url);const mime=r.headers.get('content-type'),checksum=r.headers.get('x-input-sha256');
  if(url.origin!=='https://official-media.internal'||url.search||url.hash||r.method!=='POST'||!['/normalize','/screen'].includes(url.pathname)||!mimeTypes.includes(mime)||!checksum||!/^[a-f0-9]{64}$/.test(checksum)||!r.body)return new Response(null,{status:400});
  const reader=r.body.getReader(),chunks=[];let length=0;try{for(;;){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>cap){await reader.cancel();return new Response(null,{status:413});}chunks.push(Buffer.from(value));}}finally{reader.releaseLock();}
  const bytes=Buffer.concat(chunks,length);if(!length||hash(bytes)!==checksum)return new Response(null,{status:422});
  const mode=url.pathname.slice(1);const p=spawnSync(python,[script,mode,mime,checksum],{input:bytes,env,timeout:mode==='screen'?20000:15000,maxBuffer:cap+8192,windowsHide:true});
  if(p.status!==0||p.error||!p.stdout?.length)return new Response(null,{status:503});
  if(mode==='normalize'){if(p.stdout.length>cap)return new Response(null,{status:422});return new Response(p.stdout,{headers:{'content-type':mime,'x-decoded':'true','x-metadata-removed':'true','x-input-sha256':checksum,'x-output-sha256':hash(p.stdout)}});}
  if(p.stdout.length>8192)return new Response(null,{status:422});const j=JSON.parse(p.stdout.toString('utf8'));if(j.checksum!==checksum||j.policyVersion!==policy||!['PASS','BLOCKED','UNAVAILABLE'].includes(j.malware)||j.content!=='UNAVAILABLE')return new Response(null,{status:422});return Response.json(j);
 }catch{return new Response(null,{status:503});}}};
}
