const {main,fresh,assert,keys}=require('./browser.cjs');
const {fly,select}=require('./tour.cjs'),{pilot,groups}=require('./pilot.cjs');
async function friends(b){
 const t=await fresh(b),{click,p,state,step,scene,snap}=t;
 await t.open();await click('#prefs');await click('#friends');await scene('friends');
 assert.ok(await p.locator('#buddy1').isDisabled());await click('#back');await click('#back');
 await click('#start');
 for(const id of [0,1,2,3]){
   if(id)await select(t,id);
   if(id===3){
     const plan=pilot(3),edge=plan.flags.at(-1);const split=plan.events.find(e=>e.type==='land'&&e.t>=plan.flags[5]&&e.t<=plan.flags[6]).t;
     await keys(t,groups(plan.trace.slice(0,split)));await require('./tour.cjs').solve(t,'bell1');
     await keys(t,groups(plan.trace.slice(split,edge)));await snap('beacon');
     await keys(t,groups(plan.trace.slice(edge)));await require('./tour.cjs').solve(t,'stars0');
   }else await fly(t,id);
   await scene('letter');await click('#next');
 }
 await click('#friends');await scene('friends');await snap('party');
 assert.equal(await p.locator('#buddy1').isDisabled(),false);assert.ok(await p.locator('#buddy3').isDisabled());
 await click('#buddy1');await click('#back');await scene('map');await select(t,4);await snap('pip');
 assert.equal((await state()).buddy,'1');await t.open();await click('#start');assert.equal((await state()).buddy,'1');
 await click('#pause');await click('#prefs');await click('#friends');await click('#buddy0');await click('#back');await click('#back');await click('#resume');
 assert.equal((await state()).buddy,'0');await t.close();console.log('PASS Pip stamp, locked other keepers, companion choice in play, saved, changed to solo');
}
module.exports={friends};if(require.main===module)main(friends).catch(e=>{console.error(e);process.exitCode=1});
