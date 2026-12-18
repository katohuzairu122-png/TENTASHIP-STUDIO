import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {sha,verifyTracked,verifyBuild} from './verify.mjs';
function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'tidcs-mig07-'));t.after(()=>rmSync(root,{recursive:true,force:true}));
 const git=(...a)=>execFileSync('git',a,{cwd:root,stdio:'pipe'});
 git('init','-q');git('config','core.autocrlf','false');
 const bytes=Buffer.from('test\n');writeFileSync(join(root,'source.txt'),bytes);git('add','source.txt');
 return {root,git,expected:{'source.txt':{mode:'100644',sha256:sha(bytes)}}};
}
test('tracked exact bytes pass independent of Git metadata',t=>{const f=fixture(t);assert.equal(verifyTracked(f.root,f.expected),1);});
test('unstaged worktree drift rejected',t=>{const f=fixture(t);writeFileSync(join(f.root,'source.txt'),'drift');assert.throws(()=>verifyTracked(f.root,f.expected),/WORKTREE_INDEX_DRIFT/);});
test('staged changed bytes rejected',t=>{const f=fixture(t);writeFileSync(join(f.root,'source.txt'),'drift');f.git('add','source.txt');assert.throws(()=>verifyTracked(f.root,f.expected),/TRACKED_BYTES_DRIFT/);});
test('extra tracked source rejected',t=>{const f=fixture(t);writeFileSync(join(f.root,'new.txt'),'new');f.git('add','new.txt');assert.throws(()=>verifyTracked(f.root,f.expected),/TRACKED_INVENTORY_DRIFT/);});
test('untracked source denied; ignored build files allowed',t=>{const f=fixture(t);writeFileSync(join(f.root,'new.txt'),'new');assert.throws(()=>verifyTracked(f.root,f.expected),/UNTRACKED_SOURCE/);rmSync(join(f.root,'new.txt'));writeFileSync(join(f.root,'.git','info','exclude'),'dist/\n');mkdirSync(join(f.root,'dist'));writeFileSync(join(f.root,'dist','test.js'),'build');assert.equal(verifyTracked(f.root,f.expected),1);});
test('missing index entry rejected',t=>{const f=fixture(t);f.git('rm','--cached','source.txt');assert.throws(()=>verifyTracked(f.root,f.expected),/TRACKED_INVENTORY_DRIFT/);});
test('build verifier refuses missing directory and unbounded exceptions',t=>{const f=fixture(t);assert.throws(()=>verifyBuild(f.root,{},{}));});
