"""Compile a direct-file, top-down interpretation of the finished Bedrock world.
Terrain, colors, contacts, puzzle conditions, stamp outcomes and threads are extracted.
The keyboard controls, motion, decorative sprites and final workshop are adaptations.
"""
import base64,hashlib,json
from pathlib import Path
from isles import ROOT,recipient,neutral,workshop,AIRY,WINDOWS
import proof

def project(b):
 tiles={};mem={};trees=[];posts=[];signs={};spots={};bg=b['blocks']; stone=lambda a,q,z:bg.get((a,q,z),'air')
 for x,z in sorted({(a,c) for a,h,c in bg if h>=80 and abs(a)<60 and abs(c)<60}):
  y=80
  if x<=-18 and abs(z)<=11:
   for h in (83,82,81):
    if stone(x,h,z) not in AIRY and (x<=-23 or -7<=z<=-5) and stone(x,h,z) not in ('blue_terracotta','ochre_froglight','purple_concrete','cherry_log','cherry_leaves','azalea_leaves_flowered','azalea_leaves'):
     y=h;break
  k=stone(x,y,z)
  if k in AIRY:continue
  extra=stone(x,y+1,z);kind='walk'
  if extra=='cherry_log':kind='tree';trees.append([x,z,stone(x,y+5,z)])
  elif extra in ('green_terracotta','moss_block'):kind='hedge'
  elif extra not in AIRY:kind='pillar';posts.append([x,z])
  tiles[f'{x},{z}']=[y,k,kind]
 for (x,y,z),k in bg.items():
  if (y<42 or (y in (85,87) and z==9 and x in (-4,0,4))) or ((x in (46,-39) or z==-43) and y>=83):mem[f'{x},{y},{z}']=k
 for (x,y,z),text in b['signs'].items():
  if y>=80 or 'NIB' in text or 'UNDERSKY' in text:signs[f'{x},{z}']=[y,text]
 for name,d in b['routes'].items():spots[name]={'p':d['p'],'ops':[proof.parse(c) for c in d['ops']]}
 return dict(world=b['sha'],player=recipient(),workshop=workshop(),tiles=tiles,spots=spots,memory=mem,windows=WINDOWS,trees=trees,posts=posts,signs=signs)

def wrap(board,output,art):
 data=json.dumps(board,separators=(',',':'),sort_keys=True,ensure_ascii=True).replace('<','\\u003c')
 base=(ROOT/'view.html').read_text(encoding='utf-8');pieces=[(ROOT/key).read_text(encoding='utf-8') for key in ('flight.js','audio.js','illustrate.js','controls.js')]
 code='\n'.join(['"use strict";','const BOARD='+data+';',*pieces]);assert '</script' not in code.lower()
 def b64(c):return base64.b64encode(c).decode('ascii')
 def img(name):return b64((Path(art)/name).read_bytes())
 rendered=base.replace('@HASH@',b64(hashlib.sha256(code.encode()).digest())).replace('@HERO@',img('courier.png')).replace('@COVER@',img('shelf.jpeg')).replace('@NAME@',recipient()).replace('@FOR@','you' if neutral() else recipient()).replace('@CODE@',code)
 assert not any('@'+s+'@' in rendered for s in ('CODE','HASH','NAME','FOR','COVER','HERO'))
 Path(output).write_text(rendered,encoding='utf-8',newline='\n')
