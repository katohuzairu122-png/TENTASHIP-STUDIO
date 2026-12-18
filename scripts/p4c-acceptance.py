"""Partial local synthetic combined rehearsal. Never a native or full gate acceptance."""
import argparse, hashlib, importlib.util, json, os, re, shutil, subprocess, sys, uuid
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parent.parent
spec=importlib.util.spec_from_file_location('p3c_fixed',ROOT/'scripts/p3c-library-close-fix.py'); libmod=importlib.util.module_from_spec(spec);spec.loader.exec_module(libmod)
def need(ok,code):
    if not ok: raise RuntimeError(code)
def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def jsonfile(p):return json.loads(p.read_text(encoding='utf-8'))
def write(p,o):
    with p.open('x',encoding='utf-8') as f:json.dump(o,f,indent=2,ensure_ascii=False);f.write('\n');f.flush();os.fsync(f.fileno())
def validate_matrix(m):
    counts=[10,12,14,16,17,18,20,22,23,24,25,26]
    need(m['format']=='tidcs-p4c-formal-gate-register-v1','MATRIX_FORMAT');rows=m['gates'];ids=[x['id'] for x in rows]
    need(len(rows)==227 and len(set(ids))==227,'MATRIX_COUNT')
    need(Counter(x.split('/')[0] for x in ids)=={f'07B.{i:02}':n for i,n in enumerate(counts,1)},'MATRIX_GROUPS')
    need({x for x in ids if x.startswith('07B.12/')}=={f'07B.12/AV-{i:02}' for i in range(1,27)},'COMBINED_IDS')
    for r in rows:need(r['status'] in ('BLOCKED','REVIEW_REQUIRED') and r['requirement'] and r['remainingReview'] and r['evidenceCandidates'] and r['evidenceScope']=='local-synthetic-candidate','MATRIX_UNSUPPORTED_DISPOSITION')
    return dict(Counter(r['status'] for r in rows))
def extract_json(text):
    # Existing render scripts emit diagnostics preceding JSON, other scripts return JSON alone.
    for i,line in enumerate(text.splitlines()):
        if line.startswith('{'):
            try:return json.loads('\n'.join(text.splitlines()[i:]))
            except ValueError:pass
    raise RuntimeError('MISSING_JSON_RESULT')
def check_domain(report,summary):
    need(report['format']=='tidcs-p4c-local-domain-v1' and report['state']==summary['state'] and report['assetId']==summary['assetId'] and report['originDigest']==summary['originDigest'],'DOMAIN_ASSET_BINDING')
    for name in ('inspection','staleInspection'):
        a=report[name];need(a['status']=='BLOCKED_PREPARATION_ONLY' and a['publicationBlocked'] is True and a['references']['assetId']==summary['assetId'] and a['references']['originDigest']==summary['originDigest'],'DOMAIN_INSPECTION')
        need(all(a[k] is False for k in ('draftSaved','jobRegistered','attachmentStored','actualModerationVerified','publicationAuthorized','submissionAuthorized','hostAcceptance','releaseReady','providerAuthorized','reviewEligible','productionInput')) and a['externalCalls']==0 and a['externalSpendMinor']==0,'DOMAIN_PROMOTION')
    need(report['staleInspection']['currentness']=='blocked' and 'SOURCE_CURRENTNESS_BLOCKED' in report['staleInspection']['reasons'] and len(report['staleInspection']['reviewItemIds'])==1,'STALE_GATE')
    need(report['editorFixture']['frames']==1800 and report['editorFixture']['ticks']==1323000 and report['editorFixture']['rendered'] is False,'EDITOR_SCOPE')
    need(report['mock']=={'outcome':'outcome-unknown','reconciled':'cancelled-confirmed','attempts':1,'externalCalls':0,'externalSpendMinor':0},'MOCK_SCOPE')
def main():
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('--output',required=True);g=a.add_mutually_exclusive_group(required=True);g.add_argument('--host-root');g.add_argument('--local-only',action='store_true');v=a.parse_args()
    node=shutil.which('node');need(node,'NODE_MISSING');output=libmod.local(v.output,False);need(not output.exists() and not output.is_symlink(),'NEW_OUTPUT_REQUIRED');host=None
    if v.host_root:
        host=Path(v.host_root).resolve(strict=True);libmod.separate(output,host)
    output.mkdir(mode=0o700);logs=output/'logs';logs.mkdir();events=[]
    env={**os.environ,'PYTHONDONTWRITEBYTECODE':'1','PYTHONUTF8':'1','NODE_DISABLE_COLORS':'1'}
    def run(label,cmd,timeout=240):
        p=logs/(label+'.log');print('START: '+label,flush=True)
        with p.open('xb') as f:r=subprocess.run(cmd,cwd=ROOT,env=env,stdout=f,stderr=subprocess.STDOUT,timeout=timeout,check=False)
        need(r.returncode==0,'FAILED_STAGE: '+label+'; inspect '+str(p));text=p.read_text(encoding='utf-8',errors='replace');events.append({'stage':label,'logSha256':sha(p),'exitCode':r.returncode});print('PASS: '+label,flush=True);return text
    py=[sys.executable,'-B']
    try:
        run('package-before',[node,'scripts/verify-p4c-package.mjs']);matrix=jsonfile(ROOT/'evidence/P4C-GATE-REGISTER.json');counts=validate_matrix(matrix)
        p0=None
        if host:
            js='import {verifyFinished} from "./scripts/p0-combined-trace.mjs"; console.log(await verifyFinished(process.argv[1],"b8e2f5bfdfda21c9e804aef6e8e9fb97"));'
            name=run('p0-readback',[node,'--input-type=module','-e',js,str(host)]).strip();need(re.fullmatch(r'TIDCS-P0-COMBINED-EVIDENCE-\d+\.json',name),'P0_FILENAME');p0={'receipt':name,'sha256':sha(host/name),'runId':'b8e2f5bfdfda21c9e804aef6e8e9fb97','scope':'prior native publisher and narration only'}
        # Run each exact test filename without shell glob expansion; no legacy superseded Python tests.
        tests=sorted(str(p.relative_to(ROOT)) for p in (ROOT/'tests').glob('*.test.mjs'))
        n=run('node-tests',[node,'--experimental-strip-types','--test','--test-reporter=spec',*tests]);need(re.search(r'(?m)^ℹ tests 626\s*$',n) and re.search(r'(?m)^ℹ pass 626\s*$',n) and all(re.search(r'(?m)^ℹ '+k+r' 0\s*$',n) for k in ('fail','cancelled','skipped','todo')),'NODE_TEST_COUNTS')
        for label,script,count in [('aac-tests','tests/p3a-aac-timeline-test.py',18),('custody-tests','tests/p3c-library-close-fix-test.py',22),('matrix-tests','tests/p4c-acceptance-test.py',8)]:
            t=run(label,[*py,script]);need(re.search(r'Ran '+str(count)+r' tests? in ',t) and re.search(r'(?m)^OK\s*$',t),'PYTHON_TEST_COUNTS')
        render=output/'render-landscape';run('render',[*py,'scripts/p3a-render-aac-fix.py','--profile','landscape','--preset','crossfade-v1','--output-dir',str(render)],360)
        run('render-readback',[*py,'scripts/p3a-render-aac-fix.py','--verify-dir',str(render)],240)
        files,r=libmod.inventory(render);source=jsonfile(render/'input-manifest.json')['source'];verification=jsonfile(render/'verification.json');need(source['frames']==600 and source['sourceSamples']==441000 and verification['playableAudioSamples']==960000,'RENDER_TIMING')
        library=output/'library';retrieve=output/'retrieved';history=output/'historical';lib=libmod.Library(library,True);confirmed=lib.ingest(render);asset=confirmed['assetId'];origin=confirmed['originDigest'];need(confirmed['state']=='confirmed','CUSTODY_STATE');lib=libmod.Library(library);need(lib.ingest(render)==confirmed and lib.verify(asset)==confirmed,'CUSTODY_REOPEN');lib.retrieve(asset,retrieve);need(libmod.inventory(retrieve)[0]==files,'CUSTODY_RETRIEVAL');print('PASS: confirmed custody, duplicate and retrieval',flush=True)
        reports={}
        for state in ('confirmed','archived'):
            if state=='archived':archived=lib.archive(asset);need(archived['originDigest']==origin and archived['state']=='archived','ARCHIVE');lib=libmod.Library(library);lib.retrieve(asset,history);need(libmod.inventory(history)[0]==files and lib.verify(asset)==archived,'HISTORY')
            summary=lib.verify(asset);before=sha(library/'registry.sqlite');t=run('preflight-'+state,[node,'scripts/p4c-domain-rehearse.mjs',sys.executable,str(library),asset,origin,state]);report=extract_json(t);check_domain(report,summary);need(sha(library/'registry.sqlite')==before and lib.verify(asset)==summary,'PREFLIGHT_MUTATION');reports[state]={'logSha256':sha(logs/('preflight-'+state+'.log')),'inspectionDigest':report['inspection']['inspectionDigest'],'staleInspectionDigest':report['staleInspection']['inspectionDigest'],'registrySha256':before}
        need(libmod.inventory(render)[0]==files and libmod.inventory(retrieve)[0]==files and libmod.inventory(history)[0]==files,'FINAL_MEDIA_READBACK');run('package-after',[node,'scripts/verify-p4c-package.mjs']);receipt={'format':'tidcs-p4c-local-evidence-v1','runId':uuid.uuid4().hex,'status':'PASS_LOCAL_SYNTHETIC_PARTIAL','formalAcceptance':'BLOCKED','formalGatesPassed':0,'gateRegisterSha256':sha(ROOT/'evidence/P4C-GATE-REGISTER.json'),'gateCounts':counts,'packageManifestSha256':sha(ROOT/'P4C-MANIFEST.json'),'priorP0':p0,'tests':{'node':626,'python':48,'fail':0},'source':source,'renderReceiptSha256':files['receipt.json']['sha256'],'asset':archived,'preflights':reports,'events':events,'publicationBlocked':True,'releaseReady':False,'hostAcceptance':False,'fullAudiovisualAcceptance':False,'actualAVAttachment':False,'providerAuthorized':False,'externalCalls':0,'externalSpendMinor':0};write(output/'receipt.pending.json',receipt);need(jsonfile(output/'receipt.pending.json')==receipt,'RECEIPT_READBACK');(output/'receipt.pending.json').rename(output/'receipt.json');print(json.dumps(receipt,indent=2));print('PASS: P4C partial local synthetic chain; FORMAL ACCEPTANCE BLOCKED')
    except BaseException:
        print('BLOCKED: partial evidence retained; no successful P4C receipt. Do not reuse output directory.',file=sys.stderr);raise
if __name__=='__main__':main()
