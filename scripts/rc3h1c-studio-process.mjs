/** Rehearsal-only process lifecycle. Never kill a process discovered by name or port. */
import {spawnSync} from 'node:child_process';
import {createServer} from 'node:net';
import {join} from 'node:path';
import {setTimeout as sleep} from 'node:timers/promises';
export function hasExited(child){return child.exitCode!=null||child.signalCode!=null;}
export async function portFree(port){
 if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid rehearsal port');
 const server=createServer();
 return new Promise((resolve,reject)=>{server.once('error',e=>{if(['EADDRINUSE','EACCES'].includes(e.code))resolve(false);else reject(e);});server.listen({host:'127.0.0.1',port,exclusive:true},()=>server.close(e=>e?reject(e):resolve(true)));});
}
export async function stopOwnedNext(child,port,{platform=process.platform,run=spawnSync,free=portFree,wait=sleep,attempts=40}={}){
 if(child&&!hasExited(child)){
  if(!Number.isInteger(child.pid)||child.pid<1)throw Error('Next process identity unavailable; build backup retained');
  if(platform==='win32'){
   const root=process.env.SystemRoot||process.env.SYSTEMROOT||process.env.WINDIR;
   // taskkill applies to this runner's exact child tree, not all node.exe processes.
   const result=run(root?join(root,'System32','taskkill.exe'):'taskkill.exe',['/PID',String(child.pid),'/T','/F'],{stdio:'ignore',windowsHide:true,timeout:15000});
   if(result.status!==0&&!hasExited(child))child.kill('SIGTERM');
  }else child.kill('SIGTERM');
 }
 for(let i=0;i<attempts;i++){
  if((!child||hasExited(child))&&await free(port))return;
  if(i===Math.floor(attempts/2)&&child&&!hasExited(child))child.kill('SIGKILL');
  await wait(250);
 }
 throw Error('Owned Next process or rehearsal port still active; build backup retained');
}
export function browserFailure(error,stage){
 const msg=String(error?.message??'Unknown error');
 // Do not emit arbitrary Playwright call logs, DOM contents, tokens, or form values.
 const first=msg.split(/\r?\n/)[0].replace(/postgres(?:ql)?:\/\/\S+|Bearer\s+\S+/gi,'[redacted]').slice(0,200);
 const locator=msg.match(/Locator:\s+locator\(['"](#[a-zA-Z0-9-]+)['"]\)/)?.[1];
 const frame=String(error?.stack??'').match(/(rc3h1(?:b-browser-journey|c-studio-browser)\.mjs):(\d+):(\d+)/);
 return {stage,kind:String(error?.name??'Error').slice(0,50),message:first,...(locator?{locator}:{}),...(frame?{frame:frame[1]+':'+frame[2]+':'+frame[3]}:{})};
}
