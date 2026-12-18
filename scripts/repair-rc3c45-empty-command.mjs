/** Local-only repair of the already-installed RC3C45 asset gateway. */
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,realpath,lstat} from 'node:fs/promises';
import {join,dirname,basename} from 'node:path';
import {verify45} from './prepare-rc3c45.mjs';
import {sha,read,inside} from './prepare-rc3c23.mjs';
const root=await realpath(process.argv[2]??'');
assert.equal(process.argv.length,3,'Usage: repair-rc3c45-empty-command.mjs RC3_HOST');
assert.equal(basename(root).toLowerCase(),'tidcs-host-rc3');
const pkg=await realpath(new URL('../',import.meta.url));
const manifestPath='TIDCS-RC3C45-OVERLAY.json';
const originalManifest=await read(root,manifestPath);
const m=await verify45(root);
assert.equal(m.version,'1.0.0-rc.3-c.4-5');assert.equal(m.files.length,27);assert.equal(m.browserAssets,40);assert.equal(m.publicationBlocked,true);assert.equal(m.releaseReady,false);
const dir='apps/web/src/app/platform/network-moderation/publishing/tidcs/assets-api/[[...parts]]/';
const specs=[
 {base:root,path:dir+'route.ts',source:'route.ts',old:'eb77e1b0f4421b69214a1ee0d10245b654c1dc313e7622c2bb270fb61ba1404e',next:'ae1d0a8f3a7d5866ca5a996551eccaf80dbe10e20e1e6dc91a1c4b76648ccef0',host:true},
 {base:root,path:dir+'gateway-policy.ts',source:'gateway-policy.ts',old:'a27e2eff59f1d3014f0cf24c171d70e86bcc18059557e84aea8406497dfef52d',next:'ae9155a11a4e2af1fdb9eb4398bd75b885d7594c8831d2e5739ac3a2469f8470',host:true},
 {base:pkg,path:'scripts/tidcs-rc3c45-browser.mjs',source:'tidcs-rc3c45-browser.mjs',old:'ffd38f758fe9e7198489a4965d7f1962eaa0ea6758288b230ab9a8315c6d7c2f',next:'4e7a53062b99fdc4c4b291c464513cadee86bde58995a18945841b2341fd0f57',host:false},
];
for(const spec of specs){
 spec.target=join(spec.base,spec.path);assert.ok((await lstat(spec.target)).isFile());assert.ok(inside(spec.base,await realpath(spec.target)));
 spec.before=await read(spec.base,spec.path);spec.hash=sha(spec.before);assert.ok([spec.old,spec.next].includes(spec.hash),'Unexpected source drift: '+spec.path);
 spec.after=await read(pkg,'integration/rc3c45-bodyfix/'+spec.source);assert.equal(sha(spec.after),spec.next,'Patch source integrity failure: '+spec.source);
 if(spec.host){spec.entry=m.files.find(x=>x.path===spec.path);assert.equal(spec.entry?.sha256,spec.hash);}
}
if(specs.every(s=>s.hash===s.next)){console.log('PASS: empty-command repair already installed; complete overlay verified.');process.exit(0);}
assert.ok(specs.every(s=>s.hash===s.old),'Mixed repair state; inspect preserved originals before retrying.');
const backup=join(root,'TIDCS-RC3C45-EMPTY-COMMAND-PRESERVED');await mkdir(backup);
await writeFile(join(backup,manifestPath),originalManifest,{flag:'wx'});
for(const spec of specs){const dest=join(backup,spec.host?'host':'package',spec.path);await mkdir(dirname(dest),{recursive:true});await writeFile(dest,spec.before,{flag:'wx'});assert.equal(sha(await readFile(dest)),spec.old);}
const changed=[];let manifestWritten=false;
try{
 for(const spec of specs){changed.push(spec);await writeFile(spec.target,spec.after);if(spec.host)spec.entry.sha256=spec.next;}
 manifestWritten=true;await writeFile(join(root,manifestPath),JSON.stringify(m,null,2));await verify45(root);
 for(const spec of specs)assert.equal(sha(await read(spec.base,spec.path)),spec.next);
}catch(e){for(const s of changed)await writeFile(s.target,s.before);if(manifestWritten)await writeFile(join(root,manifestPath),originalManifest);throw e;}
const result={status:'PATCH_APPLIED',scope:'LOCAL_EMPTY_COMMAND_GATEWAY_REPAIR',verifiedFiles:m.files.length,migrationSha256:m.migrationSha256,publicationBlocked:true,releaseReady:false,backup,files:specs.map(s=>({path:s.path,old:s.old,sha256:s.next}))};
await writeFile(join(backup,'repair-receipt.json'),JSON.stringify(result,null,2),{flag:'wx'});
console.log(JSON.stringify(result,null,2));
