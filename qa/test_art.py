import unittest, importlib.util,io
class Art(unittest.TestCase):
 def test_shelf_thumbnail(self):
  self.assertIsNotNone(importlib.util.find_spec('cover'),'No original world icon or cover yet')
  from PIL import Image
  import cover
  im=Image.open(io.BytesIO(cover.icon()));im.load();self.assertEqual(im.format,'JPEG');self.assertEqual(im.size,(800,450))
  self.assertFalse(im.getexif());self.assertGreater(len(set(im.convert('RGB').resize((80,45)).get_flattened_data())),500)
  self.assertTrue(all(hi-lo>160 for lo,hi in im.getextrema()))
if __name__=='__main__':unittest.main(verbosity=2)
