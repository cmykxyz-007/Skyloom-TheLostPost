"""Test the game's emitted trigger language and exact result, not just the author's intent."""
import os, unittest, itertools, tempfile
from importlib.util import find_spec
from pathlib import Path
from isles import *
def lettering(m):
 # The hidden master copy of the name, and where the last letter should put it.
 return {(x,y+53,z):k for (x,y,z),k in m.blocks.items() if 31<=y<=38 and z in (42,43) and abs(x)<=12}
class Play(unittest.TestCase):
 def test_full_adventure(self):
  self.assertIsNotNone(find_spec('proof'),'Missing package-level behavioral reader')
  import proof,export_world
  with tempfile.TemporaryDirectory(prefix='Skyloom play ') as td:
   f=Path(td);dest=Path(os.environ['CANDIDATE']) if 'CANDIDATE' in os.environ else export_world.build(make(),f/'Check.mcworld',None)
   board=proof.read_save(dest);self.assertEqual(board['blocks'],make().blocks)
   self.assertIn('Nib',board['routes']);self.assertEqual(len(board['routes']),len(make().pads))
   ids=set()
   for order,pattern in itertools.product(itertools.permutations(('Fig','Pip','Purl')),itertools.product(('Sea','Rose'),repeat=3)):
    run=proof.Run(board);self.assertTrue(run.can_walk('Wings'));run.step('Wings');self.assertEqual(set(run.effects),{'slow_falling','jump_boost'})
    for i,moth in enumerate(order):
     run.step('Send');self.assertFalse(run.can_walk('Open'));self.assertEqual(run.at(0,80,18),'air');self.assertEqual(len(run.text),1,'One missing friend per hint, never three messages colliding');self.assertIn('actionbar',run.text[0]);self.assertTrue(any(m in run.text[0] for m in order[i:]))
     if moth=='Purl':
      for j,hue in enumerate(pattern):
       self.assertFalse(run.can_walk('Purl'));run.step(hue+str(j+1));self.assertEqual(run.at(16+j*8,80,0),TEAL if hue=='Sea' else ROSE)
      self.assertEqual(run.at(-4,87,9)==GOLD,pattern==('Sea','Rose','Sea'))
     run.step(moth);self.assertEqual(run.pos,(0,80,0))
     self.assertEqual(sum(run.at(*w)==LIT for w in WINDOWS),i+1)
     self.assertIn(moth+' is awake!', ' '.join(run.text))
     run.step(moth);self.assertEqual(sum(run.at(*w)==LIT for w in WINDOWS),i+1)
    self.assertFalse(run.can_walk('Open'));run.step('Send');self.assertTrue(run.can_walk('Open'))
    for j,c in enumerate(pattern):
     self.assertTrue(all(run.at(x,80,z)==(TEAL if c=='Sea' else ROSE) for x in range(-2,2) for z in range(12+5*j,17+5*j)))
    sky=lettering(make());self.assertGreater(len(sky),20);self.assertTrue(all(run.at(*p)=='air' for p in sky if p[2]==42));run.step('Open');self.assertIn('For '+recipient(),' '.join(run.text))
    self.assertTrue(all(run.at(*p)==k for p,k in sky.items() if p[2]==42),'The whole name should appear');run.step('Studio');self.assertEqual(len(run.kit),6);saved=run.kit.copy();run.step('Studio');self.assertEqual(run.kit,saved)
    self.assertEqual(run.kit.pop('shears'),1);run.step('Studio');self.assertEqual(run.kit,saved);run.step('Home');self.assertEqual(run.pos,(0,80,0))
    ids.add((order,pattern))
   self.assertEqual(len(ids),48)
   print('Complete order x weave runs after disk readback:',len(ids))
if __name__=='__main__':unittest.main(verbosity=2)
