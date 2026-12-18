/** Read-only host source reconciliation. Generates an overlay outside the host; never writes host files. */
import {readFile,mkdir,writeFile,realpath} from 'node:fs/promises';
import {resolve,join,relative,isAbsolute,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
export const baseline='050d269a414fd70acb62f992273234fe847c555b';
export const composerPath='apps/web/src/app/platform/network-moderation/publishing/publishing-workspace.tsx';
export const publisherPagePath='apps/web/src/app/platform/network-moderation/publishing/page.tsx';
export const institutionalPagePath='apps/web/src/app/platform/network-moderation/publishing/tidcs/page.tsx';
export const contractPath='apps/web/src/app/platform/network-moderation/publishing/tidcs-draft-handoff.ts';
const base=fileURLToPath(new URL('../integration/host-draft/',import.meta.url));
function replaceOnce(source,anchor,value){if(source.split(anchor).length!==2)throw Error('HOST_ANCHOR_MISMATCH');return source.replace(anchor,value);}
export function integrateComposer(source,fragment){
 if(source.includes('tidcs-draft-handoff')||source.includes('tidcs-draft-import'))throw Error('ALREADY_INTEGRATED');
 source=replaceOnce(source,"import { MediaPreflightPanel } from './media-preflight-panel';", "import { MediaPreflightPanel } from './media-preflight-panel';\nimport { parseDraftHandoff } from './tidcs-draft-handoff';");
 source=replaceOnce(source,"  const [locale, setLocale] = useState(initial?.locale ?? 'en');", "  const [locale, setLocale] = useState(initial?.locale ?? 'en');\n  const [tidcsNotice, setTidcsNotice] = useState('');");
 return replaceOnce(source,'      <form action={act} className="space-y-4" noValidate>',fragment.trimEnd()+'\n      <form action={act} className="space-y-4" noValidate>');
}
export function integrateHostComposer(source,fragment){
 let next=integrateComposer(source,fragment);
 next=replaceOnce(next,'export interface PublishingCapabilities { canPublish:', 'export interface PublishingCapabilities { tidcsHandoffEnabled?: boolean; canPublish:');
 next=replaceOnce(next,"  const [tidcsNotice, setTidcsNotice] = useState('');", "  const [tidcsNotice, setTidcsNotice] = useState('');\n  const [tidcsImporting, setTidcsImporting] = useState(false);\n  const tidcsImportLock = useRef(false);");
 return replaceOnce(next,'<form action={act} className="space-y-4" noValidate>','<form action={act} className="space-y-4" noValidate onSubmit={(event) => { if (tidcsImportLock.current) event.preventDefault(); }}>');
}
export function integratePublisherPage(source){
 let next=replaceOnce(source,'      <PublishingWorkspace items={items}', '      {access?.permissions.includes(\'network:author\') && process.env.TIDCS_DRAFT_HANDOFF_WEB_ENABLED === \'true\' && (\n        <Link className="ml-4 underline" href={`${moderationPath}/publishing/tidcs`}>Institutional Media — TIDCS</Link>\n      )}\n      <PublishingWorkspace items={items}');
 return replaceOnce(next,'capabilities={{ canPublish:', "capabilities={{ tidcsHandoffEnabled: process.env.TIDCS_DRAFT_HANDOFF_WEB_ENABLED === 'true' && !!access?.permissions.includes('network:author'), canPublish:");
}
const inside=(root,p)=>{const rel=relative(root,p);return rel===''||(!rel.startsWith('..')&&!isAbsolute(rel));};
const hash=s=>createHash('sha256').update(s).digest('hex');
export async function prepare(host,out){
 host=await realpath(host);out=resolve(out);if(inside(host,out)||inside(out,host))throw Error('Output must be separate from host');
 // Check nearest existing ancestor (including symlinks) before creating anything.
 let parent=dirname(out);for(;;){try{const actual=await realpath(parent);if(inside(host,actual))throw Error('Output resolves inside host');break;}catch(e){if(e.code!=='ENOENT')throw e;const next=dirname(parent);if(next===parent)throw e;parent=next;}}
 const head=execFileSync('git',['-C',host,'rev-parse','HEAD'],{encoding:'utf8'}).trim();if(head!==baseline)throw Error('Host revision changed; reconcile before overlay');
 const files=[];
 const checked=async(p)=>{const source=await readFile(join(host,p),'utf8');const committed=execFileSync('git',['-C',host,'show',`HEAD:${p}`],{encoding:'utf8'});if(source.replaceAll('\r\n','\n')!==committed.replaceAll('\r\n','\n'))throw Error(`Host file has local edits: ${p}`);return source.replaceAll('\r\n','\n');};
 const source=await checked(composerPath);const publisher=await checked(publisherPagePath);
 const fragment=await readFile(join(base,'import-fragment.txt'),'utf8');const contract=await readFile(join(base,'tidcs-draft-handoff.ts'),'utf8');const institutional=await readFile(join(base,'institutional-media.page.tsx'),'utf8');
 for(const [path,original,data] of [[composerPath,source,integrateHostComposer(source,fragment)],[publisherPagePath,publisher,integratePublisherPage(publisher)],[contractPath,null,contract],[institutionalPagePath,null,institutional]]){
  if(original===null){try{await realpath(join(host,path));throw Error(`Host path already exists: ${path}`);}catch(e){if(e.code!=='ENOENT')throw e;}}
  files.push({path,original,data});
 }
 await mkdir(out,{recursive:false});for(const {path,data} of files){await mkdir(dirname(join(out,path)),{recursive:true});await writeFile(join(out,path),data,{flag:'wx'});}
 const manifest={baseline,mode:'LOCAL_OVERLAY_ONLY',publicationBlocked:true,featureFlag:'TIDCS_DRAFT_HANDOFF_WEB_ENABLED',files:files.map(({path,original,data})=>({path,...(original!==null?{sourceSha256:hash(original)}:{}),resultSha256:hash(data)}))};await writeFile(join(out,'TIDCS-OVERLAY.json'),JSON.stringify(manifest,null,2),{flag:'wx'});return manifest;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{if(process.argv.length!==4)throw Error('Usage: node scripts/prepare-host-draft.mjs HOST_CHECKOUT NEW_OVERLAY_DIRECTORY');console.log(JSON.stringify(await prepare(process.argv[2],process.argv[3]),null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
