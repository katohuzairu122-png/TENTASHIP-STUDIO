import assert from 'node:assert/strict';
import {readFile,lstat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url),m=JSON.parse(await readFile(new URL('RC3H1C-MANIFEST.json',root),'utf8'));assert.equal(m.status,'CANDIDATE');assert.equal(m.publicationBlocked,true);assert.equal(m.releaseReady,false);for(const [path,hash] of Object.entries(m.files)){assert.match(path,/^[\w./-]+$/);assert.ok(!path.startsWith('/')&&!path.split('/').includes('..'));const file=new URL(path,root);assert.ok((await lstat(file)).isFile());assert.equal(createHash('sha256').update(await readFile(file)).digest('hex'),hash,'Package drift: '+path);}console.log('PASS: RC3H1C package file hashes ('+Object.keys(m.files).length+' files)');
