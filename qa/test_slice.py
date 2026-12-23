"""One playable beat: from the hub to Pip, from a plate back to the hub."""
from importlib.util import find_spec
import unittest,collections

class Slice(unittest.TestCase):
 def test_walk_to_the_moth_and_light_a_lamp(self):
  self.assertIsNotNone(find_spec('isles'),'The world and the first stamp do not exist yet')
  from isles import make
  m=make();self.assertEqual(m.spawn,(0,81,0)); self.assertEqual(m.at(0,81,0),'air')
  start=(0,80,0);q=collections.deque([start]);seen={start}
  while q:
   x,y,z=q.popleft()
   for a,b in ((x-1,z),(x+1,z),(x,z-1),(x,z+1)):
    for h in (y,y-1,y+1):
     t=(a,h,b)
     if t not in seen and h>=80 and m.solid(*t) and not any(m.solid(a,h+n,b) for n in (1,2)):
      q.append(t);seen.add(t)
  self.assertIn((-33,83,0),seen,'An easy route to Pip must exist without a long jump')
  self.assertEqual(m.at(-33,84,0),'light_weighted_pressure_plate')
  self.assertNotEqual(m.at(4,85,9),'sea_lantern')
  self.assertIn('setblock 4 85 9 sea_lantern',m.commands(-33,83,0))
  self.assertTrue(any('tp ' in v for v in m.commands(-33,83,0)))
  self.assertFalse(any('jump_boost' in v for v in m.commands(-33,83,0)))
  self.assertTrue(any('jump_boost' in v for v in m.commands(-16,80,0)))

if __name__=='__main__':unittest.main(verbosity=2)
