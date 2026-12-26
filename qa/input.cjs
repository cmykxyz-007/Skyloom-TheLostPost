const {main,fresh,assert}=require('./browser.cjs');
const {pilot,groups}=require('./pilot.cjs');
async function controls(b){
 const t=await fresh(b),{p,step,click,scene,state}=t;await t.open();
 const pad=(buttons=[],axis=0,n=1)=>p.evaluate(([pressed,axis,n])=>{
    qa.pads=pressed?[{connected:true,index:0,mapping:'standard',axes:[axis,0],buttons:Array.from({length:16},(_,i)=>({pressed:pressed.includes(i)}))}]:[];
    advance(n,1);
 },[buttons,axis,n]);
 await pad([0],0,3);await scene('cover');await pad();await pad([0],0,8);await scene('play');
 assert.equal((await state()).ground,'sod','menu confirm became a jump');await pad();await pad([],1,22);assert.ok(+(await state()).x>140);
 await pad([9],1,4);await scene('pause');const x=(await state()).x;
 await pad([],1,2);await pad([9],1,8);await scene('play');assert.ok(Math.abs(+(await state()).x-x)<6,'held stick leaked out of pause');
 await pad();await pad([15],0,14);assert.ok(+(await state()).x>x*1+20);
 await pad(null);await scene('pause');await pad([0],0,3);await scene('pause');await pad();await pad([9],0,3);await scene('play');
 await p.evaluate(()=>dispatchEvent(new Event('blur')));await step(4);await scene('pause');
 await pad();await click('#prefs');await click('#bindings');await click('#key-hop');await p.keyboard.press('u');
 assert.match(await p.locator('#key-hop').innerText(),/U/);
 await click('#key-sew');await p.keyboard.press('Shift');await scene('capture');await p.keyboard.press('Escape');await scene('bindings');
 await click('#pad-hop');await click('#back');await click('#back');await click('#resume');await step(4);
 await p.keyboard.press('Space');await step(3);assert.equal((await state()).ground,'sod');
 await p.keyboard.down('KeyU');await step(8);assert.equal((await state()).ground,'air');await p.keyboard.up('KeyU');
 await t.open();await click('#start');await step(2);assert.match(await p.locator('#keytext').innerText(),/U/);
 await p.keyboard.press('Escape');await click('#prefs');await click('#bindings');await click('#defaults');await click('#back');await click('#back');await click('#resume');
 await p.keyboard.down('ArrowRight');await step(36);await p.keyboard.press('Escape');await scene('pause');await p.keyboard.press('NumpadEnter');await scene('play');
 const start=+(await state()).x;await step(24);assert.ok(Math.abs(+(await state()).x-start)<6);await p.keyboard.up('ArrowRight');
 await p.keyboard.press('ArrowLeft');await step(2);await t.close();console.log('PASS simulated standard pad, deliberate attach/resume, blur, remap, reopen and held-key guard');
}
async function fingers(t,run,shots=true){
 const {p,step,state,snap}=t,cdp=await p.context().newCDPSession(p);
 const layout={};let id=0;
 for(const a of ['left','right','hop','sew']){
   const r=await p.locator(`[data-press="${a}"]`).boundingBox();assert.ok(r&&r.width>=44&&r.height>=44,a+' must fit');
   layout[a]={id:++id,x:r.x+r.width/2,y:r.y+r.height/2};
 }
 const send=(type,arr)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:arr.map(a=>layout[a])});
 let active=[],seen=new Set();
 for(const a of groups(run.trace)){
   const now=[];if(a.dx)now.push(a.dx>0?'right':'left');if(a.hold)now.push('hop');if(a.sew)now.push('sew');
   for(const k of [...active])if(!now.includes(k)){active=active.filter(i=>i!==k);await send('touchEnd',active)}
   for(const k of now)if(!active.includes(k)){active.push(k);await send('touchStart',active)}
   await step(a.n);
   const st=await state();if(shots&&st.scene==='play'&&['air','stitch'].includes(st.ground)&&!seen.has(st.ground)){
     await snap('touch-'+st.ground);seen.add(st.ground);
   }
 }
 if(active.length)await send('touchEnd',[]);
}
async function touch(b,opt={w:390,h:844}){
 const t=await fresh(b,{mobile:true,...opt}),{p,state,snap,click,scene}=t;
 await t.open();await snap('touchTitle'+opt.w);await click('#start');await snap('touchStart'+opt.w);
 const run=pilot(0);await fingers(t,run);await scene('letter');assert.equal((await state()).pins,'3');await click('#next');await scene('map');await snap('touchMap'+opt.w);
 await click('#route3');await scene('brief');assert.equal(await p.locator('#depart').count(),0);await click('#map');
 await click('#route2');await click('#depart');await scene('play');await fingers(t,pilot(2),false);await scene('puzzle');await snap('touchWire'+opt.w);
 await click('#clue');await click('.beacon');await click('#clue');await click('.beacon');await scene('solved');await click('#carry');await scene('letter');
 await t.close();console.log('PASS multi-touch flight, secret, midair stitch, both first branch choices and tactile circuit',opt.w,opt.h);
}
module.exports={controls,touch,fingers};if(require.main===module)main(async b=>{await controls(b);await touch(b);await touch(b,{w:844,h:390})}).catch(e=>{console.error(e);process.exitCode=1});
