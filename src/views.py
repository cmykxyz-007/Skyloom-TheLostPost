"""Draw the saved geometry with a small pinhole camera; not a screenshot or a replica of game art."""
import math,sys
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
from cover import font,MILK,mix
MAT={k:tuple(bytes.fromhex(v)) for k,v in (s.split(':') for s in '''amethyst_block:966dc9 azalea_leaves:6bad50 azalea_leaves_flowered:84b85a birch_planks:e7ce95 blue_terracotta:464168 calcite:f9f4e7 chain_command_block:7fbaa5 cherry_leaves:f298b5 cherry_log:6e4453 cherry_planks:e7aeae command_block:d4875d cyan_concrete:299698 gold_block:ffd65a green_terracotta:58713f honeycomb_block:e2942e light_blue_concrete:59c2e2 light_weighted_pressure_plate:ffd352 magenta_concrete:b247ad moss_block:80ae59 ochre_froglight:ffe29c orange_concrete:ed8637 pearlescent_froglight:f7c4ef pink_concrete:fa82a8 pink_terracotta:b75e69 polished_diorite:d7d7df purple_concrete:7234ad purpur_block:b582b8 red_concrete:bd3f43 red_terracotta:a94b43 sea_lantern:c8ffff shroomlight:ffb858 smooth_stone:c3bfce standing_sign:c18e58 stone_pressure_plate:aaa9b2 verdant_froglight:cff8b0 warped_planks:368582 white_concrete:fff9ea yellow_concrete:ffcd3f'''.split())}
def unit(a):return a/np.linalg.norm(a)
SPECIAL={'standing_sign','stone_pressure_plate','light_weighted_pressure_plate'}

def render(world,signs,cam,aim,fov,W,H):
 origin=np.array(cam,dtype=float)+.5;look=unit(np.array(aim,dtype=float)+.5-origin);right=unit(np.cross(look,[0.,1.,0.]));up=np.cross(right,look);basis=np.array([right,-up,look]).T
 focus=W/2/math.tan(math.radians(fov/2));horizon=H*.5+focus*look[1]/max(up[1],.05)
 img=Image.new('RGB',(W,H));draw=ImageDraw.Draw(img)
 for y in range(H):
  color=mix('#7cafe0','#fce9d9',max(0,min(1,.77+(y-horizon)/H)))
  draw.line((0,y,W,y),color)
 # Only draw exposed faces, with camera-relative occlusion sorting.
 P=[];K=[];A=[];Shade=[]
 def emit(pos,kind,normal,stretch):
  P.append(pos);K.append(kind);A.append(normal);Shade.append(stretch)
 for p,k in world.items():
  x,y,z=p
  if k not in MAT:raise ValueError(k)
  dp=(x+.5-origin[0])*look[0]+(y+.5-origin[1])*look[1]+(z+.5-origin[2])*look[2]
  if dp<-.6:continue
  if k in SPECIAL:
   if k=='standing_sign':
    sign=signs[p];width,depth=(.94,.1) if sign[0] in (0,8) else (.1,.94)
    emit((x+.5,y+.29,z+.5),k,0,(.10,.58,.10));emit((x+.5,y+.72,z+.5),k,0,(width,.53,depth))
   else:emit((x+.5,y+.039,z+.5),k,0,(.88,.078,.88))
   continue
  q=(x+.5,y+.5,z+.5)
  for axis in range(3):
   if abs(q[axis]-origin[axis])<.501:continue
   side=1 if origin[axis]>q[axis] else -1;adj=list(p);adj[axis]+=side;other=world.get(tuple(adj))
   if other and other not in SPECIAL:continue
   emit(q,k,side*(axis+1),(1,1,1))
 centers=np.asarray(P);ext=np.asarray(Shade);n=np.asarray(A);kinds=np.array(K,dtype=object);dist=(centers-origin)@basis
 use=(dist[:,2]>.12)&(np.abs(dist[:,0])<dist[:,2]*W*.5/focus+1.6)&(np.abs(dist[:,1])<dist[:,2]*H*.5/focus+1.6)
 faces=[]
 for axis in range(3):
  d1,d2=(axis+1)%3,(axis+2)%3
  for side in (-1,1):
   normal=(axis+1)*side;mask=use&((n==normal)|((n==0)&((origin[axis]-centers[:,axis])*side>0)))
   if not np.any(mask):continue
   c=centers[mask];shape=ext[mask];base=np.zeros((4,3));base[:,axis]=side*.5;base[:,d1]=np.array([-.5,.5,.5,-.5]);base[:,d2]=np.array([-.5,-.5,.5,.5]);
   points=(c[:,None,:]-origin+shape[:,None,:]*base[None,:,:])@basis;pos=points[:,:,:2]*focus/np.maximum(points[:,:,2:3],.075)+np.array([W*.5,H*.5]);d=points[:,:,2].mean(1)
   keep=(points[:,:,2].max(1)>.08)&(pos[:,:,0].max(1)>0)&(pos[:,:,0].min(1)<W)&(pos[:,:,1].max(1)>0)&(pos[:,:,1].min(1)<H)
   for xyz,k,cen,depth in zip(pos[keep],kinds[mask][keep],c[keep],d[keep]):
    shade=[.77,1,.86][axis] if side>0 else [.89,.52,.74][axis]
    if 'froglight' in k or k in ('sea_lantern','shroomlight'):shade=1.07
    elif k in ('stone_pressure_plate','light_weighted_pressure_plate'):shade=1.14
    elif k in ('azalea_leaves','azalea_leaves_flowered','cherry_leaves','moss_block'):shade*=.95+.065*math.sin(cen[0]*36+cen[1]*63+cen[2]*9.8)
    else:shade*=.993+.021*math.sin(cen[0]+cen[2]*6+cen[1]*19)
    if cen[1]<65:shade*=.85
    haze=min(.69,.009*max(depth-14,0));color=tuple(int(min(255,max(0,f*shade*(1-haze)+b*haze))) for f,b in zip(MAT[k],(194,210,244)))
    faces.append((float(depth),[tuple(i) for i in xyz.tolist()],color,k))
 faces.sort(key=lambda p:-p[0]);
 for depth,poly,col,k in faces:
  edge=tuple(round(channel*(.88 if depth<18 else .95)) for channel in col);draw.polygon(poly,fill=col,outline=edge)
  if k=='azalea_leaves_flowered' and depth<20:
   a,b=tuple(sum(f[i] for f in poly)/4 for i in range(2));r=max(1,W/(175*max(depth,1)));draw.ellipse((a-r,b-r,a+r,b+r),'#f8a9b1')
 return img,len(faces)

def inspect(b,quick=False):
 seen={tuple(r[:3]):r[3] for r in b['before']};end={**seen,**{tuple(r[:3]):r[3] for r in b['delta']}};signs={tuple(r[:3]):r[3:] for r in b['signs']}
 views=[('Post Office',seen,(.0,82.15,0),(0,83.3,10),100),('Cloud Leap',seen,(-12,82.15,0),(-34,86.1,0),94),('Honey Maze',seen,(-5,98,-14),(0,80,-27),92),('Ribbon Works',end,(9,87,-7),(25,81,0),90),('The Undersky',seen,(-21,66.15,1),(-21,68,-6),92),('Special Delivery',end,(0,82.15,28.4),(0,88.3,42),102)]
 w,h=(960,540) if quick else (1920,1080)
 for_title=[]
 for label,field,cam,to,fov in views:
  im,count=render(field,signs,cam,to,fov,w,h);for_title.append((label,im,count))
 return for_title

def board(path,out):
 import frames
 a=inspect(frames.freeze(path));dest=Path(out);dest.mkdir(exist_ok=True,parents=True);gallery=Image.new('RGB',(2020,2010),'#262343');d=ImageDraw.Draw(gallery);d.text((46,33),'Skyloom  /  The Lost Post',font=font('r',27),fill=MILK);d.text((49,113),'Geometric views of the Bedrock save    •    Illustrative colors, not in-game captures    •    Includes the ending',font=font('t',15),fill='#8ae0d6')
 for i,(name,im,n) in enumerate(a):
  x=42+(i%2)*982;y=181+(i//2)*604
  gallery.paste(im.resize((948,533),Image.Resampling.LANCZOS),(x,y));d.text((x,y+544),name,font=font('r',15),fill=MILK)
 gallery.resize((1010,1005),Image.Resampling.LANCZOS).save(dest/'minecraft-map.jpg',quality=90,subsampling=0,optimize=True)
if __name__=='__main__':board(sys.argv[1],sys.argv[2])
