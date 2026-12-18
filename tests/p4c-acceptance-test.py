import importlib.util, json, unittest, copy
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
s=importlib.util.spec_from_file_location('p4c',ROOT/'scripts/p4c-acceptance.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
class Tests(unittest.TestCase):
 def setUp(self):self.matrix=json.loads((ROOT/'evidence/P4C-GATE-REGISTER.json').read_text(encoding='utf-8'))
 def test_exact_count(self):self.assertEqual(sum(m.validate_matrix(self.matrix).values()),227)
 def test_duplicate(self):self.matrix['gates'][0]=copy.deepcopy(self.matrix['gates'][1]);self.assertRaises(RuntimeError,m.validate_matrix,self.matrix)
 def test_missing(self):self.matrix['gates'].pop();self.assertRaises(RuntimeError,m.validate_matrix,self.matrix)
 def test_group(self):self.matrix['gates'][0]['id']='07B.99/T01';self.assertRaises(RuntimeError,m.validate_matrix,self.matrix)
 def test_forged_pass(self):self.matrix['gates'][0]['status']='PASS';self.assertRaises(RuntimeError,m.validate_matrix,self.matrix)
 def test_missing_evidence(self):self.matrix['gates'][0]['evidenceCandidates']='';self.assertRaises(RuntimeError,m.validate_matrix,self.matrix)
 def test_bad_combined_id(self):self.matrix['gates'][-1]['id']='07B.12/AV-99';self.assertRaises(RuntimeError,m.validate_matrix,self.matrix)
 def test_json_diagnostics(self):self.assertEqual(m.extract_json('diagnostic\n{"status":"blocked"}\n'),{'status':'blocked'});self.assertRaises(RuntimeError,m.extract_json,'no receipt')
if __name__=='__main__':unittest.main(verbosity=2)
