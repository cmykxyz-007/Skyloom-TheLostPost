const {main,assert,fresh,keys,who}=require('./browser.cjs');
const {pilot,groups}=require('./pilot.cjs');
async function first(b){
 const t=await fresh(b);const {p,step,snap,state,scene,click}=t;
 await t.open();await scene('cover');assert.equal((await state()).for,who);await snap('title');
 await click('#start');await scene('play');await snap('wharf');
 const seen=new Set();const run=pilot(0);
 await keys(t,groups(run.trace),async a=>{
    const s=await state(),take=s.low==='true'?'low':s.ground==='stitch'?'sewn':s.ground==='air'&&Number(s.y)<301?'wings':null;
    if(take&&!seen.has(take)){seen.add(take);await snap(take)}
 });
 await scene('letter');assert.equal((await state()).mail,'7');assert.equal((await state()).pins,'3');
 assert.match(await p.locator('#paper').innerText(),/Nib/);await snap('letter');
 await click('#next');await scene('map');await snap('first-chart');await click('#route1');await scene('brief');await t.close();
 console.log('PASS from cover through first delivery, views:',[...seen]);
}
module.exports={first};if(require.main===module)main(first).catch(e=>{console.error(e);process.exitCode=1});
