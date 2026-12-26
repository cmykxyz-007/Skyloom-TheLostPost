"""The files in the project are exactly what its source makes, and personal copies stay out of it."""
import json,os,re,subprocess,sys,tempfile,unittest,zipfile
from pathlib import Path
from . import ROOT

def run(*args):
 env={k:v for k,v in os.environ.items() if k not in ('SKYLOOM_FOR','CANDIDATE')}
 return subprocess.run([sys.executable,'-B',str(ROOT/'build.py'),*map(str,args)],capture_output=True,text=True,env=env,timeout=240)

class Build(unittest.TestCase):
 def test_shipped_files_match_the_source(self):
  with tempfile.TemporaryDirectory(prefix='Skyloom again ') as td:
   r=run('--for','You','--out',td);self.assertEqual(r.returncode,0,r.stderr);t=Path(td)
   for made,shipped in (('Skyloom.html','Skyloom.html'),('Skyloom.mcworld','../world/Skyloom.mcworld'),('Skyloom.receipt.json','../world/Skyloom.receipt.json')):
    self.assertEqual((t/made).read_bytes(),(ROOT/shipped).read_bytes(),shipped+' is out of date. Run build.py.')
 def test_a_personal_copy(self):
  with tempfile.TemporaryDirectory(prefix='For someone ') as td:
   out=Path(td)/'new folder';r=run('--for','Robin','--out',out);self.assertEqual(r.returncode,0,r.stderr)
   self.assertEqual(sorted(p.name for p in out.iterdir()),['Skyloom.html','Skyloom.mcworld','Skyloom.receipt.json'])
   page=(out/'Skyloom.html').read_text();self.assertIn('<h1>Dear Robin,</h1>',page);self.assertNotIn('Dear You',page);self.assertIn('A sky full of mail for Robin.',page)
   board=json.loads(re.search(r'const BOARD=(\{.*\});\n',page)[1]);self.assertEqual((board['player'],board['workshop']),('Robin','Robin’s workshop'))
   with zipfile.ZipFile(out/'Skyloom.mcworld') as z:self.assertEqual(z.read('levelname.txt').decode(),'Skyloom - The Lost Post for Robin')
   self.assertNotIn('Robin',(out/'Skyloom.receipt.json').read_text())
 def test_personal_copies_cannot_land_in_the_project(self):
  before=sorted(p for p in ROOT.rglob('*') if '.git' not in p.parts and '__pycache__' not in p.parts)
  for out in (ROOT,ROOT.parent,ROOT.parent/'world',ROOT/'mine'):
   r=run('--for','Robin','--out',out);self.assertNotEqual(r.returncode,0);self.assertIn('outside this project',r.stderr)
  for args in (('--for','Robin'),('--out',tempfile.gettempdir()),('--for','R2 D2','--out',tempfile.gettempdir())):
   r=run(*args);self.assertNotEqual(r.returncode,0,args);self.assertNotIn('Traceback',r.stderr)
  self.assertEqual(before,sorted(p for p in ROOT.rglob('*') if '.git' not in p.parts and '__pycache__' not in p.parts))
if __name__=='__main__':unittest.main(verbosity=2)