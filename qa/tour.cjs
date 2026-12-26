const {main,assert,fresh,keys,who,out,path,fs,game,hash}=require('./browser.cjs');
const R=require('../src/routes'),L=require('../src/letters');
const {pilot,groups}=require('./pilot.cjs');
async function solve(t,id,{snap=false,help=false}={}){
 const {p,scene,state,click}=t;await scene('puzzle');assert.equal((await state()).puzzle,id);
 const q=L.create(id);const plan=[];if(snap)await t.snap('board-'+id);
 if(help){await click('#clue');assert.equal(await p.locator('.beacon').count(),1)}
 while(!L.won(q)&&plan.length<90){
   const k=L.hint(q);assert.ok(L.tap(q,k));plan.push(k);
   await click(`[data-cell="${k}"]`);
 }
 await scene('solved');assert.ok(L.won(q));await click('#carry');return plan.length;
}
async function fly(t,id,{all=true,easy=false,snap=false,record=null}={}){
 const {state,p,scene}=t;const q=R.routes[id];await scene('play');assert.equal(+((await state()).id),id);
 const run=pilot(id,easy,{all,record});let turns=0,idx=0;
 async function segment(part){
   let last=-1;
   await keys(t,groups(part),snap?async()=>{
    const st=await state();const bank=+st.bank;
    if(st.scene==='play'&&bank!==last&&st.ground!=='air'&&['draft','spring','loom','ferry','bridge'].includes(st.ground)){
      await t.snap(`r${id}-${st.ground}`);last=bank;
    }
   }:null);
 }
 if(q.mid&&!record?.mid){
   const e=run.events.find(e=>e.type==='land'&&e.x>=R.get(id).pads[q.scraps[1]].x-7);
   assert.ok(e);idx=e.t;await segment(run.trace.slice(0,idx));turns+=await solve(t,q.mid,{snap});
 }
 await segment(run.trace.slice(idx));
 if(q.puzzle)turns+=await solve(t,q.puzzle,{snap,help:id===1});
 await scene('letter');let x=await state();
 assert.equal(x.mail,'7');if(all)assert.equal(x.pins,'3');assert.equal(x.tick,String(run.t));
 if(q.final){
   assert.match(await p.locator('#heading').innerText(),new RegExp(`Dear ${who},`));
   assert.ok(await p.locator('#celebrate').isVisible());
   const pic=await p.locator('#celebrate').evaluate(c=>c.toDataURL());
   assert.ok(pic.length>12000);await t.step(80);
   assert.notEqual(await p.locator('#celebrate').evaluate(c=>c.toDataURL()),pic);
 }
 if(snap||q.final)await t.snap('reply-'+id);
 return {id,name:q.name,turns,ticks:run.t,visits:x.count,pins:x.collected};
}
async function select(t,id){
 const ch=R.routes[id].chapter;
 await t.scene('map');if(+(await t.state()).chapter!==ch)await t.click('#ch'+ch);
 await t.click('#route'+id);await t.scene('brief');await t.click('#depart');await t.scene('play');
}
async function tour(b,ids=[0,2,1,3,8,10,9,11,4,6,5,7,12,13,14,15,16],opts={}){
 const t=await fresh(b,opts),rows=[];try{
 await t.open();assert.equal((await t.state()).for,who);await t.click('#start');
 for(const id of ids){
   if(id!==0)await select(t,id);
   const pal=Number((await t.state()).buddy);
   if(id===8)assert.equal(pal,1);if(id===4||id===12)assert.equal(pal,3);if(id===13)assert.equal(pal,2);
   if(id===12||id===13)await t.snap('companion-'+id);
   const row=await fly(t,id,{snap:[1,2,3,7,8,9,11,15,16].includes(id)});rows.push(row);
   assert.equal(+row.visits,rows.length);assert.equal(+row.pins,rows.length*2);
   await t.click('#next');await t.scene('map');
   if([0,3,7,11,15,16].includes(id))await t.snap('chart-'+id);
   if([3,11,7,12,14].includes(id)){
     await t.click('#friends');await t.scene('friends');const chosen=({3:1,11:3,7:3,12:2,14:0})[id];
     await t.click('#buddy'+chosen);assert.equal((await t.state()).buddy,String(chosen));await t.click('#back');
   }
   console.log('Delivered',JSON.stringify(row));
 }
 if(ids.length===R.routes.length){
   assert.equal(new Set(rows.map(r=>r.id)).size,17);assert.equal(rows.at(-1).pins,'34');
   await t.open();await t.scene('cover');assert.equal((await t.state()).count,'17');await t.click('#start');await t.scene('map');
   await require('./stamps.cjs').album(t,17,15);
   await t.click('#titleScreen');await t.click('#prefs');await t.click('#closet');
   assert.equal(await t.p.locator('.colors button:not(:disabled)').count(),8);await t.click('#coat7');await t.snap('all-wings');
   await t.click('#back');await t.click('#back');await t.scene('cover');await t.snap('all-delivered');
   await t.click('#build');await t.click('#test');await t.click('#go');await t.step(18);await t.snap('guests');
   assert.equal((await t.state()).count,'17');
   console.log('PASS 17 stamps after reload, 8 wings, visiting keepers, bonus cloud and final panorama');
 }
 fs.writeFileSync(path.join(out,'tour.json'),JSON.stringify({entry:game,sha:hash(game),rows,errors:t.errors,requests:t.requests},null,2));
 await t.close();
 }catch(e){console.error('AT',await t.state(),t.errors);await t.snap('broken');throw e}
}
module.exports={tour,fly,solve,select};
if(require.main===module)main(b=>tour(b,process.env.SHORT?[0,2,1,3]:undefined)).catch(e=>{console.error(e);process.exitCode=1});