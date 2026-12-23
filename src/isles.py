"""Skyloom • The Lost Post. Original geometry. No game assets or existing saves as input.
Player coordinates are X,Y,Z; contents keyed by ground block, not by eye height.
"""
import math, os, json, random, itertools, re
from pathlib import Path
ROOT=Path(__file__).resolve().parent
INK='blue_terracotta'; MILK='calcite'; PAPER='white_concrete'; GOLD='gold_block'; LIT='sea_lantern'
VIOLET='purple_concrete'; LILAC='purpur_block'; ROSE='pink_concrete'; TEAL='cyan_concrete'; SEA='light_blue_concrete'; SUN='yellow_concrete'; MINT='warped_planks'; ORANGE='orange_concrete'; HONEY='honeycomb_block'; OAK='birch_planks'; BLOOM='cherry_planks'; MOSS='moss_block'; DARK='black_concrete'; AMBER='shroomlight'
TAP='light_weighted_pressure_plate'; PAD='stone_pressure_plate'
WINDOWS=[(4,85,9),(0,85,9),(-4,85,9)]
AIRY={'air','standing_sign','wall_sign',PAD,TAP,'yellow_flower','poppy','cornflower','allium'}
def coord(p): return ' '.join(str(v) for v in p)
def recipient():
 # Who the letter is for. build.py --for sets this for one build; the project itself never stores a name.
 name=os.environ.get('SKYLOOM_FOR','You')
 if not re.fullmatch('[A-Za-z]{1,8}',name):raise ValueError('Use a first name of 1 to 8 plain letters, A to Z.')
 return name
def neutral():return recipient()=='You'
def world_title():return 'Skyloom - The Lost Post'+('' if neutral() else ' for '+recipient())
def workshop():return ('Your' if neutral() else recipient()+'’s')+' workshop'
def sky_word():
 # Three letters fit between the trees. A longer name keeps the title, the signs and the letter.
 name=recipient().upper();return name if len(name)<=3 else 'YOU'

LETTERS='''
..#.. ####. .#### ####. ##### ##### .#### #...# ##### ..### #...# #.... #...#
.#.#. #...# #.... #...# #.... #.... #.... #...# ..#.. ...#. #..#. #.... ##.##
#...# #...# #.... #...# #.... #.... #.... #...# ..#.. ...#. #.#.. #.... #.#.#
##### ####. #.... #...# ####. ####. #..## ##### ..#.. ...#. ##... #.... #.#.#
#...# #...# #.... #...# #.... #.... #...# #...# ..#.. ...#. #.#.. #.... #...#
#...# #...# #.... #...# #.... #.... #...# #...# ..#.. #..#. #..#. #.... #...#
#...# ####. .#### ####. ##### #.... .###. #...# ##### .##.. #...# ##### #...#
#...# .###. ####. .###. ####. .#### ##### #...# #...# #...# #...# #...# #####
##..# #...# #...# #...# #...# #.... ..#.. #...# #...# #...# #...# #...# ....#
##..# #...# #...# #...# #...# #.... ..#.. #...# #...# #...# .#.#. .#.#. ...#.
#.#.# #...# ####. #...# ####. .###. ..#.. #...# #...# #.#.# ..#.. ..#.. ..#..
#..## #...# #.... #.#.# #.#.. ....# ..#.. #...# #...# #.#.# .#.#. ..#.. .#...
#..## #...# #.... #..#. #..#. ....# ..#.. #...# .#.#. ##.## #...# ..#.. #....
#...# .###. #.... .##.# #...# ####. ..#.. .###. ..#.. #...# #...# ..#.. #####
'''
def glyphs():
 rows=[line.split() for line in LETTERS.split('\n') if line]
 return {c:[rows[7*(i//13)+r][i%13] for r in range(7)] for i,c in enumerate('ABCDEFGHIJKLMNOPQRSTUVWXYZ')}

def target(p):
 x,y,z=p;return f'@p[x={x+.5},y={y+1},z={z+.5},r=2]'
def chime(note='note.chime',pitch=1): return f'execute as @a at @s run playsound {note} @s ~ ~ ~ 0.6 {pitch}'
class Map:
 def __init__(self):
  self.blocks={};self.attrs={};self.be={};self.pads={};self.spawn=(0,81,0);self.rng=random.Random(17081)
 def at(self,x,y,z):return self.blocks.get((x,y,z),'air')
 def solid(self,x,y,z):return self.at(x,y,z) not in AIRY
 def put(self,x,y,z,k,**state):
  p=x,y,z
  if p in self.be: raise ValueError(('Overwriting interactive cell',p,self.be[p],k))
  if k=='air':self.blocks.pop(p,None)
  else:self.blocks[p]=k
  if state:self.attrs[p]=state
  else:self.attrs.pop(p,None)
 def box(self,x,y,z,X,Y,Z,k):
  for i in range(min(x,X),max(x,X)+1):
   for a in range(min(z,Z),max(z,Z)+1):
    for j in range(min(y,Y),max(y,Y)+1):self.put(i,j,a,k)
 def rect(self,x,z,X,Z,k,h=80):self.box(x,h,z,X,h,Z,k)
 def isle(self,x,z,r,s,h=80,top=MOSS,rim=MILK,stone='blue_ice',depth=6):
  for dx in range(-r,r+1):
   for dz in range(-s,s+1):
    d=math.hypot(dx/(r+.22),dz/(s+.22));a=x+dx;b=z+dz
    if d>1:continue
    self.put(a,h,b,rim if d>.88 else top)
    n=max(1,int(1+(1-d)*depth+self.rng.uniform(-.65,.65)))
    for j in range(1,n+1):self.put(a,h-j,b,stone if j>2 else (rim if j==1 else 'polished_diorite'))
 def sign(self,x,h,z,to,*lines):
  assert 0<len(lines)<=4 and max(map(len,lines))<=15,lines
  assert self.solid(x,h,z) and self.at(x,h+1,z)=='air',(x,h,z,lines)
  self.put(x,h+1,z,'standing_sign',ground_sign_direction={'S':0,'W':4,'N':8,'E':12}[to]);self.be[x,h+1,z]={'id':'Sign','text':'\n'.join(lines)}
 def chain(self,p,name,seq,gold=False):
  x,h,z=p; assert self.at(x,h+1,z)=='air' and self.solid(*p) and len(seq)<=11,(p,name)
  self.put(x,h+1,z,TAP if gold else PAD);self.pads[name]=p
  for n,cmd in enumerate(seq):
   q=(x,h-n,z);self.put(*q,'chain_command_block' if n else 'command_block',facing_direction=0,conditional_bit=False)
   self.be[q]={'id':'CommandBlock','cmd':cmd,'mode':2 if n else 0,'auto':bool(n),'delay':0}
 def commands(self,x,y,z):
  result=[]
  while (x,y,z) in self.be and self.be[x,y,z]['id']=='CommandBlock':
   result.append(self.be[x,y,z]['cmd']);y-=1
  return result
 def edge(self,x,h,z,shade=INK):
  self.put(x,h+1,z,shade);self.put(x,h+2,z,'ochre_froglight');self.put(x,h+3,z,shade)
 def tree(self,x,h,z,top='cherry_leaves',size=3):
  self.box(x,h+1,z,x,h+size+1,z,'cherry_log');
  for a,b,t,r in [(0,0,size+2,2.6),(1,1,size+1,1.4),(-1,-1,size+1,1.5),(0,0,size+3,1.55)]:
   for u,v in itertools.product(range(-3,4),repeat=2):
    if u*u+v*v<=r*r:self.put(x+a+u,h+t,z+b+v,top,persistent_bit=True)
  self.put(x,h+size+1,z,AMBER)
 def sprite(self,mid,right,rows,inks):
  x,h,z=mid;dx,dz=right;w=len(rows[0]);assert all(len(s)==w for s in rows)
  for y,line in enumerate(reversed(rows)):
   for i,c in enumerate(line):
    if c!='.':self.put(x+dx*(i-w//2),h+y,z+dz*(i-w//2),inks[c])
 def moth(self,mid,right,rim,shine):
  # Original silhouette; wing petals, a small post satchel and asymmetric antennae.
  rows=['...g.......g...','k...k.....k...k','kck..k...k..kck','kcck.kkkkk.kcck','kcbckwkkkwkcbck','.kcckwwwwwkcck.','..kbckgggkcbk..','.kccckwgwkccck.','.kbck.kgk.kcbk.','..kk...k...kk..']
  self.sprite(mid,right,rows,{'k':INK,'c':rim,'b':shine,'w':MILK,'g':AMBER})
 def stamp(self,name,n,p,color,lit,region):
  x,y,z=p; window=coord(WINDOWS[n]);near=target(p)
  self.rect(x-1,z-1,x+1,z+1,GOLD,y)
  self.chain(p,name,[f'setblock {window} {LIT}',f'fill {region} {lit} replace {color}',f'title @a title {name} is awake!',chime('note.bell',[.89,1.125,1.335][n]),f'tp {near} 0.5 81 0.5 0 0'],True)

def hub(m):
 m.isle(0,0,12,12,top=BLOOM,rim=MILK,stone=LILAC)
 for x in range(-10,11):
  for z in range(-10,11):
   r=math.hypot(x,z)
   if r<=9:m.put(x,80,z,INK if 8<=r else (OAK if r>4 else PAPER))
   if 3.5<=r<4.45:m.put(x,80,z,GOLD if abs(x*z)<=2 else HONEY)
 m.rect(-12,-1,-4,1,LILAC);m.rect(-1,-12,1,-4,HONEY);m.rect(4,-1,12,1,MINT);m.rect(-1,4,1,11,'red_terracotta')
 for i in (5,8,11):
  m.put(-i,80,0,VIOLET);m.put(i,80,0,TEAL);m.put(0,80,-i,SUN);m.put(0,80,i,GOLD)
 for a in (-1,1):
  m.tree(7*a,80,-7,'cherry_leaves');m.tree(9*a,80,6,'azalea_leaves_flowered')
 for x,z in itertools.product((-4,4),repeat=2):m.edge(x,80,z)
 for w,shade in zip(WINDOWS,[VIOLET,ORANGE,TEAL]):
  x,h,z=w;m.box(x-1,h-1,z,x+1,h+1,z,shade);m.put(*w,INK)
 m.box(-6,83,9,6,83,9,INK);m.box(-6,87,9,6,87,9,'red_terracotta')
 for x in [-6,6]:
  m.box(x,79,9,x,87,9,INK);m.put(x,84,9,GOLD)
  m.box(x,80,9,x,80,9,MILK)
 m.sign(-2,80,3,'N','SKYLOOM','3 sleepy moths.','Step on gold','to wake them!')
 m.sign(2,80,3,'N','LOST POST','Find 3 moths.','Then step on','red at home.')
 m.sign(-6,80,-2,'E','PIP','Cloud Leap','Wings or','stairs?')
 m.sign(2,80,-6,'S','FIG','Honey Maze','Follow the','golden trail.')
 m.sign(6,80,2,'W','PURL','Ribbon Works','Weave a road','with your feet.')
 m.sign(-2,80,-4,'S','BONUS MAIL','3 hidden pins','draw a gift','in the sky.')

def leap(m):
 m.isle(-33,0,10,10,h=83,top=LILAC,rim=MILK,stone='amethyst_block');m.rect(-38,-2,-24,2,'cherry_planks',83)
 m.rect(-19,-2,-10,2,LILAC);m.rect(-19,-1,-12,1,'light_blue_concrete');m.rect(-18,-7,-15,-2,BLOOM)
 for i in range(12):
  h=80+min(3,i//3);m.rect(-18-i,-7,-18-i,-5,BLOOM,h);m.put(-18-i,h,-6,AMBER if i%3==0 else OAK)
 m.rect(-30,-6,-28,0,BLOOM,83)
 m.sign(-13,80,2,'E','Blue runway','Step on gray.','Jump at edge.','Float across!')
 m.sign(-15,80,-3,'E','Easy route','Take the','glowing steps.','No rush.')
 for x in (-18,-25):
  for z in (2,-2):m.put(x,80 if x==-18 else 83,z,'ochre_froglight')
 # Low landing lip; trees no longer hide the far edges of the banner.
 m.rect(-23,-2,-23,2,'air',83);m.rect(-23,-2,-23,2,LILAC,82)
 p=(-16,80,0);sel=target(p)
 m.chain(p,'Wings',[f'effect {sel} jump_boost 12 3 true',f'effect {sel} slow_falling 12 0 true',f'title {sel} actionbar Jump at the edge and float to Pip!',chime('note.flute',1.5)])
 m.moth((-39,86,0),(0,-1),VIOLET,'magenta_concrete')
 m.stamp('Pip',0,(-33,83,0),VIOLET,'pearlescent_froglight','-39 86 -7 -39 95 7')
 m.sign(-31,83,2,'E','PIP','I fell asleep','mid-flap!','Step on gold.')
 m.tree(-33,83,7,'cherry_leaves');m.tree(-34,83,-7,'azalea_leaves_flowered')

def garden(m):
 # Secret postbox to the right of the scented trail. The accessible way never requires a jump.
 m.rect(-2,-15,2,-10,HONEY);m.rect(-1,-16,1,-11,OAK)
 m.isle(0,-38,10,7,top=MOSS,rim=OAK,stone=HONEY)
 m.rect(-11,-35,11,-15,MOSS);m.rect(-11,-35,11,-15,HONEY,79);m.rect(-10,-34,10,-16,OAK,78)
 for h in (77,76,75,74):
  a=10-(78-h)*2;m.rect(-a,-25-a,a,-25+a,'green_terracotta',h)
 def wall(x,z):
  m.put(x,81,z,'green_terracotta');m.put(x,82,z,MOSS);m.put(x,83,z,'azalea_leaves_flowered' if (x*3+z)%5==1 else 'azalea_leaves',persistent_bit=True)
 for x in range(-11,12):
  for z in range(-35,-14):
   if abs(x)==11 or (z in (-35,-15) and abs(x)>1) or (z==-20 and abs(x+7)>1) or (z==-25 and abs(x-6)>1) or (z==-30 and abs(x+5)>1):wall(x,z)
 for x,z,Z in ((5,-19,-18),(-3,-16,-15),(-2,-24,-23),(3,-21,-20),(-1,-29,-28),(-8,-26,-25),(7,-33,-30),(-1,-32,-30)):
  for r in range(z,Z+1):wall(x,r)
 trail=[(0,-12),(0,-17),(-7,-17),(-7,-22),(6,-22),(6,-27),(-5,-27),(-5,-33),(0,-33),(0,-38)]
 for (x,z),(a,b) in zip(trail,trail[1:]):
  assert x==a or z==b;m.rect(x,z,a,b,OAK)
  for i in range(min(x,a),max(x,a)+1):
   for j in range(min(z,b),max(z,b)+1):
    assert not m.solid(i,81,j),(i,j)
    if (i+j)%4==0:m.put(i,80,j,HONEY)
  m.put(x,80,z,AMBER)
 m.sign(2,80,-13,'S','HONEY MAZE','Gold crumbs','lead to Fig.','Try a detour!')
 m.sign(-9,80,-23,'E','No mail here.','Just a very','well-read','hedge.')
 m.sign(9,80,-18,'W','Secret stash','A little sun','for the ride','home.')
 m.rect(7,-18,8,-16,HONEY)
 m.chain((8,80,-17),'Honeycomb',['setblock 0 87 9 gold_block','title @a actionbar Secret: a sun pin for the Post!',chime('note.banjo',1.5)])
 m.moth((0,83,-43),(1,0),ORANGE,SUN);m.stamp('Fig',1,(0,80,-38),ORANGE,'ochre_froglight','-7 83 -43 7 92 -43')
 m.sign(2,80,-37,'S','FIG','Did you know','honey snores?','Step on gold.')
 for x in [-7,7]:m.tree(x,80,-38,'azalea_leaves_flowered')

def loom(m):
 m.isle(42,0,7,9,top=MINT,rim=MILK,stone=TEAL)
 m.rect(35,-2,45,2,OAK);m.rect(35,-1,45,1,BLOOM)
 answer='if block 16 80 0 cyan_concrete if block 24 80 0 pink_concrete if block 32 80 0 cyan_concrete'
 for i in range(3):
  x=13+8*i
  m.rect(x-2,-3,x+1,3,MINT);m.rect(x-2,-3,x+1,3,INK,79);m.rect(x-1,-2,x,2,'polished_diorite',78)
  m.rect(x-1,-1,x,1,TEAL,77);m.rect(x-2,0,x+1,0,OAK)
  for z,name,c,tone in [(-2,'Sea',TEAL,.89),(2,'Rose',ROSE,1.12)]:
   m.rect(x-1,z-1,x+1,z+1,c);m.put(x-1,81,z+(-1 if z<0 else 1),LIT)
   m.chain((x,80,z),name+str(i+1),[f'fill {x+2} 80 -2 {x+5} 80 2 {c}',chime('note.harp',round(tone*(1+.16*i),2)),f'title @a actionbar {name} ribbon  /  {i+1} of 3',f'execute {answer} run setblock -4 87 9 gold_block',f'execute {answer} run title @a actionbar Secret: the scarf matches!'])
 m.sign(11,80,-2,'W','RIBBON WORKS','Step on gray','to weave','Sea or Rose.')
 m.sign(11,80,2,'W','Purl wears','Sea, Rose, Sea.','Any pattern','will work!')
 m.sign(37,80,-2,'W','PURL','Just five more','minutes...','Step on gold!')
 m.moth((46,83,0),(0,1),TEAL,SEA)
 m.stamp('Purl',2,(39,80,0),TEAL,'verdant_froglight','46 83 -7 46 92 7')
 for z in (-6,6):m.tree(41,80,z,'cherry_leaves')

def address(m):
 # Front faces north toward the player: left to right on screen means DECREASING x.
 word=sky_word();ink=glyphs()
 for i,t in enumerate(word):
  x=3*(len(word)-1)-6*i
  m.sprite((x,32,42),(-1,0),ink[t],{'#':['pearlescent_froglight','ochre_froglight','verdant_froglight'][i]})
  m.sprite((x,31,43),(-1,0),ink[t],{'#':INK})
 for side in (-1,1):
  m.sprite((side*11,34,42),(1,0),['.x.','xgx','.x.'],{'x':GOLD,'g':LIT})

def letter(m):
 # The player's three choices reappear as the three bands of the delivery bridge.
 cond='execute '+' '.join('if block '+coord(w)+' '+LIT for w in WINDOWS)+' run '
 s=(0,80,7);m.rect(-1,6,1,8,'red_concrete')
 cmds=[];earlier=''
 for w,tip in zip(WINDOWS,['Pip needs you on the purple path.','Fig is in the honey maze.','Find Purl on the teal path.']):
  cmds.append(f'execute {earlier}unless block {coord(w)} {LIT} run title {target(s)} actionbar {tip}')
  earlier+=f'if block {coord(w)} {LIT} '
 cmds += [cond+'fill -2 80 12 2 80 26 sea_lantern']
 for x,z in [(15,12),(23,17),(31,22)]:cmds.append(cond+f'clone {x} 80 -2 {x+3} 80 2 -2 80 {z} masked normal')
 cmds += [cond+'fill -3 80 12 -3 80 26 sea_lantern',cond+'title @a title Your ribbon flies!',cond+'playsound random.levelup @a ~ ~7 ~ 1 1.15']
 m.chain(s,'Send',cmds);m.sign(-2,80,7,'N','SEND MAIL','3 windows lit?','Step on the','red mat.')
 m.sign(2,80,7,'N','LOOK UP','Three windows.','One for each','sleepy moth.')
 m.isle(0,36,15,12,top=MOSS,rim=BLOOM,stone='pink_terracotta',depth=7)
 m.rect(-2,26,2,33,OAK);m.rect(-9,33,9,41,INK);m.rect(-7,34,7,40,'smooth_stone')
 for side in (-1,1):
  m.rect(side*2,31,side*8,33,OAK);m.rect(side*4,30,side*7,32,TEAL if side==1 else LILAC)
  m.tree(side*11,80,36,'cherry_leaves');m.tree(side*12,80,41,'azalea_leaves_flowered')
  for z in (34,38,41):m.edge(side*8,80,z,ROSE if z==38 else TEAL)
  m.edge(side*3,80,28)
 m.rect(-1,28,1,30,GOLD);address(m)
 m.sprite((0,22,42),(-1,0),['.pp.pp.','plppplp','ppppppp','.ppppp.','..ppp..','...p...'],{'p':ROSE,'l':LIT})
 above='your name' if sky_word()==recipient().upper() and not neutral() else 'the big letters'
 pins='execute if block 4 87 9 gold_block if block 0 87 9 gold_block if block -4 87 9 gold_block run '
 m.chain((0,80,29),'Open',['clone -12 31 42 12 38 43 -12 84 42 masked normal','title @a subtitle This sky is yours to build.','title @a title For '+recipient(),chime('random.levelup',1.12),pins+'clone -3 22 42 3 27 42 -3 93 42 masked normal',pins+f'title @a actionbar Nib sent a heart. Look above {above}!'],True)
 m.sign(2,80,29,'N','SPECIAL MAIL','Step on gold.','Then look up!')
 m.sign(2,80,32,'N','Dear '+recipient()+',','We tried to','mail you the','whole sky.')
 m.sign(0,80,32,'N','It would not','fit. So we','sent you the','thread.')
 m.sign(-2,80,32,'N','You wove the','way home.','With love,','Pip, Fig, Purl')
 m.sign(7,80,31,'N','BUILD KIT','Wool on gray','stone or wool.','Shears undo.')
 m.sign(-7,80,31,'N','BACK TO POST','Take the','purple mat.','Come again!')
 p=(5,80,31);wool=['yellow_wool','pink_wool','light_blue_wool','purple_wool','white_wool'];kit=[]
 for k in wool+['shears']:
  selector=target(p)[:-1]+',hasitem={item='+k+',quantity=0}]'
  tag={'minecraft:can_destroy':{'blocks':wool}} if k=='shears' else {'minecraft:can_place_on':{'blocks':['smooth_stone']+wool}}
  kit.append(f'give {selector} {k} {1 if k=="shears" else 64} 0 '+json.dumps(tag,separators=(',',':')))
 m.chain(p,'Studio',kit+['title '+target(p)+' actionbar Make a nest on the gray floor. Step here to refill.',chime('note.harp',1.33)])
 p=(-5,80,31);m.chain(p,'Home',['tp '+target(p)+' 0.5 81 0.5 0 0'])

def underside(m):
 # Every missed jump lands in a little second world. No clock, command loops or entity spawners.
 for x,z in itertools.product(range(-63,64),repeat=2):
  floor=PAPER if 4*math.sin(.18*x)+2*math.cos(.22*z)>-2 else MILK
  if x%24==0 or (z-6)%24==0:floor=LIT if (x+z)%6==0 else 'light_blue_concrete'
  elif (x*x+z*z+19*x)%97<2:floor='pearlescent_froglight'
  m.put(x,64,z,floor)
  if abs(x)==63 or abs(z)==63:
   m.box(x,65,z,x,71,z,'light_blue_stained_glass');m.box(x,72,z,x,97,z,'barrier')
 m.put(-21,64,0,PAPER)
 for i,(x,z) in enumerate(itertools.product((-48,-24,0,24,48),(-42,-18,6,30,54))):
  p=x,64,z
  for dx,dz in itertools.product(range(-3,4),repeat=2):
   if abs(dx)+abs(dz)<=3:m.put(x+dx,64,z+dz,TEAL if abs(dx)+abs(dz)==3 else (LIT if dx*dz else GOLD))
  m.chain(p,'Lift'+str(i),['title '+target(p)+' actionbar Back to the Post. All your stamps are safe.', 'tp '+target(p)+' 0.5 81 0.5 0 0'])
  m.sign(x+1,64,z-1,'N','CLOUD LIFT','Step on gray.','No mail lost!')
  m.sign(x-1,64,z+1,'E','CLOUD LIFT','Step on gray.','No mail lost!')
  m.sprite((x,68,z),(1,0),['..g..','.gcg.','ggcgg','..c..'],{'g':AMBER,'c':TEAL})
 m.rect(-22,-5,-20,-3,ROSE,64)
 m.sprite((-21,67,-8),(1,0),['..g...g..','...k.k...','kk.kkk.kk','kpkwkwkpk','.kkgwgkk.','..kpppk..'],{'k':INK,'p':ROSE,'w':PAPER,'g':AMBER})
 m.sign(-19,64,-4,'S','NIB','Oh! A visitor!','Step on pink.','I have a pin.')
 m.sign(-23,64,-4,'S','THE UNDERSKY','Follow blue','to an arrow.','Step on gray.')
 p=(-21,64,-4);m.chain(p,'Nib',['setblock 4 87 9 gold_block','title @a title You found Nib!',chime('note.banjo',.89),'tp '+target(p)+' 0.5 81 0.5 0 0'])

def make():
 m=Map();hub(m);leap(m);garden(m);loom(m);letter(m);underside(m);return m
