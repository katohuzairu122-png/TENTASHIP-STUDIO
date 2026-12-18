/** Run the existing host migration journal against a fresh dedicated local DB. Never migrate a shared database. */
import assert from 'node:assert/strict';
import {readFile,realpath,readdir,writeFile,access} from 'node:fs/promises';
import {resolve,join,basename,dirname} from 'node:path';
import {createRequire} from 'node:module';
import {spawnSync,execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {baseline} from './prepare-host-draft.mjs';
export function hostRehearsalUrl(value,authorization){
 if(authorization!=='yes')throw Error('Explicit local host rehearsal opt-in required');
 const url=new URL(value??'');if(!['postgres:','postgresql:'].includes(url.protocol)||url.hostname!=='127.0.0.1'||url.port!=='55432'||url.pathname!=='/tidcs_host_rehearsal'||url.username!=='tidcs'||!url.password||url.search||url.hash)throw Error('Use only tidcs@127.0.0.1:55432/tidcs_host_rehearsal, with no connection options');return url;
}
const sha=x=>createHash('sha256').update(x).digest('hex');
async function run(host,source){
 const url=hostRehearsalUrl(process.env.TIDCS_HOST_REHEARSAL_URL,process.env.TIDCS_ALLOW_HOST_DB_REHEARSAL);host=await realpath(host);source=await realpath(source);
 assert.equal(basename(host).toLowerCase(),'tidcs-host-rc2');assert.notEqual(host,source);
 const git=(...args)=>execFileSync('git',['-C',source,...args],{encoding:'utf8',maxBuffer:32*1024*1024});assert.equal(git('rev-parse','HEAD').trim(),baseline);assert.equal(git('status','--porcelain').trim(),'');
 const manifest=JSON.parse(await readFile(join(host,'TIDCS-RC2-OVERLAY.json'),'utf8'));assert.equal(manifest.baseline,baseline);assert.equal(manifest.mode,'LOCAL_FULL_STUDIO_OVERLAY');
 const api=join(host,'apps/api');for(const dir of [host,api])for(const name of ['.env','.env.local','.env.production','.env.production.local']){try{await access(join(dir,name));throw Error('Refusing to run with environment file: '+name);}catch(e){if(e.code!=='ENOENT')throw e;}}
 const journal=JSON.parse(await readFile(join(api,'drizzle/meta/_journal.json'),'utf8'));assert.equal(journal.entries.length,174);assert.equal(journal.entries.at(-1).tag,'0173_gov_eng_support_cases');
 const paths=['apps/api/drizzle.config.ts','apps/api/drizzle/meta/_journal.json',...journal.entries.map(e=>'apps/api/drizzle/'+e.tag+'.sql')];
 const expectedSql=journal.entries.map(e=>e.tag+'.sql').sort();assert.deepEqual((await readdir(join(api,'drizzle'))).filter(x=>x.endsWith('.sql')).sort(),expectedSql);
 const normalize=x=>x.replaceAll('\r\n','\n');for(const p of paths){const committed=git('show',baseline+':'+p);assert.equal(sha(normalize(await readFile(join(host,p),'utf8'))),sha(normalize(committed)),'Host migration drift: '+p);}
 const req=createRequire(join(api,'package.json'));const {Client}=req('pg');const client=new Client({connectionString:url.href});await client.connect();
 try{
 const identity=(await client.query('SELECT current_database() AS db, current_user AS actor')).rows[0];assert.deepEqual(identity,{db:'tidcs_host_rehearsal',actor:'tidcs'});
 const count=(await client.query("SELECT count(*)::int AS n FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname NOT LIKE 'pg_%' AND n.nspname <> 'information_schema'")).rows[0].n;assert.equal(count,0,'Database is not empty; never rerun a partially migrated database');
 const kit=join(api,'node_modules/drizzle-kit');const pkg=JSON.parse(await readFile(join(kit,'package.json'),'utf8'));const bin=typeof pkg.bin==='string'?pkg.bin:pkg.bin['drizzle-kit'];assert.equal(typeof bin,'string');const cli=await realpath(join(kit,bin));
 const env={};for(const [key,value] of Object.entries(process.env))if(/^(PATH|PATHEXT|SYSTEMROOT|WINDIR|SYSTEMDRIVE|COMSPEC|TEMP|TMP|USERPROFILE|HOME|APPDATA|LOCALAPPDATA|HOMEDRIVE|HOMEPATH)$/i.test(key))env[key]=value;env.DATABASE_URL=url.href;
 const result=spawnSync(process.execPath,[cli,'migrate','--config=drizzle.config.ts'],{cwd:api,env,stdio:'inherit',windowsHide:true});assert.equal(result.status,0,'Existing host migration command failed');
 const rows=(await client.query('SELECT hash, created_at FROM drizzle.__drizzle_migrations ORDER BY created_at')).rows;assert.equal(rows.length,journal.entries.length);for(let i=0;i<rows.length;i++){assert.equal(Number(rows[i].created_at),journal.entries[i].when);assert.equal(rows[i].hash,sha(await readFile(join(api,'drizzle',journal.entries[i].tag+'.sql'))));}
 const receipt={status:'PASS',mode:'FRESH_LOCAL_HOST_DATABASE_ONLY',baseline,applied:rows.length,last:journal.entries.at(-1).tag,publicationBlocked:true,releaseReady:false,tidcsCandidateMounted:false};await writeFile(join(host,'TIDCS-RC2-HOST-DB-'+Date.now()+'.json'),JSON.stringify(receipt,null,2),{flag:'wx'});console.log(JSON.stringify(receipt,null,2));
 }finally{await client.end();}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{if(process.argv.length!==4)throw Error('Usage: node scripts/host-db-rehearsal.mjs RC2_HOST_COPY CLEAN_HOST_BASELINE');await run(process.argv[2],process.argv[3]);}catch(e){console.error('Host DB rehearsal blocked or failed: '+String(e.message).replace(/postgres(?:ql)?:\/\/[^\s]+/gi,'[redacted]'));process.exitCode=1;}}
