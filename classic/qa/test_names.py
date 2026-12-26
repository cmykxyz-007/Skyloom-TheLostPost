"""A copy can be addressed to anyone, and the project itself is addressed to nobody."""
import os,string,unittest
from unittest import mock
import isles

def addressed(name):return mock.patch.dict(os.environ,{'SKYLOOM_FOR':name})
def written(m):
 """Read the hidden sky lettering back off the map, as seen by a player looking south."""
 cells={(x,y) for (x,y,z) in m.blocks if z==42 and 32<=y<=38 and abs(x)<=9}
 if not cells:return ''
 left=max(x for x,_ in cells);right=min(x for x,_ in cells);book={tuple(v):k for k,v in isles.glyphs().items()};word=''
 # Narrow letters do not fill their cell, so the layout, not the ink, fixes the columns.
 for n in (1,2,3):
  word='';start=3*(n-1)+2
  for i in range(n):
   rows=tuple(''.join('#' if (start-6*i-j,38-r) in cells else '.' for j in range(5)) for r in range(7));word+=book.get(rows,'?')
  if '?' not in word and left<=start and right>=start-6*n+2:return word
 return '?'

class Names(unittest.TestCase):
 def test_the_project_names_nobody(self):
  with mock.patch.dict(os.environ):
   os.environ.pop('SKYLOOM_FOR',None);self.assertEqual(isles.recipient(),'You')
   self.assertEqual(isles.world_title(),'Skyloom - The Lost Post');self.assertEqual(isles.workshop(),'Your workshop')
   m=isles.make();self.assertEqual(written(m),'YOU')
   signs=[a['text'] for a in m.be.values() if a['id']=='Sign'];self.assertTrue(any(t.startswith('Dear You,') for t in signs))
   self.assertIn('title @a title For You',m.commands(*m.pads['Open']))
 def test_every_letter_can_be_drawn(self):
  g=isles.glyphs();self.assertEqual(''.join(sorted(g)),string.ascii_uppercase)
  for k,rows in g.items():
   self.assertEqual([len(r) for r in rows],[5]*7,k);self.assertLessEqual(set(''.join(rows)),{'#','.'},k)
  self.assertEqual(len({tuple(v) for v in g.values()}),26,'Two letters look the same')
 def test_short_names_reach_the_sky(self):
  names=[a for a in string.ascii_uppercase]+['Jo','Bo','Ada','Max','Zoe','Kit','Wyn']
  for name in names:
   with self.subTest(name),addressed(name):
    m=isles.make();self.assertEqual(written(m),name.upper());self.assertIn('for '+name,isles.world_title())
    self.assertTrue(any('Look above your name!' in c for c in m.commands(*m.pads['Open'])))
 def test_longer_names_keep_the_letter_and_the_title(self):
  with addressed('Beatrice'):
   m=isles.make();self.assertEqual(written(m),'YOU');self.assertEqual(isles.workshop(),'Beatrice’s workshop')
   self.assertTrue(any(a.get('text','').startswith('Dear Beatrice,') for a in m.be.values()))
   self.assertIn('title @a title For Beatrice',m.commands(*m.pads['Open']))
   self.assertFalse(any('your name' in c for c in m.commands(*m.pads['Open'])),'The sky does not show this name')
 def test_unusable_names_are_refused_kindly(self):
  for bad in ('','Two Words','Alexandria','R2D2','"; say hi'):
   with self.subTest(bad),addressed(bad),self.assertRaisesRegex(ValueError,'1 to 8'):isles.recipient()
if __name__=='__main__':unittest.main(verbosity=2)
