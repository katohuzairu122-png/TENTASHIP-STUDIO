// Frozen host wire specimen + actual local R2 emulator and Chromium. Not native host DB/Next acceptance.
const assert=require('node:assert/strict'), fs=require('node:fs/promises'), http=require('node:http'), path=require('node:path'), os=require('node:os');
const [bundle,profile,deps,compiled,...extra]=process.argv.slice(2);
assert.ok(bundle&&['landscape','portrait','square'].includes(profile)&&deps&&compiled&&!extra.length,'USAGE');
const {Miniflare}=require(path.join(path.resolve(deps),'node_modules','miniflare'));
const {chromium}=require(path.join(path.resolve(deps),'node_modules','playwright'));
const c=require(path.join(path.resolve(compiled),'network','tidcs-av-wire.js'));
const scope={actor:'11111111-1111-4111-8111-111111111111',revision:'33333333-3333-4333-8333-333333333333',digest:'a'.repeat(64)};
const foreign='22222222-2222-4222-8222-222222222222';
const deny=(r,status=404)=>{r.writeHead(status,{'Cache-Control':'private, no-store'});r.end();};
async function main(){
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'p4e-r2-'));
 const open=()=>new Miniflare({modules:true,script:'export default {fetch(){return new Response(null,{status:404})}}',r2Buckets:['PRIVATE'],r2Persist:tmp});
 let mf=open(),server,browser;
 try{
  let bucket=await mf.getR2Bucket('PRIVATE');
  const size=(await fs.stat(bundle)).size;assert.ok(size>0&&size<=c.TIDCS_AV_CAP);
  const bytes=new Uint8Array(await fs.readFile(bundle));assert.equal(bytes.length,size);
  const b=await c.storeCandidate(bucket,scope,bytes);assert.equal(b.header.profile,profile);assert.equal(b.header.durationMs,profile==='portrait'?120000:60000);
  assert.equal((await c.storeCandidate(bucket,scope,bytes)).sha256,b.sha256);
  await assert.rejects(c.checked(bucket,{...scope,actor:foreign}),e=>e.status===404);
  await assert.rejects(c.checked(bucket,{...scope,digest:'b'.repeat(64)}),e=>e.status===404);
  const altered=bytes.slice();altered[altered.length-1]^=1;
  await assert.rejects(c.storeCandidate(bucket,scope,altered),e=>e.status===422);
  // Different but structurally valid, canonical source receipt hash. Still cannot overwrite.
  const bad=new Uint8Array(bytes),n=new DataView(bad.buffer).getUint32(8),h=JSON.parse(new TextDecoder().decode(bad.subarray(12,12+n)));
  h.sourceReceiptSha256=h.sourceReceiptSha256==='0'.repeat(64)?'1'.repeat(64):'0'.repeat(64);
  const hBytes=new TextEncoder().encode(JSON.stringify(h));assert.equal(hBytes.length,n);bad.set(hBytes,12);
  await assert.rejects(c.storeCandidate(bucket,scope,bad),e=>e.status===409);
  await mf.dispose();mf=open();bucket=await mf.getR2Bucket('PRIVATE');
  assert.equal((await c.checked(bucket,scope)).sha256,b.sha256);
  let revoked=false,stale=false;
  server=http.createServer(async(req,res)=>{
   try{
    if(req.method!=='GET'||revoked||req.headers.cookie!=='preview=owner')return deny(res);
    const m=/^\/([a-f0-9]{64})\/(preview|video|captions|transcript)$/.exec(req.url);if(!m)return deny(res);
    const stored=await c.checked(bucket,stale?{...scope,digest:'b'.repeat(64)}:scope);if(!stored||stored.sha256!==m[1])return deny(res);
    if(m[2]==='preview'){res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'private, no-store'});res.end('<!doctype html><meta charset="utf-8"><video controls muted preload="metadata" src="video"><track kind="captions" src="captions" srclang="en" default></video><a href="transcript">Transcript</a>');return;}
    const r=c.candidateResponse(stored,m[2],req.headers.range??null);res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
   }catch{return deny(res);}
  });await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok);});
  const origin='http://127.0.0.1:'+server.address().port,url=origin+'/'+b.sha256;
  browser=await chromium.launch({headless:true,channel:'chromium'});
  const context=await browser.newContext();await context.addCookies([{name:'preview',value:'owner',url:origin}]);
  await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  const page=await context.newPage();await page.goto(url+'/preview');
  await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&v.readyState>=1&&Number.isFinite(v.duration);},{},{timeout:30000});
  const details=await page.evaluate(async()=>{const v=document.querySelector('video');v.textTracks[0].mode='showing';await v.play();return {duration:v.duration,width:v.videoWidth,height:v.videoHeight};});
  await page.waitForFunction(()=>document.querySelector('video').currentTime>0.1,{},{timeout:30000});
  await page.evaluate(()=>{const v=document.querySelector('video');v.currentTime=v.duration/2;});
  await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.seeking&&v.currentTime>=v.duration/2&&v.readyState>=2;},{},{timeout:30000});
  await page.waitForFunction(()=>document.querySelector('video').textTracks[0].cues?.length>0,{},{timeout:15000});
  const cueCount=await page.evaluate(()=>document.querySelector('video').textTracks[0].cues.length);
  assert.equal(Math.round(details.duration*1000),b.header.durationMs);assert.equal(details.width,profile==='landscape'?1920:1080);assert.equal(details.height,profile==='portrait'?1920:1080);
  const range=await context.request.get(url+'/video',{headers:{Range:'bytes=0-63'}});assert.equal(range.status(),206);assert.equal((await range.body()).length,64);
  assert.equal((await context.request.get(url+'/video',{headers:{Range:'bytes=0-2,5-8'}})).status(),416);
  const foreignCtx=await browser.newContext();await foreignCtx.addCookies([{name:'preview',value:'foreign',url:origin}]);
  for(const p of ['video','captions','transcript']){
    const response=await context.request.get(url+'/'+p);assert.equal(response.status(),200);assert.deepEqual(new Uint8Array(await response.body()),Uint8Array.from(b.parts[p]));
    assert.equal((await foreignCtx.request.get(url+'/'+p)).status(),404);
  }
  await foreignCtx.close();
  revoked=true;assert.equal((await context.request.get(url+'/video')).status(),404);revoked=false;
  stale=true;assert.equal((await context.request.get(url+'/captions')).status(),404);stale=false;
  assert.equal((await context.request.get(origin+'/'+('0'.repeat(64))+'/video')).status(),404);
  assert.equal((await context.request.post(url+'/publish')).status(),404);
  await context.close();
  console.log(JSON.stringify({status:'PASS_R2_EMULATOR_CHROMIUM_COMPONENT_FIXTURE',profile,sha256:b.sha256,details,cueCount,hostAcceptance:false,actualAVAttachment:false,fullAudiovisualAcceptance:false,formalGatesPassed:0,publicationBlocked:true,releaseReady:false,providerAuthorized:false,externalCalls:0,externalSpendMinor:0},null,2));
 }finally{if(browser)await browser.close();if(server)await new Promise(ok=>server.close(ok));await mf.dispose();await fs.rm(tmp,{recursive:true,force:true});}
}
main().catch(()=>{console.error('BLOCKED: component rehearsal failed; no acceptance receipt');process.exitCode=1});
