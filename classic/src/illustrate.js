/* Original top-down field guide. Scenery is sketched from the exported save's walkable surface. */
function illustrate(canvas,game,data){
 const ctx=canvas.getContext('2d',{alpha:false});let W,H,D,u,v,ox,oz,back,under,cache,boardBase;
 const ink='#292548',cream='#fff7df',gold='#ffd766',salmon='#ff7c82',mint='#69e0c8',navy='#474676',lavender='#bea2ff',sun='#ffba5c';
 const palette={birch_planks:'#f9d795',honeycomb_block:'#f5ac40',calcite:'#fff1dc',white_concrete:'#fff4d6',cherry_planks:'#efad9d',purpur_block:'#c2a1ef',purple_concrete:'#8c69d5',light_blue_concrete:'#68d0de',moss_block:'#a6d894',blue_terracotta:'#725787',cyan_concrete:'#39b7b9',pink_concrete:'#fb8eab',red_terracotta:'#ed766a',red_concrete:'#e55064',gold_block:'#ffcf53',command_block:'#ffe3a3',warped_planks:'#7ad9bf',sea_lantern:'#fff6cb',shroomlight:'#ffcd5c',ochre_froglight:'#ffda72',yellow_concrete:'#ffe188',smooth_stone:'#d2d4e0'};
 let c=ctx;const hero=document.querySelector('#hero'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(pointer:coarse)');
 const text=(str,x,y,sz,color,stroke=0)=>{c.font=`bold ${sz}px 'Arial Rounded MT Bold','Trebuchet MS',sans-serif`;c.textAlign='center';c.textBaseline='middle';if(stroke){c.lineWidth=stroke;c.lineJoin='round';c.strokeStyle=ink;c.strokeText(str,x,y)}c.fillStyle=color;c.fillText(str,x,y)};
 function pill(x,y,w,h,r,color,edge,line=1.5){c.beginPath();c.roundRect(x,y,w,h,Math.min(w/2,h/2,r));c.fillStyle=color;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}}
 function oval(x,y,w,h,color,edge,line=1.5){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=line;c.stroke()}}
 function line(p,q,r,s,color,t){c.beginPath();c.moveTo(p,q);c.lineTo(r,s);c.strokeStyle=color;c.lineWidth=t;c.stroke()}
 function star(x,y,r,color,n=4,rad=.4){c.fillStyle=color;c.beginPath();for(let i=0;i<2*n;i++){const d=(i%2?rad:1)*r,a=i*Math.PI/n-Math.PI/2;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.closePath();c.fill()}
 function rand(a,b){const q=Math.sin(a*91.7+b*37.427)*17341.635;return q-Math.floor(q)}
 function sheet(w,h){const k=document.createElement('canvas');k.width=Math.ceil(w);k.height=Math.ceil(h);return k}
 function cloud(x,y,r,col){for(const [dx,dy,w] of [[-.52,-.1,.46],[-.12,-.28,.51],[.34,-.05,.47],[.67,.01,.32],[-.04,.06,.84]])oval(x+r*dx,y+r*dy,r*w,r*w*.56,col)}
 function gradient(a,b,cc){const grad=c.createLinearGradient(0,0,0,H);grad.addColorStop(0,a);grad.addColorStop(.63,b);grad.addColorStop(1,cc);c.fillStyle=grad;c.fillRect(0,0,W,H)}
 function bg(isLow){const k=sheet(W*D,H*D);c=k.getContext('2d');c.scale(D,D);if(isLow)gradient('#7074be','#aba2d5','#feb9aa');else gradient('#5262a7','#9791d2','#ecabc2');
  for(let i=0;i<80;i++)star(rand(i,5)*W,rand(i,2)*H,1+rand(i,18)*3,'#fffae3ab');
  for(let i=0;i<11;i++)cloud(W*rand(i+12,4),H*rand(i,523),(W*.03+58)*(.65+rand(i,25)),'#f4e6f653');
  for(let i=0;i<6;i++)cloud(W*i*.21,H*(1+rand(100,i)*.09),W/6,'#fff5e548');c=ctx;return k}
 function cell(x,z){return data.tiles[`${x},${z}`]}
 function base(){const pitch=34,rise=28,buf=sheet(pitch*104,rise*106);c=buf.getContext('2d');c.translate(52*pitch,52*rise);
  for(let j=-48;j<=49;j++)for(let i=-51;i<=51;i++)if(cell(i,j)&&!cell(i,j+1)){
   const X=(i-.5)*pitch,Y=(j+.5)*rise-2;c.fillStyle=ink;c.fillRect(X,Y,35,16+rand(i,j)*6);c.fillStyle=navy;c.fillRect(X,Y,35,13+rand(i,j)*6);c.fillStyle='#544c92';c.fillRect(X,Y+4,35,6);c.fillStyle='#8171ab';c.fillRect(X,Y,35,4)
  }
  for(const [k,a] of Object.entries(data.tiles)){
   const [i,j]=k.split(',').map(Number),x=i*pitch,y=j*rise,kind=a[1],r=rand(i,j),col=palette[kind]||cream;
   c.fillStyle=col;c.fillRect(x-17,y-14,35,29);c.fillStyle=r>.55?'#fff9e310':'#5e36660a';c.fillRect(x-17,y-14,34,28);
   if(!cell(i,j-1))line(x-17,y-13,x+17,y-13,'#fff9d6',3);
   if(!cell(i-1,j))line(x-16,y-14,x-16,y+14,'#fff9d6',3);
   if(!cell(i+1,j))line(x+16,y-14,x+16,y+14,'#4b356549',3);
   if(!cell(i,j+1))line(x-17,y+12,x+17,y+12,'#52335757',3);
   if(kind.endsWith('planks')){line(x-17,y+13,x+17,y+13,'#632e6f1a',1.6);line(x-15+Math.floor(r*28),y-12,x-15+Math.floor(r*28),y+12,'#44334d12',1.4);if(r<.35)pill(x-11,y+5,14,1.5,1,'#ffffff4a')}
   if(kind==='smooth_stone'){pill(x-15,y-12,30,24,5,'#eef0ee','#aba7be',1.6);oval(x,y,2,2,'#aea6bc')}
   if(kind==='purpur_block'||kind==='pink_concrete'||kind==='cyan_concrete'||kind==='light_blue_concrete'){if(r<.42)star(x,y,3+r*8,'#fff5ec94')}
   if(kind==='shroomlight'||kind==='honeycomb_block'){oval(x,y,8,7,'#ed944c');star(x,y,8,cream,5,.54)}
   if(kind==='moss_block'&&a[2]==='walk'){
    if(r<.20){let X=x+r*60-6,Y=y+rand(i-21,j)*12-6;for(let a=0;a<5;a++)oval(X+4*Math.cos(a*1.257),Y+4*Math.sin(a*1.257),3.5,3.5,r<.09?cream:'#ff9ca2');oval(X,Y,2.8,2.8,gold)}
    else if(r>.53){line(x-3,y-3,x,y+3,'#6daf80',2.5);line(x+4,y-5,x+1,y+3,'#6daf80',2.5)}
   }
   if(kind==='gold_block'&&r>.4)star(x,y,4.5,cream)
  }
  for(const [k,a] of Object.entries(data.tiles))if(a[2]==='hedge'){
    const [i,j]=k.split(',').map(Number);const x=i*pitch,y=j*rise;
    pill(x-18,y-13,36,29,6,'#315461');pill(x-18,y-21,36,30,7,'#398f76');pill(x-16,y-22,32,24,7,'#5abb7b');
    for(let l=0;l<4;l++)oval(x-10+rand(i+l,j*2)*20,y-6-rand(i,j+l)*12,5,3.5,l===2?'#9bd58b':'#48ac76');if(rand(i,j)>.79)star(x+6,y-10,6,'#ffdcb5',5,.68)
  }
  c=ctx;return buf
 }
 function size(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);c=ctx;ctx.setTransform(D,0,0,D,0,0);
  u=Math.max(17,Math.min(W/(W<630?20:36),H/(H<560?21:22.5),54));v=u*28/34;back=bg(false);under=bg(true);if(!boardBase)boardBase=base();cache=''}
 function label(str,x,y,fill=ink,color=cream,fs=14){const a=Math.max(11,Math.min(fs,u*.52));c.font=`bold ${a}px 'Arial Rounded MT Bold','Trebuchet MS',sans-serif`;const w=c.measureText(str).width+20,h=a+11;pill(x-w/2,y-h/2+2,w,h,h/2,'#21173d49');pill(x-w/2,y-h/2,w,h,h/2,fill,ink,1.5);text(str,x,y+.6,a,color)}
 function tree(x,z,type){const px=ox+x*u,py=oz+z*v,rose=type==='cherry_leaves';if(px<-120||px>W+120||py<-90||py>H+150)return;
  oval(px,py,u*1.12,u*.38,'#3825482b');pill(px-u*.18,py-u*1.28,.36*u,u*1.28,4,'#965657',ink,1.8);
  c.save();c.translate(px,py-u*1.21);c.scale(u,u);
  for(let l=0;l<3;l++)for(const [x0,y0,r]of [[-.42,.02,.6],[.38,0,.65],[0,-.35,.63],[0,.2,.65]]){
   oval(x0,y0-l*.08,r-l*.05,r-l*.05,rose?[ink,'#d36386','#fa9ca7'][l]:[ink,'#318677','#5ec69c'][l])
  }
  for(const [x0,y0]of [[-.48,-.23],[.52,-.3],[.07,.22],[-.05,-.63]]){oval(x0,y0,.13,.09,rose?'#ffd1bd':'#c3ee9b');star(x0+.11,y0+.04,.11,cream,5,.55)}c.restore()
 }
 function lamp(x,z){const a=ox+x*u,b=oz+z*v;oval(a,b,.43*u,.15*u,'#2b21433a');pill(a-.09*u,b-.75*u,.18*u,.75*u,2,ink);pill(a-.26*u,b-u,.52*u,.57*u,4,gold,ink,2);pill(a-.34*u,b-u,.68*u,.16*u,3,ink);star(a,b-.65*u,u*.17,cream)}
 function pad(x,y,col,tag,lit=false){const r=u*.56;oval(x,y+2,r,r*.82,ink);oval(x,y-1,r*.93,r*.76,col,ink,1.3);if(tag==='*'){star(x,y-1,r*.65,lit?ink:cream,5,.54)}else text(tag,x,y-1,r*.91,ink)}
 function friend(x,y,i,awake,bob){const a=u*(i===3?.82:1),tone=[lavender,sun,mint,salmon][i];c.save();c.translate(x,y+bob);c.scale(a/38,a/38);
  for(const dir of [-1,1]){c.save();c.scale(dir,1);c.rotate(.22);oval(25,-14,15,25,tone,ink,3);oval(29,-20,6,7,cream);oval(24,9,11,10,tone,ink,3);line(8,-18,14,-32,ink,2.5);oval(14,-32,4,4,gold,ink);c.restore()}
  oval(0,7,14,16,ink);oval(0,-4,22,19,cream,ink,3);for(const dir of [-1,1]){if(awake)oval(8*dir,-5,3,4,ink);else{c.beginPath();c.arc(8*dir,-6,4,.18,Math.PI-.18);c.strokeStyle=ink;c.lineWidth=2.7;c.stroke()}oval(14*dir,2,3.2,1.9,salmon)}
  pill(-12,12,24,7,3,tone,ink,1.7);if(!awake)text('z z',33,-36,14,cream,3);else star(27,-43,9,gold);c.restore()
 }
 function draw(s){if(!W||s.mode==='cover')return;
  const t=reduce.matches?0:s.age*.034;const stamp=[s.age,W,H,s.mode,s.warp].join('/');if(cache===stamp)return;cache=stamp;
  ox=W*.5-s.x*u;oz=H*(touch.matches&&W<H?.436:.475)-s.z*v;
  c=ctx;c.drawImage(s.lower?under:back,0,0,W,H);
  if(!s.lower){
   c.drawImage(boardBase,ox-52*u,oz-52*v,104*u,106*v);
   function weave(x,z,X,Z){for(let a=x;a<=X;a++)for(let b=z;b<=Z;b++){const tile=game.tile(a,b);if(!tile||(!s.bridge&&z>0))continue;const level=tile[1],cx=ox+a*u,cy=oz+b*v;c.fillStyle=palette[level]||cream;c.fillRect(cx-u*.5,cy-v*.5,u+.7,v+.7);line(cx-u*.5,cy-v*.42,cx+u*.5,cy-v*.42,'#fff5d956',1.6);if((a+b)%3===0)star(cx,cy,.12*u,cream)}}
   for(let j=0;j<3;j++)if(s.ribbon[j])weave(15+8*j,-2,18+8*j,2);if(s.bridge)weave(-3,12,2,26);
   for(const [k,hue] of Object.entries(s.paint)){const [x,z]=k.split(',').map(Number),a=ox+x*u,b=oz+z*v;pill(a-u*.47,b-v*.44,u*.94,v*.91,5,game.tones[hue],ink,1.5);line(a-u*.27,b-v*.26,a+u*.2,b-v*.26,'#ffffff79',2.5)}
   for(const a of data.trees)tree(...a);for(const a of data.posts)lamp(...a);
   for(let i=0;i<3;i++){
    const p=[[ -8,0,'←  Pip' ],[0,-7,'↑  Fig'],[8,0,'Purl  →']][i];label(p[2]+(s.posts[i]?'  ✓':''),ox+p[0]*u,oz+p[1]*v,[lavender,gold,mint][i],ink,16)
   }
   if(s.z>-6&&s.z<22){for(let j=0;j<3;j++){const x=ox+(j-1)*1.18*u,y=oz+9.8*v;oval(x,y,.43*u,.43*u,s.posts[j]?cream:navy,ink,2.6);star(x,y,.31*u,s.posts[j]?gold:[lavender,sun,mint][j],5,.5)}}
   if(s.x<-3&&s.x>-43){label('Steps',ox-18*u,oz-7.3*v,cream,ink);if(s.wings)label('Jump!',ox-19*u,oz+1.52*v,gold,ink)}
   if(s.z<-9)label('Honey maze',ox,oz-14.4*v,ink,cream);
   if(s.x>2)label('Sea · Rose · Sea ?',ox+12*u,oz-4.7*v,ink,cream);
   if(s.z>=21){label(s.opened?data.workshop:'The last letter',ox,oz+42*v,cream,ink,18)}
  }else{
   const dx=Math.ceil(W/u/2)+2,dz=Math.ceil(H/v/2)+4;
   for(let a=Math.round(s.x)-dx;a<Math.round(s.x)+dx;a++)for(let b=Math.round(s.z)-dz;b<Math.round(s.z)+dz;b++){
    const q=ox+a*u,r=oz+b*v;if(Math.max(Math.abs(a),Math.abs(b))>=63){c.fillStyle='#443e72';c.fillRect(q-u*.5,r-v*.5,u+1,v+1)}else if(a%24===0||(b-6)%24===0){pill(q-u*.45,r-v*.42,.9*u,.84*v,.21*u,'#80dce49f');if((a+b)%2===0)star(q,r,u*.14,cream)}else if(rand(a,b)>.94)star(q,r,rand(a,b)*6+1,'#fff1d9');
   }
  }
  for(const [name,d] of Object.entries(data.spots)){
   const [i,y,j]=d.p;if((y<80)!==s.lower)continue;const x=ox+i*u,b=oz+j*v;if(x<-120||x>W+120||b<-120||b>H+125)continue;
   const k=['Pip','Fig','Purl','Nib'].indexOf(name);
   if(k>=0){const lit=k===3?s.seals[0]:s.posts[k];pad(x,b,k===3?'#ff90ad':gold,'*',lit);friend(x,b-2.02*v,k,lit,Math.sin(t*1.15+k)*3);label(name,x,b-3.75*v,cream,ink);continue}
   if(name.startsWith('Lift')){pad(x,b,cream,'↑');label('Lift',x,b-1.33*v,mint,ink);continue}
   if(name.startsWith('Sea')||name.startsWith('Rose')){const a=name.startsWith('Sea');pad(x,b,a?mint:'#ffa2b9',a?'≈':'✿');label(a?'Sea':'Rose',x,b+(a?-1.26:1.26)*v,a?mint:'#ffa2b9',ink,13);continue}
   const [str,tag,color]=({Send:['Post','✉',salmon],Open:['Open','✉',gold],Studio:['Thread','✦',mint],Home:['Home','↺',lavender],Honeycomb:['','✦',gold],Wings:['Wings','↑',mint]})[name];pad(x,b,color,tag);if(str)label(str,x,b+(name==='Wings'?-1.35:name==='Send'?1.20:-1.25)*v,cream,ink)
  }
  const X=ox+s.x*u,Y=oz+s.z*v,high=s.air?Math.sin(s.air*Math.PI/s.span):0;const rise=high*(s.span>22?1.9:.85)*u;const small=game.tile(game.round(s.x),game.round(s.z))?.[1]==='smooth_stone'&&!s.lower;
  if(s.wings>0){for(let i=0;i<6;i++){const a=t+i*Math.PI/3;star(X+Math.cos(a)*u*1.1,Y-rise+Math.sin(a)*u*.63-8,5+2*Math.sin(t+i),gold)}}
  const sz=Math.min(100,Math.max(45,u*1.87));oval(X,Y+v*.23,sz*.31,sz*.105,'#29254852');if(small)pill(X-u*.51,Y-v*.51,u*1.02,v*1.02,5,'#ffffff10',ink,2.5);
  if(hero.complete&&hero.naturalWidth){c.save();c.translate(X,Y-rise-(small?.80:.36)*sz+Math.sin(t*2)*1.7);c.rotate(s.look*.075);c.scale(1+.04*Math.sin(t*4),1);c.drawImage(hero,-sz*.5,-sz*.45,sz,sz*.894);c.restore()}
 }
 size();addEventListener('resize',size);return {draw};
}
