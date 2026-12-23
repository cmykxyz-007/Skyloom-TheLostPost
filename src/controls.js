/* Standalone file. No servers, telemetry, network requests or persistent profile. */
{
 const $=s=>document.getElementById(s),body=document.body,g=expedition(BOARD),bells=skyBells(),view=illustrate($('view'),g,BOARD);
 const keys=new Set(),ignore=new Set(),touches=new Map();let nextJump=false,confirmReset=false,previousReport=null,blockPad=false,armed=false,padMode=false,before=0,acc=0,stamp='',ticks=0,frames=0;
 const pressNames=['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','KeyA','KeyW','KeyS','KeyD','Space','Enter','NumpadEnter','Escape','KeyP'];
 function lock(){nextJump=false;for(const k of keys)ignore.add(k);blockPad=true;touches.clear();document.querySelectorAll('.pushed').forEach(k=>k.classList.remove('pushed'));confirmReset=false;$('reset').textContent='Start over';if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur()}
 function playSignals(){for(const e of g.drain())bells.play(...e)}
 function use(){if(g.state().mode==='play'){nextJump=true;return}g.accept();lock();playSignals();render()}
 function pause(){if(g.state().mode==='play'){g.pause();lock();render()}}
 function choice(key){if(key==='Escape'||key==='KeyP'){if(g.state().mode==='pause')use();else pause()}else if(['Enter','NumpadEnter','Space'].includes(key))use()}
 function unlock(){bells.unlock();$('sound').setAttribute('aria-pressed',String(bells.on()))}
 addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||!pressNames.includes(e.code))return;if(e.target instanceof HTMLButtonElement&&['Enter','NumpadEnter','Space'].includes(e.code)){if(e.repeat)e.preventDefault();return}e.preventDefault();if(e.repeat||keys.has(e.code))return;padMode=false;keys.add(e.code);unlock();choice(e.code)});
 addEventListener('keyup',e=>{keys.delete(e.code);ignore.delete(e.code)});
 function loseFocus(){pause();lock();keys.clear();ignore.clear();previousReport=null;before=0;acc=0}
 addEventListener('blur',loseFocus);document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()});
 for(const k of ['start','resume','build'])$(k).onclick=()=>{unlock();use()};$('pause').onclick=pause;
 $('reset').onclick=()=>{if(!confirmReset){confirmReset=true;$('reset').textContent='Restart and clear this run?';return}g.restart();lock();render()};
 $('sound').onclick=()=>{if(bells.toggle())unlock();$('sound').setAttribute('aria-pressed',String(bells.on()));$('sound').blur()};
 document.querySelectorAll('[data-key]').forEach(btn=>{
  btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);touches.set(e.pointerId,btn.dataset.key);btn.classList.add('pushed');padMode=false;unlock();if(btn.dataset.key==='Space')use()};
  function release(e){touches.delete(e.pointerId);btn.classList.remove('pushed')}
  btn.onpointercancel=btn.onlostpointercapture=btn.onpointerup=release;btn.oncontextmenu=e=>e.preventDefault();
 });
 const down=(a,b)=>(keys.has(a)&&!ignore.has(a)||keys.has(b)&&!ignore.has(b)||Array.from(touches.values()).includes(a))?1:0;
 function controller(){let pad;try{pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.connected!==false&&p.mapping==='standard')}catch{};
  if(!pad){if(previousReport&&padMode)pause();previousReport=null;armed=false;return [0,0]}
  const hit=i=>!!pad.buttons[i]?.pressed,dir=i=>Math.abs(pad.axes[i]||0)>.36?Math.sign(pad.axes[i]):0;
  const r={x:Number(hit(15))-Number(hit(14))||dir(0),z:Number(hit(13))-Number(hit(12))||dir(1),a:hit(0)||hit(1),pause:hit(9)};
  const old=previousReport;previousReport=r;const active=r.x||r.z||r.a||r.pause;
  if(!old||blockPad||!armed){armed=!active;blockPad=!!active;return [0,0]}
  if(active){padMode=true;if(r.pause&&!old.pause)choice('Escape');else if(r.a&&!old.a){unlock();use()}}
  return blockPad?[0,0]:[r.x,r.z]
 }
 function nearest(s){let best=Infinity,dx,dz;for(const [n,q] of Object.entries(BOARD.spots))if(n.startsWith('Lift')){const x=q.p[0]-s.x,z=q.p[2]-s.z,d=Math.abs(x)+Math.abs(z);if(d<best){best=d;dx=x;dz=z}}
  return Math.abs(dx)>Math.abs(dz)?dx>0?'right →':'left ←':dz>0?'down ↓':'up ↑'
 }
 function hint(s){const x=g.round(s.x),z=g.round(s.z),coarse=matchMedia('(pointer:coarse)').matches;
  const jump=padMode?'the lower face button':coarse?'Hop':'Space';
  if(s.lower){if(Math.abs(x+21)<9&&Math.abs(z+4)<9&&!s.seals[0])return 'Look for little Nib on the pink star. A lift also takes you home.';return 'The Undersky · Nearest lift: '+nearest(s)+'. Step on its arrow.'}
  if(z>25){if(!s.opened)return 'Step on the gold envelope to open the letter.';if(!s.kit)return 'Find Thread on the right, then walk onto the gray squares.';if(g.tile(x,z)?.[1]==='smooth_stone')return 'Use '+(coarse?'Paint':jump)+' to change a stitch. Cycle through all five colors to erase.';return 'Make a nest on the gray squares. Home is on the left.'}
  if(z>10||z>4&&s.lamps===3)return s.bridge?'Follow your ribbon down to the last letter.':'All three moths are awake! Step on the red envelope.';
  if(x<-22)return 'Pip is dreaming. Walk onto the gold star.';
  if(x<-11){if(z<=-4)return 'Follow the glowing steps left, then head down to Pip.';if(s.wings>0)return 'Keep moving left. Press '+jump+' before the blue runway ends.';return 'Step on Wings for a long jump, or follow the steps above.'}
  if(z<-35)return 'Wake Fig on the gold star.';
  if(z<-11)return s.seals[1]?'Sun pin found! Follow the honey trail to Fig.':'Follow the honey trail through the hedges. A detour hides a pin.';
  if(x>34)return 'Follow the pink path to Purl’s gold star.';
  if(x>9)return 'Step on Sea or Rose to weave each gap. Any pattern works.';
  if(s.lamps===3)return s.bridge?'Your ribbon road is open. Follow it down.':'Take all three postmarks down to the red envelope.';
  if(z>4)return 'The red envelope needs all three friends. Step on it for a hint.';
  if(s.lamps&&s.posts[0]&&s.posts[1])return 'One more friend! Follow the teal path right to Purl.';
  if(s.lamps&&s.posts[0]&&s.posts[2])return 'One more friend! Follow the honey path up to Fig.';
  if(s.lamps&&s.posts[1]&&s.posts[2])return 'One more friend! Go left to Pip.';
  if(s.lamps===1)return 'Two to go: '+['Pip to the left','Fig above','Purl to the right'].filter((v,i)=>!s.posts[i]).join(' or ')+'.';
  return 'Wake three mail moths. Try the purple path to the left.'
 }
 function setText(el,s){if(el.textContent!==s)el.textContent=s}
 function render(){const s=g.state();if(body.dataset.mode!==s.mode)body.dataset.mode=s.mode;
  if(body.dataset.last!==s.last)body.dataset.last=s.last;
  const trace=[g.round(s.x),g.round(s.z),s.mode,s.lower,s.lamps,s.pins,s.left>0,s.wings>0,s.last,s.warp,s.kit,s.opened,s.note,padMode,s.ribbon.join(','),Object.keys(s.paint).length].join('|');
  if(trace!==stamp){stamp=trace;Object.assign(body.dataset,{x:g.round(s.x),z:g.round(s.z),lamps:s.lamps,pins:s.pins,lower:s.lower,air:s.air>0,bridge:s.bridge,kit:s.kit,stitches:Object.keys(s.paint).length,warp:s.warp});
   document.querySelectorAll('#bookmarks b').forEach((el,i)=>{el.classList.toggle('active',s.posts[i]);setText(el,s.posts[i]?'✓':['Pip','Fig','Purl'][i]);el.setAttribute('aria-label',['Pip','Fig','Purl'][i]+(s.posts[i]?' awake':' sleeping'))});
   $('bonus').hidden=!s.bonus;setText($('pins'),'✦ '+s.pins+'/3');setText($('pop'),s.left>0?s.note:'');setText($('hint'),hint(s));setText($('hop'),s.kit&&!s.lower&&g.tile(g.round(s.x),g.round(s.z))?.[1]==='smooth_stone'?'Paint':'Hop');
   setText($('tip'),padMode?'Move with the stick or D-pad  ·  Either lower face button to hop  ·  Start to pause':'Arrows or WASD to move  ·  Space to hop  ·  Esc to pause');
   document.querySelectorAll('.ribbons i').forEach((el,i)=>el.style.background=s.ribbon[i]==='Sea'?'#48bdc6':'#fa859d')
  }
  view.draw(s)
 }
 function frame(ms){const gap=before?Math.max(0,Math.min(110,ms-before)):0;before=ms;acc+=gap;
  const [ax,az]=controller();let advanced=false;
  while(acc>=1000/60-1e-6){acc-=1000/60;ticks++;const s=g.state(),old=s.mode,w=s.warp;
   if(s.mode==='play'){const x=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA')||ax,z=down('ArrowDown','KeyS')-down('ArrowUp','KeyW')||az;g.tick(x,z,nextJump);advanced=true;nextJump=false;playSignals();if(s.mode!==old||s.warp!==w){lock();acc=0;break}}
  }
  if(advanced||g.state().mode!=='play')render();frames++;requestAnimationFrame(frame)
 }
 body.dataset.world=BOARD.world;render();requestAnimationFrame(frame)
}
