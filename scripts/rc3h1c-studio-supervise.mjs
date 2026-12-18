/** Independent supervisor: a zero exit without complete evidence is still a failure. */
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {realpath} from 'node:fs/promises';
import {basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {trace,traceFile,verifyFinished} from './rc3h1c-studio-trace.mjs';
import {assertNoNativeResidue} from './restore-rc3h1c-native-overlay.mjs';
import {verifyH1B} from './prepare-rc3h1b.mjs';
try{
 const root=await realpath(process.argv[2]);assert.equal(basename(root).toLowerCase(),'tidcs-host-rc3');assert.equal(process.env.TIDCS_ALLOW_H1C_STUDIO_REHEARSAL,'yes');const runId=randomBytes(16).toString('hex');console.log('H1C TRACE: '+traceFile(root,runId));
 const worker=spawn(process.execPath,[fileURLToPath(new URL('./rc3h1c-studio-host-check.mjs',import.meta.url)),root],{env:{...process.env,TIDCS_H1C_RUN_ID:runId},stdio:'inherit',windowsHide:true});
 const {code,signal}=await new Promise((resolve,reject)=>{worker.once('error',reject);worker.once('exit',(code,signal)=>resolve({code,signal}));});trace(root,runId,'worker-exit',{code,signal});console.log('H1C WORKER EXIT: '+JSON.stringify({code,signal}));
 const file=await verifyFinished(root,runId);await assertNoNativeResidue(root);await verifyH1B(root);console.log('PASS: supervised native acceptance and clean host: '+file);
}catch(e){console.error('H1C SUPERVISOR BLOCKED: '+String(e.message).split(/\r?\n/)[0].slice(0,200));process.exitCode=1;}
