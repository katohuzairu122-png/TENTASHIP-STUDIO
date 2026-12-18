"""Unit regression using real predecessor files and a test-only verifier seam."""
import json,os,shutil,sqlite3,subprocess,sys,tempfile,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from p4d_governed_import import library as L
COPY={'format':'tidcs-media-draft-v1','publicationBlocked':True,'title':'Illustrative only — no product claims','body':'Local studio illustration. Introduction.','contentLocale':'en'}
class Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.source=Path(os.environ['TIDCS_P4D_RENDER']);_,cls.src,_=L.scan(cls.source);cls.project=cls.src['source']['projectId'];cls.occ=L.occurrences(L.render.plan(cls.source/'input'),cls.source)
        cls.catalogue=json.loads(subprocess.check_output(['node','--experimental-strip-types',str(L.ROOT/'scripts/p4d-governed-contract.mjs'),'catalogue']))
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup);self.base=Path(self.tmp.name);self.lib=L.Library(self.base/'lib',True,source=self.src,catalogue=self.catalogue)
    def v(self,p,font):return self.occ,self.src
    def ingest(self,**kw):return self.lib.ingest('owner',self.project,self.source,verifier=self.v,**kw)['assetId']
    def flow(self):
        a=self.ingest();self.lib.set_claim('registrar','fixture',0,COPY['title'],'no product claims');p=self.lib.prepare('owner',a,COPY);r=self.lib.review('reviewer',p['id']);d=self.lib.save_draft('owner',self.project,'first',COPY);return a,p,r,d
    def test_durable_reopen_and_idempotence(self):
        a=self.ingest();self.lib=L.Library(self.base/'lib');self.assertEqual(a,self.ingest());self.assertTrue(self.lib.inspect('owner',a)['current']);self.assertEqual(self.lib.inspect('owner',a)['actualAVAttachment'],False)
    def test_foreign_and_cashier_denied(self):
        a=self.ingest()
        for actor in ('foreign','cashier','reviewer'):
            with self.assertRaises(RuntimeError):self.lib.inspect(actor,a,True)
    def test_reconcile_complete_reservation(self):
        def fault(n):
            if n=='verified':raise RuntimeError('fixture interruption')
        with self.assertRaisesRegex(RuntimeError,'fixture interruption'):self.ingest(fault=fault)
        with self.lib.tx() as db:a=db.execute('SELECT id FROM assets').fetchone()[0]
        with self.assertRaises(RuntimeError):self.lib.inspect('owner',a)
        self.assertEqual(self.lib.reconcile('owner',a,verifier=self.v)['assetId'],a);self.assertEqual(self.ingest(),a)
    def test_partial_reservation_retries_same_intent(self):
        def fault(n):raise RuntimeError('interrupt')
        with self.assertRaisesRegex(RuntimeError,'interrupt'):self.ingest(fault=fault)
        with self.lib.tx() as db:a=db.execute('SELECT id FROM assets').fetchone()[0]
        with self.assertRaises((OSError,RuntimeError)):self.lib.reconcile('owner',a,verifier=self.v)
        self.assertEqual(self.ingest(),a)
    def test_revoke_during_verifier(self):
        def fault(n):
            if n=='verified':self.lib.set_actor('registrar','owner',False)
        with self.assertRaises(RuntimeError):self.ingest(fault=fault)
        with self.lib.tx() as db:self.assertEqual(db.execute('SELECT state FROM assets').fetchone()[0],'reserved')
    def test_source_drift_during_verifier(self):
        def fault(n):
            if n=='verified':self.lib.advance_project('registrar',self.project)
        with self.assertRaises(RuntimeError):self.ingest(fault=fault)
        with self.lib.tx() as db:self.assertEqual(db.execute('SELECT state FROM assets').fetchone()[0],'reserved')
    def test_range_and_tamper(self):
        a=self.ingest();s,headers,b=self.lib.content('owner',a,'video','bytes=12-511');self.assertEqual(s,206);self.assertEqual(b,(self.source/'candidate.mp4').read_bytes()[12:512])
        for bad in ['bytes=-42','bytes=0-1,3-4','bytes=20-10','bytes=0-999999999','bytes=abc-']:
            with self.assertRaises(RuntimeError):self.lib.content('owner',a,'video',bad)
        with (self.lib.path/'objects'/a/'candidate.mp4').open('r+b') as f:f.write(b'XXXX')
        with self.assertRaises(RuntimeError):self.lib.content('owner',a,'video','bytes=0-10')
    def test_archive_and_historical(self):
        a=self.ingest();self.lib.archive('owner',a)
        with self.assertRaises(RuntimeError):self.lib.inspect('owner',a)
        self.assertEqual(self.lib.inspect('owner',a,True)['state'],'archived')
        self.assertEqual(self.lib.content('owner',a,'captions',historical=True)[2],(self.source/'candidate.vtt').read_bytes())
        self.lib.set_actor('registrar','owner',False)
        with self.assertRaises(RuntimeError):self.lib.inspect('owner',a,True)
    def test_claim_revision_invalidates_reference_and_queue(self):
        a,p,r,d=self.flow();self.assertGreater(len(p['mapped']),0);self.assertGreater(len(p['unmapped']),0)
        self.lib.attach('owner',d['id'],a,p['id'],r,'req',1);self.lib.set_claim('registrar','fixture',1,COPY['title'],'no product claims')
        with self.assertRaises(RuntimeError):self.lib.content('owner',a,'video','bytes=0-9',draft=d['id'])
        q=self.lib.list_queue('reviewer');self.assertEqual(len(q),1);self.assertEqual(self.lib.disposition('reviewer',q[0]['id'],'assign'),'assigned');self.assertEqual(self.lib.disposition('reviewer',q[0]['id'],'resolve'),'resolved')
        with self.assertRaises(RuntimeError):self.lib.review('reviewer',p['id'])
    def test_new_claim_also_invalidates(self):
        a,p,r,d=self.flow();self.lib.set_claim('registrar','new',0,'Other','Other')
        self.assertEqual(len(self.lib.list_queue('reviewer')),1)
        with self.assertRaises(RuntimeError):self.lib.attach('owner',d['id'],a,p['id'],r,'req',1)
    def test_attachment_copy_version_and_detach(self):
        a,p,r,d=self.flow();att=self.lib.attach('owner',d['id'],a,p['id'],r,'request',1)
        self.assertEqual(att,self.lib.attach('owner',d['id'],a,p['id'],r,'request',1))
        with self.assertRaises(RuntimeError):self.lib.edit_draft('owner',d['id'],1,{**COPY,'title':'Changed'})
        self.lib.detach('owner',d['id'],att['id']);self.assertEqual(self.lib.edit_draft('owner',d['id'],1,{**COPY,'title':'Changed'}),2)
        with self.assertRaises(RuntimeError):self.lib.attach('owner',d['id'],a,p['id'],r,'new',2)
    def test_independent_review_and_immutable_origin(self):
        a,p,r,d=self.flow()
        with self.assertRaises(RuntimeError):self.lib.review('owner',p['id'])
        self.assertEqual(self.lib.review('reviewer',p['id']),r)
        with self.lib.tx() as db:self.assertEqual(db.execute("SELECT count(*) FROM audit WHERE action='fixture-copy-reviewed'").fetchone()[0],1)
        with self.assertRaises(sqlite3.IntegrityError):
            with self.lib.tx() as db:db.execute("UPDATE assets SET origin='{}' WHERE id=?",(a,))
        with self.assertRaises(sqlite3.IntegrityError):
            with self.lib.tx() as db:db.execute("DELETE FROM audit")
    def test_forged_receipt_and_extra_bytes(self):
        dest=self.base/'bad';shutil.copytree(self.source,dest);(dest/'extra').write_text('x')
        with self.assertRaises(RuntimeError):L.scan(dest)
        (dest/'extra').unlink();r=json.loads((dest/'receipt.json').read_text());r['publicationBlocked']=False;(dest/'receipt.json').write_text(json.dumps(r))
        with self.assertRaises(RuntimeError):L.scan(dest)
    def test_reviewer_revocation(self):
        a,p,r,d=self.flow();self.lib.attach('owner',d['id'],a,p['id'],r,'req',1);self.lib.set_actor('registrar','reviewer',False)
        with self.assertRaises(RuntimeError):self.lib.content('owner',a,'video','bytes=0-10',draft=d['id'])
if __name__=='__main__':unittest.main(verbosity=2)
