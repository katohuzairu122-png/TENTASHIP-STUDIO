const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const handle=/^[A-Za-z0-9_-]{22}$/;
export function attachmentTarget(method:string,parts:readonly string[]|undefined,search:string):{path:string;json:boolean}|null{
 if(search)return null;const p=parts??[],[kind,id,job,command]=p;
 if(method==='GET'&&kind==='selection'){
  if(p.length===2&&['projects','drafts'].includes(id??''))return {path:'/platform/tidcs-attachment-selection/'+id,json:false};
  if(p.length===3&&((id==='projects'&&uuid.test(job??''))||(id==='drafts'&&handle.test(job??''))))return {path:'/platform/tidcs-attachment-selection/'+id+'/'+job,json:false};
 }
 if(kind!=='jobs'||!handle.test(id??''))return null;const base='/platform/tidcs-attachments/'+id;
 if(p.length===2&&method==='POST')return {path:base,json:true};
 if(!uuid.test(job??''))return null;
 if(p.length===3&&method==='GET')return {path:base+'/'+job,json:false};
 if(p.length===4&&method==='POST'&&['cancel','retry','recover'].includes(command??''))return {path:base+'/'+job+'/'+command,json:false};
 return null;
}
