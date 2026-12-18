/** Generate a closed, inert client bundle from the existing studio. No server or database code in assets. */
import {readFile,readdir} from 'node:fs/promises';
import {join,posix} from 'node:path';
import {fileURLToPath} from 'node:url';
export const studioPath='/platform/network-moderation/publishing/tidcs/studio';
export const studioRoute='apps/web/src/app/platform/network-moderation/publishing/tidcs/studio/[[...asset]]/route.ts';
export const bundlePath=studioRoute.replace(/route\.ts$/,'studio-bundle.ts');
const root=fileURLToPath(new URL('../',import.meta.url));
const mime={mjs:'text/javascript; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml',png:'image/png'};
// Explicit client entrypoints plus their transitive ES module dependencies. No persistence adapters.
const allowedDist=/^dist\/(?:01-identity|02-catalogue|03-design|04-policy|05-campaign|06-destinations|11-production|12-education|13-intelligence)\/[\w-]+\.js$|^dist\/09-integration\/draft-handoff\.js$/;
const allowedPreview=/^preview\/(?:[\w-]+\.(?:mjs|css)|brand\/[\w-]+\.(?:svg|png)|vendor\/[\w./-]+\.(?:mjs|js))$/;
export const allowedAsset=key=>!key.split('/').some(x=>x==='..'||x==='.'||!x)&&(allowedDist.test(key)||(allowedPreview.test(key)&&key!=='preview/server.mjs'));
export async function buildStudio(source=root){
 const assets={};const pending=['preview/app.mjs','preview/style.css'];
 for(const name of await readdir(join(source,'preview/brand')))pending.push('preview/brand/'+name);
 while(pending.length){
  const key=pending.shift();if(Object.hasOwn(assets,key))continue;
  if(!allowedAsset(key))throw Error('Unexpected browser dependency: '+key);
  const type=mime[key.split('.').at(-1)];if(!type)throw Error('Unknown MIME');
  let bytes=await readFile(join(source,key));
  if(/\.(?:mjs|js|css)$/.test(key)){
   let text=bytes.toString('utf8');
   for(const match of text.matchAll(/(?:\bfrom\s*|\bimport\s*)['"]([^'"]+)['"]/g)){
    const value=match[1];if(!value.startsWith('.')&&!value.startsWith('/'))throw Error('Unexpected external import: '+value);
    pending.push(value.startsWith('/')?value.slice(1):posix.normalize(posix.join(posix.dirname(key),value)));
   }
   text=text.replace(/(['"`])\/(preview|dist)\//g,(_m,q,dir)=>q+studioPath+'/'+dir+'/');
   bytes=Buffer.from(text);
  }
  assets[key]={type,data:bytes.toString('base64')};
 }
 let html=await readFile(join(source,'preview/index.html'),'utf8');
 html=html.replace('<html lang="en">','<html lang="en" data-tidcs-scope="__TIDCS_ACTOR_SCOPE__">').replaceAll('/preview/',studioPath+'/preview/');
 html=html.replace('<div class="top-actions">','<div class="top-actions"><a class="host-return" href="/platform/network-moderation/publishing/tidcs">Return to Publisher</a>');
 html=html.replace('Institutional design studio · v1.0.0-RC2','Institutional design studio · v1.0.0-RC2 · local host concepts');
 const style=assets['preview/style.css'];style.data=Buffer.from(Buffer.from(style.data,'base64').toString()+'\n.host-return{color:#eef7fb;font-size:12px;text-decoration:underline;white-space:nowrap}\n').toString('base64');
 if(html.split('__TIDCS_ACTOR_SCOPE__').length!==2||!html.includes('host-return'))throw Error('Host HTML anchor changed');
 return {html,assets,notice:await readFile(join(source,'preview/vendor/qr/NOTICE.txt'),'utf8')};
}
export function bundleSource({html,assets,notice}){return '/* '+notice.replaceAll('*/','* /')+' */\n// Generated from the existing TIDCS browser runtime. Static code only.\nexport const studioHtml = '+JSON.stringify(html)+';\nexport const studioAssets: Readonly<Record<string,{type:string;data:string}>> = '+JSON.stringify(assets)+';\n';}
export function linkStudio(page){const anchor='        <Link className="underline" href={`${moderationPath}/publishing?tab=drafts`}>Open official draft composer</Link>';if(page.split(anchor).length!==2)throw Error('Institutional entry anchor mismatch');return page.replace(anchor,`        {process.env.TIDCS_STUDIO_WEB_ENABLED === 'true' && <p><a className="underline" href={\`\${moderationPath}/publishing/tidcs/studio\`}>Open full institutional studio (local rehearsal)</a></p>}
        <p>Studio projects remain on this browser, separated by account namespace. Use portable backup to transfer earlier local projects. No server-side project persistence or publication is enabled.</p>
${anchor}`);}
