"""Does a reader that shares no code with ours find the same world in the finished file?"""
import base64,json,os,shutil,subprocess,tempfile,unittest,zipfile
from pathlib import Path
from isles import make,world_title
HERE=Path(__file__).resolve().parent;NODE=shutil.which('node')
def ready():
 return bool(NODE) and not subprocess.run([NODE,'-e',"for(const n of ['chunk','registry','nbt'])require('prismarine-'+n)"],cwd=HERE,capture_output=True).returncode

class SecondReader(unittest.TestCase):
 @unittest.skipUnless(ready(),'needs Node.js and: npm install --no-save prismarine-chunk prismarine-registry prismarine-nbt')
 def test_every_block_sign_and_command(self):
  import leveldb
  b64=lambda v:base64.b64encode(v).decode()
  with tempfile.TemporaryDirectory(prefix='Second reader ') as td,zipfile.ZipFile(os.environ['CANDIDATE']) as z:
   z.extractall(td);db=leveldb.LevelDB(str(Path(td)/'db'))
   try:records=[[b64(k),b64(v)] for k,v in db.items()]
   finally:db.close()
   level=b64(z.read('level.dat'))
  r=subprocess.run([NODE,str(HERE/'reader.cjs')],input=json.dumps({'records':records,'level':level}),capture_output=True,text=True,timeout=240)
  self.assertEqual(r.returncode,0,r.stderr[-900:]);got=json.loads(r.stdout);m=make()
  found={(x,y,z):k for x,y,z,k,_ in got['blocks']};self.assertEqual(len(found),len(got['blocks']));self.assertEqual(found,m.blocks)
  states={(x,y,z):s for x,y,z,_,s in got['blocks']}
  for p,want in m.attrs.items():
   for k,v in want.items():self.assertEqual(states[p][k],v,(p,m.at(*p),k))
  actors={(a['x'],a['y'],a['z']):a for a in got['actors']};self.assertEqual(set(actors),set(m.be))
  for p,want in m.be.items():
   a=actors[p];self.assertEqual(a['id'],want['id'])
   if want['id']=='Sign':self.assertEqual((a['FrontText']['Text'],a['BackText']['Text']),(want['text'],)*2)
   else:self.assertEqual((a['Command'],bool(a['auto']),a['LPCommandMode']),(want['cmd'],bool(want['auto']),want['mode']))
  self.assertEqual(got['level'],{'name':world_title(),'spawn':list(m.spawn),'creative':2,'commands':1})
  print('Second reader agrees on',len(found),'blocks,',len(m.attrs),'block states and',len(actors),'signs and commands')
if __name__=='__main__':unittest.main(verbosity=2)
