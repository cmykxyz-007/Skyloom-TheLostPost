"""Verification for the optional browser edition compiled from the saved terrain."""
import unittest,importlib.util,os
from pathlib import Path
from isles import recipient,workshop
import proof
class WebMap(unittest.TestCase):
 def test_board_matches_the_save(self):
  self.assertIsNotNone(importlib.util.find_spec('book'),'No playable companion data from the saved geometry')
  import book
  w=Path(os.environ['CANDIDATE']);s=proof.read_save(w);b=book.project(s)
  self.assertEqual(b['world'],s['sha']);self.assertEqual((b['player'],b['workshop']),(recipient(),workshop()));self.assertEqual(set(b['spots']),set(s['routes']))
  for name,d in b['spots'].items():
   x,y,z=d['p'];self.assertEqual(b['tiles'][f'{x},{z}'][0] if y>=80 else 64,y)
   self.assertEqual(d['ops'],[proof.parse(c) for c in s['routes'][name]['ops']]);self.assertEqual(list(d['p']),list(s['routes'][name]['p']))
  self.assertEqual(b['tiles']['-33,0'][0],83);self.assertEqual(b['tiles']['0,0'][0],80);self.assertNotIn('-21,0',b['tiles']);self.assertNotIn('0,17',b['tiles']);self.assertEqual(b['tiles']['4,-20'][2],'hedge')
  self.assertEqual(sum(1 for v in b['tiles'].values() if v[1]=='smooth_stone'),105)
  self.assertTrue(all(b['tiles'][f'{x},-6'][2]=='walk' for x in range(-30,-14)))
  self.assertEqual(sum(k.endswith(',42') for k in b['memory'] if b['memory'][k]=='ochre_froglight'),sum(v=='ochre_froglight' for (x,y,z),v in s['blocks'].items() if y<40 and z==42))
if __name__=='__main__':unittest.main(verbosity=2)
