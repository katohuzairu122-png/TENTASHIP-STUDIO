/** Repair only the existing isolated RC2 host. No install, database or network operations. */
import assert from 'node:assert/strict';
import {readFile,writeFile,realpath} from 'node:fs/promises';
import {basename,join,relative,isAbsolute} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {configPath,scopeStudioHeaders} from './rc2-csp.mjs';
import {baseline} from './prepare-host-draft.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const norm=x=>x.replaceAll('\r\n','\n');
try{
 assert.equal(process.argv.length,4,'Usage: node scripts/repair-rc2-csp.mjs RC2_HOST CLEAN_BASELINE');
 const root=await realpath(process.argv[2]),source=await realpath(process.argv[3]);
 assert.equal(basename(root).toLowerCase(),'tidcs-host-rc2');assert.notEqual(root,source);
 const git=(...args)=>execFileSync('git',['-C',source,...args],{encoding:'utf8'});
 assert.equal(git('rev-parse','HEAD').trim(),baseline);assert.equal(git('status','--porcelain').trim(),'');
 const file=join(root,'TIDCS-RC2-OVERLAY.json');const receipt=JSON.parse(await readFile(file,'utf8'));
 assert.equal(receipt.baseline,baseline);assert.equal(receipt.mode,'LOCAL_FULL_STUDIO_OVERLAY');assert.equal(receipt.publicationBlocked,true);assert.equal(receipt.releaseReady,false);
 const allowed=new Set(['publishing-workspace.tsx','page.tsx','tidcs-draft-handoff.ts','tidcs/page.tsx','tidcs/studio/[[...asset]]/route.ts','tidcs/studio/[[...asset]]/studio-bundle.ts','tidcs/studio/[[...asset]]/studio-response.ts'].map(x=>'apps/web/src/app/platform/network-moderation/publishing/'+x));
 for(const f of receipt.files.filter(x=>x.path!==configPath)){assert.ok(allowed.delete(f.path),'Unknown or duplicate overlay path');const p=await realpath(join(root,f.path));const rel=relative(root,p);assert.ok(!rel.startsWith('..')&&!isAbsolute(rel));assert.equal(sha(await readFile(p)),f.resultSha256,'Overlay drift: '+f.path);}
 assert.equal(allowed.size,0);assert.ok([7,8].includes(receipt.files.length));
 const config=await realpath(join(root,configPath));const rel=relative(root,config);assert.ok(!rel.startsWith('..')&&!isAbsolute(rel));
 const original=git('show',baseline+':'+configPath),before=await readFile(config,'utf8'),after=scopeStudioHeaders(original);
 assert.ok(norm(before)===norm(original)||norm(before)===after,'Unexpected host config drift');
 const entry={path:configPath,sourceSha256:sha(original),resultSha256:sha(after)};
 if(!receipt.files.some(x=>x.path===configPath))receipt.files.push(entry);else assert.equal(receipt.files.find(x=>x.path===configPath).resultSha256,entry.resultSha256);
 await writeFile(config,after);await writeFile(file,JSON.stringify(receipt,null,2));
 console.log(JSON.stringify({status:'PATCH_APPLIED',scope:'studio route only',files:receipt.files.length,configSha256:entry.resultSha256,publicationBlocked:true,releaseReady:false},null,2));
}catch(e){console.error('Repair blocked: '+e.message);process.exitCode=1;}
