import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createServer} from 'node:net';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {hasExited,stopOwnedNext,portFree,browserFailure} from '../scripts/rc3h1c-studio-process.mjs';
import {restoreRetainedBuild} from '../scripts/restore-rc3h1c-studio-build.mjs';
test('signal termination counts as exit; shutdown does not kill an already exited child',async()=>{const child={exitCode:null,signalCode:'SIGTERM',kill(){assert.fail('already exited');}};assert.ok(hasExited(child));await stopOwnedNext(child,45678,{free:async()=>true});});
test('Windows shutdown targets only exact child PID and requires listener to close',async()=>{const calls=[],child={pid:12345,exitCode:null,signalCode:null,kill(){assert.fail('taskkill succeeded');}};let probes=0;await stopOwnedNext(child,45678,{platform:'win32',run:(file,args)=>{calls.push([file,args]);child.signalCode='SIGTERM';return {status:0};},free:async()=>++probes===2,wait:async()=>{}});assert.deepEqual(calls[0][1],['/PID','12345','/T','/F']);assert.equal(calls.length,1);await assert.rejects(stopOwnedNext(child,45678,{free:async()=>false,wait:async()=>{},attempts:2}),/backup retained/);});
test('real child HTTP-equivalent listener stops and loopback port is free',async()=>{
 // A stdout data event is not a message boundary. Windows can split or coalesce
 // chunks (and test-runner output may precede them). Use a typed IPC handshake.
 const program=`const server=require('node:net').createServer();
 process.stdout.write('startup diagnostic, not a port\\n');
 server.listen(0,'127.0.0.1',()=>process.send({kind:'tidcs-loopback-ready',port:server.address().port}));`;
 const env={...process.env};delete env.NODE_TEST_CONTEXT;delete env.NODE_OPTIONS;
 const child=spawn(process.execPath,['-e',program],{env,stdio:['ignore','ignore','inherit','ipc'],windowsHide:true});
 try{
  const [ready]=await once(child,'message',{signal:AbortSignal.timeout(15000)});
  assert.equal(ready?.kind,'tidcs-loopback-ready','Unexpected child readiness message');
  const port=ready.port;
  assert.ok(Number.isInteger(port)&&port>=1024&&port<=65535,'Child did not report a valid ephemeral loopback port');
  assert.equal(await portFree(port),false,'Child must own an active listener before shutdown');
  await stopOwnedNext(child,port);
  assert.ok(hasExited(child));
  assert.equal(await portFree(port),true,'Exact listener must be released after shutdown');
 }finally{
  if(!hasExited(child)){
   const exited=once(child,'exit',{signal:AbortSignal.timeout(10000)});
   child.kill('SIGKILL');await exited;
  }
 }
});
test('port probe retains strict integer and range checks',async()=>{
 for(const port of [undefined,null,NaN,0,1023,65536,45678.5,'45678'])await assert.rejects(portFree(port),/Invalid rehearsal port/);
});
test('recovery retains both builds and refuses an active port',async()=>{const web=await mkdtemp(join(tmpdir(),'h1c-recovery-'));try{for(const [dir,text] of [['.next','candidate'],['.next-tidcs-h1c-restore','original']]){await mkdir(join(web,dir));await writeFile(join(web,dir,'identity'),text);}await assert.rejects(restoreRetainedBuild(web,45678,{free:async()=>false}),/occupied/);assert.equal(await readFile(join(web,'.next','identity'),'utf8'),'candidate');const r=await restoreRetainedBuild(web,45678,{free:async()=>true,stamp:()=>123});assert.equal(await readFile(join(web,'.next','identity'),'utf8'),'original');assert.equal(await readFile(join(r.preserved,'identity'),'utf8'),'candidate');assert.deepEqual(await restoreRetainedBuild(web,45678,{free:async()=>true}),{restored:false});}finally{await rm(web,{recursive:true,force:true});}});
test('primary error diagnostics retain stage and locator, not arbitrary form values or secrets',()=>{const err=Error('expect(locator).toHaveValue(expected) failed\nLocator: locator(\'#speed\')\nReceived: secret-data');assert.deepEqual(browserFailure(err,'H1B journey'),{stage:'H1B journey',kind:'Error',message:'expect(locator).toHaveValue(expected) failed',locator:'#speed'});assert.equal(browserFailure(Error('postgresql://private'), 'test').message,'[redacted]');});
