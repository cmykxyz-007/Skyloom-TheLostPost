const W=require('./loom'),A=require('./art'),S=require('./scenery'),{button}=require('./book');
const {ink,paper,red,gold,teal,stars}=A;
const size=W.size,cw=W.cols*size,ch=W.rows*size;
const hues=['#fcf0d2','#70d39e','#ff879a','#56d4d0','#ffda5f','#ae9df1'];
function piece(d,x,y,k,p,letter=true){
 const {at,c,cut,box,circ,line,stars,flower,glow,oval,curve,grad}=d;
 at(x+24,y+24,1,0,()=>{
   if(!k){
     at(0,-2,.9,-.75,()=>{box(-19,-11,38,22,4,red,ink,2.5);box(-19,-11,17,22,3,paper,ink,2.5)});line(-5,17,17,17,ink,2.3);
   }else if(k<=5){
     box(-23,-23,46,46,6,hues[k],ink,2);
     box(-20,-21,40,6,2,'#ffffff64');box(-21,15,42,6,3,'#30235838');
     c.save();c.setLineDash([3,4]);box(-17,-16,34,32,4,null,paper,1.4);c.restore();
     if(k===1)flower(0,0,9,paper);else if(k===2)cut('M0 9 C-30 -10 -4 -15 0 -5 C6 -18 26 -8 0 9Z',paper);else if(k===3){for(const v of [-4,4])curve(-12,v+1,-4,v-11,2,v+11,12,v-1,paper,3)}else stars(0,0,11,paper,k===4?5:4,.5);
   }else if(k===6){
     box(-23,-23,46,46,3,'#fff1c4',ink,2.5);box(-14,-17,28,32,9,gold,ink,2.5);line(0,-16,0,15,ink,2.8);line(-14,-1,14,-1,ink,2.8);line(-18,17,18,17,red,4);
   }else if(k===7){
     cut('M-23 15L-3 -18Q0 -23 3 -18L23 15V22H-23Z',red,ink,2.3);cut('M-18 12L0 -15L18 12',null,'#ffb078',3);circ(0,6,6,ink);circ(0,6,3,gold);
   }else if(k===8){
     box(-20,11,40,11,5,p.green,ink,2);line(0,8,0,15,ink,3);flower(0,-4,17.5,red);circ(0,-4,10,gold,ink,2);cut('M-5 -2L0 -8L5 -2',null,ink,3);
   }else if(k===9){
     S.tree(d,0,22,.325,{...p,i:0},1);for(const [x,y] of [[5,-12],[-9,-4],[7,3]])circ(x,y,3.7,red,ink,1.2);
   }else if(k===10){at(0,22,.52,0,()=>S.beacon(d,0,0,true))}
   else if(k===11){line(0,4,0,22,p.green,4);oval(-6,13,7,3,p.green,null,0,.5);oval(6,15,7,3,p.green,null,0,-.5);flower(0,-6,14,paper);circ(0,-6,5,gold,ink,1.5)}
   else if(k===12){cut('M-24 7Q-11 -3 0 7Q12 17 24 7V22H-24Z','#5dcfea',ink,2);cut('M-18 12Q-13 8 -6 12M8 16H18',null,paper,2.5)}
   else if(k===13){glow(0,0,36,'#fff29a86');cut('M3 -20 Q-14 -6 1 6 Q10 13 20 5 C13 31 -21 22 -20 -1 Q-17 -20 3 -20Z',gold,ink,2);stars(11,-9,9,paper,4,.33,.27,ink,1.4)}
   else if(k===14){cut('M-14 0L-3 -21L11 -15L16 3L6 20L-10 19Z','#8ee9ec',ink,2.3);cut('M-3 -19L3 -3L6 18L15 3L10 -14Z','#9479d8');cut('M-13 1L2 -3L5 18L-9 18Z','#56b3dc');stars(9,-11,8,paper)}
   else if(k===W.mail&&letter){glow(0,0,31,'#ffda8fe4');d.letter(0,0,38,-.13)}
 });
}
function friend(d,x,y,t){
 const {at,circ,oval,curve}=d;
 at(x,y,.8,Math.sin(t*.066)*.15,()=>{
   oval(0,0,25,15,'#f1e6ff',ink,2.6);circ(-3,-10,12,'#f1e6ff');circleFace();
   function circleFace(){for(const k of [-1,1]){circ(k*8,-2,2.6,ink);oval(k*13,3,3,1.6,'#fc99a5')}curve(-2,2,0,6,2,6,4,2,ink,1.6)}
 });
}
function art(d,v,p,mail){for(let i=0;i<v.tiles.length;i++)if(v.tiles[i])piece(d,i%W.cols*size,Math.floor(i/W.cols)*size,v.tiles[i],p,mail)}
function play(d,s,p,t){
 const {at,box,line,letter}=d,f=W.floor,l=s.level;
 S.slab(d,0,f,l.end,p,4,false);S.building(d,l.end-76,f,.81,p,0,true);
 at(W.origin,W.top,1,0,()=>art(d,l.custom,p,false));
 at(l.door-39,f,1,0,()=>{line(0,-32,0,0,ink,7);box(-20,-58,40,32,7,red,ink,2.5);letter(0,-43,28)});
 for(const id of l.guests){
   if(id===16)friend(d,s.x-49*s.face,s.y-68+Math.cos(t*.07)*6,t);
   else A.moth(d,24+id*10,362+Math.cos(t*.06+id)*16,.35,t,{mini:true,air:true,coat:1+id%7});
 }
}
function icon(el,k,p){const d=A.tools(el.getContext('2d'));d.c.scale(2,2);piece(d,0,0,k,p)}
function board(el,v){
 const d=A.tools(el.getContext('2d')),p=S.colors(v.sky);d.c.setTransform(2,0,0,2,0,0);
 S.sky(d,cw,ch,p);S.clouds(d,cw,ch,p,22,0,1);art(d,v,p,true);
}
// The postcard is anonymous by design. It is a local PNG, not a share action.
function postcard(v,coat,guests){
 const el=A.surface(1680,1080),d=A.tools(el.getContext('2d')),p=S.colors(v.sky);
 const {c,box,line,circ,at,cut,curve,print,stars}=d;c.scale(2,2);
 box(0,0,840,540,0,paper);
 c.save();c.beginPath();c.roundRect(20,20,800,426,15);c.clip();
 S.sky(d,840,460,p);S.clouds(d,840,460,p,40,0,0);S.clouds(d,840,460,p,0,0,1);
 S.slab(d,38,409,764,p,2);at(84,73,1,0,()=>art(d,v,p,true));
 A.moth(d,109,154,.92,37,{air:true,smile:true,coat,tilt:-.14});
 for(const id of guests){if(id===16)friend(d,759,238,13);else A.moth(d,646+id*9,136+id*4,.56,52,{air:true,mini:true,face:-1,coat:1+id%7})}
 c.restore();box(20,20,800,426,15,null,ink,3);
 for(let i=0;i<53;i++)line(20+i*15,468,25+i*15,462,i%2?red:'#456aa4',4);
 print('Greetings from my island',40,500,28,ink,null,'left');print('SKYLOOM',711,499,17,ink);stars(773,499,9,red);
 for(let j=0;j<3;j++)curve(521,492+6*j,562,476+6*j,590,510+6*j,632,493+6*j,'#6f669b',1.5);
 return el;
}
function editorHTML(){
 return `<div class="workhead"><div class="worktitle">${W.slots.map((name,i)=>button('slot:'+i,name,false,'slot'+i)).join('')}</div>${button('sky','Sky ◇')}</div>
 <div id="islandNav" role="group" aria-label="View of the whole island" hidden>
   ${button('shoreLeft','◀ Left')}<button id="miniMap" data-act="middle" aria-label="Center the view on the island"><canvas id="mini" width="256" height="128"></canvas><i id="windowBox"></i></button>${button('shoreRight','Right ▶')}
 </div>
 <div class="boardRail"><div id="quilt"><canvas id="design" width="1344" height="672"></canvas><div id="squares" role="group" aria-label="Island tiles">${Array.from({length:W.count},(_,i)=>`<button data-act="tile:${i}" data-tile="${i}"></button>`).join('')}</div></div></div>
 <div id="palette" role="group" aria-label="Pick a material">${W.names.map((name,i)=>`<button data-act="brush:${i}" id="brush${i}" aria-label="${name}" title="${name}"><canvas width="96" height="96"></canvas></button>`).join('')}</div>
 <p role="status" id="loomInfo"></p>
 <div class="line workbuttons">${button('undo','Undo')}${button('redo','Redo')}${button('clear','Clear')}${button('instructions','Help')}${button('postcard','Save picture')}${button('parcel','Swap')}${button('test','Play  ▶',true)}${button('cover','Title screen',false,'titleScreen')}</div>`;
}
// Tile targets stay full sized; the miniature shows what is beyond this screen.
function navigatorView(){
 const rail=document.querySelector('.boardRail');if(!rail)return;
 const total=rail.scrollWidth,show=rail.clientWidth,x=Math.max(0,Math.min(rail.scrollLeft,total-show));
 const nav=document.getElementById('islandNav'),box=document.getElementById('windowBox');
 nav.hidden=total<=show+1;if(nav.hidden)return;
 box.style.left=100*x/total+'%';box.style.width=100*show/total+'%';
 document.getElementById('shoreLeft').disabled=x<=1;
 document.getElementById('shoreRight').disabled=x>=total-show-1;
}
function aim(part){
 const rail=document.querySelector('.boardRail');if(!rail)return;
 rail.scrollLeft=(rail.scrollWidth-rail.clientWidth)*part;navigatorView();
}
function sync(e,brush,info){
 const get=id=>document.getElementById(id),v=e.current();board(get('design'),v);
 const mini=get('mini');mini.getContext('2d').drawImage(get('design'),0,0,mini.width,mini.height);navigatorView();
 document.querySelectorAll('[data-tile]').forEach(el=>{
   const i=+el.dataset.tile,k=v.tiles[i];el.dataset.kind=k;el.setAttribute('aria-label',`Row ${Math.floor(i/W.cols)+1} column ${1+i%W.cols}. ${k?W.names[k]:'Empty'}`);
 });
 for(let i=0;i<W.names.length;i++)get('brush'+i).setAttribute('aria-pressed',String(i===brush));
 for(let i=0;i<W.slots.length;i++)get('slot'+i).setAttribute('aria-pressed',String(i===e.index()));
 get('undo').disabled=!e.canUndo();get('redo').disabled=!e.canRedo();
 get('loomInfo').textContent=info||`${W.names[brush]}  ·  ${W.letters(v)}/3 letters  ·  ${brush===0?'Pick a tile to erase.':brush===15?'Pick up an old letter to move it.':'Tap to place. Tap again to erase.'}`;
}
module.exports={icon,board,postcard,editorHTML,sync,play,navigatorView,aim};