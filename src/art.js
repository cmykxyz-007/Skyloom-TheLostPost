// Original cut-paper shapes. Static cut-outs are reused; moving threads are direct paths.
const ink='#2c244d', paper='#fff6dc', gold='#ffda72', red='#ee5465', teal='#41cdbd';
const TAU=Math.PI*2;
function noise(n){const k=Math.sin(n*72.035+8.47)*43758.55;return k-Math.floor(k)}
function surface(w,h){const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c}
const paths=new Map();
function tools(c){
  c.lineJoin='round';c.lineCap='round';
  function at(x,y,s,r,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
  function apply(fill,edge,l=2,p){
    if(fill){c.fillStyle=fill;if(p)c.fill(p);else c.fill()}
    if(edge){c.lineWidth=l;c.strokeStyle=edge;if(p)c.stroke(p);else c.stroke()}
  }
  function cut(d,fill,edge,l){let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}apply(fill,edge,l,p)}
  function oval(x,y,rx,ry,fill,edge,l=2,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);apply(fill,edge,l)}
  function circ(x,y,r,fill,edge,l){oval(x,y,r,r,fill,edge,l)}
  function box(x,y,w,h,r,fill,edge,l){c.beginPath();c.roundRect(x,y,w,h,r);apply(fill,edge,l)}
  function line(x,y,u,v,tone,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);apply(null,tone,w)}
  function curve(x,y,a,b,d,e,u,v,tone,w=2){c.beginPath();c.moveTo(x,y);c.bezierCurveTo(a,b,d,e,u,v);apply(null,tone,w)}
  function stars(x,y,r,fill,n=4,inner=.32,angle=0,edge,l=2){
    c.beginPath();for(let i=0;i<2*n;i++){const a=angle+(i/n-.5)*Math.PI,d=i%2?r*inner:r;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.closePath();apply(fill,edge,l)
  }
  function grad(y,y1,...colors){const g=c.createLinearGradient(0,y,0,y1);colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g}
  function glow(x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');circ(x,y,r,g)}
  function print(str,x,y,sz,color,border,align='center'){
    c.font=`900 ${sz}px ui-rounded,"Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif`;c.textAlign=align;c.textBaseline='middle';
    if(border){c.strokeStyle=border;c.lineWidth=sz*.26;c.strokeText(str,x,y)}c.fillStyle=color;c.fillText(str,x,y)
  }
  function letter(x,y,w,angle=0,seal=red){at(x,y,w/56,angle,()=>{
    box(-28,-18,56,38,4,'#e99f70',ink,3);box(-27,-18,54,34,3,paper);
    cut('M-26 15 L-3 -2 Q0 -5 3 -2 L26 15',null,'#d68970',2);
    cut('M-26 -16 L-4 2 Q0 5 4 2 L26 -16','#ffe6af','#d6876c',2.3);
    circ(0,2,7.5,seal,ink,2.3);stars(0,2,5,gold);
  })}
  function pin(x,y,r,turn=0){at(x,y,r/22,turn,()=>{
    glow(0,1,44,'#fff9bfb8');cut('M-15 1L-23 29L-10 25L-3 31L2 6M15 1L23 29L10 25L3 31L-2 6',red,ink,2.8);
    circ(0,0,22,'#eb9349',ink,3.2);circ(0,-2,20,gold);circ(0,-2,16,'#fff4c5','#d99154',1.6);
    stars(0,-2,13,'#ffb023',5,.52,0,'#aa543b',1.4);stars(-15,-17,7,'#fff');
  })}
  function flower(x,y,r,petal,mid=gold){at(x,y,r/10,.1,()=>{
    for(let i=0;i<5;i++)oval(6*Math.sin(i*TAU/5),6*Math.cos(i*TAU/5),4.8,5.8,petal,null,0,-i*TAU/5);
    circ(0,0,3.7,mid)
  })}
  return {c,at,box,circ,oval,stars,cut,line,curve,apply,grad,glow,print,letter,pin,flower};
}
const wardrobe=[['#52d9c8','#148f9d',red,'#ffb173'],['#ffb0bb','#d65584','#9257bc','#ffe6a1'],['#ffdb73','#dd823f','#259e98','#fff3a5'],['#aeacff','#6b59a7','#fa8866','#ffd973'],['#9cd8ff','#4f78b5','#356295','#a7f4ec'],['#feab78','#be4473','#148f82','#ffdc74'],['#97f2cc','#249272','#ed5c78','#fffabb'],['#5f739c','#25315c','#ffb34b','#fa83ba']];
// Origin is the courier's boots. Body height is 112; the jointed wings read even at postage scale.
function moth(D,x,y,scale,t,{face=1,coat=0,air=false,walk=false,smile=false,sleep=false,kick=0,tilt=0,mini=false}={}){
  const {c,at,oval,circ,cut,box,curve,stars,letter,grad}=D;
  const [light,dark,scarf,shine]=wardrobe[coat%wardrobe.length], flap=Math.sin(t*(air?.245:.092)),bob=Math.sin(t*.1),swing=walk?Math.sin(t*.38):0;
  at(x,y,scale,tilt,()=>{
    c.scale(face,1);c.scale(1+kick*.09,1-kick*.1);
    at(-13,-46,1,.12+bob*.085-(air?.16:0),()=>{
      cut('M5 4 C-24 -2 -33 36 -71 21 L-60 13 Q-73 5 -68 -3 C-35 15 -28 -25 5 -11Z',scarf,ink,3.2);
      cut('M-63 4 Q-42 16 -21 -4',null,shine,3);
    });
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      at(12,-48,1,.04+flap*(air?.22:.07),()=>{
        cut('M-2 1 C7 -9 39 -2 44 25 C47 46 9 39 -2 1Z',dark,ink,3.7);
        cut('M6 1 Q35 2 38 25 Q20 32 6 1Z',light);circ(26,16,5.8,gold,ink,1.8);circ(34,24,2,paper);
      });
      at(15,-54,1,(air?-.12:.02)+flap*(air?.28:.065),()=>{
        c.scale(1+flap*.07,1);cut('M0 0 C-5 -28 25 -58 47 -61 C64 -62 50 -15 33 0 Q10 20 0 0Z',light,ink,3.8);
        cut('M6 -4 C5 -25 24 -43 47 -52 C44 -18 23 1 6 -4Z',dark);
        cut('M15 -30 Q27 -47 44 -54',null,paper,2.4);
        oval(31,-27,7.8,10.4,paper,ink,1.6,.51);stars(31,-27,7.4,gold);circ(41,-43,1.9,paper);circ(20,-10,2.6,paper);circ(16,-17,1.2,paper);
      });c.restore();
    }
    for(const side of [-1,1])oval(side*(12+swing*3)-(air?6:0),-11+side*swing*4-(air?5:0),7.2,10.2,'#493460',ink,3,side*.12+swing*.36+(air?.48:0));
    oval(0,-32,22,21,'#514079',ink,3);
    const headY=-72+(air?0:Math.abs(swing)*-3);
    at(0,headY,1,bob*.027,()=>{
      for(const a of [-1,1]){curve(a*9,-17,a*17,-31,a*11,-42,a*(24+flap*2),-42,ink,3.2);circ(a*(24+flap*2),-42,5,gold,ink,2.6);circ(a*(23+flap*2),-44,1.6,'white')}
      cut('M-31 3C-30 -13 -18 -28 0 -28 C18 -28 30 -13 31 3 C41 16 21 25 0 25 C-21 25 -41 16 -31 3Z',grad(-26,23,'#ffad50','#ffce69'),ink,3.4);
      cut('M-30 4 Q-27 -16 -7 -19 Q6 -26 14 -17 Q10 -18 7 -16 Q29 -11 30 4 C39 15 20 23 0 23 C-20 23 -39 15 -30 4Z',paper);
      for(const side of [-1,1]){
        const xx=14*side+2;
        if(sleep||smile||t%221>212)curve(xx-4,2,xx-3,smile?-4:8,xx+3,smile?-4:8,xx+4,2,ink,2.5);
        else{oval(xx,0,3.8,5.5,ink);circ(xx-1,-2,1.35,'white')}
        oval(side*21,8,5,2.55,'#ff9384');
      }
      if(smile)cut('M-3 7H7Q3 18 -3 7','#ec626e',ink,1.9);else if(sleep)oval(1,9,2,2,ink);else curve(-2,7,0,11,4,11,6,7,ink,2);
    });
    cut('M-20 -49Q1 -44 21 -49Q28 -47 21 -38Q0 -34 -21 -38Q-28 -44 -20 -49Z',scarf,ink,3.2);
    cut('M-16 -45 Q-3 -42 8 -43',null,shine,2);
    if(!mini)letter(2,-26,40,.02);
    for(const side of [-1,1])oval(2+side*20,-27,4.7,6,'#ffa958',ink,2,side*.24);
  });
}
module.exports={tools,surface,noise,TAU,ink,paper,gold,teal,red,wardrobe,moth};
