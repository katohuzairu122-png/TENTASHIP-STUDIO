"""Read verified synthetic custody metadata only; no import, attachment, archive or publisher writes."""
import argparse, importlib.util, json
from pathlib import Path
spec=importlib.util.spec_from_file_location('p3c_close_fix',Path(__file__).with_name('p3c-library-close-fix.py'))
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
a=argparse.ArgumentParser(description=__doc__);a.add_argument('--library',required=True);a.add_argument('--asset',required=True);a.add_argument('--origin',required=True);v=a.parse_args()
lib=m.Library(v.library);summary=lib.verify(v.asset)
m.need(summary['originDigest']==v.origin,'EXPECTED_ORIGIN_MISMATCH')
print(json.dumps(summary,separators=(',',':')))
