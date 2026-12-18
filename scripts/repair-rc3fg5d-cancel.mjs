/** Repair only the two web gateway files in the accepted isolated host overlay. */
import assert from 'node:assert/strict';
import {readFile,writeFile,realpath} from 'node:fs/promises';
import {join,basename,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,sha,inside} from './prepare-rc3c23.mjs';
import {manifest,verify5D} from './prepare-rc3fg5d.mjs';
const dir='apps/web/src/app/platform/network-moderation/publishing/tidcs/attachments-api/[[...parts]]/';
const pins={
 'route.ts':['d5e9c79f5eddfd628bb2c57d12fd0e2a0aa93a6e1b0902d6c56546b27751cc30','1881edb81a5b646bd6defe6f8a4dd890e8ef629d96806a4604019b23c49ce0fd'],
 'gateway-policy.ts':['d965ddd130fa35131fa67a4aa505e2eb8ea0f8d0973ad28ba0cc2ec0625f613d','6be531588f6093c060d9a06e26bbde836aa8ff862c75edea14ffb9189b903449']
};
export async function repair(host){
 const root=await realpath(host);assert.equal(basename(root).toLowerCase(),'tidcs-host-rc3');
 const raw=await read(root,manifest),m=JSON.parse(raw);const files=[];
 for(const [name,[oldHash,newHash]] of Object.entries(pins)){
  const path=dir+name,old=await readFile(new URL('../integration/host-attachment-library/pre-cancel-fix/'+name,import.meta.url)),next=await readFile(new URL('../integration/host-attachment-library/'+name,import.meta.url));
  assert.equal(sha(old),oldHash);assert.equal(sha(next),newHash);const row=m.files.find(x=>x.path===path);assert.ok(row);const actual=await read(root,path);assert.equal(sha(actual),row.sha256,'Gateway manifest mismatch');assert.ok([oldHash,newHash].includes(row.sha256),'Unexpected gateway hash');
  const dest=await realpath(join(root,path));assert.ok(inside(root,dest));files.push({row,oldHash,newHash,next,actual,dest});
 }
 if(files.every(f=>f.row.sha256===f.newHash)){await verify5D(root);console.log('PASS: existing cancellation gateway repair and complete overlay verified');return;}
 assert.ok(files.every(f=>f.row.sha256===f.oldHash),'Mixed repair state refused');await verify5D(root,{legacyGateway:true});
 const dest=await realpath(join(root,manifest));assert.ok(inside(root,dest));const written=[];
 try{for(const f of files){written.push(f);await writeFile(f.dest,f.next);f.row.sha256=f.newHash;}await writeFile(dest,JSON.stringify(m,null,2));await verify5D(root);}
 catch(e){for(const f of written.reverse())await writeFile(f.dest,f.actual);await writeFile(dest,raw);throw e;}
 console.log('PASS: original gateway verified; two repaired gateway files and complete updated overlay verified');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{assert.equal(process.argv.length,3);await repair(process.argv[2]);}catch(e){console.error('FG5D cancellation repair blocked:',e.message);process.exitCode=1;}}
