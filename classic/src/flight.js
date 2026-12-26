/* Skyloom's storybook view. Distinct physics, same on-disk puzzles. Only typed data; no eval. */
function expedition(board){
 const X=a=>Math.sign(a)*Math.floor(Math.abs(a)+.5000001), key=(x,z)=>x+','+z;
 const spots=[{},{}]; for(const [name,spot] of Object.entries(board.spots)){const [x,h,z]=spot.p;spots[+(h<80)][key(x,z)]=name}
 const tones=['#f8c74e','#ff8393','#54cbd3','#a380e1','#fff3d6'];let s,marks=new Map(),signals=[];
 function reset(){s={mode:'cover',x:0,z:0,lower:false,age:0,wings:0,air:0,span:0,grace:0,warp:0,land:0,last:'',standing:'',lamps:0,pins:0,bridge:false,opened:false,kit:false,paint:{},posts:[false,false,false],seals:[false,false,false],ribbon:['','',''],note:'',left:0,look:1};marks.clear();signals=[]}
 function state(){return s}
 function tile(x,z){const t=board.tiles[key(x,z)],q=marks.get([x,80,z]+'');return q?[80,q,'walk']:t}
 function read(x,h,z){const k=[x,h,z]+'';if(marks.has(k))return marks.get(k);const d=board.tiles[key(x,z)];return (d&&d[0]===h?d[1]:board.memory[k])||'air'}
 function notify(msg,len=136){s.note=msg;s.left=len}
 function emit(id,p=1){signals.push([id,p]);if(signals.length>32)signals.shift()}
 function warp(x,z){s.x=x;s.z=z;s.warp++;s.air=0;s.wings=0;s.lower=false;s.standing=''}
 function rect(a,fn){for(let x=a[0];x<=a[3];x++)for(let h=a[1];h<=a[4];h++)for(let z=a[2];z<=a[5];z++)fn(x,h,z)}
 function press(n){s.last=n;
  for(const [conditions,op,a] of board.spots[n].ops){
   if(!conditions.every(([test,x,y,z,k])=>(read(x,y,z)===k)===(test==='if')))continue;
   switch(op){
    case 'effect':if(a[0]==='jump_boost')s.wings=a[1]*60;break;
    case 'playsound':emit(a[0],a[1]);break;
    case 'setblock':marks.set(a.slice(0,3).join(','),a[3]);break;
    case 'title':if(a[0]!=='subtitle')notify(a[1]);break;
    case 'tp':warp(a[0],a[2]);break;
    case 'give':s.kit=true;break;
    case 'clone':rect(a,(x,h,z)=>{const old=read(x,h,z);if(old!=='air')marks.set([x-a[0]+a[6],h-a[1]+a[7],z-a[2]+a[8]].join(','),old)});break;
    case 'fill':rect(a,(x,h,z)=>{if(a.length===7||read(x,h,z)===a[8])marks.set([x,h,z].join(','),a[6])});break;
   }
  }
  s.posts=board.windows.map(w=>read(...w)==='sea_lantern');s.lamps=s.posts.filter(Boolean).length;
  s.seals=[4,0,-4].map(x=>read(x,87,9)==='gold_block');s.pins=s.seals.filter(Boolean).length;
  s.ribbon=[16,24,32].map(x=>({cyan_concrete:'Sea',pink_concrete:'Rose'})[read(x,80,0)]||'');s.bridge=read(0,80,15)!=='air';
  if(n==='Open'){s.opened=true;s.bonus=read(0,94,42)==='pink_concrete';s.mode='letter';s.left=0}if(n==='Home')notify('Home again. Your patterns are still here.');if(n==='Studio')notify('A box of thread! Paint the gray squares with Space.',155);
 }
 function stitch(x,z){if(!s.kit||s.lower||s.mode!=='play'||!s.opened||tile(x,z)?.[1]!=='smooth_stone')return false;
  const k=key(x,z),i=((s.paint[k]??-1)+1);if(i===tones.length)delete s.paint[k];else s.paint[k]=i;
  s.left=0;emit('stitch',1+i*.15);return true
 }
 function tick(dx=0,dz=0,action=false){if(s.mode!=='play')return;s.age++;if(s.wings>0)s.wings--;if(s.left>0)s.left--;if(s.land>0)s.land--;
  if(action&&!s.air&&stitch(X(s.x),X(s.z)))return;
  if(action&&!s.air){s.span=s.wings>0&&!s.lower?74:22;s.air=s.span;emit('hop',s.span>22?1.45:1)}
  const len=Math.max(1,Math.hypot(dx,dz));dx=dx*.1/len;dz=dz*.1/len;if(dx)s.look=Math.sign(dx);
  function move(x,z){if(Math.max(Math.abs(x),Math.abs(z))>=62)return;const f=tile(X(x),X(z));if(!s.lower&&f&&f[2]!=='walk')return;s.x=x;s.z=z}
  if(dx)move(s.x+dx,s.z);if(dz)move(s.x,s.z+dz);
  const landing=s.air===1;
  if(s.air>0){s.air--;if(s.air>0)return}
  const x=X(s.x),z=X(s.z);if(!s.lower&&!tile(x,z)){
   if(!landing&&s.wings>0&&s.grace++<5)return;
   s.lower=true;s.land=20;s.wings=0;s.standing='';s.grace=0;notify('A soft landing! Find an arrow or a secret.',114);emit('land');return
  }
  s.grace=0;
  const n=spots[+s.lower][key(x,z)]||'';if(n!==s.standing){s.standing=n;if(n)press(n)}
 }
 function accept(){if(s.mode==='cover'){s.mode='play';emit('start');return}if(s.mode==='pause'){s.mode='play';return}if(s.mode==='letter'){s.mode='play';notify('The letter is yours. Find the kit on the right.',120);return}}
 function pause(){if(s.mode==='play')s.mode='pause'}
 reset();return {tick,state,tile,read,spots,tones,accept,pause,restart:reset,drain(){return signals.splice(0)},round:X}
}
if(typeof module!=='undefined')module.exports=expedition;
