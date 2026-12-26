const F=require('./flight'),R=require('./routes'),A=require('./art'),painter=require('./paint');
const W=require('./loom'),Craft=require('./crafts'),S=require('./scenery');
const Stamp=require('./stamps'),Guide=require('./guide'),Save=require('./save'),K=require('./keys');
const $=id=>document.getElementById(id);
const body=document.body;
const say=(el,str)=>{if(el.textContent!==str)el.textContent=str};
const amount=(n,word,many=word+'s')=>n+' '+(n===1?word:many);
const contents=book=>amount(P.total(book),'delivery','deliveries')+' and '+amount(P.pins(book),'gold pin');
const P=require('./post'),L=require('./letters'),Book=require('./book'),{button}=Book;
function boot(recipient){
 const paint=painter($('world')),audio=require('./audio')();
 function cue(id,tone=0){body.dataset.cue=id;audio.play(id,tone)}
 const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;

 let who=recipient||'You',temporary='',pendingName='';body.dataset.for=who;
 let scene='cover',s=null,clock=0,then=null,remainder=0,dirty=true,fx=[],flash='',until=0;
 const edition=recipient?'gift':'plain',pointer='skyloom.v2.last.'+edition;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let bag=1;try{if(localStorage.getItem(pointer)==='2')bag=2}catch{}
 const loadSlot=n=>Save.open(()=>localStorage,reduced,edition,n);
 const bags=[null,loadSlot(1),loadSlot(2)];let store=bags[bag];
 let {options,book:b,works}=store.data,loom=W.editor(works),brush=1;
 let prefsFrom='cover',pending=null;
 const warningBar=$('warning');
 function warning(){
   const why=store.problem;
   body.dataset.storage=why||'ready';warningBar.hidden=!why;
   if(!why)return;
   const full={blocked:'Not saved here. Use Settings → Saves on the title screen to keep a file.',conflict:'Changed in another tab. Save this game to a file before reloading.',damaged:'Unreadable save left intact. Playing in memory only.'}[why];
   const host=scene==='play'?$('progress'):scene==='cover'?body:$('paper');
   if(warningBar.parentElement!==host)host.append(warningBar);
   say(warningBar,scene==='play'?'Autosave off':scene==='cover'?'Autosave off · Settings → Saves':full);
   warningBar.setAttribute('aria-label',full);
 }
 function save(){store.write();warning()}
 function syncSettings(){
   audio.mix(options.music,options.fx);
   body.classList.toggle('still',options.still);body.dataset.coat=options.coat;
   body.dataset.buddy=options.buddy;body.dataset.easy=options.easy;body.dataset.bag=bag;
   if(s&&!s.level.custom){s.easy=options.easy;if(s.buddy!==options.buddy)F.partner(s,options.buddy)}
   dirty=true;
 }
 function rebind(){
   ({options,book:b,works}=store.data);loom=W.editor(works);brush=1;
   chapter=P.landing(b);job=null;q=null;s=null;syncSettings();warning();cover();
 }
 function prefs(){
   const sw=(act,label,k)=>`<button id="${act}" data-act="${act}" aria-pressed="${options[k]}">${label}: ${options[k]?'On':'Off'}</button>`;
   sheet('prefs','Skyloom','Settings',`<div class="choices">${sw('breeze','Breeze wings','easy')}${sw('motion','Still skies','still')}${sw('music','Music','music')}${sw('effects','Effects','fx')}</div>
     <p class="smallcopy">Breeze wings let you fly as high as you like by holding Hop. Still skies reduce motion.</p>
     <div class="line">${button('bindings','Controls')}${button('closet','Wing colors')}${button('friends','Fly together')}${prefsFrom==='cover'?button('saves','Saves')+(!recipient?button('gift',temporary?'Gift address':'Open a gift'):''):''}</div>
     <div class="line">${button('back','Back',true)}</div>`);
 }
 let friendsFrom='prefs';
 const pals=[['Solo','Just you and your spool.'],['Pip','Swoops out to catch nearby letters.'],['Fig','Carries a second stitch for each crossing.'],['Purl','Finds pins when you fly or walk close to them.']];
 const canJoin=i=>i===0||b.stamps[i*4-1].done;
 function friends(){
   const list=pals.map(([name,ability],i)=>{
     const able=canJoin(i),chosen=i===options.buddy,gate=i?R.routes[i*4-1].name:'';
     return `<button id="buddy${i}" data-act="buddy:${i}" ${able?'':'disabled'} aria-pressed="${chosen}"><canvas width="158" height="146"></canvas><span><strong>${name} ${chosen?'✓':''}</strong>${ability}${able?'':`<small>Finish ${gate}</small>`}</span></button>`;
   }).join('');
   sheet('friends','The postkeepers','Fly together',`<div id="flock">${list}</div><p class="smallcopy">Pick one friend for the story. You can switch whenever you pause.</p><div class="line">${button('back','Back',true)}</div>`);
   pals.forEach((_,i)=>A.moth(A.tools($('buddy'+i).firstChild.getContext('2d')),80,133,1.05,32,
     {coat:i?1+(i*4-1)%7:options.coat,air:true,mini:i!==0,smile:i===options.buddy,sleep:!canJoin(i)}));
 }
 const required=[0,1,3,5,8,12,20,32],coats=['Lagoon','Petal','Marigold','Iris','Snow','Koi','Mint','Night'];
 function closet(){
   const have=P.pins(b);
   sheet('closet',amount(have,'gold pin'),'Choose your wings',`<div class="colors">${coats.map((n,i)=>`<button id="coat${i}" data-act="coat:${i}" aria-pressed="${options.coat===i}" ${required[i]>have?'disabled':''}><canvas width="150" height="130"></canvas><span>${required[i]>have?required[i]+' ★':n}</span></button>`).join('')}</div><p class="smallcopy">Look above the path for one pin and below the clouds for another on every route.</p><div class="line">${button('back','Back',true)}</div>`);
   coats.forEach((n,i)=>{const d=A.tools($('coat'+i).querySelector('canvas').getContext('2d'));A.moth(d,75,118,.93,20,{coat:i,air:true})});
 }
 // Only read the bounded address line made by the standalone builder. It is a
 // dedication, not an identity check. The chosen file is never parsed as HTML.
 function gift(){
   pendingName='';
   sheet('gift','Private delivery','Open a gift',`<p>If you have an addressed copy of this game, choose its Skyloom.html file.</p><p class="smallcopy">Only the name on the envelope is used. It stays in this tab until you reload. No upload, no change to your saved game.</p>
    <input id="localGift" type="file" hidden accept=".html,text/html"><div class="line">${button('selectGift','Choose Skyloom.html',true)}</div><p class="smallcopy" id="giftInfo" role="status"></p>
    <div class="line">${temporary?button('forgetGift','Remove the name'):''}${button('back','Back')}</div>`,options.coat);
   $('localGift').addEventListener('change',async e=>{
     const input=e.target,file=input.files?.[0];if(!file)return;
     try{
       if(file.size>400000||!file.name.toLowerCase().endsWith('.html'))throw Error('type');
       const header=await file.slice(0,1024).text();if(!input.isConnected)return;
       const match=header.match(/<meta name="skyloom:independent" content="2">\r?\n<meta name="skyloom:addressee" content="([A-Za-z]{1,12})">/);
       if(!match||!header.startsWith('<!doctype html>'))throw Error('name');
       pendingName=match[1];
       sheet('giftCheck','A letter for you','Use this name?',`<p id="addressSlip"></p><p class="smallcopy">This changes the cover and the last letter until you reload.</p><div class="line">${button('acceptGift','Open my gift',true)}${button('gift','Cancel')}</div>`);
       say($('addressSlip'),pendingName);
     }catch{if(input.isConnected){input.value='';say($('giftInfo'),'That is not an addressed Skyloom game. Choose the HTML file from your gift.')}}
   });
 }
 function address(value){
   if(recipient)return;
   temporary=value;pendingName='';who=value||'You';body.dataset.for=who;cover();
 }
 window.addEventListener('pagehide',()=>{if(temporary||pendingName)address('')});
 const bagName=n=>n===1?'Gold':'Blue';
 function saves(report=''){
   pending=null;const bagTitle=bagName(bag)+' mailbag';
   sheet('saves','On this device',bagTitle,`<p>${P.total(b)} delivered  ·  ${amount(P.pins(b),'gold pin')}</p><p class="smallcopy">${store.problem?'Progress is in memory only. Download it before closing the game.':'Checkpoints, puzzles and islands autosave in this browser. Download a copy before moving the game or clearing browser data.'}</p>
   <div class="line">${button('export','Save to file',true)}${button('import','Load a file')}<input id="incoming" hidden type="file" accept=".json,application/json"></div>
   <p id="report" role="status" class="smallcopy"></p>
   <div class="line">${button('switchBag','Switch to '+bagName(3-bag))}${store.previous()?button('previous','Undo restore'):''}${button('back','Back')}</div>`);
   say($('report'),report);
   $('incoming').addEventListener('change',async e=>{
     const input=e.target,file=input.files[0];if(!file)return;
     try{
       if(file.size>Save.limit)throw Error('size');const raw=await file.text();
       if(input.isConnected)confirmImport(raw);
     }catch{if(input.isConnected){input.value='';say($('report'),'That is not a valid Skyloom save. Nothing changed.')}}
   });
 }
 function downloadJson(text,file){
   const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
   const a=document.createElement('a');a.href=url;a.download=file;document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 function exportSave(){
   downloadJson(Save.encode(store.data),'Skyloom-save.json');
   say($('report'),'Look for Skyloom-save.json in your downloads.');
 }
 function confirmImport(raw){
   const other=Save.decode(raw);pending=raw;
   if(store.problem){
     sheet('import','Autosave off','Open in this tab?',`<p>This file has ${contents(other.book)}.</p><p class="smallcopy">It will replace your current session in the ${bagName(bag)} mailbag, not the copy on disk. You can undo one restore. Save to a file before closing or reloading.</p><div class="line">${button('saves','Keep playing',true)}${button('useSave','Open for now')}</div>`);return;
   }
   sheet('import','Restore a save','Replace this mailbag?',`<p>This copy has ${contents(other.book)}.</p><p class="smallcopy">It will replace the ${bagName(bag)} story, islands and settings. You can undo one restore.</p><div class="line">${button('saves','Keep playing',true)}${button('useSave','Use this copy')}</div>`);
 }
 function useSave(){
   if(pending&&(store.problem?store.forThisTab(pending):store.replace(pending))){pending=null;rebind()}else{warning();saves('Could not restore this copy. Your existing story was not replaced.')}
 }
 function switchBag(){
   bag=3-bag;if(!bags[bag].problem)bags[bag]=loadSlot(bag);store=bags[bag];
   if(!store.problem)try{localStorage.setItem(pointer,String(bag))}catch{}
   rebind();
 }

 let chapter=0,selected=0,job=null,q=null,show=false,guideFrom='cover';
 function tally(){body.dataset.count=P.total(b);body.dataset.collected=P.pins(b)}
 const inputLib=require('./input'),edges=new Set();
 const input=inputLib.controls({mode:()=>scene,settings:()=>options,act,capture,edges,touch,gesture:e=>{if(e.isTrusted)audio.unlock()}});
 const {down,clear}=input;
 let changing='';
 function bindings(){
   sheet('bindings','Settings','Controls',`<div class="choices">${K.all.map(k=>button('key:'+k,inputLib.titles[k]+' · '+K.label(options.keys[k]),false,'key-'+k)).join('')}</div>
     <p class="smallcopy">Choose a move, then press a key. Esc pauses. You can also use A / D, J and K when those keys are free.</p>
     <div class="choices">${['Hop','Stitch'].map((label,i)=>button('pad:'+i,'Pad '+label+' · '+inputLib.padNames[options.buttons[i]],false,i?'pad-sew':'pad-hop')).join('')}</div>
     <p class="smallcopy">Standard pad: stick or D-pad to move, Menu to pause. In menus use A to choose, B to go back.</p>
     <div class="line">${button('defaults','Reset controls')}${button('back','Back',true)}</div>`);
 }
 function capture(code,key){
   if(!K.assign(options.keys,changing,code)){say($('listen'),'Use a letter, number, arrow or Space.');return}
   K.printed(code,key);save();bindings();input.focus($('key-'+changing));
 }
 function changeButton(i){
   const choices=[0,2,3,4,5],pad=options.buttons;
   const pos=choices.indexOf(pad[i]);let next=choices[(pos+1)%choices.length];
   if(next===pad[1-i])next=choices[(pos+2)%choices.length];
   pad[i]=next;save();bindings();
 }
 function flip(to){
   scene=to;body.dataset.scene=scene;dirty=true;clear();
   audio.scene(to==='play'&&s?s.level.chapter:-1);
   if(to!=='cover')$('shelf').replaceChildren();
   $('cover').hidden=scene!=='cover';$('hud').hidden=scene!=='play';$('shade').hidden=['cover','play'].includes(scene);
   $('shade').scrollTop=0;$('paper').className='';$('paper').replaceChildren();
   if(to==='cover'||to==='play')warning();
   if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
 }
 function sheet(to,tag,title,html,face=null){
   flip(to);$('paper').innerHTML=`${face===null?'':'<canvas class="portrait" width="236" height="208"></canvas>'}<div class="kicker">${tag}</div><h2 id="heading">${title}</h2>${html}`;
   warning();
   if(face!==null){const a=A.tools(document.querySelector('.portrait').getContext('2d'));A.moth(a,118,196,1.52,8,{coat:face,smile:true,air:true})}
 }
 function cover(){
   s=null;flip('cover');say($('address'),'A sky full of mail for '+(recipient||temporary||'you'));
   $('start').innerHTML=(b.last>=0?'Continue':P.total(b)?'Open sky chart':'Start the delivery')+' <span>▶</span>';
   $('shelf').innerHTML=(b.last>=0?button('map','Chart'):'')+button('build','My islands')+button('guide','How to fly')+button('prefs','Settings');tally();
 }
 function guide(){
   guideFrom=scene;const j=input.label('hop'),x=input.label('sew');
   sheet('guide','The field guide','Fly the mail',`<canvas id="example" width="800" height="280" aria-label="A delivery moth jumps to a woven ribbon, stops, then hops to the far bank."></canvas>
   <p>Catch three pieces of mail, then land by the red mailbox. Hold ${j} at a gold seam to float. Release to land.</p>
   <p>On a wide gap, tap ${x} in the air to make a step. Or tap ${x} before the jump to plan it. Hop again from your step.</p>
   <p class="smallcopy">Look high for one gold pin and under the clouds for the other. Need a lift? Turn on Breeze wings in Pause.</p><div class="line">${button('back','Back',true)}</div>`);
   Guide.demo($('example'),0,options.still,options.coat);
 }
 function map(j=chapter){
   chapter=j;body.dataset.chapter=chapter;tally();
   sheet('map','Sky chart  ·  '+(j===4?'Extra post':'Chapter '+(j+1)),R.chapters[j],Book.chartHTML(b,j));
   $('paper').classList.add('chart');Book.chartArt(b);
 }
 function brief(i){
   selected=i;const r=R.routes[i];
   sheet('brief',P.allowed(b,i)?`Route ${i+1}  ·  ${R.chapters[r.chapter]}`:'Sealed route',r.name,Book.brief(b,i),1+i%7);
 }
 function start(id){
   selected=id;chapter=R.routes[id].chapter;
   job=P.begin(b,id);save();cue('start');s=F.start(R.get(id),job,options.easy,options.buddy);flash='';until=0;fx=[];flip('play');
   say($('place'),s.level.name);
   if(job.final)delivery();else if(P.due(job))openFold(P.due(job));
 }
 function visitors(){return [3,7,11,16].filter(i=>b.stamps[i].done)}
 function workshop(){
   incoming=null;s=null;job=null;tally();
   sheet('loom','The home loom','My islands',Craft.editorHTML());$('paper').className='workroom';
   const el=$('squares');
   document.querySelector('.boardRail').addEventListener('scroll',Craft.navigatorView,{passive:true});
   for(let i=0;i<W.names.length;i++)Craft.icon($('brush'+i).firstChild,i,S.colors(0));
   Craft.sync(loom,brush);
   let drag=null;
   // Keep touch taps and scrolling native. A desktop brush stroke is reversible as one unit.
   el.addEventListener('pointerdown',event=>{
     const k=event.target.dataset.tile;
     if(event.pointerType!=='mouse'||k===undefined||event.button!==0)return;
     drag=[Number(k)];el.setPointerCapture(event.pointerId);
   });
   el.addEventListener('pointermove',e=>{
     if(!drag)return;
     const k=document.elementFromPoint(e.clientX,e.clientY)?.dataset.tile;
     if(k!==undefined&&!drag.includes(+k)){
       drag.push(+k);for(const j of drag)el.children[j].classList.add('brushmark');
     }
   });
   el.addEventListener('pointerup',()=>{
     if(!drag)return;markTiles(drag);for(const i of drag)el.children[i].classList.remove('brushmark');drag=null;
   });
   el.addEventListener('pointercancel',()=>{drag=null;for(const k of el.children)k.classList.remove('brushmark')});
 }
 function markTiles(indices){
   const pick=indices.length===1&&loom.current().tiles[indices[0]]===brush?0:brush;
   const ok=loom.stroke(indices,pick);if(ok){cue('cell',pick);save()}
   Craft.sync(loom,brush,!ok&&pick===W.mail?'Three letters already! Tap one to pick it up first.':'');
 }
 function edit(act,i){
   if(act==='brush')brush=i;
   if(act==='slot')loom.choose(i);
   if(act==='undo')loom.undo();
   if(act==='redo')loom.redo();
   if(act==='sky')loom.sky();
   if(['sky','undo','redo'].includes(act))save();
   if(act==='tile'){markTiles([i]);return}
   if(act==='clear'){
     sheet('clean','My islands',W.slots[loom.index()]+' island',`<p>Clear this design or bring back its starter garden? You can undo either change.</p><div class="line">${button('edit','Keep mine',true)}${button('confirm','Clear this island')}${button('restore','Starter garden')}</div>`);return;
   }
   if(act==='instructions'){
     sheet('instructions','My islands','Hide three letters',`<p>Pick a material, then a square. Tap it again to erase. On a small screen, swipe across the island or use Left and Right. Tap the little map for the middle.</p><p>Climb colored blocks and rooftops. Bellflowers launch you higher. Trees, lamps and moons are for decoration.</p><p>Place three envelopes. Press Play and find them yourself or hand it to a friend. Save picture makes a postcard. Swap makes a playable island file. Neither sends it.</p><div class="line">${button('edit','Back to building',true)}</div>`);return;
   }
   if(act==='postcard'){
     const postcard=Craft.postcard(loom.current(),options.coat,visitors());
     const link=document.createElement('a');link.download='Skyloom-postcard.png';link.href=postcard.toDataURL('image/png');
     document.body.append(link);link.click();link.remove();return;
   }
   if(act==='test'){
     if(W.letters(loom.current())!==3){brush=W.mail;Craft.sync(loom,brush,'Place 3 letters before playing. Mail is selected.');return}
     sheet('handoff','A delivery for two or just you','Pass the post',`<p>Hand over the controls, or fly your own design. Collect all three letters, then reach the red mailbox.</p><p>Hold Hop to fly up. Let go to land.</p><div class="line">${button('go','Off I go!  ▶',true)}${button('edit','Keep building')}</div>`,options.coat);return;
   }
   Craft.sync(loom,brush);
 }
 let incoming=null;
 function swap(){
   incoming=null;
   const ready=W.letters(loom.current())===3;
   sheet('exchange','Island post','Swap islands',`<canvas class="islandView" width="1344" height="672" aria-label="Your island"></canvas>
    <p>Give someone a flight of their own. Save just this design, or open an island they made.</p>
    <p class="smallcopy">No names, settings or progress go into an island file. Nothing is sent automatically.</p>
    <input id="islandFile" type="file" hidden accept=".json,application/json">
    <div class="line">${button('wrap','Save island',ready)}${button('unwrap','Open island')}</div>
    <p id="exchangeInfo" role="status" class="smallcopy">${ready?'':'Place three letters before saving an island.'}</p>
    <div class="line">${button('edit','My islands')}</div>`);
   Craft.board($('paper').querySelector('.islandView'),loom.current());$('wrap').disabled=!ready;
   $('islandFile').addEventListener('change',async e=>{
     const input=e.target,file=input.files?.[0];if(!file)return;
     try{
       if(file.size>W.maxParcel)throw Error('large');const raw=await file.text();
       if(!input.isConnected)return;incoming=W.unseal(raw);guest();
     }catch{if(input.isConnected){input.value='';say($('exchangeInfo'),'That is not a playable Skyloom island file. Nothing changed.')}}
   });
 }
 function guest(){
   if(!incoming){workshop();return}
   sheet('guest','Island post','A delivery for you',`<canvas class="islandView" width="1344" height="672" aria-label="Visiting island"></canvas>
     <p>Find the three letters and reach the mailbox. Hold Hop to rise. Let go to land.</p>
     <p class="smallcopy">Visit without changing your own islands.</p><div class="line">${button('visit','Fly here',true)}${button('keep','Keep a copy')}${button('edit','Back')}</div>`);
   Craft.board($('paper').querySelector('.islandView'),incoming);
 }
 function keep(){
   const slot=W.slots[loom.index()];
   sheet('keep','Island post','Replace '+slot+'?',`<p>Keep the visiting island in your ${slot} slot. Your other islands and story stay the same.</p><p class="smallcopy">You can undo this swap in the editor until you close the game.</p><div class="line">${button('leaveAlone','Go back',true)}${button('keepNow','Replace '+slot)}</div>`);
 }
 function flyMine(visit=false){
   job=null;const level=W.level(visit?incoming:loom.current(),visit?[]:visitors());
   if(!level){workshop();return}
   s=F.start(level,null,true);s.visiting=visit;fx=[];flash='';until=0;flip('play');
   say($('place'),visit?'Visiting island':W.slots[loom.index()]+' island');
 }
 function made(){
   cue('deliver');
   if(s.visiting){
     sheet('guestWon','Island post','All three delivered!',`<p>Now you can build a return trip.</p><div class="line">${button('edit','My islands',true)}${button('keep','Keep a copy')}${button('visit','Fly again')}</div>`,options.coat);return;
   }
   sheet('made','Special delivery','You made a world!',`<p>All three letters made it home. Try moving one to a new hiding place, then swap turns.</p><div class="line">${button('edit','Build more',true)}${button('go','Fly again')}${button('cover','Title screen',false,'titleScreen')}</div>`,options.coat);
 }
 function pause(){
   if(s.visiting){sheet('pause','Island post','Rest your wings',`<div class="line">${button('resume','Keep flying',true)}${button('visit','Try again')}${button('leaveAlone','End visit')}</div>`);return}
   if(s.level.custom){sheet('pause','My islands','Rest your wings',`<div class="line">${button('resume','Keep flying',true)}${button('edit','Change my island')}${button('go','Try again')}</div>`);return}
   sheet('pause',s.level.name,'Rest your wings',`<p>Island ${s.safe+1} of ${s.level.pads.length}</p><div class="line">${button('resume','Keep flying',true)}${button('safe','Back to island')}${button('assist',options.easy?'Normal wings':'Breeze wings')}${button('help','How to fly')}${button('prefs','Settings')}${button('map','Sky chart')}${button('cover','Title screen',false,'titleScreen')}</div>`);
 }
 let albumChapter=0,opening=0;
 function album(){
   const earned=P.total(b),pins=P.pins(b);
   const fills=b.stamps.map((stamp,id)=>{
     const name=R.routes[id].name,show=stamp.done;
     return `<button id="medal${id}" data-earned="${show?'yes':'no'}" data-act="medal:${id}"${show?'':' disabled'}><canvas width="216" height="216"></canvas><span>${name}</span></button>`;
   }).join('');
   sheet('album',`${earned} of ${R.routes.length} stamps  ·  ${amount(pins,'pin')}`,earned===17?'Every letter found its home':'Your stamp book',
     `<p class="smallcopy">Choose a stamp to read the letter again.</p><div id="collection">${fills}</div><div class="line">${button('back','Back',true)}</div>`);
   $('paper').classList.add('albumPage');
   b.stamps.forEach((st,i)=>Stamp.stamp($('medal'+i).firstChild,i,st.done));
 }
 function displayReply(i,fromBook=false){
   const l=R.routes[i];selected=i;chapter=l.chapter;tally();
   body.dataset.reading=fromBook?'album':'delivery';
   const title=l.final?'Dear '+who+',':'A note from '+l.dest;
   const text=l.final?`<canvas id="celebrate" aria-label="Your friends at home, above a ribbon of your chosen bridge colors" width="896" height="310"></canvas>`+Book.ending(b):`<p>${l.reply}</p>`;
   const win=l.seal!=null?`<div class="stamp">✦ ${l.dest}’s stamp is yours ✦</div><p class="smallcopy">${l.dest} can join you now. Choose Fly together on the sky chart.</p>`:'';
   sheet('letter',l.final?'Special delivery':'Delivered  ✦  '+l.name,title,
     text+win+`<div class="line">${l.final||l.bonus?button('build','Make them a home'):''}${fromBook?button('toAlbum','Stamp book',true):button('next',l.final?'Back to the sky':'Sky chart  ▶',true)}</div>`,l.final?null:1+i%7);
   if(l.final){opening=0;$('paper').classList.add('finale');Stamp.panorama($('celebrate'),b,options.coat,0)}
 }
 function delivery(){
   if(!P.deliver(b,job))throw Error('This letter is not ready.');
   save();cue('deliver');displayReply(job.id);
 }
 function openFold(key){
   q=P.fold(job,key);save();show=false;body.dataset.puzzle=key;
   sheet('puzzle',key===s.level.mid?'Waystation  ·  '+s.level.name:'For '+s.level.dest,q.title,Book.puzzle(q,key===s.level.mid));
   $('paper').className='fold';
 }
 function redrawBoard(info=''){
   const old=document.activeElement?.dataset?.cell;
   $('activity').innerHTML=Book.boardHTML(q,show);
   if(old!==undefined)document.querySelector(`[data-cell="${old}"]`)?.focus({preventScroll:true});
   $('undo')?.classList.remove('beacon');
   say($('explain'),info||(q.id===s.level.mid?'Light the waystation.':'Finish the postmark.'));
   const peek=$('peek');if(peek)say(peek,show?'Hide':'Peek');
 }
 function boardAct(name,i){
   if(scene!=='puzzle')return;
   if(name==='peek'){show=!show;redrawBoard();return}
   if(name==='clue'){
     const k=L.hint(q);redrawBoard(k<0?'Try another route. Undo the last star.':'Try the square with the red ring.');
     (k<0?$('undo'):document.querySelector(`[data-cell="${k}"]`))?.classList.add('beacon');return;
   }
   if(name==='again'){q=L.create(q.id);show=false}
   else if(name==='undo'){L.undo(q)}
   else if(!L.tap(q,i)){
     cue('wrong');say($('explain'),q.kind==='bell'?'Try a different bell, or tap Peek.':q.data.length?'Try a new star next door. Undo if stuck.':'Begin on the gold star.');return;
   }
   if(name==='cell')cue(q.kind==='bell'?'ring':'cell',i);
   const won=P.mark(job,q);save();if(!won){redrawBoard();return}
   cue('solved');const mid=q.id===s.level.mid;
   sheet('solved',s.level.name,mid?'Waystation lit!':'Postmark ready!',`<p>${({stars:'You joined every star with one thread.',bell:'The last bell rang all the way home.',patch:'A pocketful of flowers, all in bloom.',wire:'The thread runs all the way to the letter.'})[q.kind]}</p><div class="line">${button('carry',mid?'Fly on  ▶':'Open the letter',true)}</div>`,options.coat);
 }
 function carry(){
   if(job.final){delivery();return}
   if(s.atPost&&P.due(job,true)){openFold(P.due(job,true));return}
   flip('play');flashFor('Waystation lit!');
 }
 function flashFor(text,n=104){flash=text;until=s.t+n;dirty=true}
 function consume(){
   if(job&&(job.safe!==s.safe||job.mail!==s.mail||job.pins!==s.pins||job.band!==s.band)){
     P.land(b,job,F.record(s));save();
   }
   for(const e of s.events.splice(0)){
     cue(e.type,e.detail);
     if(e.type!=='hop')fx.push({...e,low:s.low});
     if(e.type==='cloud')flashFor('The Undersky! ☁');
     if(e.type==='scrap')flashFor(s.mail===7?'All three pieces!':s.level.custom?'Letter found!':'A piece of the letter!');
     if(e.type==='pin')flashFor(s.pins===3?'Both secret pins!':'You found a secret pin!');
     if(e.type==='stitch')flashFor(s.buddy===2&&s.spool&&!s.easy?'Fig has one more stitch!':'A step of your own!',65);
     if(e.type==='armed')flashFor('Step planned!');if(e.type==='manual')flashFor('Weave your own step');
     if(e.type==='missing')sheet('missing','The red mailbox','A piece is missing',`<p>The wind can take you to the piece you flew past.</p><div class="line">${button('find','Find it',true)}${button('resume','Fly back myself')}</div>`);
     if(e.type==='woven')flashFor(e.detail===1?'Rose bridge! Stitch again for sea blue.':'Sea bridge! Stitch again for rose.');
     if(e.type==='spring')flashFor('Bellflower boost!',54);
     if(e.type==='wind')flashFor('Ride the warm air!',60);
   }
   if(s.buddy&&fx.some(e=>e.type==='fetch'&&e.t===s.t))flashFor(s.buddy===1?'Pip caught a piece!':'Purl found a pin!');
   if(scene==='play'&&s.level.custom){if(s.atPost)made()}else if(scene==='play'){
     const key=P.due(job,s.atPost);
     if(key)openFold(key);else if(s.atPost)delivery();
   }
   fx=fx.filter(e=>s.t-e.t<40);
 }
 function hint(){return Guide.hint(s,input)}
 function hud(){
   const status=[s.mail,s.pins,s.buddy,s.spool,!!s.level.custom].join(':');
   if($('tally').dataset.count!==status){
     $('tally').dataset.count=status;
     $('tally').innerHTML=[1,2,4].map(k=>`<i class="${s.mail&k?'on':''}">✉</i>`).join('')+(s.level.custom?'':[1,2].map(k=>`<i class="pin ${s.pins&k?'on':''}">★</i>`).join(''))+(s.buddy?`<span class="pal">${pals[s.buddy][0]}${s.buddy===2?' '+s.spool:''}</span>`:'');
   }
   say($('notice'),until>s.t?flash:'');say($('lesson'),hint());
   say($('keytext'),`${input.label('left')} ${input.label('right')}  Move    ·    ${input.label('hop')}  Hop    ·    ${input.label('sew')}  Stitch ${'●'.repeat(s.spool)+'○'.repeat(F.capacity(s)-s.spool)}    ·    ${input.source()==='pad'?'Menu':'Esc'}  Pause`);
   $('sew').classList.toggle('spent',!s.spool);say($('hop'),s.low?'Return':'Hop');
   const v={id:s.level.id,bank:s.safe,band:s.band,armed:s.armed,edge:Guide.onEdge(s),x:Math.round(s.x),y:Math.round(s.y),tick:s.t,mail:s.mail,pins:s.pins,low:s.low,spool:s.spool,ground:s.ground?.kind||'air'};
   for(const k in v)if(body.dataset[k]!==String(v[k]))body.dataset[k]=v[k];
 }
 function draw(){
   if(!dirty&&(scene!=='play'&&(scene!=='cover'||options.still)))return;
   const t=options.still?7:clock;
   if(!s)paint.cover(t,options.coat,P.total(b)===R.routes.length);else{paint.scene(s,t,options.coat,options.still,fx,touch);hud()}
   dirty=false;
 }
 function back(){
   if(scene==='play')pause();
   else if(scene==='pause')flip('play');
   else if(['clean','made','handoff','instructions','exchange','guest','guestWon'].includes(scene))workshop();
   else if(scene==='keep')guest();
   else if(scene==='prefs'){if(prefsFrom==='pause')pause();else cover()}
   else if(['closet','saves','bindings','gift'].includes(scene))prefs();
   else if(scene==='giftCheck')gift();
   else if(scene==='letter'&&body.dataset.reading==='album')album();
   else if(scene==='album')map(albumChapter);
   else if(scene==='friends'){if(friendsFrom==='map')map();else prefs()}
   else if(scene==='capture')bindings();
   else if(scene==='import')saves();
   else if(scene==='solved')carry();
   else if(scene==='guide'){if(guideFrom==='pause')pause();else if(guideFrom==='map')map();else cover()}
   else if(['brief','letter','puzzle'].includes(scene))map();
   else if(scene==='missing'){F.findMail(s);flip('play')}
   else cover();
 }
 function act(code){
   const [name,raw]=code.split(':'),i=Number(raw);
   if(!['cell','tile','start','music','effects'].includes(name))audio.play('click');
   if(scene==='loom'&&['tile','brush','slot','sky','undo','redo','clear','instructions','postcard','test'].includes(name)){edit(name,i);return}
   switch(name){
     case 'build':case 'edit':workshop();break;
     case 'shoreLeft':Craft.aim(0);break;
     case 'middle':Craft.aim(.5);break;
     case 'shoreRight':Craft.aim(1);break;
     case 'go':flyMine();break;
     case 'parcel':swap();break;
     case 'wrap':downloadJson(W.seal(loom.current()),'Skyloom-island.json');say($('exchangeInfo'),'Look for Skyloom-island.json in your downloads.');break;
     case 'unwrap':say($('exchangeInfo'),'');$('islandFile').click();break;
     case 'visit':flyMine(true);break;
     case 'keep':keep();break;
     case 'leaveAlone':guest();break;
     case 'keepNow':if(loom.keep(incoming))save();workshop();break;
     case 'confirm':loom.clear();save();workshop();break;
     case 'restore':loom.restore();save();workshop();break;
     case 'safe':F.home(s);fx=[];cue('return');flip('play');flashFor('Back on solid ground. Mail kept!');break;
     case 'assist':options.easy=!options.easy;syncSettings();save();flip('play');flashFor(options.easy?'Breeze wings on':'Normal wings');break;
     case 'prefs':prefsFrom=scene;prefs();break;
     case 'breeze':case 'motion':case 'effects':case 'music':{
       const k={breeze:'easy',motion:'still',effects:'fx',music:'music'}[name];options[k]=!options[k];syncSettings();if(options[k])audio.unlock();save();prefs();break;
     }
     case 'bindings':bindings();break;
     case 'key':changing=raw;sheet('capture','Change controls',inputLib.titles[raw],`<p id="listen">Press a letter, number, arrow or Space.</p><div class="line">${button('back','Cancel')}</div>`);break;
     case 'pad':changeButton(i);break;
     case 'defaults':options.keys=K.defaults();options.buttons=[0,2];save();bindings();break;
     case 'album':albumChapter=chapter;album();break;
     case 'toAlbum':album();break;
     case 'medal':if(b.stamps[i].done)displayReply(i,true);break;
     case 'friends':friendsFrom=scene;friends();break;
     case 'buddy':if(canJoin(i)){options.buddy=i;syncSettings();save();friends()}break;
     case 'closet':closet();break;
     case 'coat':if(required[i]<=P.pins(b)){options.coat=i;syncSettings();save();closet()}break;
     case 'gift':if(!recipient)gift();break;
     case 'selectGift':say($('giftInfo'),'');$('localGift').click();break;
     case 'acceptGift':if(pendingName)address(pendingName);break;
     case 'forgetGift':address('');break;
     case 'saves':saves();break;
     case 'export':exportSave();break;
     case 'import':$('incoming').click();break;
     case 'useSave':useSave();break;
     case 'previous':confirmImport(store.previous());break;
     case 'switchBag':switchBag();break;
     case 'start':if(b.last>=0)start(b.last);else if(P.total(b))map();else start(0);break;
     case 'next':{
       const id=R.next(selected,k=>b.stamps[k].done,P.pins(b));
       map(id===undefined?chapter:R.routes[id].chapter);break;
     }
     case 'ch':map(i);break;
     case 'map':map();break;
     case 'route':brief(i);break;
     case 'read':displayReply(selected);break;
     case 'depart':start(selected);break;
     case 'cover':cover();break;
     case 'resume':flip('play');break;
     case 'pause':if(scene==='play')pause();break;
     case 'guide':case 'help':guide();break;
     case 'back':back();break;
     case 'find':F.findMail(s);flip('play');break;
     case 'carry':carry();break;
     case 'cell':case 'clue':case 'again':case 'undo':case 'peek':boardAct(name,i);break;
   }
   draw();
 }
 function blur(){if(scene==='play')act('pause');audio.hush();clear();then=null;remainder=0}
 window.addEventListener('blur',blur);document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
 function frame(ms){
   const dt=then===null?0:Math.min(110,Math.max(0,ms-then));then=ms;remainder+=dt;
   const n=Math.floor((remainder+.001)*.06);remainder-=n*1000/60;
   if(!document.hidden)input.poll();
   for(let i=0;i<n;i++){
     if(scene==='cover'||scene==='play'||scene==='guide')clock++;
     if(scene==='play'){
       F.step(s,{dx:Number(down('right'))-Number(down('left')),hop:edges.has('hop'),hold:down('hop'),sew:edges.has('sew')});
       edges.clear();consume();if(scene!=='play')break;
     }
   }
   if(scene==='letter'&&n&&!options.still&&opening<280&&$('celebrate')){opening+=n;Stamp.panorama($('celebrate'),b,options.coat,opening)}
   if(scene==='guide'&&n&&!options.still)Guide.demo($('example'),clock,false,options.coat);
   if(scene==='play')audio.pulse();if(n||dirty)draw();requestAnimationFrame(frame);
 }
 function resize(){paint.resize();if(scene==='loom')Craft.navigatorView();dirty=true;draw()}
 body.classList.toggle('touch',touch);syncSettings();warning();chapter=P.landing(b);
 window.addEventListener('resize',resize);cover();resize();requestAnimationFrame(frame);
}
module.exports=boot;