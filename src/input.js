const K=require('./keys');
const padNames=['A','B','X','Y','LB','RB'];
const titles={left:'Left',right:'Right',hop:'Hop',sew:'Stitch'};
function controls({mode,settings,act,capture,edges,touch,gesture}){
 const held=new Set(),touches=new Map();
 let devices=new Map(),active=null,source=touch?'touch':'keys',repeat=0;
 const padKeys=new Set();
 function clear(){
   held.clear();touches.clear();edges.clear();padKeys.clear();repeat=0;
   for(const p of devices.values())p.blocked=new Set(p.ids);
   for(const b of document.querySelectorAll('.pressed,.focus'))b.classList.remove('pressed','focus');
 }
 function setSource(k){source=k;document.body.dataset.input=k}
 function down(id){
   if(padKeys.has(id))return true;
   for(const k of touches.values())if(k===id)return true;
   for(const k of held)if(K.lookup(settings().keys,k)===id)return true;
   return false;
 }
 const elements=()=>[...document.querySelectorAll('#cover:not([hidden]) button:not(:disabled),#paper button:not(:disabled)')].filter(e=>e.getClientRects().length>0);
 function primary(list){
   return list.find(b=>b.classList.contains('primary'))||list.find(b=>b.classList.contains('stop')&&!b.matches('.dim,.complete'))||list.find(b=>b.hasAttribute('data-cell'))||list[0];
 }
 function focus(b){
   if(!b)return;
   document.querySelectorAll('.focus').forEach(x=>x.classList.remove('focus'));
   b.classList.add('focus');b.focus({preventScroll:true});b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 }
 function menu(key){
   const list=elements(),prev=list.includes(document.activeElement)?document.activeElement:null;
   if(!list.length)return;
   if(key==='ok'){
     const btn=prev||primary(list);if(!btn)return;
     const code=btn.dataset.act,before=mode();btn.click();
     if(mode()===before){const same=elements().find(b=>b.dataset.act===code);if(same)focus(same)}
     return;
   }
   if(!prev){focus(primary(list));return}
   const rect=prev.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
   const hor=key==='left'||key==='right',sign=key==='left'||key==='up'?-1:1;
   let best=null,score=Infinity;
   for(const el of list){
     if(el===prev)continue;const r=el.getBoundingClientRect(),dx=r.left+r.width/2-cx,dy=r.top+r.height/2-cy;
     const forward=sign*(hor?dx:dy),side=Math.abs(hor?dy:dx);
     if(forward<3)continue;const d=forward+2.65*side;
     if(d<score){score=d;best=el}
   }
   if(best)focus(best);
 }
 function keydown(e){
   if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
   const code=e.code;setSource('keys');if(!e.repeat)gesture(e);
   if(code==='Escape'){
     e.preventDefault();if(!e.repeat)act('back');return;
   }
   if(mode()==='capture'){
     if(code!=='Tab'){e.preventDefault();if(!e.repeat)capture(code,e.key)}return;
   }
   if(mode()==='play'){
     const id=K.lookup(settings().keys,code);if(!id)return;
     e.preventDefault();if(e.repeat||held.has(code))return;
     held.add(code);edges.add(id);return;
   }
   if(['Enter','NumpadEnter','Space'].includes(code)){
     e.preventDefault();if(!e.repeat)menu('ok');return;
   }
   if(code.startsWith('Arrow')){e.preventDefault();menu(code.slice(5).toLowerCase())}
 }
 window.addEventListener('keydown',keydown);
 window.addEventListener('keyup',e=>held.delete(e.code));
 document.addEventListener('pointerdown',e=>{setSource(e.pointerType==='touch'?'touch':'keys');gesture(e);document.querySelectorAll('.focus').forEach(b=>b.classList.remove('focus'))},true);
 document.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(b&&!b.disabled)act(b.dataset.act)});
 for(const b of document.querySelectorAll('[data-press]')){
   b.addEventListener('pointerdown',e=>{
     e.preventDefault();if(mode()!=='play')return;
     b.setPointerCapture(e.pointerId);b.classList.add('pressed');touches.set(e.pointerId,b.dataset.press);edges.add(b.dataset.press);
   });
   for(const end of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(end,e=>{
     touches.delete(e.pointerId);if(!down(b.dataset.press))b.classList.remove('pressed');
   });
 }
 function poll(){
   let pads=[];
   try{pads=Array.from(navigator.getGamepads?.()||[])}catch{}
   const next=new Map(),changed=[];
   pads.forEach((p,slot)=>{
     if(!p||p.connected===false||p.mapping!=='standard')return;
     const key=(p.index??slot)+':'+(p.id||''),ids=new Set();
     for(let i=0;i<16;i++)if(p.buttons[i]?.pressed)ids.add(i);
     if(p.axes[0]<-.38)ids.add(14);if(p.axes[0]>.38)ids.add(15);
     if(p.axes[1]<-.48)ids.add(12);if(p.axes[1]>.48)ids.add(13);
     const old=devices.get(key),blocked=old?old.blocked:new Set(ids);
     for(const k of blocked)if(!ids.has(k))blocked.delete(k);
     const hit=i=>ids.has(i)&&!blocked.has(i),fresh=i=>hit(i)&&!old?.ids.has(i);
     const presses=new Set([...ids].filter(fresh));next.set(key,{ids,blocked,pressed:presses});
     if(presses.size)changed.push(key);
   });
   devices=next;padKeys.clear();
   if(active!==null&&!devices.has(active)){
     active=null;repeat=0;
     if(mode()==='play'&&source==='pad'){act('pause');return}
   }
   // Use the pad someone actually moves. A mirrored input gets one vote.
   if(changed.length){
     if(!changed.includes(active)){active=changed[0];repeat=0}
     setSource('pad');
   }
   const sample=devices.get(active);if(!sample)return;
   const hit=i=>sample.ids.has(i)&&!sample.blocked.has(i),fresh=i=>sample.pressed.has(i);
   if(fresh(9)&&(mode()==='play'||mode()==='pause')){act('back');return}
   if(mode()!=='play'){
     if(fresh(1)){act('back');return}
     if(fresh(0)){menu('ok');return}
     const k=[12,13,14,15].find(hit);
     if(k===undefined)repeat=0;else if(fresh(k)||--repeat<=0){menu(['up','down','left','right'][k-12]);repeat=fresh(k)?20:8}
     return;
   }
   const [hop,sew]=settings().buttons;
   for(const [i,name] of [[14,'left'],[15,'right'],[hop,'hop'],[sew,'sew']]){
     if(hit(i))padKeys.add(name);if(fresh(i))edges.add(name);
   }
 }
 function label(id){
   if(source==='pad')return id==='left'?'←':id==='right'?'→':padNames[settings().buttons[id==='hop'?0:1]];
   if(source==='touch')return titles[id];return K.label(settings().keys[id]);
 }
 return {clear,poll,down,source:()=>source,label,focus};
}
module.exports={controls,padNames,titles};