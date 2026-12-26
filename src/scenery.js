const {tools,surface,noise,TAU,ink,paper,gold,red,teal}=require('./art');
// Each chapter has its own light, terrain, botany and distant silhouettes.
const paints=[
  ['#486abb','#91c9ed','#fccabe','#ffecbb','#fffbeb','#b1a1d1','#6f649f','#5dd1ab','#208d91','#f58a84','#bc5175'],
  ['#528faf','#c2e0bc','#ffd596','#ff9e7f','#fff8ce','#d39476','#9e5c79','#eacf58','#ae6c46','#fe865f','#bc485b'],
  ['#376c9f','#56bdcd','#b9ede0','#ffe5bf','#fffae9','#6eb3c3','#406684','#7ee2cc','#278e9d','#fc8582','#cb5777'],
  ['#28215e','#655aa8','#b276bd','#ffaf99','#edd6ff','#8c69b4','#473568','#94ceee','#6568af','#f18baa','#ae609b'],
  ['#131644','#374484','#6564a9','#ae81b8','#b9bde7','#6655a6','#3b336c','#b9b5f1','#7466c6','#f998c2','#be589f']
];
function colors(i){let [top,blue,peach,foot,cloud,far,rock,leaf,green,bud,shade]=paints[i];return {i,top,blue,peach,foot,cloud,far,rock,leaf,green,bud,shade}}
function puff(D,x,y,size,tone,seed=0){
 const {c,apply}=D;c.beginPath();c.moveTo(x-size,y);
 for(let k=0;k<5;k++){
   const a=x+size*(-1+k*.4),h=size*(.07+.32*Math.sin((k+.5)*Math.PI/5)*(.6+.65*noise(k+seed)));
   c.bezierCurveTo(a+.02*size,y-h,a+.35*size,y-h*1.3,a+.4*size,y-3);
 }
 c.bezierCurveTo(x+size,y+size*.18,x-size,y+size*.13,x-size,y);apply(tone);
}
function sky(D,w,h,P,t=0,cam=0,seed=0){
 const {c,box,circ,stars,glow,grad,cut,at,curve,line,oval}=D;
 const night=P.i>=3;
 c.fillStyle=grad(0,h,P.top,P.blue,P.peach,P.foot);c.fillRect(0,0,w,h);
 const sx=w*(P.i===1?.25:.74),sy=h*(.235+.024*(seed%4)),r=Math.min(59,h*.109);
 glow(sx,sy,r*3,night?'#bcadf997':'#fff4adcc');
 if(night){
   for(let k=0;k<4;k++){
     c.beginPath();c.moveTo(0,h*.5);c.bezierCurveTo(w*.36,h*(.66+k*.04),w*.6,h*(-.1+k*.05),w,h*.28);c.lineTo(w,0);c.lineTo(0,0);c.closePath();c.fillStyle=grad(0,h*.52,'#5cefe800','#58dad207','#75ffe92a');c.fill();
   }
 }
 circ(sx,sy,r,grad(sy-r,sy+r,'#fffdec','#fff1b7'));circ(sx,sy,r*1.2,null,'#fff4d788',1.35);circ(sx,sy,r*1.35,null,'#fff4d747',1);
 if(night){[[.28,-.5,.2],[-.4,.2,.29],[.45,.47,.14]].forEach(([x,y,r1])=>circ(sx+x*r,sy+y*r,r1*r,'#e6b2bd42'))}
 for(let i=0;i<w/13;i++){
   const x=noise(i*12+seed)*w,y=noise(i*13+22)*h*.64;
   if(i%7===0)stars(x,y,2.5+noise(i)*3,paper);else circ(x,y,.6+noise(i)*1.1,'#ffffffa0');
 }
 for(let i=0;i<7;i++){
   const xx=noise(i+seed+12)*w;
   c.save();c.globalAlpha=.17;at(xx,h*(.13+noise(i)*.5),.34+noise(52+i)*.54,-.06,()=>{
     cut('M-156 0 Q-136 -5 -94 -6 Q-72 -29 -46 -19 Q-7 -67 36 -25 Q82 -32 99 -9 L171 -6Q157 0 96 0Z',P.cloud);
     line(-70,9,0,9,P.cloud,3);line(20,9,66,9,P.cloud,3);
   });c.restore();
 }
 if(P.i===2){box(0,h*.715,w,h*.285,0,grad(h*.715,h,P.leaf,P.green));for(let i=0;i<53;i++){const x=noise(i)*w,y=h*(.725+noise(i+62)*.27);line(x,y,x+noise(i+2)*42,y,'#fff7bb88',1.7)}}
}
function clouds(D,w,h,P,t,cam,layer=0){
 const {c,circ,box,oval,at,cut,curve,line,stars}=D;
 const par=layer===0?.105:layer===1?.22:.34,space=layer===0?295:222;
 const dx=cam*par+t*(.028+layer*.013);let offset=Math.floor(dx/space);
 for(let j=-1;j<w/space+2;j++){
   const k=j+offset,a=noise(k+3),b=noise(k*7+layer),x=j*space-(dx%space),y=h*([.62,.78,.967][layer]-.148*a);
   if(layer===0){
     c.save();c.globalAlpha=.34;
     at(x,y,.58+b*.74,0,()=>{
       if(P.i===0){cut('M-65 0 Q-16 16 15 74 L69 -2Z',P.rock);oval(0,-1,69,13,P.far);
         for(let i=0;i<4;i++){const tx=-43+i*26,th=noise(i+k)*43;box(tx,-th-8,14,th+12,2,P.rock);circ(tx+7,-th-9,11,P.rock);box(tx+5,-th-12,4,8,1,paper)}
       }else if(P.i===1){for(let i=0;i<4;i++){const yy=noise(k+i)*102;box(i*45-115,-yy,75,yy+220,36,P.far);box(i*45-105,-yy+24,6,31,3,'#fff2ae6e')}}
       else if(P.i===2){cut('M-58 0L69 0L46 18L-35 19Z',P.rock);cut('M-1 -100 L-1 -5 L-60 -5Q-9 -48 -1 -100 M5 -78L8 -6L48 -6Z',paper);line(2,-111,2,0,P.rock,3);cut('M0 -107L37 -97L0 -90Z',red)}
       else{cut('M-133 100L-42 -82L-23 -64L2 -104L37 -47L50 -61L152 117Z',P.far);cut('M-72 -23L-42 -82L-22 -64L2 -104L31 -55L20 -43L3 -59L-16 -23L-39 -37L-54 -20Z',P.cloud)}
     });c.restore();
   }else{
     c.save();c.globalAlpha=layer===1?.48:.88;
     puff(D,x,y+33,162+b*74,layer===1?P.cloud:layer===2&&P.i===0?paper:P.cloud,k);
     if(layer===2){puff(D,x+65,y+93,166+b*94,P.foot,k+13);puff(D,x-24,y+137,176+a*78,P.cloud,k+51)}c.restore();
   }
 }
}
function tree(D,x,y,size,P,k=1){
 const {at,box,curve,circ,oval,cut,flower,stars,grad}=D;
 const pink=k%2===0,leaf=pink?P.bud:P.leaf,shadow=pink?P.shade:P.green;
 at(x,y,size,0,()=>{
   cut('M-9 0 Q-2 -28 -9 -83 L9 -86 Q1 -34 11 0Z','#885065','#513454',3);
   curve(-1,-18,6,-43,-20,-41,-23,-74,'#633b57',5);curve(1,-33,15,-49,28,-40,34,-76,'#633b57',5);
   if(P.i>=3&&k%3!==0){
     cut('M-40 -32 Q-22 -69 -32 -67 L-20 -88 L-24 -88 L0 -144 L24 -88 L20 -88 L35 -65 L30 -65 L43 -32 Q-5 -19 -40 -32Z',shadow,'#453a71',2);
     for(let j=0;j<3;j++)at(0,-(44+j*28),1-j*.2,0,()=>cut('M-40 5Q-12 -32 0 -66 Q20 -13 40 3 Q22 13 14 4 Q8 14 -5 5 Q-29 16 -40 5Z',leaf));
     for(let j=0;j<9;j++)stars(22*Math.sin(j*15),-44-j*6,j%2?4:3,paper);
   }else{
     cut('M-51 -68 C-59 -82 -44 -98 -37 -100 Q-35 -132 -11 -128 Q13 -152 32 -116 Q54 -115 51 -91 C79 -48 27 -34 8 -40 C-21 -25 -53 -37 -51 -68Z',shadow,'#47375e',2.6);
     cut('M-50 -68 Q-56 -90 -35 -101 Q-30 -130 -10 -126 Q17 -148 30 -113 Q51 -111 49 -89 Q59 -75 46 -64 Q26 -41 9 -55 Q-24 -37 -50 -68Z',grad(-132,-44,leaf,leaf,shadow));
     cut('M-32 -89 Q-18 -120 -8 -115 Q7 -131 27 -105 Q8 -110 -5 -101 Q-12 -107 -32 -89Z','#fff8d349');
     for(let j=0;j<8;j++){
       const tx=31*Math.sin(j*4.28+k),ty=-84+23*Math.cos(j*3.82+k);
       if(j%3===0)flower(tx,ty,j?5.5:7.2,paper);else oval(tx,ty,4.7,2.2,'#fff3b88c',null,0,j);
     }
   }
 });
}
function building(D,x,y,size,P,mark=0,lit=true){
 const {c,at,box,curve,circ,line,oval,stars,cut,letter,grad}=D;
 at(x,y,size,0,()=>{
   const stripe=[red,'#db7447','#248c9c','#975dbb','#cb72b5'][P.i];
   line(0,-123,0,-218,ink,4);
   cut('M1 -211 C18 -220 34 -196 60 -205L46 -189 L55 -178 C26 -170 20 -197 1 -184Z',stripe,ink,3);stars(21,-198,8,gold);
   circ(0,-218,5,gold,ink,2);
   cut('M-63 0L-51 -133L-1 -179L53 -128L64 0Z','#efb57e',ink,4);
   cut('M-55 -2L-48 -128L0 -168L46 -120L48 -2Z',paper);
   cut('M-58 -25L58 -25L61 -5L-61 -5Z',stripe);
   cut('M-69 -123L0 -187L69 -123L58 -109L0 -149L-58 -106Z',P.rock,ink,4);
   cut('M-70 -127Q-24 -153 -3 -195Q21 -159 69 -127Q33 -134 0 -157Q-31 -133 -70 -127Z',stripe,ink,3);
   circ(0,-185,7,gold,ink,2);
   box(-23,-59,46,61,14,'#4a355f',ink,3.3);box(-16,-51,32,53,12,stripe);circ(10,-22,3.6,gold,ink,1.8);
   for(const side of [-1,1]){
     const a=side*38;box(a-9,-78,18,35,8,lit?gold:'#747297',ink,3);line(a-8,-61,a+8,-61,ink,2);line(a,-75,a,-47,ink,2);
   }
   circ(0,-105,24,ink);circ(0,-105,20,lit?gold:P.blue);letter(0,-105,25,-.13);
   if(mark%2){at(-48,-123,.91,.22,()=>{for(let i=0;i<4;i++)at(0,0,1,i*TAU/4,()=>{cut('M-1 -9 L-4 -66 L-24 -54L-17 -26Z',paper,ink,2);line(-4,-48,-20,-41,stripe,5);line(0,-62,0,0,ink,3)});circ(0,0,9,gold,ink,3)})}
 });
}
function slab(D,x,y,w,P,k=0,detail=true){
 const {c,at,box,apply,stars,oval,circ,line,curve,grad,flower,cut}=D;
 const deep=Math.min(164,Math.max(57,w*.49)),n=Math.max(3,Math.floor(w/32));
 at(x,y,1,0,()=>{
   c.beginPath();c.moveTo(4,12);c.lineTo(w-4,12);
   for(let i=n;i>=0;i--){const u=i/n;const z=31+Math.sin(u*Math.PI)*(deep-22)*(.6+.42*noise(i+k));c.lineTo(w*u,z)}
   c.closePath();apply(grad(6,deep,P.rock,ink),ink,3);
   c.save();c.clip();for(let i=0;i<n;i++){
     const x1=i*w/n;c.beginPath();c.moveTo(x1,21);c.lineTo(x1+w/n,21);c.lineTo(w*.5+(.5-i%2)*w*.26,deep+8);c.closePath();apply(i%2?'#fcebd723':'#261b4f46');
   }c.restore();
   box(-2,3,w+4,37,17,P.green,ink,3);box(-3,0,w+6,28,13,P.leaf,ink,2.6);
   box(-.7,2,w+1.4,9,4.5,'#fff6cc9f');
   c.save();c.setLineDash([5,6]);line(9,18,w-9,18,'#fffbdcce',2.2);c.restore();
   for(let i=0;i<Math.floor(w/40);i++){
     const tx=12+noise(i*13+k)*(w-22);if(i%3===0)flower(tx,-5,5.2,paper);else{oval(tx,-4,3,6,P.green,0,0,-.6);oval(tx+5,-4,2.7,5,P.green,0,0,.75)}
   }
   if(!detail)return;
   for(let i=0;i<n*.72;i++){
     const u=noise(k*777+i+6),xx=12+(w-24)*u,yy=37+noise(i+k)*deep*Math.sin(u*Math.PI)*.67;
     curve(xx,32,xx,56,xx+10,yy-17,xx,yy,P.green,3);
     for(let j=40;j<yy;j+=11)oval(xx+4-(j%2)*4,j,3.4,6.6,j%2?P.leaf:P.green,0,0,(j%2?1:-1)*.6);
     if(i%3===1){circ(xx,yy+3,5,gold,ink,1.6);stars(xx,yy+3,4,paper)}
   }
   if(k%2===0&&w>145){
     const m=5,a=14,b=w-14;curve(a,32,w*.27,68,w*.73,68,b,32,'#412d57',2);
     for(let i=0;i<m;i++){
       const f=(i+.5)/m;at(a+f*(b-a),32+105*f*(1-f),1,(.5-f)*.76,()=>cut('M-9 -1L8 -1L0 17Z',[red,gold,teal,paper,'#cf88cb'][(i+k)%5],ink,1.6));
     }
   }
 });
}
function beacon(D,x,y,lit=true){
 const {at,box,stars,circ,line,cut,glow}=D;
 at(x,y,1,0,()=>{
   line(0,-43,0,0,ink,5);box(-12,-3,24,5,2,ink);
   if(lit)glow(0,-51,41,'#ffda81af');
   box(-10,-67,20,28,4,lit?gold:'#8178a3',ink,3);
   cut('M-15 -66L0 -78L15 -66Z',ink,ink,2);stars(0,-53,8,lit?paper:ink);circ(0,-80,3,gold,ink,1.8);
 });
}
module.exports={colors,sky,clouds,puff,tree,building,slab,beacon};
