import assert from 'node:assert/strict';
import {realpath,writeFile} from 'node:fs/promises';
import {join,basename} from 'node:path';
import {createRequire} from 'node:module';
import {randomUUID} from 'node:crypto';
import {verifyOverlay} from './prepare-rc3c23.mjs';
import {R2PrivateInputStore} from '../integration/host-private-media/r2-adapter.ts';
const host=await realpath(process.argv[2]??'');assert.equal(basename(host).toLowerCase(),'tidcs-host-rc3');await verifyOverlay(host);
const wrangler=await realpath(join(host,'apps/api/node_modules/wrangler/package.json'));const {Miniflare}=createRequire(wrangler)('miniflare');
const mf=new Miniflare({modules:true,script:'export default {fetch(){return new Response("local-only")}}',r2Buckets:['TIDCS_PRIVATE_INPUT_BUCKET'],r2Persist:false,host:'127.0.0.1',port:0,compatibilityDate:'2025-01-01'});
try{const bucket=await mf.getR2Bucket('TIDCS_PRIVATE_INPUT_BUCKET');const store=new R2PrivateInputStore(bucket);const key='tidcs/input/'+randomUUID(),bytes=new Uint8Array([1,2,3]),meta={state:'quarantine',test:'synthetic'};assert.equal(await store.putIfAbsent(key,bytes,'image/png',meta),true);assert.equal(await store.putIfAbsent(key,new Uint8Array([4,5,6]),'image/png',meta),false);const r=await store.get(key);assert.ok(r);assert.equal(r.size,3);assert.equal(r.httpMetadata.contentType,'image/png');assert.deepEqual(r.customMetadata,meta);assert.deepEqual(new Uint8Array(await new Response(r.body).arrayBuffer()),bytes);assert.equal(await store.get('tidcs/input/'+randomUUID()),null);const receipt={status:'PASS',mode:'LOCAL_MINIFLARE_R2_BINDING_ONLY',checks:['conditional create','no overwrite','metadata','bytes','missing key'],publicationBlocked:true,releaseReady:false};await writeFile(join(host,'TIDCS-RC3C-R2-'+Date.now()+'.json'),JSON.stringify(receipt,null,2),{flag:'wx'});console.log(JSON.stringify(receipt,null,2));}finally{await mf.dispose();}
