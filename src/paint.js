const A=require('./art'),Stamp=require('./stamps'),S=require('./scenery'),F=require('./flight'),Craft=require('./crafts');
const {tools,surface,noise,TAU,ink,paper,teal,gold,red,moth}=A;
function painter(canvas){
 const c=canvas.getContext('2d',{alpha:false}),d=tools(c);
 const {at,box,oval,circ,cut,line,stars,curve,print,glow,letter,pin,grad}=d;
 let width=1,height=1,ratio=1,skyTile=null,oldLevel=null,skyKey='',sprites=new Map();
 function resize(){
   width=innerWidth;height=innerHeight;ratio=Math.min(devicePixelRatio||1,2,2280/width,2340/height);
   canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);c.lineJoin=c.lineCap='round';skyKey='';
 }
 function clear(){c.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);c.globalAlpha=1}
 function backdrop(P,t,cam,seed=0){
   const key=`${width}:${height}:${P.i}:${seed}`;
   if(key!==skyKey){
     skyTile=surface(canvas.width,canvas.height);const a=tools(skyTile.getContext('2d'));
     a.c.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
     S.sky(a,width,height,P,0,0,seed);skyKey=key;
   }
   c.drawImage(skyTile,0,0,width,height);
   for(let j=0;j<3;j++)S.clouds(d,width,height,P,t,cam,j);
 }
 function cover(t,coat=0,finished=false){
   clear();const P=S.colors(finished?3:0),w=width,h=height,compact=w/h<=.97;
   backdrop(P,t,0,2);
   const a=Math.min(w/960,h/575), z=compact?Math.min(w/397,h/780):a,
         hx=w*(compact?.52:.741),hy=h*(compact?(h<650?.577:.6):.572);
   const b=compact?.65:1;
   for(const [x,y,size,type] of [[.025,.84,.82,1],[.39,.934,.55,0],[.89,.756,.88,1]]){
     at(w*x-112*z*b,h*y+Math.sin(t*.023+type)*4*z,size*z*b,0,()=>{
       S.tree(d,25,0,.7,P,1);S.tree(d,170,1,.94,P,2);S.building(d,100,0,.86,P,type);S.slab(d,0,0,202,P,type);
     });
   }
   at(hx,hy,z,0,()=>{
     c.save();c.setLineDash([7,9]);
     const shift=compact?-128:-310;
     curve(shift-135,30,shift-29,-76,shift-54,122,-109,37,paper,2.3);
     curve(-109,37,34,-73,-125,-105,-141,-34,paper,2.3);c.restore();
     letter(compact?-133:-215,compact?0:56,compact?40:58,.28+Math.sin(t*.04)*.1);
     for(let i=0;i<13;i++){
       const k=i*2.8,q=1+Math.sin(t*.058+k)*.28;stars(Math.cos(k)*(compact?145:188),Math.sin(k)*(compact?104:139)-(compact?100:96),q*(4+i%4*2),i%3?paper:gold);
     }
     moth(d,0,6*Math.sin(t*.045),compact?(h<650?1.54:1.72):2.19,t,{air:true,tilt:.105+.036*Math.sin(t*.039),face:-1,coat});
   });
 }
 function sprite(key,w,h,make){
   if(!sprites.has(key)){
     const scale=1.6,el=surface(w*scale,h*scale),a=tools(el.getContext('2d'));a.c.scale(scale,scale);make(a);
     sprites.set(key,el);
   }
   return sprites.get(key);
 }
 function island(p,l,P,s,t){
   const lead=p.i===0, last=p.i===l.pads.length-1;
   if(p.kind==='ferry'){
     const base=F.left(s,p);
     at(base,p.y,1,0,()=>{
       const h=p.w/2;
       at(h,-118,1,0,()=>{
         oval(0,-15,44,48,P.bud,ink,3);oval(0,-15,24,48,gold,ink,2);oval(-11,-28,5,17,'#fff7bcbb',null,0,.1);
         box(-12,27,24,18,6,P.rock,ink,3);stars(0,-9,13,paper);
       });
       for(const a of [-1,1])line(h+8*a,-76,h+(h-17)*a,4,ink,2.7);
       box(0,0,p.w,25,12,ink);box(1,1,p.w-2,17,9,'#ffae67',ink,2.4);
       for(let i=12;i<p.w-5;i+=22)line(i,6,i,14,'#a55151',2);
       for(const xx of [15,p.w-15]){circ(xx,16,9,gold,ink,2);circ(xx,16,4,'#865174')}
     });return;
   }
   const k=p.i+l.id*13;
   const img=sprite('p'+p.i,p.w+118,412,D=>{
     const a=D.c;a.translate(59,220);
     if(lead||last){
       const xx=last?p.w-76:26;
       if(last){
         if(![7,8,11,16].includes(l.id))S.tree(D,xx+55,0,.6,P,k);
         Stamp.destination(D,xx,0,.92,P,l.id);
       }else{
         S.tree(D,xx+20,0,.68,P,k);S.building(D,xx,0,.69,P,1);
       }
     }else if(p.kind==='loom'){
       for(const dir of [-1,1]){
         const xx=dir===1?p.w-48:35;D.line(xx,0,xx,-82,ink,6);
         D.box(xx-13,-98,26,50,9,dir===1?red:teal,ink,3);
         for(const yy of [-97,-54])D.box(xx-19,yy,38,7,3,gold,ink,2);
         for(let i=0;i<4;i++)D.line(xx-12,-86+i*8,xx+12,-82+i*8,paper,2);
       }
       D.curve(35,-78,p.w*.33,-112,p.w*.64,-54,p.w-48,-79,ink,5);
       D.curve(35,-78,p.w*.33,-112,p.w*.64,-54,p.w-48,-79,paper,2);
       D.box(6,-5,p.w-12,17,8,red,ink,2);
     }else if(p.kind==='spring'){
       for(let tx=14;tx<p.w-10;tx+=29){D.flower(tx,-10,15,'#ff8975');D.circ(tx,-10,6,gold,ink,1.4)}
       D.at(p.w/2,-34,1,0,()=>{D.cut('M-16 0L0 -11L16 0M-16 -14L0 -25L16 -14',null,ink,8);D.cut('M-16 0L0 -11L16 0M-16 -14L0 -25L16 -14',null,gold,4)});
     }else{
       const tx=k%2?28:p.w-29;
       if(k%3||p.w>190){S.tree(D,tx,0,.61+.28*noise(k),P,k);if(p.w>170&&k%2)S.tree(D,tx+(tx<45?32:-32),0,.49,P,k+1)}
       if(k%3===0)S.beacon(D,p.w*.7,0,true);
     }
     S.slab(D,0,0,p.w,P,k);
   });
   c.drawImage(img,p.x-59,p.y-220,p.w+118,412);
   if(!last){
     const big=l.pads[p.i+1].gap>230&&p.kind!=='draft';
     if(p.kind!=='loom'){
       box(p.x+p.w-71,p.y+1,66,8,4,gold,ink,1.2);
       for(let n=0;n<5;n++)line(p.x+p.w-63+n*12,p.y+3,p.x+p.w-60+n*12,p.y+6,'#b56a30',2);
     }
     at(p.x+p.w-26,p.y,1,0,()=>{
       line(0,-1,0,-43,ink,4);
       cut('M-19 -50H7L21 -38L7 -26H-19Z',big?red:gold,ink,2.4);
       if(big)stars(0,-38,8,paper);else cut('M-6 -38H7M1 -44L8 -38L1 -32',null,ink,3);
     });
   }else{
     at(l.door-32,p.y,1,0,()=>{
       line(0,0,0,-42,ink,8);box(-24,-68,48,35,8,red,ink,3);box(-16,-61,32,5,2,ink);letter(0,-45,22);
       line(22,-61,22,-88,ink,4);box(22,-90,19,12,1,gold,ink,2);
     });
     // Leave the walking line clear: the keeper hovers above its box instead of inside the player.
     const perchX=l.door-54,perchY=p.y-91+Math.cos(t*.07)*4;
     if(l.id===3&&s.mail===7)glow(l.end-76,p.y-154,52+Math.sin(t*.058)*7,'#ffdf82bd');
     moth(d,perchX,perchY,.42,t,{coat:1+l.id%7,face:-1,mini:true,air:true,smile:s.mail===7,sleep:l.seal!==undefined&&s.mail!==7});
   }
 }
 function runway(s,P,t,left,right){
   const l=s.level;
   for(const v of l.fans){
     if(v.to<left||v.from>right)continue;
     const x=v.from,w=v.to-v.from;
     box(x,102,w,394,50,grad(102,496,'#fffff600','#ffffcb54','#fff6cc10'));
     for(let j=0;j<15;j++){
       const xx=x+(w-32)*noise(j*5+8)+16;
       const y=471-((t*(.8+noise(j+3))+noise(j)*350)%310);
       curve(xx,y,xx-22,y-29,xx+24,y-37,xx,y-69,'#fffde5ac',2);
       if(j%3===0){line(xx-6,y-58,xx,y-69,paper,3);line(xx+6,y-58,xx,y-69,paper,3)}
     }
   }
   const band=F.bridge(s);
   if(band){
     const {x,y,w}=band;
     box(x,y,w,22,7,s.band===1?red:teal,ink,3);
     for(let j=2;j<w-5;j+=15)line(x+j,y+4,x+j+6,y+17,'#fff8c552',6);
     for(let j=22;j<w-8;j+=46)stars(x+j,y+10,8,paper);
   }
   for(const p of l.pads){
     if(p.x>right+90 || p.x+p.w<left-90)continue;
     island(p,l,P,s,t);
   }
   for(let i=0;i<l.pads.length-1;i++){
     const p=l.pads[i],q=l.pads[i+1],x=p.x+p.w;
     if(q.x<left||x>right)continue;
     if(p.i===l.below&&!(s.pins&2)){
       for(let j=0;j<3;j++){const yy=p.y+22+j*21;line(x+31,yy,x+39,yy+7,'#3c315994',3);line(x+47,yy,x+39,yy+7,'#3c315994',3)}
       stars(x+39,p.y+89,9,gold,5,.5,0,ink,1.6);
     }
     if(p.kind==='loom')continue;
     const steps=Math.max(3,Math.round(q.gap/40));
     for(let k=1;k<steps;k++){
       const f=k/steps,y=(1-f)*p.y+f*q.y-29-Math.sin(f*Math.PI)*71;
       stars(x+q.gap*f,y,4+Math.sin(t*.075-k)*1.6,paper,4,.38,.15,'#ae624987',1.5);
     }
   }
   const seam=F.seam(s);
   if(seam!==null&&s.spool&&!s.easy){
     const x=seam,bank=l.pads[s.safe],y=bank.y-51;
     at(x,y,1,0,()=>{
       if(s.armed)glow(0,0,62,'#ffffa6bb');
       c.save();c.setLineDash([6,5]);box(-56,-5,112,19,9,s.armed?'#ed526296':'#fffcd660',s.armed?ink:'#b35963',2.1);c.restore();
       stars(0,3,16,gold,4,.4,0,ink,2.2);
     });
   }
   if(s.thread){
     const p=s.thread;at(p.x,p.y,1,0,()=>{
       box(-2,0,p.w+4,20,9,ink);box(0,0,p.w,16,8,'#fa6f85',ink,2.5);box(3,1,p.w-6,4,2,'#ffc28c');
       c.save();c.setLineDash([6,5]);line(9,10,p.w-9,10,paper,2);c.restore();
       for(const x of [4,p.w-4]){line(x,13,x,25,ink,2);circ(x,26,4.5,gold,ink,2)}
       stars(p.w/2,10,10,gold,4,.33,0,ink,1.5);
     });
   }
 }
 function underground(s,P,t,left,right){
   const y=386;
   box(left-20,y,right-left+40,400,0,grad(y,y+132,'#aa9adf','#5b569e','#413666'));
   for(let k=Math.floor(left/83)-1;k<=right/83+1;k++){
     const a=k*83;oval(a,y+21,56,27,'#c7c8fc');oval(a+13,y+32,54,25,'#aa9adf');
     if(k%6===3){S.beacon(d,a,y,true);}
     if(k%4===1){at(a,y-29,1,0,()=>{
       oval(0,7,32,21,'#f2e6ff',ink,2);oval(-7,-2,18,16,'#f2e6ff');oval(8,-1,17,15,'#f2e6ff');
       for(const side of [-1,1]){circ(10*side,6,2.5,ink);oval(15*side,11,4,2,'#ffadab')}
       curve(-3,11,0,15,2,15,4,11,ink,2);
     })}
     stars(a+28,438+noise(k)*48,4+noise(k+3)*6,'#ffede6aa');
   }
   const target=s.level.items.find(i=>i.low);
   if(target&&!F.taken(s,target)&&Math.abs(target.x-s.x)>144){
     const dir=Math.sign(target.x-s.x);const x=s.x+dir*98;pin(x,282,12);print(dir>0?'→':'←',x+32*dir,282,25,paper,ink);
   }
 }
 function paintItems(s,t,left,right){
   for(const o of s.level.items){
     if(!!o.low!==s.low||F.taken(s,o)||o.x<left-47||o.x>right+47)continue;
     const y=o.y+5*Math.sin(t*.069+o.bit);
     if(o.type==='pin'){pin(o.x,y,19,Math.sin(.045*t)*.11);continue}
     at(o.x,y,1,.08*Math.sin(t*.07),()=>{
       glow(0,0,55,'#ffd85fe8');circ(0,0,29,'#fff8dd80',paper,1.4);letter(0,0,46,-.18);
       stars(-21,-18,7,gold,4,.36,0,paper,1.7);stars(25,13,5,paper);
     });
   }
 }
 function scene(s,t,coat,still,fx,touch){
   clear();const l=s.level,P=S.colors(s.low?4:l.chapter);
   if(oldLevel!==l){oldLevel=l;sprites.clear()}
   const phone=touch&&width/height<1.05;
   const wt=Math.max(520,Math.min(1510,width*550/(height*(phone?.71:1)))),z=Math.min(width/wt,height/515),wide=width/z;
   const left=Math.max(-30,Math.min(l.end-wide+56,s.x-wide*.37)),right=left+wide;
   const top=(height-515*z)*(phone?.4:.5);
   backdrop(P,t,left,l.id);
   c.save();c.translate(-left*z,top);c.scale(z,z);
   if(l.custom)Craft.play(d,s,P,t);else if(s.low)underground(s,P,t,left,right);else runway(s,P,t,left,right);
   if(s.buddy){
     const reply=fx.find(e=>e.type==='fetch'&&s.t-e.t<=29&&!!e.low===s.low);
     let x=s.x-s.face*52,y=s.y-46+4*Math.sin(t*.12);
     if(reply&&!still){
       const a=Math.sin((s.t-reply.t)*Math.PI/30);
       x+=(reply.detail.x-x)*a;y+=(reply.detail.y-y)*a;
       curve(x,y-16,x+12,y-58,s.x-34,s.y-12,s.x-6,s.y-28,'#fffac8ca',2.1);
       stars(x,y-42,7,gold);
     }
     x=Math.max(left+25,Math.min(right-25,x));y=Math.max(72,y);
     moth(d,x,y,.315,t+28,{coat:1+(s.buddy*4-1)%7,face:s.face,mini:true,air:true,smile:!!reply});
   }
   paintItems(s,t,left,right);
   if(s.ground||s.low)oval(s.x,s.y+3,24,5,'#2c21474d');
   else if(!still){
     for(let j=0;j<6;j++)stars(s.x-s.face*(19+j*7),s.y-18+Math.cos(t*.22+j*2)*6,j%2?3:4.5,j%3?gold:paper);
   }
   moth(d,s.x,s.y-(s.low?3:0),.54,t,{coat,face:s.face,air:!s.ground&&!s.low,walk:!!s.ground&&Math.abs(s.vx)>1,
     smile:fx.some(e=>s.t-e.t<30&&['scrap','pin','stitch'].includes(e.type)),
     kick:!still&&s.ground?Math.max(0,1-(s.t-s.landed)/9):0,tilt:still?0:s.vx*.027});
   if(!still)for(const e of fx){
     const age=s.t-e.t;if(age>38||age<0||!!e.low!==s.low)continue;
     const big=['scrap','pin','stitch','return'].includes(e.type);
     for(let j=0;j<(big?14:5);j++){
       const theta=j*2.399,rad=(big?2.2:1.1)*Math.sqrt(age)*6,rr=(big?6:3)*(1-age/38);
       stars(e.x+rad*Math.cos(theta),e.y-6-Math.abs(Math.sin(theta))*rad+age*age*.028,rr,[paper,gold,teal,red][j%4],4,.39,theta);
     }
   }
   c.restore();
 }
 return {resize,cover,scene,d,clear,backdrop};
}
module.exports=painter;