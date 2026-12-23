"""Original cut-paper art for the world shelf and the desktop storybook."""
from PIL import Image,ImageDraw,ImageFont,ImageColor
import math,random,io
from isles import recipient,neutral
S=2
INK='#282548';DARK='#2e2354';MILK='#fff6dc';BLUSH='#ff9282';SCARF='#ed5262';SUN='#ffda72';SKY='#69dbc7';TEAL='#209fab';DUST='#936cbe'
def size(a):return round(S*a)
def xy(a,b):return size(a),size(b)
def box(x,y,X,Y):return (*xy(x,y),*xy(X,Y))
def font(k,n):
 f='/System/Library/Fonts/Supplemental/'+{'r':'Arial Rounded Bold.ttf','t':'Trebuchet MS Bold.ttf','v':'Verdana Bold.ttf'}[k]
 return ImageFont.truetype(f,size(n))
def mix(a,b,t):return tuple(round(x+(y-x)*t) for x,y in zip(ImageColor.getrgb(a),ImageColor.getrgb(b)))
class Paper:
 def __init__(self,w,h):
  self.im=Image.new('RGBA',xy(w,h));self.d=ImageDraw.Draw(self.im)
 def line(self,a,c,w=1):self.d.line([xy(*p) for p in a],fill=c,width=size(w),joint='curve')
 def poly(self,a,c,edge=None,w=1):
  self.d.polygon([xy(*p) for p in a],fill=c)
  if edge:self.line([*a,a[0]],edge,w)
 def egg(self,x,y,w,h,c,edge=None,e=1):self.d.ellipse(box(x-w,y-h,x+w,y+h),fill=c,outline=edge,width=size(e))
 def pill(self,x,y,X,Y,r,c,edge=None,e=1):self.d.rounded_rectangle(box(x,y,X,Y),radius=size(r),fill=c,outline=edge,width=size(e))
 def star(self,x,y,r,c):
  self.poly([(x+math.cos(i*math.pi/4)*(r if i%2==0 else r*.32)*.82,y+math.sin(i*math.pi/4)*(r if i%2==0 else r*.32)) for i in range(8)],c)
 def txt(self,x,y,s,kind,n,c,edge=None,w=1,anchor='mm'):
  self.d.text(xy(x,y),s,font=font(kind,n),fill=c,stroke_width=size(w) if edge else 0,stroke_fill=edge,anchor=anchor)
 def curve(self,start,*beziers):
  points=[start];a=start
  for x,y,X,Y,u,v in beziers:
   for i in range(1,29):
    t=i/28;b=1-t
    points.append((b**3*a[0]+3*t*b*b*x+3*t*t*b*X+t**3*u,b**3*a[1]+3*t*b*b*y+3*t*t*b*Y+t**3*v))
   a=u,v
  return points
 def cloud(self,x,y,r,c):
  for a,b,q in [(-.64,.03,.4),(-.28,-.16,.46),(.17,-.22,.59),(.61,.01,.36),(.8,.08,.26),(0,.1,.77)]:self.egg(x+r*a,y+b*r,r*q,r*q*.68,c)
 def paste(self,im,x,y):self.im.alpha_composite(im,xy(x,y))
 def output(self):return self.im.resize(tuple(d//S for d in self.im.size),Image.Resampling.LANCZOS)
def winged():
 p=Paper(660,590);c=p.curve
 def path(*args,color=SCARF,e=7):p.poly(c(*args),color,INK,e)
 # Silk streamer, two scalloped lower wings, two bright upper wings.
 path((298,350),(173,332,143,506,32,448),(31,447,64,423,66,413),(19,375,30,368,36,364),(116,439,152,287,296,309),color=SCARF)
 p.line(c((53,404),(167,456,186,309,282,335)),SUN,9)
 for side in (-1,1):
  def flip(a):return [(330+side*x,y) for x,y in a]
  p.poly(flip(c((80,300),(208,296,275,388,244,465),(206,510,114,475,61,372))),TEAL,INK,10)
  p.poly(flip(c((82,316),(199,319,239,389,225,445),(178,464,119,413,82,316))),SKY)
  p.poly(flip(c((74,275),(92,157,207,85,286,76),(356,69,289,284,213,324),(153,354,118,332,74,275))),SKY,INK,10)
  p.poly(flip(c((121,286),(133,219,198,134,287,108),(286,241,230,307,121,286))),TEAL)
  p.line(flip(c((138,207),(185,135,239,113,272,102))),MILK,9)
  p.egg(330+side*227,206,33,43,MILK,INK,6);p.star(330+side*227,206,29,SUN)
  p.egg(330+side*183,397,23,26,SUN,INK,5)
  for x,y,r in ((160,260,9),(252,151,7),(280,138,4),(141,365,7)):p.egg(330+side*x,y,r,r,MILK)
 # Body, little feet, tufted face and antennae.
 p.egg(330,403,101,111,'#463571',INK,11)
 for a in (-1,1):
  x=330+a*54;p.egg(x,506,30,41,'#35284f',INK,8)
  p.line(c((330+a*47,182),(330+a*83,127,330+a*53,78,330+a*120,62)),INK,12);p.egg(330+a*121,61,24,24,SUN,INK,8);p.egg(330+a*116,54,6,6,MILK)
 p.egg(330,246,136,122,'#ffa552',INK,10)
 for a in (-1,1):p.egg(330+a*108,272,46,41,MILK,INK,8)
 p.egg(330,252,132,99,MILK)
 p.poly(c((266,169),(279,139,346,123,381,170),(335,143,340,204,263,195),(268,192,288,175,290,169)),MILK)
 for a in (-1,1):
  p.egg(330+a*62,242,16,24,INK);p.egg(325+a*62,234,5,7,'#ffffff');p.egg(330+a*91,281,19,10,BLUSH)
 p.line(c((311,274),(317,291,339,291,348,274)),INK,7)
 p.pill(227,328,433,383,27,SCARF,INK,8);p.line(c((252,347),(296,364,356,362,399,349)),BLUSH,7)
 # A real wax-sealed letter held with both hands.
 p.pill(244,377,416,480,11,MILK,INK,8)
 p.line([(250,387),(330,443),(410,387)],'#c9875a',7);p.line([(250,471),(299,426)],'#c9875a',6);p.line([(410,471),(361,426)],'#c9875a',6)
 p.egg(330,434,23,23,SCARF,INK,6);p.star(330,434,13,SUN)
 for a in (-1,1):p.egg(330+a*94,421,24,29,'#ffa552',INK,8)
 return p.im

def hill(p,x,y,r,shade):
 p.poly([(x-r,y),(x+r,y),(x+.7*r,y+.4*r),(x+.14*r,y+.8*r),(x-.12*r,y+1.15*r),(x-.58*r,y+.54*r)],shade)
 p.poly([(x-r,y),(x-.13*r,y+.22*r),(x-.12*r,y+1.15*r),(x-.58*r,y+.54*r)],'#645694')
 p.egg(x,y,r,r*.27,'#217f94');p.egg(x,y-.12*r,r,r*.23,'#86d8b6')
 for a,b in [(-.50,.53),(.45,.37),(.70,.20)]:
  X=x+a*r;p.line([(X,y-.13*r),(X,y-r*b)],'#453965',6);p.egg(X,y-r*b,b*r*.38,b*r*.5,'#ee7780');p.egg(X-.04*r,y-r*b-.07*r,b*r*.29,b*r*.38,'#ffbb93')
 p.pill(x-.16*r,y-.79*r,x+.16*r,y-.08*r,2,'#fff4d1');p.pill(x-.17*r,y-.47*r,x+.17*r,y-.33*r,2,SCARF)
 p.poly([(x-.29*r,y-.78*r),(x,y-1.08*r),(x+.29*r,y-.78*r)],INK)
 p.pill(x-.075*r,y-.72*r,x+.075*r,y-.55*r,2,SUN)

def painting():
 p=Paper(1600,900);rng=random.Random(190)
 for i in range(900):p.line([(0,i),(1600,i)],mix('#403878','#8787dc',i/450) if i<450 else mix('#8787dc','#ffbda0',(i-450)/450))
 for i in range(104):
  x,y=rng.randrange(1600),rng.randrange(640);r=rng.choice([1,2,2,2,4,7,10]);p.star(x,y,r,'#eee2fb')
 for i in range(12):p.cloud(i*170-100,690+rng.randint(-20,90),rng.randint(130,230),'#e3c8e3')
 for i in range(11):p.cloud(i*180-100,810+rng.randint(-30,40),rng.randint(150,280),'#ffe7d7')
 for i in range(9):p.cloud(i*250-100,978+rng.randint(-40,20),rng.randint(180,310),'#fff6e7')
 for x,y,r in ((221,688,121),(1512,747,80),(875,643,74)):hill(p,x,y,r,'#534477')
 # A stitched, looping flight path.
 path=p.curve((120,567),(255,452,390,718,597,658),(794,602,685,503,621,563),(570,618,799,700,1065,471))
 for i in range(0,len(path)-1,2):p.line(path[i:i+2],MILK,5)
 hero=winged().rotate(-9,resample=Image.Resampling.BICUBIC,expand=True);p.paste(hero,1196-hero.width/(2*S),397-hero.height/(2*S))
 for x,y,r in ((964,147,32),(1463,141,30),(1512,500,12),(836,469,17),(92,178,14),(735,96,15)):p.star(x,y,r,SUN)
 for y,ink,stroke in [(327,INK,17),(309,INK,15),(308,MILK,0)]:p.txt(486,y,'Skyloom','r',188,ink,INK if stroke else None,stroke)
 p.pill(213,452,761,536,42,INK);p.pill(215,443,759,526,42,SCARF,INK,6);p.txt(487,484,'T H E   L O S T   P O S T','v',31,MILK)
 p.star(257,484,13,SUN);p.star(718,484,13,SUN)
 p.txt(485,151,'A sky full of mail for '+('you' if neutral() else recipient()),'t',39,'#fff3ce',DARK,2)
 return p.output().convert('RGB')

def icon():
 buf=io.BytesIO();painting().resize((800,450),Image.Resampling.LANCZOS).save(buf,'JPEG',quality=93,subsampling=0,optimize=True);return buf.getvalue()
def draw(d):
 (d/'shelf.jpeg').write_bytes(icon());painting().save(d/'cover.png');winged().resize((660,590),Image.Resampling.LANCZOS).save(d/'courier.png')
