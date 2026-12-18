"""Single-user local custody of self-produced synthetic P3A outputs only."""
import argparse, hashlib, importlib.util, json, os, re, sqlite3, stat, uuid
from pathlib import Path
from contextlib import contextmanager, closing
ROOT=Path(__file__).resolve().parent.parent
MIB=1024*1024
CAPS={'candidate.mp4':200*MIB,'candidate.srt':256*1024,'candidate.vtt':256*1024,'candidate.txt':256*1024,'input-manifest.json':MIB,'verification.json':MIB,'receipt.json':MIB}
FLAGS={'publicationBlocked':True,'providerAuthorized':False,'releaseReady':False,'nativeAcceptance':False,'productionCompositorVerified':False,'speechOriginVerified':False}
def need(ok,code):
    if not ok: raise RuntimeError(code)
def plain(p,dir=False):
    s=p.lstat();need(not (getattr(s,'st_file_attributes',0)&0x400) and (stat.S_ISDIR(s.st_mode) if dir else stat.S_ISREG(s.st_mode)),'UNSAFE_PATH');return s
def local(path,exists=True):
    p=Path(os.path.abspath(os.path.expanduser(str(path))));need(not str(p).startswith(('\\\\','//')),'LOCAL_PATH_REQUIRED')
    for q in reversed(p.parents):plain(q,True)
    if exists:plain(p,True)
    need(p!=ROOT and ROOT not in p.parents and p not in ROOT.parents,'OUTSIDE_PACKAGE_REQUIRED');return p
def separate(a,b):need(a!=b and a not in b.parents and b not in a.parents,'PATH_OVERLAP')
def canonical(obj):return json.dumps(obj,sort_keys=True,separators=(',',':'),ensure_ascii=False,allow_nan=False).encode()
def digest(raw):return hashlib.sha256(raw).hexdigest()
def strict_json(raw):
    def pairs(values):
        result={}
        for k,v in values:need(k not in result,'DUPLICATE_JSON_KEY');result[k]=v
        return result
    return json.loads(raw,object_pairs_hook=pairs,parse_constant=lambda _: (_ for _ in ()).throw(RuntimeError('NONFINITE_JSON')))
def hash_file(p,cap,out=None):
    s=plain(p);need(0<s.st_size<=cap,'COMPONENT_SIZE');h=hashlib.sha256();count=0
    with p.open('rb') as f:
        while chunk:=f.read(4*MIB):
            count+=len(chunk);need(count<=cap,'COMPONENT_LIMIT');h.update(chunk)
            if out is not None:out.write(chunk)
    need(count==s.st_size and plain(p).st_size==count,'COMPONENT_CHANGED');return {'sha256':h.hexdigest(),'bytes':count}
def inventory(folder):
    plain(folder,True);need({p.name for p in folder.iterdir()}==set(CAPS),'CLOSED_COMPONENT_SET');files={n:hash_file(folder/n,cap) for n,cap in CAPS.items()};need(sum(v['bytes'] for v in files.values())<=205*MIB,'TOTAL_LIMIT')
    raw=(folder/'receipt.json').read_bytes();need(len(raw)<=MIB and digest(raw)==files['receipt.json']['sha256'],'RECEIPT_CHANGED');r=strict_json(raw)
    need(isinstance(r,dict) and set(r)=={'format','status','profile','preset','files','elapsedSeconds',*FLAGS} and r['format']=='tidcs-p3a-local-output-v2' and r['status']=='PASS_SYNTHETIC_LOCAL' and all(r.get(k) is v for k,v in FLAGS.items()),'RECEIPT_CONTRACT')
    need(r['profile'] in ('landscape','portrait','square') and r['preset'] in ('cut-v1','crossfade-v1','slide-left-v1','slide-right-v1'),'PROFILE_PRESET');need(r['files']=={n:v for n,v in files.items() if n!='receipt.json'},'RECEIPT_HASH_MISMATCH');return files,r
def copy_components(source,target,files):
    target.mkdir(mode=0o700,exist_ok=False)
    for n,cap in CAPS.items():
        with (target/n).open('xb') as out:
            actual=hash_file(source/n,cap,out);out.flush();os.fsync(out.fileno())
        need(actual==files[n],'COPY_MISMATCH')
    need(inventory(target)[0]==files,'READBACK_MISMATCH')
def real_verify(folder,font):
    spec=importlib.util.spec_from_file_location('p3a_verified_renderer',ROOT/'scripts/p3a-render-aac-fix.py');module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module);module.verify_dir(folder,font)
class Library:
    def __init__(self,path,create=False):
        self.path=local(path,not create)
        if create:
            self.path.mkdir(mode=0o700,exist_ok=False);(self.path/'objects').mkdir(mode=0o700)
            with closing(sqlite3.connect(self.path/'registry.sqlite')) as db, db:
                db.executescript("CREATE TABLE assets(id TEXT PRIMARY KEY, receipt TEXT UNIQUE NOT NULL, state TEXT NOT NULL CHECK(state IN ('reserved','confirmed','archived')), origin TEXT NOT NULL, origin_digest TEXT NOT NULL, bytes INTEGER NOT NULL); CREATE TABLE audit(seq INTEGER PRIMARY KEY, asset TEXT NOT NULL REFERENCES assets(id), action TEXT NOT NULL CHECK(action IN ('reserve','confirm','archive')), origin_digest TEXT NOT NULL); PRAGMA user_version=1;")
        plain(self.path/'objects',True);plain(self.path/'registry.sqlite')
    @contextmanager
    def transaction(self):
        plain(self.path,True);plain(self.path/'objects',True);plain(self.path/'registry.sqlite');db=sqlite3.connect(self.path/'registry.sqlite',timeout=5);db.row_factory=sqlite3.Row
        try:
            db.execute('PRAGMA foreign_keys=ON');db.execute('PRAGMA synchronous=FULL');need(db.execute('PRAGMA user_version').fetchone()[0]==1,'REGISTRY_VERSION');db.execute('BEGIN IMMEDIATE');yield db;db.commit()
        except BaseException:db.rollback();raise
        finally:db.close()
    def ingest(self,source,font=None,verifier=real_verify):
        source=local(source);separate(source,self.path);files,r=inventory(source);total=sum(x['bytes'] for x in files.values());receipt=files['receipt.json']['sha256'];asset=uuid.uuid4().hex
        origin={'format':'tidcs-p3c-local-origin-v1','fixtureOnly':True,'profile':r['profile'],'preset':r['preset'],'components':files,**FLAGS};od=digest(canonical(origin))
        with self.transaction() as db:
            existing=db.execute('SELECT * FROM assets WHERE receipt=?',(receipt,)).fetchone()
            if existing:
                need(existing['state']=='confirmed','EXISTING_RESERVED_OR_ARCHIVED');self.checked(existing);return self.summary(existing)
            count,size=db.execute('SELECT count(*),coalesce(sum(bytes),0) FROM assets').fetchone();need(count<8 and size+total<=1024*MIB,'LOCAL_QUOTA');db.execute('INSERT INTO assets VALUES(?,?,?,?,?,?)',(asset,receipt,'reserved',canonical(origin).decode(),od,total));db.execute('INSERT INTO audit(asset,action,origin_digest) VALUES(?,?,?)',(asset,'reserve',od))
        target=self.path/'objects'/asset
        with self.transaction() as db:
            row=self.row(db,asset);need(row['state']=='reserved','RESERVATION_STATE');copy_components(source,target,files);verifier(target,font);need(inventory(target)[0]==files,'POST_VERIFY_DRIFT');db.execute('UPDATE assets SET state=? WHERE id=?',('confirmed',asset));db.execute('INSERT INTO audit(asset,action,origin_digest) VALUES(?,?,?)',(asset,'confirm',od));return self.summary(self.row(db,asset))
    def row(self,db,asset):
        need(isinstance(asset,str) and re.fullmatch('[0-9a-f]{32}',asset),'ASSET_ID');r=db.execute('SELECT * FROM assets WHERE id=?',(asset,)).fetchone();need(r is not None,'ASSET_NOT_FOUND');return r
    def summary(self,row):return {'assetId':row['id'],'state':row['state'],'originDigest':row['origin_digest'],'bytes':row['bytes'],'fixtureOnly':True,'publicationBlocked':True,'providerAuthorized':False,'reviewEligible':False,'productionInput':False}
    def checked(self,row):
        need(row['state'] in ('confirmed','archived') and re.fullmatch('[0-9a-f]{32}',row['id']),'NOT_RETRIEVABLE');o=strict_json(row['origin']);need(digest(canonical(o))==row['origin_digest'],'ORIGIN_DIGEST');folder=self.path/'objects'/row['id'];files,r=inventory(folder);expected={'format':'tidcs-p3c-local-origin-v1','fixtureOnly':True,'profile':r['profile'],'preset':r['preset'],'components':files,**FLAGS};need(o==expected and files['receipt.json']['sha256']==row['receipt'] and sum(x['bytes'] for x in files.values())==row['bytes'],'ORIGIN_MISMATCH');return folder,files
    def list(self):
        with self.transaction() as db:return [self.summary(row) for row in db.execute('SELECT * FROM assets ORDER BY rowid')]
    def retrieve(self,asset,target):
        target=local(target,False);separate(self.path,target)
        with self.transaction() as db:
            row=self.row(db,asset);folder,files=self.checked(row);copy_components(folder,target,files);return self.summary(row)
    def archive(self,asset):
        with self.transaction() as db:
            row=self.row(db,asset);need(row['state']=='confirmed','ARCHIVE_STATE');self.checked(row);db.execute('UPDATE assets SET state=? WHERE id=?',('archived',asset));db.execute('INSERT INTO audit(asset,action,origin_digest) VALUES(?,?,?)',(asset,'archive',row['origin_digest']));return self.summary(self.row(db,asset))
    def verify(self,asset):
        with self.transaction() as db:
            row=self.row(db,asset);self.checked(row);actions=[r[0] for r in db.execute('SELECT action FROM audit WHERE asset=? ORDER BY seq',(asset,))];need(actions==['reserve','confirm']+(['archive'] if row['state']=='archived' else []),'AUDIT_SEQUENCE');need(not db.execute('SELECT 1 FROM audit WHERE asset=? AND origin_digest<>?',(asset,row['origin_digest'])).fetchone(),'AUDIT_ORIGIN');return self.summary(row)
def main():
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('--library',required=True);a.add_argument('--font');sub=a.add_subparsers(dest='command',required=True)
    for cmd in ('init','list'):sub.add_parser(cmd)
    sub.add_parser('ingest').add_argument('source')
    for cmd in ('verify','archive','retrieve'):
        p=sub.add_parser(cmd);p.add_argument('asset')
        if cmd=='retrieve':p.add_argument('destination')
    v=a.parse_args();lib=Library(v.library,v.command=='init');result={'status':'INITIALIZED_LOCAL_ONLY'} if v.command=='init' else lib.list() if v.command=='list' else lib.ingest(v.source,v.font) if v.command=='ingest' else lib.retrieve(v.asset,v.destination) if v.command=='retrieve' else getattr(lib,v.command)(v.asset);print(json.dumps(result,indent=2))
if __name__=='__main__':main()
