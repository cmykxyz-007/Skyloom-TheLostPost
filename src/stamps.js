// Every cancelled stamp remembers the destination actually visited.
const A=require('./art'),S=require('./scenery'),R=require('./routes');
const {ink,paper,gold,red,teal,TAU}=A;
function destination(d,x,y,size,p,id,lit=true){
 const {at,cut,box,line,curve,circ,oval,flower,letter,stars,glow,grad}=d;
 const warm=lit?'#ffe089':'#706898';
 at(x,y,size,0,()=>{
   if(id===3){ // Pip's beacon
     cut('M-53 0L-26 -147H26L53 0Z',paper,ink,4);
     cut('M-45 -31L-37 -78L32 -110L40 -65Z',red,ink,2);
     cut('M-29 -131L28 -131L31 -113L-35 -83Z',red,ink,2);
     box(-17,-43,34,44,12,ink);box(-11,-37,22,39,8,'#665178');circ(5,-18,3,gold);
     box(-45,-149,90,14,4,red,ink,4);
     box(-30,-185,60,36,5,warm,ink,4);line(-17,-181,-17,-151,ink,3);line(17,-181,17,-151,ink,3);
     if(lit){glow(0,-167,60,'#fff3a4d6');stars(0,-167,17,paper)}
     cut('M-41 -186L-18 -203L0 -212L18 -203L41 -186Z',red,ink,4);circ(0,-212,5,gold,ink,3);
     letter(0,-77,36,.03);
   }else if(id===7){ // Fig's glass conservatory
     cut('M-98 -5V-73Q-94 -118 -58 -120Q-54 -175 0 -179Q54 -175 58 -120Q94 -118 98 -73V-5Z',grad(-180,-15,'#f1f5c5','#7bdcd4','#3a8b96'),ink,4);
     for(const side of [-1,1]){
       const xx=side*57;curve(0,-177,xx,-150,xx,-50,xx,-19,ink,3);
       for(let i=0;i<4;i++){
         const bx=(22+i*19)*side,by=-36-[50,65,39,21][i];
         curve(bx,-6,bx+16,-40,bx-17,-40,bx,by,'#1d7168',6);
         oval(bx+8,by+17,12,5,'#3a9480',null,1,-.58);
         flower(bx,by,14,i%2?paper:'#ff8991');
       }
     }
     box(-100,-13,200,15,5,'#ca6a55',ink,3);box(-25,-70,50,71,14,p.green,ink,4);line(0,-61,0,-1,ink,3);
     line(-96,-73,96,-73,ink,4);line(-57,-120,57,-120,ink,3);
     cut('M-24 -172 L0 -202 L24 -172Z',red,ink,3);flower(0,-192,17,paper);
     circ(0,-104,21,warm,ink,3);letter(0,-104,29,-.11);
     cut('M-32 -137Q-23 -162 -3 -164 M65 -103 L79 -85',null,'#ffffedbc',5);
   }else if(id===11||id===8){ // A ship with patchwork sails
     const sail=id===11?'#ffe9bf':'#a5f3de';
     line(-1,-8,-1,-194,ink,8);line(1,-14,1,-192,'#ffad67',3);
     cut('M-3 -180L-7 -69Q-55 -53 -99 -76Q-41 -104 -3 -180Z',sail,ink,4);
     cut('M5 -169Q87 -129 91 -62Q47 -86 5 -63Q39 -123 5 -169Z',p.bud,ink,4);
     cut('M21 -138Q67 -112 78 -81Q49 -94 24 -81Z',sail,ink,2);
     cut('M-6 -147L-6 -119Q-39 -100 -56 -102L-34 -124Z',red,ink,2);
     cut('M-1 -193Q16 -202 33 -191Q42 -185 66 -193L52 -175Q37 -161 25 -171Q15 -177 0 -171Z',red,ink,3);
     stars(17,-182,8,paper);letter(-31,-88,34,-.2);
     cut('M-111 -55Q-19 -31 107 -55Q95 -15 62 -3L-56 -3Q-90 -8 -111 -55Z','#ad4f6d',ink,4);
     cut('M-101 -44Q0 -22 101 -45L85 -26Q0 -6 -84 -27Z',teal,ink,2);
     for(let j=-2;j<=2;j++)circ(j*29,-23-j*j*1.75,7,warm,ink,2.6);
     for(const a of [-1,1]){line(0,-159,99*a,-50,ink,1.8);circ(101*a,-51,6,gold,ink,2)}
   }else if(id>=12&&id<16){ // The night observatories and last gate
     const dome=id===15?'#6872c9':'#485182';
     box(-78,-83,156,85,9,'#a59ad8',ink,4);box(-84,-14,168,15,7,'#5565aa',ink,3);
     for(const sign of [-1,1]){
       for(const n of [36,60])box(sign*n-7,-62,14,31,6,warm,ink,3);
     }
     box(-19,-55,38,56,12,ink);box(-12,-45,24,46,8,red);
     for(let j=0;j<3;j++)circ(0,-35+j*11,2.6,gold);
     cut('M-84 -83Q-78 -163 0 -166Q78 -163 84 -83Z',dome,ink,4);
     for(const a of [-1,1])curve(a*40,-79,a*41,-117,a*20,-154,0,-166,paper,2.5);
     box(-91,-88,182,12,5,gold,ink,3);circ(0,-114,21,ink);circ(0,-114,17,warm);stars(0,-114,13,paper,5,.38,0,red,1.7);
     if(id===15){
       glow(0,-180,62,'#ffe7a77b');
       for(const sign of [-1,1])for(let j=0;j<3;j++)oval(sign*(42+j*11),-169-j*9,24,7,paper,ink,2.5,-sign*.34);
       letter(0,-176,75,-.08);stars(37,-206,10,gold);
     }else at(10,-160,1,-.44,()=>{
       box(-42,-7,124,15,5,'#e8a370',ink,3);box(-16,-16,79,32,6,gold,ink,3);box(54,-23,24,46,5,p.green,ink,3);box(70,-21,6,42,3,paper);
       for(let i=-1;i<=1;i++)line(20+i*10,-14,20+i*10,13,ink,2);
     });
   }else if(id===16){
     glow(0,-92,124,'#ffe4a372');
     for(let a=-1;a<=1;a++){line(a*46,-48,a*68,0,ink,5);stars(a*68,-4,9,gold)}
     cut('M-69 -39C-128 -44 -109 -119 -69 -112C-80 -166 -19 -183 5 -153C34 -194 92 -146 78 -113C122 -100 112 -39 73 -38Z','#e7e4ff',ink,5);
     for(const a of [-1,1]){oval(38*a,-100,7,10,ink);oval(53*a,-82,11,5,'#ff9993')}
     curve(-9,-91,-6,-79,6,-79,9,-91,ink,3);
     cut('M-64 -52Q-4 -26 64 -52Q66 -3 0 1Q-63 -2 -64 -52Z','#b772b1',ink,4);letter(0,-47,61,-.07);stars(-63,-145,14,gold);stars(76,-152,9,paper);
   }else{
     S.building(d,0,0,.94,p,id===5||id===2?1:0,lit);
     if(id===1||id===4||id===6){for(const side of [-1,1]){
       const u=63*side;curve(u,0,side*88,-43,side*63,-43,side*84,-84,p.green,7);flower(side*84,-84,24,id===4?gold:paper,p.bud);
     }}
     if(id===9||id===10){for(const side of [-1,1]){const xx=71*side;circ(xx,-47,24,red,ink,3);circ(xx,-47,18,paper,ink,2);circ(xx,-47,10,p.green,ink,3);line(xx,-22,xx,0,ink,4)}}
   }
 });
}
function stamp(el,i,have){
 const d=A.tools(el.getContext('2d')),p=S.colors(R.routes[i].chapter);
 const {c,stars,box,line,circ,print,grad}=d;
 c.setTransform(el.width/144,0,0,el.height/144,0,0);c.clearRect(0,0,144,144);
 const edge=have?ink:'#927888';
 for(const n of [0,1]){
   c.save();c.translate(72,72);c.rotate(n*Math.PI/2);
   for(const sign of [-1,1])for(let k=-5;k<=5;k++)circ(k*11,sign*61,5.3,have?paper:'#ead9c2',edge,1.5);c.restore();
 }
 box(10,10,124,124,3,have?paper:'#ead9c2');
 box(15,15,114,114,8,have?grad(15,129,p.top,p.blue,p.peach):'#e0c9b1',edge,2);
 if(have){
   c.save();c.beginPath();c.rect(16,16,112,112);c.clip();
   for(let j=0;j<7;j++)stars(23+A.noise(i*51+j)*98,20+A.noise(11+j)*88,2+j%3,paper);
   S.puff(d,36,110,74,p.cloud);destination(d,72,116,.44,p,i);box(15,114,114,14,0,p.green);c.restore();
   box(14,14,37,25,6,gold,ink,1.8);print(String(i+1).padStart(2,'0'),32,27,15,ink);
 }else{print(String(i+1).padStart(2,'0'),72,72,35,'#775f6c');stars(72,106,7,'#a18588')}
}
function panorama(el,book,coat,t){
 const d=A.tools(el.getContext('2d')),p=S.colors(3),{c,at,box,stars,curve,glow}=d;
 c.setTransform(1.6,0,0,1.6,0,0);S.sky(d,560,194,p,0,0,3);S.clouds(d,560,196,p,t,0,1);
 c.save();c.setLineDash([7,6]);curve(21,95,105,-20,229,111,300,32,paper,2.5);curve(293,36,403,5,476,146,550,39,paper,2.5);c.restore();
 for(const [i,id] of [3,7,11].entries()){
   const x=[86,287,479][i],y=[123,145,118][i];
   destination(d,x,y,.47,p,id);S.slab(d,x-60,y,120,p,id,false);
   A.moth(d,x+(i===2?-62:60),y-43+Math.sin(t*.05+i)*4,.435,t,{air:true,mini:true,smile:true,face:i===2?-1:1,coat:1+id%7});
 }
 glow(221,74,64,'#fff6b7b5');A.moth(d,221,102+Math.cos(t*.073)*4,.75,t,{air:true,smile:true,coat});
 const bands=book.stamps.filter((s,i)=>s.done&&R.routes[i].layout.some(o=>o[3]==='loom'));
 if(bands.length){
   const z=560/bands.length;
   for(const [i,band] of bands.entries()){
     box(i*z,178,z+1,16,0,band.band===2?teal:band.band===1?red:gold);
     for(let k=0;k<4;k++)stars(i*z+z*(k+.5)/4,186,4,paper);
   }
 }
}
module.exports={destination,stamp,panorama};
