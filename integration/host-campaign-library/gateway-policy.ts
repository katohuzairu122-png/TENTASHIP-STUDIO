/** Exact local campaign routes only. No execute, approve or publication target. */
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
export function campaignTarget(method:string,parts:readonly string[]|undefined,search:string):string|null {
 if(search)return null;const p=parts??[],base='/platform/tidcs-campaigns';
 if(!p.length&&['GET','POST'].includes(method))return base;
 if(p.length===1&&p[0]==='catalogue'&&method==='GET')return base+'/catalogue';
 if(!p[0]||!uuid.test(p[0]))return null;
 if(p.length===1&&['GET','PATCH'].includes(method))return base+'/'+p[0];
 if(p.length===2&&p[1]==='revisions'&&method==='GET')return base+'/'+p[0]+'/revisions';
 return null;
}
