"""Run the local custody lifecycle using a new directory and a self-produced P3A v2 output."""
import argparse,importlib.util,json
from pathlib import Path
spec=importlib.util.spec_from_file_location('p3c_library',Path(__file__).with_name('p3c-library-close-fix.py'));m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
a=argparse.ArgumentParser(description=__doc__);a.add_argument('--source',required=True);a.add_argument('--library',required=True);a.add_argument('--retrieve-dir',required=True);a.add_argument('--historical-dir',required=True);a.add_argument('--font');v=a.parse_args()
source=m.local(v.source);library=m.local(v.library,False);retrieve=m.local(v.retrieve_dir,False);historical=m.local(v.historical_dir,False);paths=[source,library,retrieve,historical]
for i,x in enumerate(paths):
    for y in paths[i+1:]:m.separate(x,y)
for p in paths[1:]:m.need(not p.exists() and not p.is_symlink(),'NEW_DIRECTORY_REQUIRED')
lib=m.Library(library,True);r=lib.ingest(source,v.font);asset=r['assetId'];m.need(r['state']=='confirmed','CONFIRM');print('PASS: private local copy verified before confirmation')
lib=m.Library(library);m.need(lib.ingest(source,v.font)==r,'IDEMPOTENCE');m.need(lib.verify(asset)==r,'REOPEN');lib.retrieve(asset,retrieve);m.need(m.inventory(source)==m.inventory(retrieve),'RETRIEVAL');print('PASS: durable reopen, identical duplicate and exact retrieval')
archived=lib.archive(asset);m.need(archived['state']=='archived' and archived['originDigest']==r['originDigest'],'ARCHIVE');lib=m.Library(library);lib.retrieve(asset,historical);m.need(m.inventory(source)==m.inventory(historical) and lib.verify(asset)==archived,'HISTORY');print('PASS: archived historical bytes and audit readback');print(json.dumps({'status':'PASS_LOCAL_SYNTHETIC_CUSTODY','asset':archived,'hostAcceptance':False,'releaseReady':False},indent=2))
