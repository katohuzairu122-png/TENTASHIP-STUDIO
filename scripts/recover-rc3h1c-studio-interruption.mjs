/** Read-only Windows process inventory before restoring exact known retained files. */
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {realpath} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {recoverNativeOverlay,assertNoNativeResidue} from './restore-rc3h1c-native-overlay.mjs';
import {restoreRetainedBuild} from './restore-rc3h1c-studio-build.mjs';
import {verifyH1B} from './prepare-rc3h1b.mjs';
export function relevantProcesses(rows,self){assert.ok(Array.isArray(rows));return rows.filter(r=>{assert.ok(Number.isInteger(r.pid)&&r.pid>0);assert.ok(typeof r.name==='string');return r.pid!==self&&/^(?:node|workerd)(?:\.exe)?$/i.test(r.name)&&(!r.command||/tidcs|next[\\/]|next-server|next\s+(?:start|dev|build)|workerd/i.test(r.command+' '+r.name));}).map(({pid,name})=>({pid,name}));}
export function stoppedWindowsHost({platform=process.platform,run=spawnSync,self=process.pid}={}){
 assert.equal(platform,'win32','This recovery is restricted to the Windows rehearsal host');
 const ps=`$ErrorActionPreference='Stop'; $rows=@(Get-CimInstance Win32_Process -Filter "Name='node.exe' OR Name='workerd.exe'" | ForEach-Object { [pscustomobject]@{pid=[int]$_.ProcessId; name=[string]$_.Name; command=[string]$_.CommandLine} }); ConvertTo-Json -InputObject $rows -Compress`;
 const r=run('powershell.exe',['-NoProfile','-NonInteractive','-Command',ps],{encoding:'utf8',windowsHide:true,timeout:20000,maxBuffer:4*1024*1024});assert.equal(r.status,0,'Windows process inspection failed; no recovery performed');let rows;try{rows=JSON.parse(r.stdout.trim().replace(/^\uFEFF/,''));}catch{throw Error('Windows process inventory could not be parsed; no recovery performed');}const blockers=relevantProcesses(rows,self);assert.equal(blockers.length,0,'Stop previous isolated Node/Next/workerd processes before recovery. Blocking process IDs: '+blockers.map(x=>x.pid).join(', '));return true;
}
export async function recoverStoppedHost(host){const root=await realpath(host);assert.equal(basename(root).toLowerCase(),'tidcs-host-rc3');stoppedWindowsHost();const source=await recoverNativeOverlay(root);console.log('PASS: exact accepted source recovered '+JSON.stringify(source));stoppedWindowsHost();const web=await realpath(join(root,'apps/web'));assert.equal(web,join(root,'apps/web'));const build=await restoreRetainedBuild(web,56819);console.log('PASS: previous build recovery '+JSON.stringify(build));await assertNoNativeResidue(root);await verifyH1B(root);console.log('PASS: original source and build verified; previous DB and private fixtures untouched');}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{assert.equal(process.argv.length,4);assert.equal(process.argv[3],'--restore-stopped-isolated-host');await recoverStoppedHost(process.argv[2]);}catch(e){console.error('H1C INTERRUPTED HOST RECOVERY BLOCKED: '+String(e.message).split(/\r?\n/)[0]);process.exitCode=1;}}
