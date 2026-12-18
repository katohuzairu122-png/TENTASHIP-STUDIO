"""Combined local custody/intelligence/MEDIA rehearsal; historical P0 only, no formal acceptance."""
import argparse,contextlib,http.client,json,os,re,socket,subprocess,sys,uuid
from pathlib import Path
from p4d_governed_import import library as L,load
H=load('p4d_governed_http','p4d-governed-http.py')
ROOT=L.ROOT
COPY={'format':'tidcs-media-draft-v1','publicationBlocked':True,'title':'Illustrative only — no product claims','body':'Local studio illustration. Introduction.','contentLocale':'en'}
def need(ok,code):L.need(ok,code)
def sha(p):return L.legacy.hash_file(p,512*L.MIB)['sha256']
def deny(fn):
    try:fn()
    except (RuntimeError,OSError):return
    raise RuntimeError('EXPECTED_DENIAL')
def request(port,token,path,range_=None,method='GET'):
    conn=http.client.HTTPConnection('127.0.0.1',port,timeout=10);headers={'Authorization':'Bearer '+token} if token else {}
    if range_ is not None:headers['Range']=range_
    try:
        conn.request(method,path,headers=headers);r=conn.getresponse();b=r.read(L.RANGE_CAP+1);need(len(b)<=L.RANGE_CAP,'HTTP_BODY_BOUND');return r.status,dict(r.getheaders()),b
    finally:conn.close()
def browser_test(executable,port,tokens,asset,draft,seconds):
    from playwright.sync_api import sync_playwright
    base=f'http://127.0.0.1:{port}';path=f'/drafts/{draft}/preview/{asset}/preview'
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=executable,headless=True,args=['--no-sandbox'] if os.name!='nt' and hasattr(os,'geteuid') and os.geteuid()==0 else [])
        try:
            owner=browser.new_context(accept_downloads=False);owner.add_cookies([dict(name='tidcs_fixture',value=tokens['owner'],url=base,httpOnly=True,sameSite='Strict')]);page=owner.new_page()
            need(page.goto(base+path).status==200,'BROWSER_OWNER_PREVIEW')
            page.wait_for_function("document.querySelector('video').readyState >= 2",timeout=30000)
            need(abs(page.locator('video').evaluate('(v)=>v.duration')-seconds)<0.05,'BROWSER_DURATION')
            page.locator('video').evaluate("(v)=>{v.muted=true; return v.play()}")
            page.wait_for_function("document.querySelector('video').currentTime>0.2",timeout=15000)
            page.locator('video').evaluate("(v)=>{v.pause();v.currentTime=v.duration/2;v.textTracks[0].mode='hidden'}")
            page.wait_for_function("!document.querySelector('video').seeking && document.querySelector('video').readyState>=2 && document.querySelector('video').textTracks[0].cues?.length>0",timeout=20000)
            need(abs(page.locator('video').evaluate('(v)=>v.currentTime')-seconds/2)<0.15,'BROWSER_SEEK')
            owner.close()
            foreign=browser.new_context();foreign.add_cookies([dict(name='tidcs_fixture',value=tokens['foreign'],url=base,httpOnly=True,sameSite='Strict')])
            need(foreign.new_page().goto(base+path).status==404,'BROWSER_FOREIGN');foreign.close()
        finally:browser.close()
    return 'PASS_PRIVATE_FIXTURE_CHROMIUM_PLAY_SEEK_CAPTIONS_FOREIGN_DENIAL'
def prior(root,host):
    r=L.jsonfile(root/'receipt.json',L.MIB)
    need(r['format']=='tidcs-p4d-local-evidence-v1' and r['status']=='PASS_LOCAL_SOURCE_BOUND_CANDIDATE' and r['formalAcceptance']=='BLOCKED' and r['formalGatesPassed']==0 and r['gateCounts']=={'REVIEW_REQUIRED':206,'BLOCKED':21} and r['tests']=={'node':640,'python':48,'fail':0},'PRIOR_RECEIPT')
    need(r['publicationBlocked'] is True and all(r[k] is False for k in ('releaseReady','providerAuthorized','hostAcceptance','actualAVAttachment','approvedCharacterVerified','speechOriginVerified')) and r['externalCalls']==r['externalSpendMinor']==0,'PRIOR_SCOPE')
    profiles=[('landscape',60),('portrait',120),('square',60)]
    need([(x['profile'],x['seconds']) for x in r['renders']]==profiles,'PRIOR_PROFILES')
    stages=['package-before']+(['p0-readback'] if r['priorP0'] else [])+['node-tests','aac-tests','custody-tests','matrix-tests']+[f'{a}-{b}' for b,_ in profiles for a in ('source','render','readback')]+['package-after']
    need([x['stage'] for x in r['events']]==stages,'PRIOR_STAGE_ORDER');L.plain(root/'logs',True)
    for e in r['events']:need(e['exitCode']==0 and sha(root/'logs'/(e['stage']+'.log'))==e['logSha256'],'PRIOR_LOG_HASH')
    for x in r['renders']:
        folder=root/('render-'+x['profile']);f,s,_=L.scan(folder);need(f['receipt.json']['sha256']==x['receiptSha256'] and s==x['source'] and s['frames']==x['seconds']*30,'PRIOR_RENDER_BINDING')
    if host:need(r['priorP0'] is not None,'PRIOR_NATIVE_READBACK_REQUIRED')
    return r
def flow(profile,source,output,catalogue,font,browser):
    f,src,_=L.scan(source);project=src['source']['projectId'];seconds=src['frames']//30
    lib=L.Library(output/('custody-'+profile),True,source=src,catalogue=catalogue)
    # Simulate interruption after exclusive staging of the entire closed bundle; no valid receipt is created.
    def interruption(n):
        if n==list(f)[-1]:raise RuntimeError('SYNTHETIC_INTERRUPTION')
    try:lib.ingest('owner',project,source,font,fault=interruption)
    except RuntimeError as e:need(str(e)=='SYNTHETIC_INTERRUPTION','UNEXPECTED_INTAKE_FAILURE')
    else:raise RuntimeError('INTERRUPTION_EXPECTED')
    with lib.tx() as db:row=db.execute('SELECT id,state FROM assets').fetchone();a=row['id'];need(row['state']=='reserved','RESERVATION')
    deny(lambda:lib.inspect('owner',a))
    lib=L.Library(lib.path);summary=lib.reconcile('owner',a,font);need(summary['current'] is True and lib.ingest('owner',project,source,font)==summary,'REOPEN_DUPLICATE')
    # A revision-bound claim maps actual render/caption/script occurrences and exact localized publisher copy.
    lib.set_claim('registrar','fixture-disclosure',0,COPY['title'],'no product claims');p=lib.prepare('owner',a,COPY);need(p['mapped'] and p['unmapped'] and p['actualClaimAuthorityVerified'] is False,'CLAIM_REPRESENTATIONS')
    rev=lib.review('reviewer',p['id']);need(rev==lib.review('reviewer',p['id']),'DUPLICATE_REVIEW')
    deny(lambda:lib.review('owner',p['id']));d=lib.save_draft('owner',project,'fixture-draft',COPY);need(lib.save_draft('owner',project,'fixture-draft',COPY)==d,'DRAFT_IDEMPOTENCE')
    att=lib.attach('owner',d['id'],a,p['id'],rev,'fixture-attach',1);need(att==lib.attach('owner',d['id'],a,p['id'],rev,'fixture-attach',1),'ATTACH_IDEMPOTENCE')
    need(att['actualAVAttachment'] is False,'REAL_MEDIA_DENIED');deny(lambda:lib.attach('foreign',d['id'],a,p['id'],rev,'fixture-attach',1))
    browser_result='NOT_REQUESTED'
    with H.serve(lib) as (port,tokens):
        owner=tokens['owner'];path=f'/drafts/{d["id"]}/preview/{a}';video=path+'/video';base=f'/assets/{a}';historic=f'/history/{a}'
        status,headers,body=request(port,owner,video,'bytes=4096-8191');need(status==206 and headers['Content-Range']==f'bytes 4096-8191/{f["candidate.mp4"]["bytes"]}' and headers['Cache-Control']=='private, no-store','PRIVATE_RANGE')
        with (source/'candidate.mp4').open('rb') as fp:fp.seek(4096);need(fp.read(4096)==body,'PRIVATE_RANGE_BYTES')
        for piece,ext in [('captions','vtt'),('transcript','txt')]:need(request(port,owner,path+'/'+piece)[2]==(source/('candidate.'+ext)).read_bytes(),'PRIVATE_SIDECAR')
        for token in [None,tokens['foreign'],tokens['cashier'],tokens['reviewer']]:need(request(port,token,video)[0]==404,'PRIVATE_DENIAL')
        need(request(port,owner,video,'bytes=1-2,3-4')[0]==416 and request(port,owner,video+'?token=x')[0]==404 and request(port,owner,video,method='POST')[0]==405 and request(port,owner,'/publish',method='POST')[0]==405,'CLOSED_ROUTE')
        need(request(port,owner,video.replace('/video','/preview'))[0]==200,'PREVIEW_HTML')
        if browser:browser_result=browser_test(browser,port,tokens,a,d['id'],seconds)
        lib.set_actor('registrar','owner',False);need(request(port,owner,video)[0]==404 and request(port,owner,historic+'/video')[0]==404,'REVOKED_ACCESS')
        lib.set_actor('registrar','owner',True);need(request(port,owner,video,'bytes=0-1')[0]==206,'RESTORE_ACCESS')
        lib.set_claim('registrar','fixture-disclosure',1,COPY['title'],'no product claims');need(request(port,owner,video)[0]==404,'STALE_CLAIM_ATTACHMENT')
        q=lib.list_queue('reviewer');need(len(q)==1 and lib.disposition('reviewer',q[0]['id'],'assign')=='assigned' and lib.disposition('reviewer',q[0]['id'],'resolve')=='resolved','REVIEW_QUEUE')
        deny(lambda:lib.review('reviewer',p['id']));lib.detach('owner',d['id'],att['id']);need(request(port,owner,video)[0]==404,'DETACHED')
        lib.advance_project('registrar',project);need(request(port,owner,base+'/video')[0]==404 and request(port,owner,historic+'/video','bytes=0-1')[0]==206,'SOURCE_STALE')
        lib.archive('owner',a);need(request(port,owner,historic+'/captions')[2]==(source/'candidate.vtt').read_bytes(),'HISTORICAL_BYTES')
        need(request(port,tokens['foreign'],historic+'/video')[0]==404,'HISTORICAL_FOREIGN')
    with socket.socket() as sock:need(sock.connect_ex(('127.0.0.1',port))!=0,'LISTENER_RETAINED')
    lib=L.Library(lib.path);historical=lib.inspect('owner',a,True);need(historical['state']=='archived' and historical['current'] is False and historical['originDigest']==summary['originDigest'],'DURABLE_HISTORY')
    with lib.tx() as db:
        audit=[dict(x) for x in db.execute('SELECT * FROM audit ORDER BY seq')];need(sum(x['action']=='confirm' for x in audit)==1 and db.execute('PRAGMA integrity_check').fetchone()[0]=='ok','REGISTRY_INTEGRITY')
    # Windows rename roundtrip proves connection is not left holding SQLite.
    registry=lib.path/'registry.sqlite';temp=lib.path/'registry.reopen';registry.rename(temp);temp.rename(registry);need(L.Library(lib.path).inspect('owner',a,True)==historical,'REGISTRY_REOPEN')
    print('PASS: '+profile+' custody, exact-copy intelligence, HTTP reference, revocation and archival; '+browser_result,flush=True)
    return dict(profile=profile,seconds=seconds,origin=historical,preparation=p['id'],review=rev,attachment=att['id'],mappedOccurrences=len(p['mapped']),unmappedOccurrences=len(p['unmapped']),browser=browser_result,auditDigest=L.h(audit),registrySha256=sha(registry),**{'nativeAVAttachment':False})
def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--prior-evidence',required=True);parser.add_argument('--output',required=True);g=parser.add_mutually_exclusive_group(required=True);g.add_argument('--host-root');g.add_argument('--local-only',action='store_true');parser.add_argument('--font');parser.add_argument('--browser-executable');a=parser.parse_args()
    source=L.legacy.local(a.prior_evidence);output=L.legacy.local(a.output,False);L.legacy.separate(source,output)
    host=L.legacy.local(a.host_root) if a.host_root else None
    if host:L.legacy.separate(host,output);L.legacy.separate(host,source)
    output.mkdir(exist_ok=False);logs=output/'logs';logs.mkdir();events=[]
    env={**os.environ,'PYTHONUTF8':'1','PYTHONDONTWRITEBYTECODE':'1','NODE_DISABLE_COLORS':'1','TIDCS_P4D_RENDER':str(source/'render-landscape')}
    def stage(name,args,timeout=900):
        path=logs/(name+'.log');print('START: '+name,flush=True)
        with path.open('xb') as f:r=subprocess.run(args,cwd=ROOT,stdout=f,stderr=subprocess.STDOUT,timeout=timeout,env=env)
        need(r.returncode==0,'FAILED_STAGE '+name);events.append(dict(stage=name,exitCode=0,logSha256=sha(path)));print('PASS: '+name,flush=True);return path.read_text(encoding='utf-8',errors='replace')
    try:
        stage('package-before',['node','scripts/verify-p4d-governance-package.mjs']);r=prior(source,host);p0=None
        if host:
            js='import {verifyFinished} from "./scripts/p0-combined-trace.mjs"; console.log(await verifyFinished(process.argv[1],"b8e2f5bfdfda21c9e804aef6e8e9fb97"));'
            name=stage('p0-historical-readback',['node','--input-type=module','-e',js,str(host)]).strip();need(re.fullmatch(r'TIDCS-P0-COMBINED-EVIDENCE-\d+\.json',name),'P0_RECEIPT')
            p0=dict(receipt=name,sha256=sha(host/name),scope='prior native publisher/narration only');need(p0==r['priorP0'],'P0_PREDECESSOR_DRIFT')
        tests=sorted(str(x.relative_to(ROOT)) for x in (ROOT/'tests').glob('*.test.mjs'));log=stage('node-tests',['node','--experimental-strip-types','--test','--test-reporter=spec',*tests]);need(all(re.search(r'(?m)^ℹ '+k+r' '+str(n)+r'\s*$',log) for k,n in [('tests',647),('pass',647),('fail',0),('cancelled',0),('skipped',0),('todo',0)]),'NODE_COUNTS')
        for n,script,num in [('aac','p3a-aac-timeline-test.py',18),('custody','p3c-library-close-fix-test.py',22),('matrix','p4c-acceptance-test.py',8),('governed','p4d-governed-library-test.py',14)]:
            log=stage(n+'-tests',[sys.executable,'-B','tests/'+script]);need('Ran '+str(num)+' tests' in log and re.search(r'(?m)^OK\s*$',log),'PYTHON_COUNTS')
        catalogue=L.strict(subprocess.check_output(['node','--experimental-strip-types',str(ROOT/'scripts/p4d-governed-contract.mjs'),'catalogue'],timeout=20))
        results=[]
        for profile in ('landscape','portrait','square'):
            print('START: integrated-'+profile,flush=True);results.append(flow(profile,source/('render-'+profile),output,catalogue,a.font,a.browser_executable))
        stage('package-after',['node','scripts/verify-p4d-governance-package.mjs'])
        receipt=dict(format='tidcs-p4d-governed-local-evidence-v1',status='PASS_LOCAL_GOVERNED_CHAIN',runId=uuid.uuid4().hex,priorReceiptSha256=sha(source/'receipt.json'),priorP0=p0,tests=dict(node=647,python=62,fail=0),profiles=results,events=events,formalAcceptance='BLOCKED',formalGatesPassed=0,gateCounts={'REVIEW_REQUIRED':206,'BLOCKED':21},nativeCombinedAcceptance=False,actualAVAttachment=False,hostAcceptance=False,hostProductionMount=False,publicationBlocked=True,releaseReady=False,providerAuthorized=False,approvedCharacterVerified=False,speechOriginVerified=False,externalCalls=0,externalSpendMinor=0)
        with (output/'receipt.pending').open('x',encoding='utf-8') as f:json.dump(receipt,f,indent=2);f.flush();os.fsync(f.fileno())
        need(L.strict((output/'receipt.pending').read_bytes())==receipt,'RECEIPT_READBACK');(output/'receipt.pending').rename(output/'receipt.json')
        print('PASS: local governed chain; FORMAL NATIVE COMBINED ACCEPTANCE BLOCKED',flush=True)
    except BaseException:
        print('BLOCKED: incomplete evidence retained; use a new directory for any retry',file=sys.stderr);raise
if __name__=='__main__':main()
