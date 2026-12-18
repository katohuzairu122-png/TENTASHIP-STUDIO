"""Export a closed P4D candidate bundle for isolated native MEDIA draft preview.
Never sends a request, grants origin authority or creates a publishable attachment.
"""
import argparse, hashlib, json, os, re, struct, sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from p4d_governed_import import library as lib

CAP=12*1024*1024
COMPONENTS={'video':'candidate.mp4','captions':'candidate.vtt','transcript':'candidate.txt'}
PROFILES={(1920,1080):'landscape',(1080,1920):'portrait',(1080,1080):'square'}

def export(source,output,font=None):
    source=lib.legacy.local(source)
    out=Path(output).expanduser().absolute()
    lib.need(out.suffix=='.tidcsav' and not out.exists() and not out.is_symlink(),'NEW_OUTPUT_REQUIRED')
    parent=out.parent.resolve(strict=True);out=parent/out.name
    lib.need(source not in out.parents and not str(out).startswith(('\\\\','//')),'OUTPUT_MUST_BE_SEPARATE_LOCAL')
    files,plan,_=lib.scan(source)
    _,checked=lib.verified(source,font)
    lib.need(checked==plan and lib.scan(source)[0]==files,'SOURCE_DRIFT')
    canvas=plan['canvas'];profile=PROFILES.get((canvas['width'],canvas['height']))
    lib.need(profile is not None and canvas['fpsNumerator']==30 and canvas['fpsDenominator']==1,'PROFILE')
    frames=plan['frames'];lib.need(frames%3==0 and 30<=frames<=3600,'PREVIEW_DURATION')
    lib.need(isinstance(plan['locale'],str) and re.fullmatch(r'[a-z]{2}(?:-[A-Z]{2})?',plan['locale']),'PREVIEW_LOCALE')
    parts={p:dict(bytes=files[n]['bytes'],sha256=files[n]['sha256']) for p,n in COMPONENTS.items()}
    header=dict(format='tidcs-native-preview-v1',profile=profile,locale=plan['locale'],durationMs=frames*1000//30,sourceReceiptSha256=files['receipt.json']['sha256'],parts=parts)
    raw=json.dumps(header,ensure_ascii=False,separators=(',',':')).encode()
    lib.need(len(raw)<=4096 and 12+len(raw)+sum(v['bytes'] for v in parts.values())<=CAP,'PREVIEW_BUNDLE_LIMIT')
    payload=[]
    for p,name in COMPONENTS.items():
        data=lib.render.read(source/name,CAP)
        lib.need(len(data)==parts[p]['bytes'] and hashlib.sha256(data).hexdigest()==parts[p]['sha256'],'COMPONENT_CHANGED')
        payload.append(data)
    lib.need(lib.scan(source)[0]==files,'SOURCE_DRIFT')
    data=b'TIDCSAV1'+struct.pack('>I',len(raw))+raw+b''.join(payload)
    created=False
    try:
        with out.open('xb') as f:
            created=True;f.write(data);f.flush();os.fsync(f.fileno())
        lib.need(lib.legacy.hash_file(out,CAP)==dict(bytes=len(data),sha256=hashlib.sha256(data).hexdigest()),'EXPORT_READBACK')
    except BaseException:
        if created:out.unlink(missing_ok=True)
        raise
    return dict(status='PASS_LOCAL_PREVIEW_EXPORT',profile=profile,bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),publicationBlocked=True,actualAVAttachment=False,releaseReady=False,providerAuthorized=False,hostAcceptance=False,sourceAuthorityVerified=False)

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--source',required=True);p.add_argument('--output',required=True);p.add_argument('--font');a=p.parse_args()
    print(json.dumps(export(a.source,a.output,a.font),indent=2))

if __name__=='__main__':main()
