const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
export function copyTarget(method:string,parts:readonly string[]|undefined,search:string):string|null {
 if(search)return null;const p=parts??[],base='/platform/tidcs-copy-review';
 if(!p.length&&['GET','POST'].includes(method))return base;
 if(!p[0]||!uuid.test(p[0]))return null;
 if(p.length===1&&method==='GET')return base+'/'+p[0];
 if(p.length===2&&((p[1]==='review'&&method==='POST')||(p[1]==='handoff'&&method==='GET')))return base+'/'+p[0]+'/'+p[1];
 return null;
}
