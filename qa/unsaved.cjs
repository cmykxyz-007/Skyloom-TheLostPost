// A local file or private window may allow gameplay but disallow storage.
const {assert,fresh,fs,main}=require('./browser.cjs');
const {fly}=require('./tour.cjs');
const denied=()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('private')}})};
async function unobstructed(t,at){
 const result=await t.p.evaluate(()=>{
   const warning=document.getElementById('warning'),a=warning.getBoundingClientRect();
   if(!warning.innerText||a.width<1||a.height<1)return ['missing warning'];
   const covers=Array.from(document.querySelectorAll('button,#notice,#lesson,#place,#address,#tally,#bar,#heading')).filter(el=>{
     const b=el.getBoundingClientRect();return Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
   });return covers.map(x=>x.id||x.innerText);
 });assert.deepEqual(result,[],at+' warning blocks '+result);
}
async function layout(b){
 for(const [w,h,mobile] of [[320,568,1],[480,320,1],[568,320,1],[844,390,1],[390,844,1],[800,500,0],[1280,750,0]]){
  const t=await fresh(b,{w,h,mobile:!!mobile,setup:denied,reduce:true});await t.open();await unobstructed(t,'cover '+w);
  await t.click('#start');
  if(mobile){
   const c=await t.ctx.newCDPSession(t.p),r=await t.p.locator('[data-press=right]').boundingBox();
   await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]});await t.step(35);
   await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.match(await t.p.locator('#lesson').innerText(),/Hold Hop/);
  }else{await t.p.keyboard.down('ArrowRight');await t.step(35);await t.p.keyboard.up('ArrowRight')}

  await t.snap('no-storage-'+w);await unobstructed(t,'play '+w);await t.click('#pause');await unobstructed(t,'pause '+w);
  await t.click('#titleScreen');await unobstructed(t,'continue '+w);await t.click('#prefs');await t.click('#saves');await unobstructed(t,'saves '+w);await t.close();
 }
}
async function travel(b){
 const t=await fresh(b);await t.open();await t.click('#start');await fly(t,0);await t.click('#next');await t.click('#titleScreen');await t.click('#prefs');await t.click('#saves');
 const promise=t.p.waitForEvent('download');await t.click('#export');const file=await promise;const data=fs.readFileSync(await file.path());await t.close();
 const visit=await fresh(b,{w:390,h:844,mobile:true,setup:denied,reduce:true}),{p,state,scene,click}=visit;
 const load=async()=>{const ch=p.waitForEvent('filechooser');await click('#import');await(await ch).setFiles({name:'Skyloom-save.json',mimeType:'application/json',buffer:data});
  await p.waitForFunction(()=>document.body.dataset.scene==='import'||document.getElementById('report')?.innerText.length);await scene('import');assert.match(await p.locator('#heading').innerText(),/this tab/i)};
 await visit.open();await click('#prefs');await click('#saves');await load();await click('#saves');assert.equal((await state()).count,'0');
 await load();assert.match(await p.locator('#paper').innerText(),/1 delivery and 2 gold pins/);await visit.snap('session-only');await click('#useSave');await scene('cover');assert.equal((await state()).count,'1');assert.equal((await state()).storage,'blocked');
 await click('#start');await scene('map');await click('#titleScreen');await click('#prefs');await click('#saves');await click('#previous');await click('#useSave');assert.equal((await state()).count,'0');
 await click('#prefs');await click('#saves');await load();await click('#useSave');await visit.open();assert.equal((await state()).count,'0');
 await visit.close();console.log('PASS saved first delivery, second profile without storage: cancel, open in memory, chart, undo, reopen, no silent persistence');
}
module.exports={travel,layout};if(require.main===module)main(async b=>{await layout(b);await travel(b)}).catch(e=>{console.error(e);process.exitCode=1});