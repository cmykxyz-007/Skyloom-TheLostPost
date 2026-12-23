"""Second read path and bounded logic audit, not an emulator or a Bedrock client.
Decode the actual archive, follow plate-driven chains DOWN, and interpret only the
commands generated here. No shell, no network, no execution of foreign commands.
"""
import collections,hashlib,itertools,json,math,re,struct,sys,tempfile,zipfile,stat
from pathlib import Path
import amulet_nbt as n,leveldb
from isles import make,ROOT,AIRY,target

def decode(buf):
 ctx=n.ReadContext();t=n.load(buf,compressed=False,little_endian=True,read_context=ctx).compound;assert ctx.offset>0
 return t,buf[ctx.offset:]

def read_save(path):
 path=Path(path);sha=hashlib.sha256(path.read_bytes()).hexdigest();blocks={};states={};actors={};signs={};routes={};levels={}
 with tempfile.TemporaryDirectory(prefix='Closed copy ') as td,zipfile.ZipFile(path) as z:
  assert z.testzip()==None and len(z.namelist())==len({name.casefold() for name in z.namelist()})
  assert sum(i.file_size for i in z.infolist())<12000000
  for i in z.infolist():
   assert re.fullmatch(r'(level\.dat|levelname\.txt|world_icon\.jpeg|db/(CURRENT|MANIFEST-\d+|\d+\.(ldb|log)))',i.filename) and not stat.S_ISLNK(i.external_attr>>16)
  assert re.fullmatch(rb'MANIFEST-[0-9]+\n',z.read('db/CURRENT'))
  if 'world_icon.jpeg' in z.namelist():
   receipt=json.loads(path.with_suffix('.receipt.json').read_text());assert sha==receipt['world']
   assert {k:hashlib.sha256(z.read(k)).hexdigest() for k in z.namelist()}==receipt['members']
   assert all(hashlib.sha256((ROOT/k).read_bytes()).hexdigest()==receipt['source'][k] for k in ('isles.py','export_world.py'))
  data=z.read('level.dat');settings,rem=decode(data[8:]);assert not rem and struct.unpack('<II',data[:8])==(10,len(data)-8)
  assert not settings['LANBroadcast'].py_int and not settings['MultiplayerGame'].py_int and settings['commandblocksenabled'].py_int and settings['commandsEnabled'].py_int
  assert not settings['falldamage'].py_int and settings['GameType'].py_int==2 and settings['spawnradius'].py_int==0
  z.extractall(td);db=leveldb.LevelDB(str(Path(td)/'db'))
  try:
   for key,val in db.items():
    assert len(key) in (9,10);cx,cz,t=struct.unpack('<iiB',key[:9]);x0,z0=cx*16,cz*16
    if t==47:
     assert val[:3]==b'\x09\x01'+key[9:10];y0=16*struct.unpack('b',val[2:3])[0];width=val[3]>>1;assert not val[3]&1 and width in (1,2,3,4,5,6,8,16)
     nper=32//width;count=math.ceil(4096/nper);words=struct.unpack_from(f'<{count}I',val,4);size=struct.unpack_from('<I',val,4*count+4)[0]; val=val[4*count+8:];pal=[];assert 0<size<=1<<width
     for j in range(size):
      raw,val=decode(val);assert raw['name'].py_str.startswith('minecraft:');k=raw['name'].py_str[10:];pal.append((k,{k1:v.py_data for k1,v in raw['states'].items()}))
     assert not val
     for i in range(4096):
      w=(words[i//nper]>>((i%nper)*width))&((1<<width)-1);k,attr=pal[w]
      if k=='air':continue
      q=(x0+i//256,y0+i%16,z0+i//16%16);assert q not in blocks;blocks[q]=k
      if attr:states[q]=attr
    elif t==49:
     while val:
      a,val=decode(val);q=tuple(a[c].py_int for c in 'xyz');assert q not in actors and (cx,cz)==(q[0]//16,q[2]//16);actors[q]=a
      if a['id'].py_str=='Sign':
       signs[q]=a['FrontText']['Text'].py_str;assert signs[q]==a['BackText']['Text'].py_str and a['IsWaxed'].py_int
    elif t==43:
     assert val[512:517]==b'\x01\x01\x00\x00\x00' and val[517:]==b'\xff'*24
     levels[cx,cz]=struct.unpack_from('<256H',val)
    else:assert t in (44,54)
  finally:db.close()
 tops={};used=set()
 for (x,y,z),k in blocks.items():tops[x,z]=max(tops.get((x,z),-64),y)
 for (cx,cz),arr in levels.items():
  for i,t in enumerate(arr):
   q=16*cx+i%16,16*cz+i//16
   # The guard wall bounds the map at +/-63. The outside strip of the -4 chunks is empty.
   if q not in tops:assert t==0 and -64 in q,(q,t)
   else:assert t==tops[q]+65,(q,t,tops[q])
 model=make();assert blocks==model.blocks and set(actors)==set(model.be)
 for label,p in model.pads.items():
  x,h,z=p; assert blocks[x,h+1,z] in ('light_weighted_pressure_plate','stone_pressure_plate');seq=[]
  while (x,h,z) in actors:
   q=x,h,z;assert q not in used;used.add(q)
   a=actors[q];st=states[q];assert a['id'].py_str=='CommandBlock' and a['Version'].py_int==33
   assert st['facing_direction']==0 and not st['conditional_bit'] and a['auto'].py_int==int(bool(seq)) and not a['TickDelay'].py_int
   assert blocks[q]==('chain_command_block' if seq else 'command_block')
   cmd=a['Command'].py_str;assert '\n' not in cmd and 1<len(cmd)<=512
   if '@p[' in cmd:assert target(p)[:-1] in cmd
   seq.append(cmd);h-=1
  assert seq and seq==model.commands(*p);routes[label]={'p':p,'ops':seq}
 assert used|set(signs)==set(actors)
 return dict(blocks=blocks,routes=routes,signs=signs,sha=sha,regions=len(levels))

def volume(a,b):
 assert all(l<=r for l,r in zip(a,b));size=math.prod(r-l+1 for l,r in zip(a,b));assert size<=32768
 return itertools.product(*(range(l,r+1) for l,r in zip(a,b)))

def parse(c):
 words=c.split();guards=[]
 if words[0]=='execute':
  words=words[1:]
  if words[:4]==['as','@a','at','@s']:words=words[4:]
  while words[0] in ('if','unless'):
   assert words[1]=='block';guards.append([words[0],*map(int,words[2:5]),words[5]]);words=words[6:]
  assert words.pop(0)=='run',c
 op=words[0];args=words[1:]
 if op=='setblock':assert len(args)==4;args=[*map(int,args[:3]),args[3]]
 elif op=='fill':
  assert len(args)==7 or (len(args)==9 and args[7]=='replace');args=[*map(int,args[:6]),*args[6:]]
 elif op=='clone':
  assert len(args)==11 and args[-2:]==['masked','normal'];args=list(map(int,args[:9]))
 elif op=='effect':assert args[1] in ('jump_boost','slow_falling') and len(args)==5 and args[-1]=='true';args=[args[1],int(args[2]),int(args[3])]
 elif op=='tp':assert args[1:]==['0.5','81','0.5','0','0'];args=[0,80,0]
 elif op=='title':assert args[1] in ('title','actionbar','subtitle');args=[args[1],' '.join(args[2:])]
 elif op=='playsound':assert len(args)==7 and args[1] in ('@s','@a');args=[args[0],float(args[-1])]
 elif op=='give':
  assert len(args)==5 and 'hasitem={item='+args[1]+',quantity=0}' in args[0];args=[args[1],int(args[2]),json.loads(args[-1])]
 else:raise AssertionError('unmodelled '+c)
 return [guards,op,args]

class Run:
 def __init__(self,board):
  self.b=board;self.pos=(0,80,0);self.changes={};self.kit={};self.effects={};self.text=[];self.sounds=[];self.typed={k:[parse(c) for c in r['ops']] for k,r in board['routes'].items()};self.plates={r['p'] for r in board['routes'].values()}
 def at(self,x,y,z):return self.changes.get((x,y,z),self.b['blocks'].get((x,y,z),'air'))
 def solid(self,x,y,z):return self.at(x,y,z) not in AIRY
 def can_walk(self,name):
  dest=self.b['routes'][name]['p'];q=collections.deque([self.pos]);seen=set(q);floor=64 if self.pos[1]<76 else 80
  while q:
   a=q.popleft()
   if a==dest:return True
   if a!=self.pos and a in self.plates:continue
   x,y,z=a
   for i,j in ((x+1,z),(x-1,z),(x,z+1),(x,z-1)):
    for h in (y,y+1,y-1):
     pt=(i,h,j)
     if pt in seen or h<floor:continue
     if self.solid(i,h,j) and not self.solid(i,h+1,j) and not self.solid(i,h+2,j) and not self.solid(x,max(y,h)+2,z):
      q.append(pt);seen.add(pt)
  return False
 def step(self,name):
  assert self.can_walk(name),(self.pos,name);self.pos=self.b['routes'][name]['p'];self.text=[];self.sounds=[]
  for tests,op,a in self.typed[name]:
   if not all((self.at(x,y,z)==k)==(rule=='if') for rule,x,y,z,k in tests):continue
   if op=='setblock':self.changes[tuple(a[:3])]=a[3]
   if op=='fill':
    for p in volume(a[:3],a[3:6]):
     if len(a)==7 or self.at(*p)==a[8]:self.changes[p]=a[6]
   if op=='clone':
    source=list(volume(a[:3],a[3:6]));loaded={p:self.at(*p) for p in source}
    for p,k in loaded.items():
     dst=tuple(p[i]-a[i]+a[i+6] for i in range(3));assert dst not in loaded
     if k!='air':self.changes[dst]=k
   if op=='give':self.kit.setdefault(a[0],a[1])
   if op=='effect':self.effects[a[0]]=list(a[1:])
   if op=='title':self.text.append(' '.join(a))
   if op=='playsound':self.sounds.append(a)
   if op=='tp':self.pos=tuple(a)
  assert not self.plates.intersection(self.changes)

if __name__=='__main__':
 b=read_save(sys.argv[1]);g=Run(b);print('Read package',b['sha'],'from',sys.argv[1]);print('Regions, occupied blocks, signs, pads, commands:',b['regions'],len(b['blocks']),len(b['signs']),len(b['routes']),sum(map(len,g.typed.values())))
 for k in ('Send','Wings','Pip','Fig','Sea1','Rose2','Sea3','Purl','Send','Open','Studio','Home'):
  g.step(k);print(k,g.pos,g.text,len(g.changes))
