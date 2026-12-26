const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const pw=require(process.env.SKYLOOM_PLAYWRIGHT||'playwright');
const game=path.resolve(process.env.GAME||'dist/Skyloom.html'), rehearsal=process.env.SKYLOOM_REHEARSE==='1';
const url=rehearsal?'https://cmykxyz-007.github.io/Skyloom-TheLostPost/':pathToFileURL(game).href;
const out=path.resolve(process.env.QA_OUT||'evidence');fs.mkdirSync(out,{recursive:true});
const hash=file=>require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const who=process.env.SKYLOOM_FOR||'You';
async function launch(){
 const b=await pw.chromium.launch({headless:true,args:['--mute-audio','--disable-background-networking','--enable-automation']});
 try{const p=await b.newPage({offline:true});const session=await p.context().newCDPSession(p);
 const argv=(await session.send('Browser.getBrowserCommandLine')).arguments;
 assert.ok(argv.includes('--mute-audio'));assert.ok(argv[0].includes('headless')||argv[0].includes('Chromium')||argv[0].includes('for Testing'));
 await p.close();return b}catch(e){await b.close();throw e}
}
function preflight(){
 window.qa={routed:0,ticks:0,frames:0,pads:[],raf:requestAnimationFrame.bind(window)};
 const connect=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(dest,...args){
   if(dest===this.context.destination&&!(this.context instanceof OfflineAudioContext)){
     const sink=this.context.createGain();sink.gain.value=0;connect.call(sink,dest);qa.routed++;
     return connect.call(this,sink,...args);
   }
   return connect.call(this,dest,...args)
 };
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>qa.pads});
}
function clock(){
 let batch=[],t=100;
 window.requestAnimationFrame=fn=>fn.name==='frame'?batch.push(fn):qa.raf(fn);
 window.advance=(n=1,stride=5)=>{
   do{if(batch.length!==1)throw Error('loop count '+batch.length);
      const k=Math.min(n,stride);n-=k;qa.ticks+=k;t+=k*1000/60;batch.splice(0).forEach(fn=>fn(t));qa.frames++;
   }while(n>0)
 };
}
async function fresh(b,opt={}){
 const {w=1280,h=750,mobile=false,fast=true,setup=null,reduce=false,profile,entry=url}=opt;
 const ctx=profile||await b.newContext({offline:true,viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile,reducedMotion:reduce?'reduce':'no-preference',acceptDownloads:true});
 const p=await ctx.newPage(),errors=[],requests=[];p.setDefaultTimeout(4500);
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});p.on('pageerror',e=>errors.push(String(e.stack||e)));
 p.on('request',r=>{requests.push(r.url());if(r.url()!==entry&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))errors.push(r.url())});
 p.on('requestfailed',r=>errors.push(r.failure()?.errorText||'request failed'));
 if(rehearsal){
   assert.equal(entry,url);assert.equal(who,'You');
   const page=fs.readFileSync(game);
   assert.ok(page.includes('<meta name="skyloom:addressee" content="">'),'not a neutral build');
   assert.ok(page.includes(`property="og:url" content="${url}"`),'not the prepared site');
   await p.route('**/*',r=>r.request().url()===url&&r.request().isNavigationRequest()&&r.request().method()==='GET'
     ?r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:page}):r.abort());
 }
 await p.addInitScript(preflight);if(fast)await p.addInitScript(clock);if(setup)await p.addInitScript(setup);
 const step=async(n=1,stride=5)=>p.evaluate(([n,k])=>advance(n,k),[n,stride]);
 const state=()=>p.evaluate(()=>({...document.body.dataset}));
 const scene=async name=>{
   const s=await state();assert.equal(s.scene,name,JSON.stringify({s,name,errors}));
   assert.deepEqual(await p.evaluate(()=>{
     const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return ids.filter((id,i)=>ids.indexOf(id)!==i)
   }),[],name+' duplicate DOM ids');
 };
 async function open(){const resp=await p.goto(entry);assert.equal(p.url(),entry);assert.deepEqual(errors,[]);
   if(rehearsal){assert.equal(resp.status(),200);assert.ok((await resp.body()).equals(fs.readFileSync(game)),'served bytes differ')}
   assert.deepEqual(await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]),[w,h,w]);
   if(fast)await step(0);return state()}
 const click=async sel=>{const e=p.locator(sel).first();await e.scrollIntoViewIfNeeded();const [hit,box]=await e.evaluate(el=>{const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return [el.contains(document.elementFromPoint(x,y))&&r.left>=-.5&&r.top>=-.5&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5,[x,y,r.width,r.height]]});
   assert.ok(hit,sel+' not visible '+box);if(mobile)await p.touchscreen.tap(box[0],box[1]);else await p.mouse.click(box[0],box[1]);
   if(fast)await step(0);
 };
 async function snap(name){await p.evaluate(async()=>{await document.fonts.ready;const r=()=>new Promise(ok=>qa.raf(ok));await r();await Promise.allSettled(document.getAnimations().filter(x=>Number.isFinite(x.effect.getComputedTiming().endTime)).map(x=>x.finished));await r();await r()});
   await p.screenshot({path:path.join(out,name+'.png')});}
 async function close(){assert.deepEqual(errors,[]);if(profile)await p.close();else await ctx.close()}
 return {ctx,p,open,close,step,state,scene,click,snap,requests,errors};
}
async function keys(t,groups,mark){
 const {p,step}=t;let held=[];
 for(const a of groups){
   const now=[];if(a.dx)now.push(a.dx>0?'ArrowRight':'ArrowLeft');if(a.hold)now.push('Space');if(a.sew)now.push('KeyX');
   for(const k of held)if(!now.includes(k))await p.keyboard.up(k);
   for(const k of now)if(!held.includes(k))await p.keyboard.down(k);
   held=now;await step(a.n);if(mark)await mark(a);
 }
 for(const k of held)await p.keyboard.up(k);
}
async function main(test){
 assert.ok(fs.existsSync(game),'Missing playable standalone '+game);
 const b=await launch();try{await test(b);console.log('PASS',game,hash(game),b.version())}finally{await b.close()}
}
module.exports={assert,fs,path,game,url,out,hash,who,launch,fresh,main,keys,clock,preflight};