import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {database,assertStudioDatabaseUrl} from '../scripts/rc3h1c-studio-host-check.mjs';
const pkg=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
test('Studio retry uses exactly the new disposable database and rejects all prior or nonlocal identities',()=>{
 assert.equal(database,'tidcs_rc3h1c_studio_retry06');
 const good='postgresql://tidcs:fixture@127.0.0.1:55432/'+database;
 assert.doesNotThrow(()=>assertStudioDatabaseUrl(good));
 for(const bad of [good.replace('retry06','retry05'),good.replace('retry06','retry04'),good.replace('retry06','retry03'),good.replace('retry06','retry02'),good.replace('retry06','retry01'),good.replace('retry06','rehearsal'),good.replace('127.0.0.1','example.test'),good.replace(':55432',':5432'),good.replace('tidcs:','postgres:'),good+'?x=1',good+'#x',good.replace(':fixture','')]) assert.throws(()=>assertStudioDatabaseUrl(bad));
});
test('runner and temporary API share exact retry06 identity; independent empty checks precede migration and no reset exists',async()=>{
 const runner=await pkg('scripts/run-rc3h1c-studio.sh'),host=await pkg('scripts/rc3h1c-studio-host-check.mjs');
 assert.ok(runner.includes('DB='+database+'\n'));assert.ok(runner.includes("datname='"+database+"'"));assert.ok(host.includes("source.replace(old,'"+database+"')"));
 assert.ok(runner.indexOf('DB_OBJECTS=')<runner.indexOf('node scripts/rc3h1c-studio-supervise.mjs \'D:/TIDCS-HOST-RC3\''));
 assert.match(runner,/if \[ "\$DB_OBJECTS" != 0 \]; then/);assert.match(runner,/psql -X -v ON_ERROR_STOP=1/);
 assert.ok(host.indexOf('New H1C Studio database must be empty')<host.indexOf("spawnSync(process.execPath,[cli,'migrate'"));
 assert.doesNotMatch(runner,/dropdb|DROP DATABASE|TRUNCATE|DROP SCHEMA/i);assert.doesNotMatch(host,/dropdb|DROP DATABASE|TRUNCATE|DROP SCHEMA/i);
});
