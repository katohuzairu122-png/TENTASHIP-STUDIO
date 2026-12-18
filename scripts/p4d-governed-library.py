"""Isolated, fixture-only AV custody + governed-preview rehearsal. No production authority."""
import contextlib, hashlib, importlib.util, json, os, re, sqlite3, subprocess, sys, tempfile, uuid
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def load(name,file):
    s=importlib.util.spec_from_file_location(name,ROOT/'scripts'/file);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
legacy=load('p3c_closed','p3c-library-close-fix.py')
render=load('p4d_render','p4d-render.py')
need=legacy.need; plain=legacy.plain; canonical=legacy.canonical; digest=legacy.digest; strict=legacy.strict_json
MIB=1024*1024
CAPS={'candidate.mp4':200*MIB,'candidate.srt':256*1024,'candidate.vtt':256*1024,'candidate.txt':256*1024,'render-manifest.json':MIB,'receipt.json':256*1024,'input/workspace.json':4*MIB,'input/audio.json':256*1024,'input/narration.wav':6*MIB,'input/rig/definition.json':256*1024}
FLAGS=dict(fixtureOnly=True,publicationBlocked=True,providerAuthorized=False,releaseReady=False,hostAcceptance=False,actualAVAttachment=False,productionInput=False,reviewEligible=False)
RANGE_CAP=4*MIB
def identifier(v):
    need(isinstance(v,str) and re.fullmatch(r'[A-Za-z0-9][A-Za-z0-9_-]{0,79}',v),'INVALID_ID');return v
def hashid(v):
    need(isinstance(v,str) and re.fullmatch('[a-f0-9]{64}',v),'INVALID_DIGEST');return v
def obj(raw,keys):
    need(isinstance(raw,dict) and set(raw)==set(keys),'INVALID_FIELDS');return raw
def jsonfile(p,cap):
    raw=legacy.hash_file(p,cap);b=p.read_bytes();need(len(b)==raw['bytes'] and digest(b)==raw['sha256'],'FILE_CHANGED');return strict(b)
def h(obj):return digest(canonical(obj))
def flagcheck(r,flags):
    return all(r.get(k) is v if isinstance(v,bool) else r.get(k)==v for k,v in flags.items())
def scan(folder):
    folder=legacy.local(folder);plain(folder/'input',True);plain(folder/'input'/'rig',True);r=jsonfile(folder/'receipt.json',CAPS['receipt.json'])
    obj(r,['format','status','workspaceDigest','files',*render.FLAGS]);need(r['format']=='tidcs-p4d-local-render-v1' and r['status']=='PASS_LOCAL_SOURCE_BOUND_CANDIDATE' and flagcheck(r,render.FLAGS),'CANDIDATE_RECEIPT')
    definition=jsonfile(folder/'input'/'rig'/'definition.json',256*1024);parts=definition.get('parts');need(isinstance(parts,list) and 1<=len(parts)<=16,'RIG_PARTS')
    caps=dict(CAPS)
    for p in parts:
        name='input/rig/'+identifier(p['assetRef'])+'.png';need(name not in caps,'DUPLICATE_PART');caps[name]=4*MIB
    actual=set()
    for p in folder.rglob('*'):
        if p.is_symlink():raise RuntimeError('UNSAFE_PATH')
        if p.is_dir():
            plain(p,True);need(p.relative_to(folder).as_posix() in ('input','input/rig'),'EXTRA_DIRECTORY')
        else:plain(p);actual.add(p.relative_to(folder).as_posix())
    need(actual==set(caps),'CLOSED_COMPONENT_SET');files={n:legacy.hash_file(folder/n,c) for n,c in caps.items()};need(sum(v['bytes'] for v in files.values())<=224*MIB,'TOTAL_LIMIT')
    need(r['files']=={n:v for n,v in files.items() if n!='receipt.json'},'RECEIPT_HASH_MISMATCH')
    m=jsonfile(folder/'render-manifest.json',MIB);need(flagcheck(m,render.FLAGS),'MANIFEST_FLAGS');source=m['source'];need(source['workspaceDigest']==r['workspaceDigest'] and flagcheck(source,{k:v for k,v in render.FLAGS.items() if k!='formalAcceptance'}),'SOURCE_BINDING')
    need(type(source['frames']) is int and 1<=source['frames']<=3600 and source['outputSamples']==source['frames']*1600,'DURATION')
    return files,source,caps
def verified(folder,font=None):
    # Independently reconstruct source, plan, timestamps, audio/container and sampled visual pixels.
    files,source,_=scan(folder);render.readback(type('Args',(),{'verify':str(folder),'font':font})());need(scan(folder)[0]==files,'POST_VERIFY_DRIFT')
    p=render.plan(folder/'input');need(p['manifest']==source,'PLAN_DRIFT');return occurrences(p,folder),source
def occurrences(p,folder):
    rows=[];docs={s['id']:s['doc'] for s in p['scenes']};active={}
    for f in p['states']:
        for layer in f['objects']:
            if not layer['visible'] or layer['transform']['opacity']==0:continue
            key=(f['sceneId'],layer['id']);rec=active.setdefault(key,[f['frame'],f['frame'],0]);rec[1]=f['frame'];rec[2]+=1
    for (scene,lid),(first,last,count) in sorted(active.items()):
        l=next(x for x in docs[scene]['layers'] if x['id']==lid)
        if l['kind']=='text' and l['text']:rows.append(dict(kind='visible-text',scene=scene,layer=lid,text=l['text'],firstFrame=first,lastFrame=last,visibleFrames=count))
    for c in p['cues']:
        for kind in ('caption','narration-script'):
            rows.append(dict(kind=kind,id=c['id'],text=c['caption'],startSample=c['startSample'],endSample=c['endSample'],sampleRate=22050))
    rows.extend([dict(kind='protected-notice',text=render.NOTICE),dict(kind='character-notice',text='UNAPPROVED CHARACTER')])
    need(len(rows)<=1024 and len(canonical(rows))<=512*1024,'OCCURRENCE_LIMIT');return rows
def source_key(source):
    return {k:source[k] for k in ('workspaceDigest','source','timelineRevision','locale','audioSha256','audioBindingDigest','rigDigest','framePlanDigest','frames')}
def uid():return uuid.uuid4().hex
class Library:
    def __init__(self,path,create=False,*,source=None,catalogue=None):
        self.path=legacy.local(path,not create)
        if create:
            need(source is not None and catalogue is not None,'FIXTURE_BOOTSTRAP_REQUIRED');self.path.mkdir(mode=0o700,exist_ok=False);(self.path/'objects').mkdir(mode=0o700)
            with contextlib.closing(sqlite3.connect(self.path/'registry.sqlite')) as db,db:
                db.executescript("""
                PRAGMA foreign_keys=ON;
                CREATE TABLE actors(id TEXT PRIMARY KEY,role TEXT NOT NULL,active INTEGER NOT NULL CHECK(active IN (0,1)));
                CREATE TABLE project(id TEXT PRIMARY KEY,owner TEXT NOT NULL REFERENCES actors(id),source TEXT NOT NULL,source_digest TEXT NOT NULL,epoch INTEGER NOT NULL);
                CREATE TABLE assets(id TEXT PRIMARY KEY,project TEXT NOT NULL REFERENCES project(id),owner TEXT NOT NULL REFERENCES actors(id),receipt TEXT NOT NULL,state TEXT NOT NULL CHECK(state IN ('reserved','confirmed','archived')),origin TEXT NOT NULL,origin_digest TEXT NOT NULL,bytes INTEGER NOT NULL,occurrences TEXT, UNIQUE(project,receipt));
                CREATE TABLE catalogue(id INTEGER PRIMARY KEY CHECK(id=1),body TEXT NOT NULL);
                CREATE TABLE claims(key TEXT PRIMARY KEY,revision INTEGER NOT NULL,body TEXT NOT NULL,digest TEXT NOT NULL);
                CREATE TABLE preparations(id TEXT PRIMARY KEY,asset TEXT NOT NULL REFERENCES assets(id),body TEXT NOT NULL);
                CREATE TABLE reviews(id TEXT PRIMARY KEY,preparation TEXT NOT NULL REFERENCES preparations(id),reviewer TEXT NOT NULL REFERENCES actors(id),copy_digest TEXT NOT NULL);
                CREATE TABLE review_queue(id TEXT PRIMARY KEY,asset TEXT NOT NULL REFERENCES assets(id),dependency TEXT NOT NULL,previous TEXT NOT NULL,observed TEXT NOT NULL,state TEXT NOT NULL CHECK(state IN ('open','assigned','resolved')),assignee TEXT REFERENCES actors(id));
                CREATE TABLE drafts(id TEXT PRIMARY KEY,project TEXT NOT NULL REFERENCES project(id),owner TEXT NOT NULL REFERENCES actors(id),request_key TEXT NOT NULL,revision INTEGER NOT NULL,copy TEXT NOT NULL,copy_digest TEXT NOT NULL,UNIQUE(owner,request_key));
                CREATE TABLE attachments(id TEXT PRIMARY KEY,draft TEXT NOT NULL REFERENCES drafts(id),asset TEXT NOT NULL REFERENCES assets(id),request_key TEXT NOT NULL,state TEXT NOT NULL CHECK(state IN ('attached','detached')),origin TEXT NOT NULL,origin_digest TEXT NOT NULL,UNIQUE(draft,request_key));
                CREATE UNIQUE INDEX one_active_attachment ON attachments(draft) WHERE state='attached';
                CREATE TABLE audit(seq INTEGER PRIMARY KEY,actor TEXT NOT NULL,action TEXT NOT NULL,target TEXT NOT NULL,evidence TEXT NOT NULL);
                CREATE TRIGGER audit_no_update BEFORE UPDATE ON audit BEGIN SELECT RAISE(ABORT,'IMMUTABLE_AUDIT'); END;
                CREATE TRIGGER audit_no_delete BEFORE DELETE ON audit BEGIN SELECT RAISE(ABORT,'IMMUTABLE_AUDIT'); END;
                CREATE TRIGGER origin_no_update BEFORE UPDATE OF origin,origin_digest,receipt,project,owner,bytes ON assets BEGIN SELECT RAISE(ABORT,'IMMUTABLE_ORIGIN'); END;
                CREATE TRIGGER asset_no_delete BEFORE DELETE ON assets BEGIN SELECT RAISE(ABORT,'IMMUTABLE_ASSET'); END;
                CREATE TRIGGER attachment_origin_no_update BEFORE UPDATE OF origin,origin_digest,draft,asset,request_key ON attachments BEGIN SELECT RAISE(ABORT,'IMMUTABLE_ORIGIN'); END;
                CREATE TRIGGER attachment_no_delete BEFORE DELETE ON attachments BEGIN SELECT RAISE(ABORT,'IMMUTABLE_ATTACHMENT'); END;
                CREATE TRIGGER preparation_no_update BEFORE UPDATE ON preparations BEGIN SELECT RAISE(ABORT,'IMMUTABLE_PREPARATION'); END;
                CREATE TRIGGER preparation_no_delete BEFORE DELETE ON preparations BEGIN SELECT RAISE(ABORT,'IMMUTABLE_PREPARATION'); END;
                CREATE TRIGGER review_no_update BEFORE UPDATE ON reviews BEGIN SELECT RAISE(ABORT,'IMMUTABLE_REVIEW'); END;
                CREATE TRIGGER review_no_delete BEFORE DELETE ON reviews BEGIN SELECT RAISE(ABORT,'IMMUTABLE_REVIEW'); END;
                PRAGMA user_version=5;
                """)
                # Fixture bootstrap controlled by the isolated supervisor, never an HTTP/client operation.
                for actor,role in [('owner','author'),('foreign','author'),('reviewer','reviewer'),('registrar','source-admin'),('cashier','cashier')]:db.execute('INSERT INTO actors VALUES(?,?,1)',(actor,role))
                project=source['source']['projectId'];db.execute('INSERT INTO project VALUES(?,?,?,?,1)',(project,'owner',canonical(source_key(source)).decode(),h(source_key(source))))
                db.execute('INSERT INTO catalogue VALUES(1,?)',(canonical(catalogue).decode(),))
    @contextlib.contextmanager
    def tx(self):
        plain(self.path,True);plain(self.path/'objects',True);plain(self.path/'registry.sqlite');db=sqlite3.connect(self.path/'registry.sqlite',timeout=10);db.row_factory=sqlite3.Row
        try:
            db.execute('PRAGMA foreign_keys=ON');db.execute('PRAGMA synchronous=FULL');need(db.execute('PRAGMA user_version').fetchone()[0]==5,'REGISTRY_VERSION');db.execute('BEGIN IMMEDIATE');yield db;db.commit()
        except BaseException:db.rollback();raise
        finally:db.close()
    def auth(self,db,actor,role):
        row=db.execute('SELECT role,active FROM actors WHERE id=?',(actor,)).fetchone();need(row is not None and row['active']==1 and row['role']==role,'NOT_FOUND')
    def project(self,db,actor,project):
        self.auth(db,actor,'author');row=db.execute('SELECT * FROM project WHERE id=? AND owner=?',(project,actor)).fetchone();need(row is not None,'NOT_FOUND');return row
    def row(self,db,actor,asset):
        need(isinstance(asset,str) and re.fullmatch('[a-f0-9]{32}',asset),'NOT_FOUND');self.auth(db,actor,'author');row=db.execute('SELECT * FROM assets WHERE id=? AND owner=?',(asset,actor)).fetchone();need(row is not None,'NOT_FOUND');self.project(db,actor,row['project']);return row
    def audit(self,db,actor,action,target,evidence):
        db.execute('INSERT INTO audit(actor,action,target,evidence) VALUES(?,?,?,?)',(actor,action,target,evidence))
    def current(self,db,row):
        p=self.project(db,row['owner'],row['project']);origin=strict(row['origin']);return row['state']=='confirmed' and origin['sourceDigest']==p['source_digest'] and origin['epoch']==p['epoch']
    def summary(self,row,current=False):
        o=strict(row['origin']);return dict(assetId=row['id'],projectId=row['project'],state=row['state'],current=current,originDigest=row['origin_digest'],workspaceDigest=o['source']['workspaceDigest'],bytes=row['bytes'],**FLAGS)
    def verify_origin(self,row):
        o=strict(row['origin']);need(h(o)==row['origin_digest'] and flagcheck(o,FLAGS),'ORIGIN_INTEGRITY');return o
    def checked(self,row):
        o=self.verify_origin(row);folder=self.path/'objects'/row['id'];files,source,_=scan(folder);need(files==o['files'] and source_key(source)==o['source'] and files['receipt.json']['sha256']==row['receipt'] and sum(v['bytes'] for v in files.values())==row['bytes'],'OBJECT_INTEGRITY');return folder,o
    def ingest(self,actor,project,source,font=None,*,fault=None,verifier=verified):
        # verifier/fault are trusted supervisor/test injection only; no browser route permits them.
        with self.tx() as db:self.project(db,actor,project)
        source=legacy.local(source);legacy.separate(source,self.path);files,src,caps=scan(source);sd=h(source_key(src));receipt=files['receipt.json']['sha256'];total=sum(v['bytes'] for v in files.values())
        with self.tx() as db:
            p=self.project(db,actor,project);need(src['source']['projectId']==project and sd==p['source_digest'],'STALE_SOURCE');old=db.execute('SELECT * FROM assets WHERE project=? AND receipt=?',(project,receipt)).fetchone()
            if old:
                need(old['owner']==actor and old['state']!='archived','NOT_FOUND');asset=old['id'];o=self.verify_origin(old);need(o['files']==files and o['sourceDigest']==sd and o['epoch']==p['epoch'],'INTENT_CONFLICT')
                if old['state']=='confirmed':self.checked(old);return self.summary(old,self.current(db,old))
            else:
                count,size=db.execute('SELECT count(*),coalesce(sum(bytes),0) FROM assets').fetchone();need(count<8 and size+total<=1024*MIB,'LOCAL_QUOTA')
                asset=uid();o=dict(format='tidcs-p4d-governed-origin-v1',source=source_key(src),sourceDigest=sd,epoch=p['epoch'],files=files,**FLAGS);od=h(o)
                db.execute('INSERT INTO assets VALUES(?,?,?,?,?,?,?,?,NULL)',(asset,project,actor,receipt,'reserved',canonical(o).decode(),od,total));self.audit(db,actor,'reserve',asset,od)
        # Conditional local staging. Each component is exclusive-created in an opaque reservation.
        target=self.path/'objects'/asset
        with self.tx() as db:
            row=self.row(db,actor,asset);p=self.project(db,actor,project);need(row['state']=='reserved' and p['epoch']==o['epoch'] and p['source_digest']==sd,'STALE_RESERVATION')
            target.mkdir(mode=0o700,exist_ok=True);plain(target,True)
            for n,cap in caps.items():
                out=target/n;out.parent.mkdir(mode=0o700,parents=True,exist_ok=True)
                for q in [out.parent,*out.parent.parents]:
                    if q==target.parent:break
                    plain(q,True)
                if out.exists():need(legacy.hash_file(out,cap)==files[n],'EXISTING_COMPONENT_CONFLICT')
                else:
                    with out.open('xb') as f:
                        result=legacy.hash_file(source/n,cap,f);f.flush();os.fsync(f.fileno())
                    need(result==files[n],'COPY_MISMATCH')
                if fault:fault(n)
            need(scan(target)[0]==files,'COPY_READBACK')
        occ,checked=verifier(target,font);need(source_key(checked)==o['source'],'VERIFIER_SOURCE_MISMATCH')
        if fault:fault('verified')
        with self.tx() as db:
            row=self.row(db,actor,asset);p=self.project(db,actor,project);need(p['epoch']==o['epoch'] and p['source_digest']==sd,'STALE_RESERVATION');need(scan(target)[0]==files,'POST_VERIFY_DRIFT')
            if row['state']=='confirmed':return self.summary(row,self.current(db,row))
            need(row['state']=='reserved','RESERVATION_STATE');db.execute('UPDATE assets SET state=?,occurrences=? WHERE id=?',('confirmed',canonical(occ).decode(),asset));self.audit(db,actor,'confirm',asset,row['origin_digest']);return self.summary(self.row(db,actor,asset),True)
    def reconcile(self,actor,asset,font=None,*,verifier=verified):
        with self.tx() as db:
            row=self.row(db,actor,asset);p=self.project(db,actor,row['project']);target,o=self.checked(row)
            need(row['state'] in ('reserved','confirmed') and p['epoch']==o['epoch'] and p['source_digest']==o['sourceDigest'],'STALE_RESERVATION')
            if row['state']=='confirmed':return self.summary(row,True)
        occ,src=verifier(target,font);need(source_key(src)==o['source'],'VERIFIER_SOURCE_MISMATCH')
        with self.tx() as db:
            row=self.row(db,actor,asset);p=self.project(db,actor,row['project']);self.checked(row)
            need(p['epoch']==o['epoch'] and p['source_digest']==o['sourceDigest'],'STALE_RESERVATION')
            if row['state']=='confirmed':return self.summary(row,True)
            need(row['state']=='reserved','RESERVATION_STATE')
            db.execute("UPDATE assets SET state='confirmed',occurrences=? WHERE id=?",(canonical(occ).decode(),asset));self.audit(db,actor,'confirm',asset,row['origin_digest']);return self.summary(self.row(db,actor,asset),True)
    def inspect(self,actor,asset,historical=False):
        with self.tx() as db:
            row=self.row(db,actor,asset);need(row['state'] in ('confirmed','archived') and (historical or self.current(db,row)),'NOT_FOUND');self.checked(row);return self.summary(row,self.current(db,row))
    def archive(self,actor,asset):
        with self.tx() as db:
            row=self.row(db,actor,asset);need(row['state'] in ('confirmed','archived'),'NOT_FOUND');self.checked(row)
            if row['state']!='archived':
                db.execute("UPDATE assets SET state='archived' WHERE id=?",(asset,));self.audit(db,actor,'archive',asset,row['origin_digest'])
            return self.summary(self.row(db,actor,asset))
    def content(self,actor,asset,component,range_header=None,historical=False,draft=None):
        media={'video':'candidate.mp4','captions':'candidate.vtt','transcript':'candidate.txt'}
        need(component in media,'NOT_FOUND')
        with self.tx() as db:
            row=self.row(db,actor,asset);need(row['state'] in ('confirmed','archived') and (historical or self.current(db,row)),'NOT_FOUND')
            if draft is not None:
                self.active_attachment(db,actor,draft,asset)
            folder,o=self.checked(row);meta=o['files'][media[component]];size=meta['bytes'];start,end=0,size-1;status=200
            if range_header is not None:
                need(component=='video' and isinstance(range_header,str) and len(range_header)<=80,'RANGE')
                m=re.fullmatch(r'bytes=(\d{1,12})-(\d{0,12})',range_header);need(m is not None,'RANGE')
                start=int(m[1]);end=int(m[2]) if m[2] else min(size-1,start+RANGE_CAP-1)
                need(0<=start<=end<size and end-start+1<=RANGE_CAP,'RANGE');status=206
            else:need(size<=RANGE_CAP,'RANGE_REQUIRED')
            p=folder/media[component];plain(p)
            # Digest and selected bytes come from the same open file before any HTTP response bytes.
            with p.open('rb') as f:
                s=hashlib.sha256();n=0
                while b:=f.read(MIB):s.update(b);n+=len(b);need(n<=size,'OBJECT_INTEGRITY')
                need(n==size and s.hexdigest()==meta['sha256'],'OBJECT_INTEGRITY');f.seek(start);body=f.read(end-start+1);need(len(body)==end-start+1,'OBJECT_INTEGRITY')
            headers={'Content-Type':{'video':'video/mp4','captions':'text/vtt; charset=utf-8','transcript':'text/plain; charset=utf-8'}[component],'Content-Length':str(len(body)),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes' if component=='video' else 'none'}
            if status==206:headers['Content-Range']=f'bytes {start}-{end}/{size}'
            return status,headers,body
    def set_actor(self,registrar,actor,active):
        with self.tx() as db:
            self.auth(db,registrar,'source-admin');need(type(active) is bool and actor!='registrar','INVALID_ACTOR');need(db.execute('UPDATE actors SET active=? WHERE id=?',(int(active),actor)).rowcount==1,'NOT_FOUND');self.audit(db,registrar,'actor-state',actor,str(active))
    def advance_project(self,registrar,project):
        with self.tx() as db:
            self.auth(db,registrar,'source-admin');p=db.execute('SELECT * FROM project WHERE id=?',(project,)).fetchone();need(p is not None,'NOT_FOUND')
            # Explicit synthetic source change: retain all historic bytes, invalidate epoch.
            db.execute('UPDATE project SET epoch=epoch+1 WHERE id=?',(project,));self.audit(db,registrar,'project-source-changed',project,str(p['epoch']+1))
            for a in db.execute('SELECT id FROM assets WHERE project=?',(project,)).fetchall():self.queue(db,a['id'],'project-source',str(p['epoch']),str(p['epoch']+1))
    def queue(self,db,asset,dep,previous,observed):
        q=h([asset,dep,previous,observed]);need(db.execute('SELECT count(*) FROM review_queue').fetchone()[0]<1024 or db.execute('SELECT id FROM review_queue WHERE id=?',(q,)).fetchone(),'QUEUE_LIMIT');db.execute("INSERT OR IGNORE INTO review_queue VALUES(?,?,?,?,?,'open',NULL)",(q,asset,dep,previous,observed));return q
    def set_claim(self,registrar,key,expected,wording,condition):
        need(type(expected) is int and expected>=0 and isinstance(wording,str) and isinstance(condition,str) and 0<len(wording)<=400 and 0<len(condition)<=400 and all(ord(c)>=32 and c not in '<>' for c in wording+condition),'CLAIM_INPUT');identifier(key)
        with self.tx() as db:
            self.auth(db,registrar,'source-admin');old=db.execute('SELECT * FROM claims WHERE key=?',(key,)).fetchone();need((old['revision'] if old else 0)==expected,'CLAIM_REVISION_CONFLICT')
            need(old is not None or db.execute('SELECT count(*) FROM claims').fetchone()[0]<64,'CLAIM_LIMIT');b=dict(key=key,revision=expected+1,productId='loyalty',locale='en',wording=wording,condition=condition,status='fixture-current',availability='unverified',publicationBlocked=True);d=h(b)
            db.execute('INSERT INTO claims VALUES(?,?,?,?) ON CONFLICT(key) DO UPDATE SET revision=excluded.revision,body=excluded.body,digest=excluded.digest',(key,expected+1,canonical(b).decode(),d));self.audit(db,registrar,'claim-revision',key,d)
            for x in db.execute('SELECT * FROM preparations').fetchall():
                dep=strict(x['body'])['claims']
                if not old or any(c['key']==key and c['digest']!=d for c in dep):self.queue(db,x['asset'],key,old['digest'] if old else 'absent',d)
            return d
    def parse_copy(self,copy):
        with tempfile.TemporaryDirectory(prefix='tidcs-copy-') as tmp:
            path=Path(tmp)/'copy.json';path.write_bytes(canonical(copy))
            command=['node','--experimental-strip-types',str(ROOT/'scripts/p4d-governed-contract.mjs'),'copy',str(path)]
            r=subprocess.run(command,capture_output=True,timeout=20);need(r.returncode==0 and len(r.stdout)<=32768,'INVALID_COPY');return strict(r.stdout)
    def prepare(self,actor,asset,copy,template='institution-intro-av'):
        parsed=self.parse_copy(copy)
        with self.tx() as db:
            row=self.row(db,actor,asset);need(self.current(db,row),'STALE_SOURCE');self.checked(row);occ=strict(row['occurrences']);catalogue=strict(db.execute('SELECT body FROM catalogue WHERE id=1').fetchone()[0])
            need(parsed['copy']['contentLocale']==strict(row['origin'])['source']['locale'],'COPY_LOCALE_MISMATCH')
            need(any(t['id']==template and parsed['copy']['contentLocale'] in t['locales'] for t in catalogue['templates']),'UNKNOWN_TEMPLATE')
            claims=[dict(key=c['key'],revision=c['revision'],digest=c['digest'],body=strict(c['body'])) for c in db.execute('SELECT * FROM claims ORDER BY key')]
            need(len(claims)<=64 and len(occ)<=1024 and db.execute('SELECT count(*) FROM preparations').fetchone()[0]<256,'PREPARATION_LIMIT')
            allocc=occ+[dict(kind='publisher-title',text=parsed['copy']['title']),dict(kind='publisher-body',text=parsed['copy']['body'])]
            edges=[];unmapped=[]
            for i,o in enumerate(allocc):
                matched=[c['key'] for c in claims if o['text']==c['body']['wording'] and c['body']['condition'] in o['text']]
                (edges if matched else unmapped).append(dict(index=i,claims=matched) if matched else i)
            body=dict(format='tidcs-p4d-evidence-preparation-v1',assetId=asset,originDigest=row['origin_digest'],sourceDigest=strict(row['origin'])['sourceDigest'],template=template,templateStatus='draft',productAvailability='unverified',claims=claims,occurrences=allocc,mapped=edges,unmapped=unmapped,copy=parsed['copy'],copyDigest=parsed['digest'],narrationSemanticVerified=False,actualClaimAuthorityVerified=False,actualRepresentationCoverageVerified=False,**FLAGS)
            pid=h(body);db.execute('INSERT OR IGNORE INTO preparations VALUES(?,?,?)',(pid,asset,canonical(body).decode()));return dict(id=pid,**body)
    def preparation(self,db,pid):
        hashid(pid);row=db.execute('SELECT * FROM preparations WHERE id=?',(pid,)).fetchone();need(row is not None,'NOT_FOUND');b=strict(row['body']);need(h(b)==pid and flagcheck(b,FLAGS),'PREPARATION_INTEGRITY');return b
    def fresh(self,db,b):
        return all((r:=db.execute('SELECT digest FROM claims WHERE key=?',(c['key'],)).fetchone()) is not None and r['digest']==c['digest'] for c in b['claims']) and db.execute('SELECT count(*) FROM claims').fetchone()[0]==len(b['claims'])
    def review(self,reviewer,pid):
        with self.tx() as db:
            self.auth(db,reviewer,'reviewer');b=self.preparation(db,pid);a=db.execute('SELECT * FROM assets WHERE id=?',(b['assetId'],)).fetchone();need(reviewer!=a['owner'] and self.current(db,a) and self.fresh(db,b),'STALE_REVIEW');self.checked(a)
            rid=h([pid,reviewer,b['copyDigest']]);inserted=db.execute('INSERT OR IGNORE INTO reviews VALUES(?,?,?,?)',(rid,pid,reviewer,b['copyDigest'])).rowcount
            if inserted:self.audit(db,reviewer,'fixture-copy-reviewed',rid,pid)
            return rid
    def list_queue(self,reviewer):
        with self.tx() as db:
            self.auth(db,reviewer,'reviewer');return [dict(r) for r in db.execute('SELECT * FROM review_queue ORDER BY id LIMIT 100')]
    def disposition(self,reviewer,qid,operation):
        with self.tx() as db:
            self.auth(db,reviewer,'reviewer');row=db.execute('SELECT * FROM review_queue WHERE id=?',(hashid(qid),)).fetchone();need(row is not None,'NOT_FOUND')
            need((operation=='assign' and row['state']=='open') or (operation=='resolve' and row['state']=='assigned' and row['assignee']==reviewer),'QUEUE_STATE')
            state='assigned' if operation=='assign' else 'resolved';db.execute('UPDATE review_queue SET state=?,assignee=? WHERE id=?',(state,reviewer,qid));self.audit(db,reviewer,'review-'+operation,qid,state)
            return state
    def save_draft(self,actor,project,request_key,copy):
        identifier(request_key);p=self.parse_copy(copy)
        with self.tx() as db:
            self.project(db,actor,project);old=db.execute('SELECT * FROM drafts WHERE owner=? AND request_key=?',(actor,request_key)).fetchone()
            if old:need(old['project']==project and old['copy_digest']==p['digest'] and strict(old['copy'])==p['copy'],'REQUEST_CONFLICT');return dict(old)
            draft=uid();db.execute('INSERT INTO drafts VALUES(?,?,?,?,1,?,?)',(draft,project,actor,request_key,canonical(p['copy']).decode(),p['digest']));self.audit(db,actor,'fixture-draft-save',draft,p['digest']);return dict(db.execute('SELECT * FROM drafts WHERE id=?',(draft,)).fetchone())
    def draft(self,db,actor,draft):
        self.auth(db,actor,'author');d=db.execute('SELECT * FROM drafts WHERE id=? AND owner=?',(draft,actor)).fetchone();need(d is not None,'NOT_FOUND');self.project(db,actor,d['project']);return d
    def join_review(self,db,actor,asset,draft,pid,rid):
        a=self.row(db,actor,asset);d=self.draft(db,actor,draft);b=self.preparation(db,pid);r=db.execute('SELECT * FROM reviews WHERE id=?',(hashid(rid),)).fetchone()
        need(a['project']==d['project'] and self.current(db,a) and self.fresh(db,b) and b['assetId']==asset and b['originDigest']==a['origin_digest'] and b['copyDigest']==d['copy_digest'] and b['copy']==strict(d['copy']),'MEDIA_CONFLICT')
        need(r is not None and r['preparation']==pid and r['copy_digest']==d['copy_digest'] and r['reviewer']!=actor,'COPY_REVIEW_REQUIRED');self.auth(db,r['reviewer'],'reviewer');return a,d,b
    def attach(self,actor,draft,asset,pid,rid,request_key,expected_revision):
        identifier(request_key)
        with self.tx() as db:
            a,d,b=self.join_review(db,actor,asset,draft,pid,rid);need(type(expected_revision) is int and d['revision']==expected_revision,'MEDIA_CONFLICT');self.checked(a)
            origin=dict(format='tidcs-local-media-video-reference-v1',draftId=draft,draftRevision=d['revision'],copyDigest=d['copy_digest'],projectId=a['project'],assetId=asset,assetOrigin=a['origin_digest'],preparation=pid,review=rid,contentType='video/mp4',videoSha256=strict(a['origin'])['files']['candidate.mp4']['sha256'],capability='fixture-preview-only',**FLAGS);od=h(origin)
            existing=db.execute('SELECT * FROM attachments WHERE draft=? AND request_key=?',(draft,request_key)).fetchone()
            if existing:need(existing['origin_digest']==od and existing['state']=='attached','MEDIA_CONFLICT');return dict(id=existing['id'],originDigest=od,**FLAGS)
            need(db.execute("SELECT count(*) FROM attachments WHERE draft=? AND state='attached'",(draft,)).fetchone()[0]==0,'MEDIA_CONFLICT')
            aid=uid();db.execute('INSERT INTO attachments VALUES(?,?,?,?,?,?,?)',(aid,draft,asset,request_key,'attached',canonical(origin).decode(),od));self.audit(db,actor,'fixture-media-attach',aid,od);return dict(id=aid,originDigest=od,**FLAGS)
    def active_attachment(self,db,actor,draft,asset):
        d=self.draft(db,actor,draft);r=db.execute("SELECT * FROM attachments WHERE draft=? AND asset=? AND state='attached'",(draft,asset)).fetchone();need(r is not None,'NOT_FOUND');o=strict(r['origin']);need(h(o)==r['origin_digest'] and flagcheck(o,FLAGS) and o['draftRevision']==d['revision'] and o['copyDigest']==d['copy_digest'],'MEDIA_CONFLICT');self.join_review(db,actor,asset,draft,o['preparation'],o['review'])
    def detach(self,actor,draft,attachment):
        with self.tx() as db:
            self.draft(db,actor,draft);r=db.execute('SELECT * FROM attachments WHERE id=? AND draft=?',(attachment,draft)).fetchone();need(r is not None,'NOT_FOUND')
            if r['state']=='attached':db.execute("UPDATE attachments SET state='detached' WHERE id=?",(attachment,));self.audit(db,actor,'fixture-media-detach',attachment,r['origin_digest'])
            return dict(id=attachment,state='detached',originDigest=r['origin_digest'],**FLAGS)
    def edit_draft(self,actor,draft,expected,copy):
        p=self.parse_copy(copy)
        with self.tx() as db:
            d=self.draft(db,actor,draft);need(type(expected) is int and expected==d['revision'] and not db.execute("SELECT id FROM attachments WHERE draft=? AND state='attached'",(draft,)).fetchone(),'MEDIA_CONFLICT');db.execute('UPDATE drafts SET revision=revision+1,copy=?,copy_digest=? WHERE id=?',(canonical(p['copy']).decode(),p['digest'],draft));self.audit(db,actor,'fixture-draft-edit',draft,p['digest']);return expected+1
