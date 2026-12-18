/** RC2 server-side document and immutable asset boundary. No publishing operations. */
export interface StudioFile { type:string; data:string }
export interface StudioBundle { html:string; assets:Readonly<Record<string,StudioFile>> }
export const studioHeaders = Object.freeze({
  'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff', 'X-Frame-Options':'DENY', 'Referrer-Policy':'no-referrer',
  'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob: data:; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
});
export const studioUnavailable=(status=404)=>new Response('Not available.',{status,headers:studioHeaders});
export async function serveStudio(request:Request, asset:readonly string[]|undefined, enabled:boolean, bundle:StudioBundle, resolveAuthor:()=>Promise<string|null>):Promise<Response>{
 if(enabled!==true||! /^(?:localhost|127\.0\.0\.1)(?::[0-9]{1,5})?$/.test(request.headers.get('host')??''))return studioUnavailable();
 if(request.method!=='GET'&&request.method!=='HEAD')return studioUnavailable(405);
 if(asset?.length){
  const key=asset.join('/');if(!Object.hasOwn(bundle.assets,key))return studioUnavailable();
  const file=bundle.assets[key]!;const bytes=Uint8Array.from(atob(file.data),ch=>ch.charCodeAt(0));
  return new Response(request.method==='HEAD'?null:bytes.buffer,{headers:{...studioHeaders,'Content-Type':file.type}});
 }
 const id=await resolveAuthor();if(!id||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))return studioUnavailable();
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('tidcs-host-v1:'+id.toLowerCase()));
 const scope=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
 return new Response(request.method==='HEAD'?null:bundle.html.replace('__TIDCS_ACTOR_SCOPE__',scope),{headers:{...studioHeaders,'Content-Type':'text/html; charset=utf-8'}});
}
