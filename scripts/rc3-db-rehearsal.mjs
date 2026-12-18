/** Generate one additive Drizzle migration, then rehearse ALL 175 migrations on a new local-only database. */
import assert from 'node:assert/strict';
import {readFile,realpath,readdir,writeFile,access} from 'node:fs/promises';
import {resolve,join,basename,relative,isAbsolute} from 'node:path';
import {createRequire} from 'node:module';
import {spawnSync,execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {baseline} from './prepare-host-draft.mjs';
import {localProjectDatabase} from '../dist/09-integration/project-contract.js';
const sha=x=>createHash('sha256').update(x).digest('hex');
const normalized=b=>b.toString('utf8').replaceAll('\r\n','\n');
const allowedTables=['tidcs_projects','tidcs_project_revisions'];
export function validateAdditiveSql(sql){
 const statements=sql.replaceAll('--> statement-breakpoint','').split(';').map(x=>x.trim()).filter(Boolean);
 const created=new Set();let indexes=0,fks=0;
 for(const statement of statements){
  const create=/^CREATE TABLE "(tidcs_projects|tidcs_project_revisions)"\s*\(/.exec(statement);if(create){assert.ok(!created.has(create[1]));created.add(create[1]);continue;}
  if(/^CREATE INDEX "tidcs_projects_owner_idx" ON "tidcs_projects" USING btree\s*\(/.test(statement)){indexes++;continue;}
  if(/^ALTER TABLE "(?:tidcs_projects|tidcs_project_revisions)" ADD CONSTRAINT "[a-z0-9_]+" FOREIGN KEY \("(?:owner_id|actor_id|project_id)"\) REFERENCES "public"\."(?:users|tidcs_projects)"\("id"\) ON DELETE restrict ON UPDATE no action$/i.test(statement)){fks++;continue;}
  throw Error('Unexpected migration statement: '+statement.slice(0,160));
 }
 assert.deepEqual([...created].sort(),[...allowedTables].sort());assert.equal(indexes,1);assert.equal(fks,3);return true;
}
function cleanEnv(extra={}){const env={};for(const [k,v] of Object.entries(process.env))if(/^(PATH|PATHEXT|SYSTEMROOT|WINDIR|SYSTEMDRIVE|COMSPEC|TEMP|TMP|USERPROFILE|HOME|APPDATA|LOCALAPPDATA|HOMEDRIVE|HOMEPATH)$/i.test(k))env[k]=v;return {...env,...extra};}
async function walk(root,sub=''){const paths=[];for(const e of await readdir(join(root,sub),{withFileTypes:true})){const p=sub?sub+'/'+e.name:e.name;if(e.isDirectory())paths.push(...await walk(root,p));else if(e.isFile())paths.push(p);else throw Error('Unexpected migration symlink: '+p);}return paths.sort();}
async function file(root,p){const resolved=await realpath(join(root,p)),rel=relative(root,resolved);assert.ok(rel&&!rel.startsWith('..')&&!isAbsolute(rel));return readFile(resolved);}
export function assertSnapshotDelta(before,after){assert.equal(after.prevId,before.id);const tables=Object.keys(after.tables).filter(k=>!Object.hasOwn(before.tables,k)).sort();assert.deepEqual(tables,allowedTables.map(t=>'public.'+t).sort());for(const [k,v] of Object.entries(before.tables))assert.deepEqual(after.tables[k],v,'Existing table changed: '+k);for(const k of Object.keys(before))if(!['id','prevId','tables','_meta'].includes(k))assert.deepEqual(after[k],before[k],'Existing schema section changed: '+k);}
async function main(mode,host,source){
 assert.ok(['generate','rehearse'].includes(mode));host=await realpath(host);source=await realpath(source);assert.equal(basename(host).toLowerCase(),'tidcs-host-rc3');assert.notEqual(host,source);
 const git=(...args)=>execFileSync('git',['-C',source,...args],{encoding:'utf8',maxBuffer:32*1024*1024});assert.equal(git('rev-parse','HEAD').trim(),baseline);assert.equal(git('status','--porcelain').trim(),'');
 const overlay=JSON.parse(await file(host,'TIDCS-RC3A-OVERLAY.json'));assert.equal(overlay.baseline,baseline);assert.equal(overlay.mode,'LOCAL_PROJECT_API_OVERLAY');assert.equal(overlay.publicationBlocked,true);assert.equal(overlay.releaseReady,false);for(const f of overlay.files)assert.equal(sha(await file(host,f.path)),f.sha256,'Overlay drift: '+f.path);
 const api=join(host,'apps/api'),orig=join(source,'apps/api');for(const dir of [host,api])for(const name of ['.env','.env.local','.env.production','.env.production.local','.dev.vars','.dev.vars.local']){try{await access(join(dir,name));throw Error('Refusing environment file: '+name);}catch(e){if(e.code!=='ENOENT')throw e;}}
 assert.equal(normalized(await file(api,'drizzle.config.ts')),normalized(await file(orig,'drizzle.config.ts')));
 const oldDir=join(orig,'drizzle'),newDir=join(api,'drizzle');const oldPaths=await walk(oldDir);const oldJournal=JSON.parse(await file(oldDir,'meta/_journal.json'));assert.equal(oldJournal.entries.length,174);assert.equal(oldJournal.entries.at(-1).tag,'0173_gov_eng_support_cases');
 async function unchanged(){for(const p of oldPaths.filter(p=>p!=='meta/_journal.json'))assert.equal(sha(normalized(await file(newDir,p))),sha(normalized(await file(oldDir,p))),'Original migration asset drift: '+p);}
 await unchanged();const kit=join(api,'node_modules/drizzle-kit');const pkg=JSON.parse(await readFile(join(kit,'package.json'),'utf8'));const bin=typeof pkg.bin==='string'?pkg.bin:pkg.bin['drizzle-kit'];const cli=await realpath(join(kit,bin));
 function run(args,env){const r=spawnSync(process.execPath,[cli,...args],{cwd:api,env,stdio:['ignore','inherit','inherit'],timeout:300000,windowsHide:true});assert.equal(r.status,0,'Drizzle command failed: '+args[0]);}
 if(mode==='generate'){
  assert.deepEqual(await walk(newDir),oldPaths,'Migration directory must be pristine before generating');assert.deepEqual(JSON.parse(await file(newDir,'meta/_journal.json')),oldJournal);
  run(['generate','--name=tidcs_projects','--config=drizzle.config.ts'],cleanEnv({DATABASE_URL:'postgresql://placeholder:placeholder@127.0.0.1:55432/unused'}));
 }
 await unchanged();const journal=JSON.parse(await file(newDir,'meta/_journal.json'));assert.equal(journal.entries.length,175);assert.deepEqual(journal.entries.slice(0,-1),oldJournal.entries);const last=journal.entries.at(-1);assert.equal(last.idx,174);assert.equal(last.tag,'0174_tidcs_projects');assert.ok(last.when>oldJournal.entries.at(-1).when,'Migration timestamp must follow prior ledger');
 const added=(await walk(newDir)).filter(p=>!oldPaths.includes(p));assert.deepEqual(added.sort(),['0174_tidcs_projects.sql','meta/0174_snapshot.json']);validateAdditiveSql(normalized(await file(newDir,'0174_tidcs_projects.sql')));
 const prior=oldPaths.filter(p=>p.endsWith('_snapshot.json')).at(-1);assert.ok(prior);assertSnapshotDelta(JSON.parse(await file(oldDir,prior)),JSON.parse(await file(newDir,'meta/0174_snapshot.json')));
 const migrationSha256=sha(await file(newDir,'0174_tidcs_projects.sql'));
 if(mode==='generate'){const receipt={status:'PASS',scope:'Additive migration generation only, database untouched',baseline,migration:last.tag,migrationSha256,publicationBlocked:true,releaseReady:false};await writeFile(join(host,'TIDCS-RC3A-MIGRATION-'+Date.now()+'.json'),JSON.stringify(receipt,null,2),{flag:'wx'});console.log(JSON.stringify(receipt,null,2));return;}
 const url=process.env.TIDCS_RC3_DB_URL;assert.equal(process.env.TIDCS_ALLOW_RC3_DB_REHEARSAL,'yes');assert.ok(localProjectDatabase(url),'Exact disposable loopback RC3 database required');const req=createRequire(join(api,'package.json'));const {Client}=req('pg');const client=new Client({connectionString:url});await client.connect();
 try{assert.deepEqual((await client.query('select current_database() as db,current_user as actor')).rows[0],{db:'tidcs_rc3_rehearsal',actor:'tidcs'});assert.equal((await client.query("SELECT count(*)::int AS n FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname NOT LIKE 'pg_%' AND n.nspname <> 'information_schema'")).rows[0].n,0,'Database is not empty; do not rerun a failed or completed migration');
  run(['migrate','--config=drizzle.config.ts'],cleanEnv({DATABASE_URL:url}));const ledger=(await client.query('SELECT hash,created_at FROM drizzle.__drizzle_migrations ORDER BY created_at')).rows;assert.equal(ledger.length,175);for(let i=0;i<ledger.length;i++){assert.equal(Number(ledger[i].created_at),journal.entries[i].when);assert.equal(ledger[i].hash,sha(await file(newDir,journal.entries[i].tag+'.sql')));}
  const tables=(await client.query("select tablename from pg_tables where schemaname='public' and tablename in ('tidcs_projects','tidcs_project_revisions') order by tablename")).rows.map(r=>r.tablename);assert.deepEqual(tables,[...allowedTables].sort());const receipt={status:'PASS',mode:'FRESH_LOCAL_RC3_DATABASE_ONLY',baseline,applied:175,last:last.tag,migrationSha256,tables,publicationBlocked:true,releaseReady:false};await writeFile(join(host,'TIDCS-RC3A-DB-'+Date.now()+'.json'),JSON.stringify(receipt,null,2),{flag:'wx'});console.log(JSON.stringify(receipt,null,2));
 }finally{await client.end();}
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){try{assert.equal(process.argv.length,5,'Usage: node scripts/rc3-db-rehearsal.mjs generate|rehearse RC3_HOST CLEAN_BASELINE');await main(...process.argv.slice(2));}catch(e){console.error('RC3A migration blocked: '+String(e.message).replace(/postgres(?:ql)?:\/\/[^\s]+/gi,'[redacted]'));process.exitCode=1;}}
