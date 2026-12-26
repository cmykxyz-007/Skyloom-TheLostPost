// An island is larger than a small phone. Let the player find the other shore.
const {main,fresh,assert}=require('./browser.cjs');
const {audit}=require('./focus.cjs');
async function panDown(b,w,h){
 const t=await fresh(b,{mobile:true,w,h,reduce:true}),{p,click}=t;
 await t.open();await click('#build');const c=await t.ctx.newCDPSession(p);
 const before=await p.evaluate(()=>JSON.stringify(localStorage));
 const visible=()=>p.locator('#test').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>0&&r.bottom<innerHeight});
 const rect=await p.locator('.boardRail').boundingBox();
 assert.ok(!(await visible()));
 for(let j=0;j<5&&!await visible();j++){
   const prev=await p.locator('#shade').evaluate(e=>e.scrollTop);
   const y=j?Math.min(270,h-20):Math.min(rect.y+rect.height,h)-10;
   const swipe=(type,n=0)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,x:w/2,y:y-n}]});
   await swipe('touchStart');for(let i=1;i<=11;i++)await swipe('touchMove',i*17);await swipe('touchEnd');
   await p.evaluate(()=>new Promise(r=>qa.raf(()=>qa.raf(()=>qa.raf(r)))));
   assert.ok(await p.locator('#shade').evaluate(e=>e.scrollTop)>prev,`a swipe starting inside the island must reach Play at ${w}×${h}`);
 }
 assert.ok(await visible());assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),before);await t.close();
}
async function check(b){
 for(const [w,h] of [[320,568],[568,320],[844,390]])await panDown(b,w,h);
 const t=await fresh(b,{mobile:true,w:390,h:844,reduce:true}),{p,step,click,scene,snap}=t;
 await t.open();await click('#build');await scene('loom');
 const rail=p.locator('.boardRail'),nav=p.locator('#islandNav');
 const limits=()=>rail.evaluate(e=>({x:e.scrollLeft,range:e.scrollWidth-e.clientWidth,width:e.clientWidth}));
 const initial=await limits();assert.ok(initial.range>160);
 assert.ok(await nav.isVisible(),'the editor conceals the right shore without a visible navigator');
 await snap('left-shore');const snapshot=()=>p.evaluate(()=>JSON.stringify(localStorage)),before=await snapshot();
 assert.ok(await p.locator('#shoreLeft').isDisabled());await click('#shoreRight');
 const right=await limits();assert.ok(Math.abs(right.range-right.x)<1,'one tap reveals the opposite shore');
 assert.ok(await p.locator('#shoreRight').isDisabled());await snap('right-shore');assert.equal(await snapshot(),before);
 const mini=()=>p.locator('#mini').evaluate(e=>e.toDataURL());const leftImage=await mini();
 await click('#brush10');await click('[data-tile="13"]');assert.notEqual(await mini(),leftImage);
 assert.equal(await p.locator('[data-tile="13"]').getAttribute('data-kind'),'10');
 await click('#undo');assert.equal(await mini(),leftImage);await click('#shoreLeft');assert.ok((await limits()).x<1);
 // Real touch panning is possible without painting or changing the player's data.
 const unchanged=await snapshot(),bounds=await rail.boundingBox();const cdp=await p.context().newCDPSession(p);
 const pan=(type,n)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:1,x:bounds.x+bounds.width-22-n,y:bounds.y+65}]});
 await pan('touchStart',0);for(let i=1;i<=12;i++)await pan('touchMove',i*15);await pan('touchEnd');
 await p.waitForFunction(()=>document.querySelector('.boardRail').scrollLeft>60);
 assert.equal(await snapshot(),unchanged);await t.step(2);
 assert.ok(await p.locator('#shoreLeft').isEnabled());
 for(const [w,h] of [[844,390],[320,568],[568,320],[390,844]]){
   await p.setViewportSize({width:w,height:h});await step(1);
   await p.waitForFunction(()=>{const e=document.querySelector('.boardRail');return !!document.getElementById('islandNav').hidden===(e.scrollWidth<=e.clientWidth+1)});
   const v=await limits();assert.equal(await nav.isVisible(),v.range>1);
   const min=await p.evaluate(()=>Math.min(...[...document.querySelectorAll('#squares button')].map(e=>Math.min(e.offsetHeight,e.offsetWidth))));assert.ok(min>=44);
   const graph=await audit(t,'small-maker');assert.deepEqual(graph.bad,[]);
   if(v.range>1){if((await limits()).x>1)await click('#shoreLeft');await click('#miniMap');assert.ok(Math.abs((await limits()).x-v.range/2)<1);await click('#shoreRight');await snap('maker-'+w)}
 }
 await t.close();console.log('PASS visible island navigator, both shores, minimap, undo, touch scroll, arrows, rotation, 44px tiles');
}
module.exports={check};if(require.main===module)main(check).catch(e=>{console.error(e);process.exitCode=1});