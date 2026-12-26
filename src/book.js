const A=require('./art'),Stamp=require('./stamps'),S=require('./scenery'),P=require('./post'),L=require('./letters'),R=require('./routes');
const count=k=>Number(!!(k&1))+Number(!!(k&2));
const seal=['Pip','Fig','Purl'];
function button(act,title,hot=false,id=act){return `<button id="${id}" class="${hot?'primary':''}" data-act="${act}">${title}</button>`}
function chartHTML(b,j){
 const labels=R.chapters.map((name,k)=>`<button class="tab" id="ch${k}" data-act="ch:${k}" aria-pressed="${j===k}" aria-label="${name}">${k===4?'★':k+1}</button>`).join('');
 const start=j*4,ids=R.routes.map((_,k)=>k).filter(k=>R.routes[k].chapter===j);
 let stops='';
 for(const [pos,id] of ids.entries()){
   const r=R.routes[id],on=P.allowed(b,id),stamp=b.stamps[id],visit=b.runs[id];
   const text=!on?'Locked':visit?'Continue':stamp.done?'Delivered':'Fly here';
   stops+=`<button data-act="route:${id}" id="route${id}" class="stop s${pos} ${on?'':'dim'} ${stamp.done?'complete':''}">
     <canvas width="300" height="170" aria-hidden="true" data-isle="${id}"></canvas><strong>${r.name}</strong>
     <span>${stamp.done?'✓ ':''}${text}${on&&stamp.pins?` · ${count(stamp.pins)}/2 ★`:''}</span></button>`;
 }
 const join=`<svg aria-hidden="true" viewBox="0 0 800 330" preserveAspectRatio="none" class="trail"><path d="M120 166Q232 -6 400 79Q560 9 680 166Q560 336 400 259Q232 336 120 166Z" fill="none" stroke="#ffeebe" stroke-width="4" stroke-dasharray="8 10" stroke-linecap="round"/></svg>`;
 const description=j===4?(P.allowed(b,16)?'A little extra mail, tucked inside the lining.':'Deliver The Last Post and find 12 gold pins to open this extra route.'):
 j===0&&!b.stamps[3].done?'Deliver to Bellflower Rise and Kite Ferry to wake Pip.':j===3&&!P.allowed(b,12)?'Collect the stamps of Pip, Fig and Purl.':
 j===3?(b.stamps[15].done?'Your letter is safe in the stamp book.':'The very last letter is waiting.'):j===1||j===2?'After Pip, visit the orchard and the sea in either order.':'Select a stop to fly again or read a reply.';
 return `<div class="chapter line">${labels}</div><div class="atlas a${j}">${j<4?join:''}${stops}</div>
  <p class="chartNote">${description}</p><div class="stats">${P.total(b)} / ${R.routes.length} delivered <b>·</b> ${P.pins(b)} / ${R.routes.length*2} pins <b>·</b> ${seal.map((n,k)=>b.stamps[(k+1)*4-1].done?'✓ '+n:'○ '+n).join(' &nbsp; ')}</div>
  <div class="line">${button('cover','Title screen',false,'titleScreen')}${button('build','My islands')}${button('friends','Fly together')}${button('album','Stamp book')}</div>`;
}
function chartArt(b){
 for(const el of document.querySelectorAll('[data-isle]')){
   const id=Number(el.dataset.isle),p=R.routes[id],a=A.tools(el.getContext('2d')),P=S.colors(p.chapter);
   a.c.translate(153,104);a.c.scale(.68,.68);
   a.glow(1,-35,140,'#fff8b563');S.tree(a,74,1,.86,P,id);S.tree(a,-79,1,.65,P,id+1);
   Stamp.destination(a,-6,0,.645,P,id,b.stamps[id].done);S.slab(a,-110,0,220,P,id,false);
   if(b.stamps[id].done)A.moth(a,74,-8,.91,24,{coat:1+id%7,mini:true,smile:true,face:-1});
   else if(id===b.last)a.letter(60,-86,62,.24);else a.stars(66,-82,18,A.gold,5,.45,0,A.ink,2);
 }
}
function brief(b,i){
 const l=R.routes[i],on=P.allowed(b,i),stamp=b.stamps[i],run=b.runs[i];
 let msg=l.ask;
 if(!on)msg=i===16?'Deliver The Last Post and collect 12 pins to visit this pocket of sky.':
   'First deliver the mail at '+R.locks[i].filter(k=>!b.stamps[k].done).map(k=>R.routes[k].name).join(' and ')+'.';
 return `<p>${msg}</p>${on?`<small>${run?`Checkpoint · Island ${run.safe+1} of ${l.layout.length}`:`For ${l.dest} · ${l.layout.length} islands`} &nbsp; · &nbsp; ${count(stamp.pins)} / 2 pins</small>`:''}
 <div class="line">${on?button('depart',run?'Keep flying':stamp.done?'Fly again':'Fly here  ▶',true):''}${stamp.done?button('read','Read reply'):''}${button('map','Back',!on)}</div>`;
}
function ending(b){
 const bands=b.stamps.filter((_,i)=>R.routes[i].layout.some(p=>p[3]==='loom')).map(r=>r.band===2?'water':r.band===1?'petal':'shine');
 return `<p>We tried to mail you the whole sky.<br>It wouldn’t fit. So we sent you the thread.</p>
  <div class="selvedge" aria-label="Your woven bridges">${bands.map(k=>`<i class="${k}"></i>`).join('')}</div>
  <p>And look what you made with it.<br>A way home for all of us.</p>
  <small>With love, Pip, Fig &amp; Purl</small>
  ${P.pins(b)>=32?'<p class="heart">♥ Nib stitched a heart into the lining.</p>':''}`;
}
const shapes=['✿','◆','☾','★'];
const bellNames=['flower','diamond','moon','star'];
function wireTile(q,i,powered){
 const d=['M25 25V0','M25 25H50','M25 25V50','M25 25H0'];
 const v=L.mask(q,i),segments=d.filter((_,k)=>v&1<<k).join('');
 return `<svg viewBox="0 0 50 50" aria-hidden="true" fill="none" stroke-linecap="round"><path d="${segments}" stroke="#342851" stroke-width="12"/><path d="${segments}" stroke="${powered?'#ffcd4d':'#c1eee2'}" stroke-width="7"/><circle cx="25" cy="25" r="3" fill="#fff2c4"/></svg>`;
}
function boardHTML(q,show=false){
 const n=q.n,k=q.kind,a=q.data;
 if(k==='bell'){
   const seq=q.rounds[a[0]],seen=show||!a[1];
   return `<div id="chimes"><span class="verse">Echo ${a[0]+1} of ${q.rounds.length}</span><div class="score">${seq.map((s,i)=>`<b class="${i<a[1]?'sung':''}">${i<a[1]?'✓':seen?shapes[s]:'?'}</b>`).join('')}</div>
    <div class="bells">${shapes.map((s,i)=>`<button class="bell color${i}" aria-label="${bellNames[i]} bell" data-act="cell:${i}" data-cell="${i}"><span>${s}</span></button>`).join('')}</div></div>`;
 }
 const power=k==='wire'?L.power(q):null;
 const cells=[];
 for(let i=0;i<n*n;i++){
   if(k==='stars'&&!q.path.includes(i)){cells.push('<i></i>');continue}
   let word='',state='',aria='';
   if(k==='wire'){
     const start=i===q.path[0],end=i===q.path.at(-1);
     word=wireTile(q,i,power.has(i));
     state=(start?' from':'')+(end?' to':'')+(power.has(i)?' live':'');
     aria=(start?'Source ':end?'Destination ':'')+'Thread '+['up','right','down','left'].filter((_,d)=>L.mask(q,i)&1<<d).join(' and ');
   }else if(k==='stars'){
     const step=a.indexOf(i),heart=i===q.path.at(-1),first=i===q.path[0];
     word=step<0?(first?'★':heart?'♥':'✦'):step+1;
     state=step>=0?(i===a.at(-1)?' tip':' picked'):heart?' finish':first?' start':'';
     aria=step>=0?'Joined '+(step+1):first?'First star':heart?'Heart':'Star';
   }else{word=a[i]?'✿':'·';state=a[i]?' planted':'';aria=a[i]?'Flower':'Soil'}
   cells.push(`<button class="square${state}" data-act="cell:${i}" data-cell="${i}" aria-label="Row ${Math.floor(i/n)+1}, column ${1+i%n}. ${aria}">${word}</button>`);
 }
 return `<div class="pgrid ${k}" style="--size:${n}">${cells.join('')}</div>`;
}
function puzzle(q,mid){
 const extra=q.kind==='stars'?button('undo','Undo'):q.kind==='bell'?button('peek','Peek'):'';
 return `<div class="facts"><p>${q.how}</p><small id="explain" role="status">${mid?'Light the waystation.':'Finish the postmark.'}</small></div>
 <div id="activity">${boardHTML(q)}</div><div class="line ctl">${extra}${button('clue','Hint')}${button('again','Retry')}${button('map','Chart')}</div>`;
}
module.exports={button,chartHTML,chartArt,brief,ending,boardHTML,puzzle};