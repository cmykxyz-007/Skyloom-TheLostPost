import unittest, collections, itertools
from isles import *

def reach(m,start=(0,80,0),floor=80,blocked=()):
 q=collections.deque([start]);seen={start:0}
 while q:
  x,y,z=q.popleft()
  if (x,y,z) in blocked:continue
  for a,b in ((x-1,z),(x+1,z),(x,z-1),(x,z+1)):
   for h in (y,y-1,y+1):
    t=(a,h,b)
    if t not in seen and h>=floor and m.solid(*t) and not any(m.solid(a,h+n,b) for n in (1,2)) and not m.solid(x,max(y,h)+2,z):
     q.append(t);seen[t]=seen[x,y,z]+1
 return seen

class Routes(unittest.TestCase):
 def test_find_fig(self):
  m=make();self.assertIn('Fig',m.pads,'Missing garden trail and Fig'); p=m.pads['Fig'];seen=reach(m)
  self.assertIn(p,seen);self.assertGreaterEqual(seen[p],50,'The maze has a trivial bypass')
  self.assertEqual(m.at(p[0],p[1]+1,p[2]),TAP);self.assertIn('setblock 0 85 9 sea_lantern',m.commands(*p))
  self.assertIn('Honeycomb',m.pads);self.assertIn(m.pads['Honeycomb'],seen)
  self.assertIn(p,reach(m,blocked=[m.pads['Honeycomb']]),'Extra must not be mandatory')
  self.assertTrue(any('gold' in a.get('text','').lower() for (x,y,z),a in m.be.items() if z<-10))
 def test_weave_by_foot(self):
  from copy import deepcopy
  base=make();self.assertIn('Purl',base.pads,'Missing east loom')
  start=reach(base);self.assertNotIn(base.pads['Purl'],start)
  for colors in itertools.product(('Sea','Rose'),repeat=3):
   m=deepcopy(base)
   for i,c in enumerate(colors):
    p=m.pads[f'{c}{i+1}'];self.assertIn(p,reach(m))
    self.assertNotIn(m.pads['Purl'],reach(m))
    words=m.commands(*p)[0].split();self.assertEqual(words[0],'fill')
    self.assertEqual(words[7],TEAL if c=='Sea' else ROSE)
    a,b,d,e,f,g=map(int,words[1:7]);self.assertEqual((b,f),(80,80));self.assertLessEqual(e-a,5)
    for x,z in itertools.product(range(a,e+1),range(d,g+1)):
     self.assertEqual(m.at(x,80,z),'air',(x,z));m.put(x,80,z,words[7])
   self.assertIn(m.pads['Purl'],reach(m));self.assertIn('setblock -4 85 9 sea_lantern',m.commands(*m.pads['Purl']))
   for i,c in enumerate(colors):self.assertEqual(m.at(16+i*8,80,0),TEAL if c=='Sea' else ROSE)
 def test_a_letter_and_space_to_make_something(self):
  m=make();self.assertIn('Send',m.pads,'No way to send letter');self.assertIn('Open',m.pads)
  self.assertIn(m.pads['Send'],reach(m));self.assertNotIn(m.pads['Open'],reach(m))
  switch=m.commands(*m.pads['Send']);build=[s for s in switch if ' run fill ' in s];self.assertGreaterEqual(len(build),1)
  for s in build:
   for w in WINDOWS:self.assertIn('if block '+coord(w)+' sea_lantern',s)
   t=s.split(' run fill ')[1].split();m.box(*map(int,t[:6]),t[6])
  seen=reach(m);self.assertTrue(all(m.pads[t] in seen for t in ['Open','Studio','Home']))
  self.assertIn('For '+recipient(),' '.join(m.commands(*m.pads['Open'])))
  self.assertTrue(any(c.startswith('clone ') for c in m.commands(*m.pads['Open'])))
  self.assertGreaterEqual(sum(k=='smooth_stone' for k in m.blocks.values()),80)
  kit=[c for c in m.commands(*m.pads['Studio']) if c.startswith('give ')]
  self.assertGreaterEqual(len(kit),5)
  for c in kit:
   a=c.split();self.assertIn('quantity=0',a[1]);properties=json.loads(a[-1]);names=next(iter(properties.values()))['blocks']
   self.assertTrue(all(i.endswith('_wool') or i=='smooth_stone' and a[2]!='shears' for i in names))
 def test_miss_is_a_discovery_not_a_reset(self):
  m=make();self.assertIn('Nib',m.pads,'A missed jump currently has no playable recovery.')
  self.assertEqual(m.at(-21,64,0),PAPER);d=reach(m,(-21,64,0),64)
  self.assertIn(m.pads['Nib'],d);self.assertNotIn(m.pads['Send'],d)
  homes=[p for k,p in m.pads.items() if k.startswith('Lift')];self.assertGreaterEqual(len(homes),9)
  self.assertLessEqual(min(d[p] for p in homes if p in d),16)
  self.assertTrue(all(p in d and any(c.startswith('tp ') for c in m.commands(*p)) for p in homes))
  self.assertGreaterEqual(len(d),14000)
  for x,z in itertools.product(range(-60,61),repeat=2):
   self.assertTrue(m.solid(x,64,z));self.assertIn((x,64,z),d)
  for q in range(-63,64):
   for b in (-63,63):
    for h in range(65,72):self.assertTrue(m.solid(q,h,b) and m.solid(b,h,q))
  for n,p in m.pads.items():
   x,h,z=p;self.assertEqual(m.at(*p),'command_block',n);self.assertIn(m.at(x,h+1,z),(PAD,TAP),n)
   for i,cmd in enumerate(m.commands(*p)):
    t=x,h-i,z
    self.assertEqual(m.at(*t),'chain_command_block' if i else 'command_block');self.assertEqual(m.attrs[t],dict(facing_direction=0,conditional_bit=False));self.assertEqual(m.be[t]['auto'],bool(i))
  self.assertTrue(all('kill ' not in cmd and 'gamemode' not in cmd for p in m.pads.values() for cmd in m.commands(*p)))
if __name__=='__main__':unittest.main(verbosity=2)
