"""Combined local source-bound production engine rehearsal, not formal acceptance."""
import argparse,hashlib,json,os,re,subprocess,sys,uuid
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def need(ok,code):
    if not ok:raise RuntimeError(code)
def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--output',required=True);p.add_argument('--host-root');p.add_argument('--square',action='store_true');a=p.parse_args()
    path=Path(a.output).absolute();output=path.parent.resolve(strict=True)/path.name;need(ROOT!=output and ROOT not in output.parents and not str(output).startswith(('\\\\','//')),'OUTPUT_OUTSIDE_PACKAGE')
    if a.host_root:
        host=Path(a.host_root).resolve(strict=True);need(host!=output and host not in output.parents and output not in host.parents,'OUTPUT_OUTSIDE_HOST')
    output.mkdir(exist_ok=False);logs=output/'logs';logs.mkdir();events=[];py=[sys.executable,'-B']
    def stage(name,args,timeout=900):
        path=logs/(name+'.log');print('START: '+name,flush=True)
        with path.open('xb') as f:res=subprocess.run(args,cwd=ROOT,stdout=f,stderr=subprocess.STDOUT,timeout=timeout,env={**os.environ,'PYTHONUTF8':'1','PYTHONDONTWRITEBYTECODE':'1','NODE_DISABLE_COLORS':'1'})
        need(res.returncode==0,'FAILED_STAGE '+name);events.append(dict(stage=name,exitCode=0,logSha256=sha(path)));print('PASS: '+name,flush=True);return path.read_text(encoding='utf-8',errors='replace')
    try:
        stage('package-before',['node','scripts/verify-p4d-package.mjs'])
        p0=None
        if a.host_root:
            js='import {verifyFinished} from "./scripts/p0-combined-trace.mjs"; console.log(await verifyFinished(process.argv[1],"b8e2f5bfdfda21c9e804aef6e8e9fb97"));'
            name=stage('p0-readback',['node','--input-type=module','-e',js,str(host)]).strip();need(re.fullmatch(r'TIDCS-P0-COMBINED-EVIDENCE-\d+\.json',name),'P0_RECEIPT');p0=dict(receipt=name,sha256=sha(host/name),scope='prior native publisher/narration only')
        tests=sorted(str(x.relative_to(ROOT)) for x in (ROOT/'tests').glob('*.test.mjs'));log=stage('node-tests',['node','--experimental-strip-types','--test','--test-reporter=spec',*tests]);need(re.search(r'(?m)^ℹ tests 640\s*$',log) and re.search(r'(?m)^ℹ pass 640\s*$',log) and all(re.search(r'(?m)^ℹ '+k+r' 0\s*$',log) for k in ('fail','cancelled','skipped','todo')),'NODE_COUNTS')
        for name,script,num in [('aac','p3a-aac-timeline-test.py',18),('custody','p3c-library-close-fix-test.py',22),('matrix','p4c-acceptance-test.py',8)]:
            log=stage(name+'-tests',[*py,'tests/'+script]);need('Ran '+str(num)+' tests' in log and re.search(r'(?m)^OK\s*$',log),'PYTHON_COUNTS')
        results=[]
        for profile,seconds in [('landscape',60),('portrait',120)]+([('square',60)] if a.square else []):
            inputs=output/('source-'+profile);render=output/('render-'+profile)
            stage('source-'+profile,[*py,'scripts/p4d-demo.py','--profile',profile,'--seconds',str(seconds),'--output',str(inputs)])
            stage('render-'+profile,[*py,'scripts/p4d-render.py','--workspace',str(inputs/'workspace.json'),'--audio',str(inputs/'audio.json'),'--wav',str(inputs/'narration.wav'),'--output',str(render)])
            stage('readback-'+profile,[*py,'scripts/p4d-render.py','--verify',str(render)])
            m=json.loads((render/'render-manifest.json').read_text(encoding='utf-8'));r=json.loads((render/'receipt.json').read_text(encoding='utf-8'));need(m['source']['frames']==seconds*30 and m['verification']['aac']['playableSamples']==seconds*48000 and m['verification']['openMouthFrames']>0 and r['publicationBlocked'] is True and all(r[k] is False for k in ('releaseReady','providerAuthorized','hostAuthorityVerified','approvedCharacterVerified','speechOriginVerified')),'RENDER_SCOPE')
            results.append(dict(profile=profile,seconds=seconds,frames=m['source']['frames'],receiptSha256=sha(render/'receipt.json'),source=m['source'],verification=m['verification']))
        stage('package-after',['node','scripts/verify-p4d-package.mjs'])
        receipt=dict(format='tidcs-p4d-local-evidence-v1',status='PASS_LOCAL_SOURCE_BOUND_CANDIDATE',runId=uuid.uuid4().hex,formalAcceptance='BLOCKED',formalGatesPassed=0,gateCounts={'REVIEW_REQUIRED':206,'BLOCKED':21},priorP0=p0,tests=dict(node=640,python=48,fail=0),renders=results,events=events,publicationBlocked=True,providerAuthorized=False,releaseReady=False,hostAcceptance=False,actualAVAttachment=False,approvedCharacterVerified=False,speechOriginVerified=False,externalCalls=0,externalSpendMinor=0)
        with (output/'receipt.pending').open('x',encoding='utf-8') as f:json.dump(receipt,f,indent=2);f.flush();os.fsync(f.fileno())
        need(json.loads((output/'receipt.pending').read_text(encoding='utf-8'))==receipt,'RECEIPT_READBACK');(output/'receipt.pending').rename(output/'receipt.json')
        print('PASS: P4D local source-bound production engine; FORMAL ACCEPTANCE BLOCKED')
    except BaseException:
        print('BLOCKED: incomplete evidence retained; use a new directory for any retry',file=sys.stderr);raise
if __name__=='__main__':main()
