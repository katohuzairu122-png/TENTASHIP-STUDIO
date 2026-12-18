const path='/platform/network-moderation/publishing/tidcs/projects-api';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const signature=value=>JSON.stringify(value,(_key,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const revision=value=>Number.isInteger(value)&&value>=1&&value<=100;
export function projectCommand(title,composition,expectedRevision){
 const name=title.trim();if(!name||name.length>120)throw Error('Enter a project title (1–120 characters).');
 if(composition.qrUrl!==undefined||composition.layers.some(l=>l.kind==='image'||l.assetId!==null))throw Error('Server concepts currently exclude image layers and QR destinations. Keep those designs in local storage.');
 return {title:name,composition:structuredClone(composition),...(expectedRevision===undefined?{}:{expectedRevision})};
}
export function projectIdentity(data){if(!data||data.publicationBlocked!==true||typeof data.id!=='string'||!uuid.test(data.id)||!revision(data.revision)||typeof data.title!=='string')throw Error('Invalid project response.');return {id:data.id,revision:data.revision,title:data.title};}
export function sameSnapshot(a,b){return signature(a)===signature(b);}
export async function requestProject(fetcher,scope,method,suffix='',body){
 if(!/^[0-9a-f]{64}$/.test(scope))throw Error('Institutional session unavailable.');
 let response;try{response=await fetcher(path+suffix,{method,credentials:'same-origin',cache:'no-store',redirect:'error',headers:{'X-TIDCS-Scope':scope,...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})});}catch{throw Error('Server connection failed. Local design retained; refresh the server list before retrying any write.');}
 const envelope=await response.json().catch(()=>null);
 if(!response.ok||envelope?.success!==true||envelope.data?.publicationBlocked!==true)throw Error(response.status===409?'Conflict or project limit. Your local design is retained. Reload the current revision before saving again.':`Server project request failed (${response.status}). Local design retained.`);
 return envelope.data;
}
export function initProjectLibrary({read,load,flush,slot,validate}){
 const panel=document.getElementById('server-library');
 if(!panel||document.documentElement.dataset.tidcsProjects!=='on')return;
 panel.hidden=false;const scope=document.documentElement.dataset.tidcsScope;
 const $=id=>document.getElementById(id),title=$('server-title'),projects=$('server-projects'),revisions=$('server-revisions'),status=$('server-status');
 const controls=Array.from(panel.querySelectorAll('button'));let active=null,busy=false;
 const snapshot=()=>({slot:slot(),title:title.value,composition:structuredClone(read())});
 const call=(method,suffix,body)=>requestProject(fetch,scope,method,suffix,body);
 const say=text=>{status.textContent=text;};
 const options=(select,rows,key,label)=>{select.replaceChildren();for(const row of rows){const option=document.createElement('option');option.value=String(key(row));option.textContent=label(row);select.append(option);}};
 const run=work=>async()=>{if(busy)return;busy=true;controls.forEach(b=>b.disabled=true);try{await work();}catch(e){say(e instanceof Error?e.message:'Server operation failed; local design retained.');}finally{busy=false;controls.forEach(b=>b.disabled=false);}};
 async function list(){const data=await call('GET','');if(!Array.isArray(data.projects))throw Error('Invalid project list.');options(projects,data.projects.map(p=>projectIdentity({...p,publicationBlocked:true})),p=>p.id,p=>`${p.title} · r${p.revision}`);say(`${data.projects.length} server projects. Publication blocked.`);}
 function bind(data,composition){const info=projectIdentity(data);active={...info,slot:slot(),saved:{slot:slot(),title:info.title,composition:structuredClone(composition)}};title.value=info.title;}
 async function ensureUnchanged(before){if(!sameSnapshot(before,snapshot()))throw Error('Design changed during request. Local edits retained; reopen the server project explicitly.');}
 async function open(id,number){if(!uuid.test(id)||number!==undefined&&!revision(number))throw Error('Select a project or revision.');if(!confirm('Open server composition in the editor? Current local workspace will be saved first. The target design slot may be replaced.'))return;const before=snapshot();if(!await flush())throw Error('Local workspace save failed; open cancelled.');const data=await call('GET','/'+id+(number===undefined?'':'/revisions/'+number));await ensureUnchanged(before);const info=projectIdentity(data);if(info.id!==id||number!==undefined&&info.revision!==number)throw Error('Unexpected revision response.');const composition=validate(data.composition);if(number===undefined){load(composition);bind(data,composition);say(`Opened ${info.title} · revision ${info.revision}.`);}else{const head=await call('GET','/'+id);await ensureUnchanged(before);const current=projectIdentity(head);if(current.id!==id)throw Error('Unexpected project response.');load(composition);bind(head,validate(head.composition));title.value=info.title;say(`Historical revision ${number} loaded as a local edit. Save revision explicitly to append to head ${current.revision}.`);}if(!await flush())say('Server composition loaded; local recovery could not be confirmed.');}
 $('server-refresh').onclick=run(list);
 $('server-create').onclick=run(async()=>{const before=snapshot();const body=projectCommand(before.title,before.composition);body.composition=validate(body.composition);const data=await call('POST','',body);const info=projectIdentity(data);if(!sameSnapshot(before,snapshot())){say(`Created ${info.title} · r${info.revision}; current edits retained. Reopen from list.`);return;}bind(data,body.composition);say(`Created ${info.title} · r${info.revision}.`);});
 $('server-open').onclick=run(()=>open(projects.value));
 $('server-save').onclick=run(async()=>{if(!active||active.slot!==slot())throw Error('Open or create a project for this design slot first.');const before=snapshot(),body=projectCommand(before.title,before.composition,active.revision);body.composition=validate(body.composition);if(sameSnapshot(before,active.saved)){say('No changes to save.');return;}const data=await call('PATCH','/'+active.id,body);const info=projectIdentity(data);if(info.id!==active.id||info.revision!==active.revision+1)throw Error('Unexpected save response. Reload before retrying.');if(!sameSnapshot(before,snapshot())){active=null;say(`Revision ${info.revision} saved; newer local edits retained. Reopen explicitly before another save.`);return;}bind(data,body.composition);say(`Saved revision ${info.revision}. Publication blocked.`);});
 $('server-history').onclick=run(async()=>{const id=projects.value;if(!uuid.test(id))throw Error('Select a project.');const data=await call('GET','/'+id+'/revisions');if(data.id!==id||!Array.isArray(data.revisions)||data.revisions.some(r=>!revision(r.revision)||typeof r.title!=='string'))throw Error('Invalid revision history.');options(revisions,data.revisions,r=>`${id}:${r.revision}`,r=>`r${r.revision} · ${r.title}`);say('Historical revisions are read-only until explicitly saved as a new revision.');});
 $('server-recover').onclick=run(async()=>{const [id,r]=revisions.value.split(':');if(!id||!r)throw Error('Load revision history first.');await open(id,Number(r));});
 $('server-detach').onclick=run(async()=>{active=null;title.value='';say('Detached from server project. Local design retained.');});
}
