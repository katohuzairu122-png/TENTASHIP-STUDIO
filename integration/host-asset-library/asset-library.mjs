const gateway='/platform/network-moderation/publishing/tidcs/assets-api';
const projectsGateway='/platform/network-moderation/publishing/tidcs/projects-api';
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const rasterTypes=['image/png','image/jpeg','image/webp'];
const maxBytes=3*1024*1024;
export function validFile(file){return !!file&&rasterTypes.includes(file.type)&&Number.isSafeInteger(file.size)&&file.size>0&&file.size<=maxBytes;}
export function assetReceipt(data,project,asset){
 if(!data||data.publicationBlocked!==true||!uuid.test(data.assetId??'')||data.projectId!==project||(asset!==undefined&&data.assetId!==asset)||!['issued','reserved','quarantined'].includes(data.state))throw Error('Invalid asset receipt. Refresh before retrying.');
 if(data.state==='issued'){if(data.contentType!==null||data.byteSize!==null||data.sha256!==null)throw Error('Invalid issued receipt.');}
 else if(!rasterTypes.includes(data.contentType)||!Number.isSafeInteger(data.byteSize)||data.byteSize<1||data.byteSize>maxBytes||!/^[a-f0-9]{64}$/.test(data.sha256??''))throw Error('Invalid custody evidence.');
 return {assetId:data.assetId,projectId:project,state:data.state,contentType:data.contentType,byteSize:data.byteSize,sha256:data.sha256};
}
export async function assetRequest(fetcher,scope,method,project,asset,operation,file){
 if(!/^[a-f0-9]{64}$/.test(scope)||!uuid.test(project)||asset!==undefined&&!uuid.test(asset))throw Error('Select a valid project and intent.');
 let suffix='/'+project;
 if(operation==='list'&&method==='GET'&&asset===undefined&&file===undefined){}
 else if(operation==='issue'&&method==='POST'&&asset===undefined&&file===undefined)suffix+='/intents';
 else if(operation==='detail'&&method==='GET'&&asset!==undefined&&file===undefined)suffix+='/'+asset;
 else if(operation==='reconcile'&&method==='POST'&&asset!==undefined&&file===undefined)suffix+='/'+asset+'/reconcile';
 else if(operation==='upload'&&method==='POST'&&asset!==undefined&&validFile(file))suffix+='/'+asset+'/upload';
 else throw Error('Invalid asset operation or raster file.');
 let res;try{res=await fetcher(gateway+suffix,{method,credentials:'same-origin',cache:'no-store',redirect:'error',headers:{'X-TIDCS-Scope':scope,...(file?{'Content-Type':file.type}:{})},...(file?{body:file}:{})});}catch{throw Error('Connection failed. Refresh custody records before retrying. Never issue a replacement intent blindly.');}
 const e=await res.json().catch(()=>null);if(!res.ok||e?.success!==true||e.data?.publicationBlocked!==true)throw Error(`Asset request failed (${res.status}). Refresh records before retrying.`);return e.data;
}
export function initAssetLibrary(){
 const panel=document.getElementById('private-asset-library');if(!panel||document.documentElement.dataset.tidcsAssets!=='on'||document.documentElement.dataset.tidcsProjects!=='on')return;
 panel.hidden=false;const scope=document.documentElement.dataset.tidcsScope,$=id=>document.getElementById(id),projects=$('asset-projects'),assets=$('asset-intents'),file=$('asset-file'),status=$('asset-status'),details=$('asset-details');
 const controls=[...panel.querySelectorAll('button,select,input')];let busy=false,rows=[];
 const say=s=>{status.textContent=s;};const clear=()=>{rows=[];assets.replaceChildren();file.value='';details.textContent='';};
 function options(select,items,id,label){select.replaceChildren();for(const item of items){const o=document.createElement('option');o.value=id(item);o.textContent=label(item);select.append(o);}}
 function chosen(){const p=projects.value;if(!uuid.test(p))throw Error('Select a server project.');return p;}
 function selected(){const r=rows.find(r=>r.assetId===assets.value);if(!r||r.projectId!==chosen())throw Error('Select an existing upload intent.');return r;}
 function render(){const r=rows.find(r=>r.assetId===assets.value);details.textContent=r?`${r.state} · ${r.contentType??'no bytes'} · ${r.byteSize??0} bytes${r.sha256?' · SHA-256 '+r.sha256:''}`:'';}
 function update(r){rows=[r,...rows.filter(x=>x.assetId!==r.assetId)];options(assets,rows,x=>x.assetId,x=>`${x.state} · ${x.assetId.slice(0,8)}`);assets.value=r.assetId;render();}
 const run=fn=>async()=>{if(busy)return;busy=true;controls.forEach(c=>c.disabled=true);try{await fn();}catch(e){say(e instanceof Error?e.message:'Asset operation failed.');}finally{busy=false;controls.forEach(c=>c.disabled=false);}};
 const call=(method,p,a,op,f)=>assetRequest(fetch,scope,method,p,a,op,f);
 projects.onchange=()=>{clear();say('Project changed. Refresh custody records.');};assets.onchange=()=>{file.value='';render();};
 $('asset-refresh-projects').onclick=run(async()=>{const r=await fetch(projectsGateway,{credentials:'same-origin',cache:'no-store',redirect:'error',headers:{'X-TIDCS-Scope':scope}});const e=await r.json();if(!r.ok||e?.success!==true||e.data?.publicationBlocked!==true||!Array.isArray(e.data.projects)||e.data.projects.some(p=>!uuid.test(p.id??'')||typeof p.title!=='string'))throw Error('Project list unavailable.');const previous=projects.value;options(projects,e.data.projects,p=>p.id,p=>p.title);if(e.data.projects.some(p=>p.id===previous))projects.value=previous;clear();say(`${e.data.projects.length} available projects. Select a project and refresh records.`);});
 $('asset-refresh').onclick=run(async()=>{const p=chosen(),old=assets.value;const d=await call('GET',p,undefined,'list');if(!Array.isArray(d.assets))throw Error('Invalid asset list.');const fresh=d.assets.map(x=>assetReceipt(x,p));rows=fresh;options(assets,rows,x=>x.assetId,x=>`${x.state} · ${x.assetId.slice(0,8)}`);if(rows.some(x=>x.assetId===old))assets.value=old;file.value='';render();say(`${rows.length} custody records. Publication blocked.`);});
 $('asset-issue').onclick=run(async()=>{const p=chosen();if(!confirm('Create one private upload intent? It counts against the local quota. Reuse existing intents when retrying.'))return;const data=await call('POST',p,undefined,'issue');const row=assetReceipt(data,p);if(row.state!=='issued')throw Error('Unexpected intent state.');update(row);file.value='';say('Upload intent issued. Choose a raster image.');});
 $('asset-upload').onclick=run(async()=>{const r=selected(),f=file.files?.[0];if(r.state==='quarantined')throw Error('Already quarantined; no new upload required.');if(!validFile(f))throw Error('Choose PNG, JPEG or WebP, up to 3 MiB.');const data=await call('POST',r.projectId,r.assetId,'upload',f);const row=assetReceipt(data,r.projectId,r.assetId);if(row.state!=='quarantined')throw Error('Custody not confirmed. Refresh before retrying.');update(row);file.value='';say('Image quarantined. No preview, attachment or publication permitted.');});
 $('asset-reconcile').onclick=run(async()=>{const r=selected(),data=await call('POST',r.projectId,r.assetId,'reconcile');if(data.receipt===null){say('No confirmed object. Refresh or retry the original image using the same intent.');return;}const row=assetReceipt(data.receipt,r.projectId,r.assetId);if(row.state!=='quarantined')throw Error('Unexpected reconciliation state.');update(row);file.value='';say('Custody verified. Publication blocked.');});
}
