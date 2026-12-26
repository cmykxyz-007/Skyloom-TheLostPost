"""Offline scenic proof of the archive — colors are illustrative, no game assets."""
from pathlib import Path
from importlib.util import find_spec
import unittest,os
class Scene(unittest.TestCase):
 def test_frames(self):
  self.assertIsNotNone(find_spec('views'),'No archive-derived 3D proof')
  import views,frames
  c=views.inspect(frames.freeze(Path(os.environ['CANDIDATE'])),True)
  self.assertEqual(len(c),6)
  for i,(name,pic,count) in enumerate(c):
   self.assertGreater(count,130,'A real foreground should be present for '+name);self.assertEqual(pic.size,(960,540));self.assertGreater(len(set(pic.resize((160,90)).get_flattened_data())),160);print(name,count)
if __name__=='__main__':unittest.main(verbosity=2)
