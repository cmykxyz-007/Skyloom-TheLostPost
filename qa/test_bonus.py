"""Check sight lines through the save, and every subset of the optional post-office pins."""
import os,tempfile,unittest,itertools
from pathlib import Path
from isles import *
import proof
class Secrets(unittest.TestCase):
 def test_clear_address(self):
  m=make(); blocked=[]
  for (a,y,c),k in m.blocks.items():
   if c==42 and 32<=y<=38:
    # Preserve the line of sight from the activation tile through the full glyph.
    for z in range(30,42):
     t=(z-29)/13;x=round(a*t);h=round(82.15+(y+53-82.15)*t)
     if m.solid(x,h,z):blocked.append(((a,y+53,c),(x,h,z)))
  self.assertEqual(blocked,[],'Move the tree canopies so both ends of the name can be read')
 def test_launch_sightline_and_edges(self):
  m=make()
  for x,h in [(-18,80),(-25,83)]:
   for z in (-2,2):self.assertFalse(m.solid(x,h+2,z),'High posts obscure Pip and the landing from the runway')
  self.assertEqual(m.at(-23,83,0),'air');self.assertTrue(m.solid(-23,82,0));self.assertTrue(m.solid(-24,83,0))
  self.assertTrue(any('3 hidden pins' in ent.get('text','') for ent in m.be.values()))
 def test_pin_challenge(self):
  import export_world
  with tempfile.TemporaryDirectory(prefix='pins ') as td:
   w=Path(os.environ['CANDIDATE']) if 'CANDIDATE' in os.environ else export_world.build(make(),Path(td)/'Pins.mcworld',None)
   b=proof.read_save(w);tested=[]
   for opt in itertools.product((False,True),repeat=3):
    r=proof.Run(b)
    if opt[0]:
     self.assertEqual(r.at(-21,64,0),PAPER);r.pos=(-21,64,0);r.step('Nib');self.assertEqual(r.pos,(0,80,0))
    if opt[1]:r.step('Honeycomb')
    for n in ('Fig','Pip','Sea1','Rose2' if opt[2] else 'Sea2','Sea3','Purl','Send','Open'):r.step(n)
    self.assertEqual(sum(r.at(x,87,9)==GOLD for x in [4,0,-4]),sum(opt))
    self.assertTrue(all(r.at(x,y+53,z)==k for (x,y,z),k in make().blocks.items() if z==42 and 32<=y<=38),'The name appears with or without the pins')
    self.assertEqual(r.at(0,94,42)=='pink_concrete',all(opt),'Only the third optional pin earns the heart in the sky')
    self.assertEqual(any('Nib' in msg for msg in r.text),all(opt));tested.append(''.join(str(int(c)) for c in opt))
   print('Checked pin subsets:',tested)
if __name__=='__main__':unittest.main(verbosity=2)
