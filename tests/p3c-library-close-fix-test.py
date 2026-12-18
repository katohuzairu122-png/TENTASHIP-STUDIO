import unittest,tempfile,sys,importlib.util,json,sqlite3
from pathlib import Path
from contextlib import closing
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
spec=importlib.util.spec_from_file_location('library',Path(__file__).resolve().parents[1]/'scripts/p3c-library-close-fix.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class Tests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
        self.connections=[]
        real_connect=sqlite3.connect
        class TrackedConnection(sqlite3.Connection):
            explicitly_closed=False
            def close(self):
                super().close();self.explicitly_closed=True
        self.connection_type=TrackedConnection
        def tracked_connect(*args,**kwargs):
            db=real_connect(*args,**kwargs,factory=TrackedConnection);self.connections.append(db);return db
        patcher=patch.object(sqlite3,'connect',side_effect=tracked_connect);patcher.start();self.addCleanup(patcher.stop)
        # Retain every connection strongly: GC cannot accidentally satisfy the test.
        self.addCleanup(self.assert_connections_closed)
        self.base=Path(self.tmp.name);self.src=self.base/'source';self.src.mkdir();self.lib=m.Library(self.base/'lib',True);self.write_fixture()
    def assert_connections_closed(self):
        self.assertTrue(self.connections,'No connection tracked')
        self.assertTrue(all(db.explicitly_closed for db in self.connections),'SQLite handle was not explicitly closed')

    def write_fixture(self,tag='a'):
        for n in m.CAPS:
            if n!='receipt.json':(self.src/n).write_bytes((n+tag).encode())
        self.receipt={'format':'tidcs-p3a-local-output-v2','status':'PASS_SYNTHETIC_LOCAL','profile':'landscape','preset':'crossfade-v1','files':{n:m.hash_file(self.src/n,cap) for n,cap in m.CAPS.items() if n!='receipt.json'},'elapsedSeconds':1,**m.FLAGS};self.save_receipt()
    def save_receipt(self):(self.src/'receipt.json').write_text(json.dumps(self.receipt),encoding='utf8')
    def ingest(self):return self.lib.ingest(self.src,verifier=lambda *a:None)
    def test_confirm(self):
        r=self.ingest();self.assertEqual(r['state'],'confirmed');self.assertFalse(r['reviewEligible']);self.assertEqual(m.Library(self.base/'lib').verify(r['assetId']),r)
    def test_idempotence(self):self.assertEqual(self.ingest(),self.ingest());self.assertEqual(len(self.lib.list()),1)
    def test_retrieve(self):
        r=self.ingest();target=self.base/'retrieved';self.lib.retrieve(r['assetId'],target);self.assertEqual(m.inventory(target),m.inventory(self.src))
        with self.assertRaises(FileExistsError):self.lib.retrieve(r['assetId'],target)
    def test_archive(self):
        r=self.ingest();a=self.lib.archive(r['assetId']);self.assertEqual(a['state'],'archived');self.assertEqual(a['originDigest'],r['originDigest']);self.lib.verify(r['assetId']);self.lib.retrieve(r['assetId'],self.base/'history')
        with self.assertRaisesRegex(RuntimeError,'ARCHIVE_STATE'):self.lib.archive(r['assetId'])
        with self.assertRaisesRegex(RuntimeError,'EXISTING_RESERVED_OR_ARCHIVED'):self.ingest()
    def test_tamper(self):
        r=self.ingest();(self.lib.path/'objects'/r['assetId']/'candidate.mp4').write_bytes(b'tampered')
        with self.assertRaisesRegex(RuntimeError,'RECEIPT_HASH_MISMATCH'):self.lib.retrieve(r['assetId'],self.base/'bad')
        self.assertFalse((self.base/'bad').exists())
    def test_extra_file(self):
        (self.src/'extra').touch()
        with self.assertRaisesRegex(RuntimeError,'CLOSED_COMPONENT_SET'):self.ingest()
        self.assertEqual(self.lib.list(),[])
    def test_missing(self):
        (self.src/'candidate.vtt').unlink()
        with self.assertRaisesRegex(RuntimeError,'CLOSED_COMPONENT_SET'):self.ingest()
    def test_forged_flags(self):
        self.receipt['releaseReady']=True;self.save_receipt()
        with self.assertRaisesRegex(RuntimeError,'RECEIPT_CONTRACT'):self.ingest()
    def test_wrong_version(self):
        self.receipt['format']='tidcs-p3a-local-output-v1';self.save_receipt()
        with self.assertRaisesRegex(RuntimeError,'RECEIPT_CONTRACT'):self.ingest()
    def test_verifier_failure_retains_reservation(self):
        def fail(*args):raise RuntimeError('DECODE_FAILED')
        with self.assertRaisesRegex(RuntimeError,'DECODE_FAILED'):self.lib.ingest(self.src,verifier=fail)
        r=self.lib.list()[0];self.assertEqual(r['state'],'reserved')
        with self.assertRaisesRegex(RuntimeError,'NOT_RETRIEVABLE'):self.lib.retrieve(r['assetId'],self.base/'bad')
        with self.assertRaisesRegex(RuntimeError,'EXISTING_RESERVED_OR_ARCHIVED'):self.ingest()
    def test_quota(self):
        for i in range(8):self.write_fixture(str(i));self.ingest()
        self.write_fixture('9')
        with self.assertRaisesRegex(RuntimeError,'LOCAL_QUOTA'):self.ingest()
    def test_path(self):
        with self.assertRaisesRegex(RuntimeError,'PATH_OVERLAP'):self.lib.ingest(self.lib.path)
        r=self.ingest()
        with self.assertRaisesRegex(RuntimeError,'PATH_OVERLAP'):self.lib.retrieve(r['assetId'],self.lib.path/'new')
    def test_invalid_id(self):
        with self.assertRaisesRegex(RuntimeError,'ASSET_ID'):self.lib.verify('../bad')
    def test_duplicate_keys(self):
        with self.assertRaisesRegex(RuntimeError,'DUPLICATE_JSON_KEY'):m.strict_json('{"x":1,"x":2}')
    def test_audit(self):
        r=self.ingest()
        with closing(sqlite3.connect(self.lib.path/'registry.sqlite')) as db, db:db.execute('delete from audit where action="confirm"')
        with self.assertRaisesRegex(RuntimeError,'AUDIT_SEQUENCE'):self.lib.verify(r['assetId'])
    def test_origin(self):
        r=self.ingest()
        with closing(sqlite3.connect(self.lib.path/'registry.sqlite')) as db, db:db.execute('update assets set origin_digest="x"')
        with self.assertRaisesRegex(RuntimeError,'ORIGIN_DIGEST'):self.lib.verify(r['assetId'])
    def test_size(self):
        with (self.src/'candidate.srt').open('wb') as f:f.truncate(256*1024+1)
        with self.assertRaisesRegex(RuntimeError,'COMPONENT_SIZE'):self.ingest()
    def test_symlink(self):
        p=self.src/'candidate.srt';p.unlink()
        try:p.symlink_to(self.src/'candidate.vtt')
        except OSError:
            # Windows without symlink privilege: exercise ordinary directory rejection instead.
            p.mkdir()
        with self.assertRaisesRegex(RuntimeError,'UNSAFE_PATH'):self.ingest()
    def test_init_connection_closed(self):
        self.assertEqual(len(self.connections),1)
        self.assertTrue(self.connections[0].explicitly_closed)
        with self.assertRaises(sqlite3.ProgrammingError):self.connections[0].execute('SELECT 1')
    def test_init_failure_connection_closed(self):
        with patch.object(self.connection_type,'executescript',side_effect=RuntimeError('SCHEMA_FAULT')):
            with self.assertRaisesRegex(RuntimeError,'SCHEMA_FAULT'):m.Library(self.base/'failed-lib',True)
        self.assertTrue(self.connections[-1].explicitly_closed)
    def test_transaction_failure_rollback_and_close(self):
        with self.assertRaisesRegex(RuntimeError,'TX_FAULT'):
            with self.lib.transaction() as db:
                db.execute('PRAGMA user_version=2');raise RuntimeError('TX_FAULT')
        self.assertTrue(self.connections[-1].explicitly_closed)
        self.assertEqual(self.lib.list(),[])
    def test_registry_rename_after_lifecycle(self):
        r=self.ingest();self.lib.archive(r['assetId']);self.lib.verify(r['assetId'])
        self.assert_connections_closed()
        original=self.lib.path/'registry.sqlite';moved=self.lib.path/'registry.saved.sqlite'
        original.rename(moved);moved.rename(original)
        self.assertEqual(m.Library(self.lib.path).verify(r['assetId'])['state'],'archived')
if __name__=='__main__':unittest.main(verbosity=2)
