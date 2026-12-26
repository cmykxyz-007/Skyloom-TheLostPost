const {main,fresh,assert}=require('./browser.cjs');
const {pilot,groups}=require('./pilot.cjs');
function reports(t){
 return (packets,ticks=1,stride=5)=>t.p.evaluate(([packets,ticks,stride])=>{
   window.qa.pads=packets.map((p,index)=>!p?null:({connected:true,index,id:'standard '+index,mapping:'standard',
       axes:[p.x||0,p.y||0],buttons:Array.from({length:16},(_,i)=>({pressed:(p.on||[]).includes(i)}))}));
   advance(ticks,stride);
 },[packets,ticks,stride]);
}
async function test(b){
 const t=await fresh(b,{reduce:true});const {p,state,scene,snap}=t;await t.open();const send=reports(t);
 const zero={};await send([zero,{on:[0]}],4);await scene('cover');await send([zero,zero]);
 await send([zero,{on:[0]}]);await scene('play');assert.equal((await state()).ground,'sod','confirm leaked into jump');
 await send([zero,zero]);await send([zero,{x:1}],18);assert.ok(+(await state()).x>118,'active gamepad is not the first');
 await send([zero,null]);await scene('pause');await send([zero,{on:[9]}],4);await scene('pause');
 await send([zero,zero]);await send([{on:[9]},{on:[9]}]);await scene('play');
 await send([zero,zero]);await send([zero,{on:[9]}]);await scene('pause');
 await send([zero,zero]);await send([{on:[1]},zero]);await scene('play');await t.close();
 const k=await fresh(b,{reduce:true});const pad=reports(k);await k.open();
 await pad([{}]);await pad([{on:[0]}]);await pad([{}]);
 for(const a of groups(pilot(0).trace)){
  const on=[];if(a.hold)on.push(0);if(a.sew)on.push(2);await pad([{on,x:a.dx}],a.n);
 }
 await k.scene('letter');await pad([{}]);await pad([{on:[0]}]);await k.scene('map');await pad([{}]);await pad([{on:[0]}]);await k.scene('brief');
 await pad([{}]);await pad([{on:[0]}]);await k.scene('play');assert.equal((await k.state()).id,'1');await pad([{}]);await k.snap('controller-route');await k.close();
 console.log('PASS simulated controller-only home through first delivery, menus, secondary controller, mirrored triggers, hot unplug');
}
module.exports={test};if(require.main===module)main(test).catch(e=>{console.error(e);process.exitCode=1});
