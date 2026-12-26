const {main,fresh,assert,keys}=require('./browser.cjs');
const {pilot,groups}=require('./pilot.cjs');
async function lesson(b){
 const t=await fresh(b),{state,p,click,scene,step,snap}=t;
 await t.open();await click('#guide');await scene('guide');
 assert.equal(await p.locator('#example').count(),1,'show the player an example');
 const first=await p.evaluate(()=>document.querySelector('#example').toDataURL());await step(60);const second=await p.evaluate(()=>document.querySelector('#example').toDataURL());assert.notEqual(first,second);
 await snap('lesson');await click('#back');await click('#start');
 const run=pilot(0);await keys(t,groups(run.trace.slice(0,run.flags[4])));
 assert.equal((await state()).bank,'4');assert.match(await p.locator('#lesson').innerText(),/plan/i);
 await p.keyboard.press('KeyX');await step(2);assert.equal((await state()).armed,'true');await snap('guideFlight');
 await p.keyboard.down('ArrowRight');for(let i=0;i<90&&(await state()).edge!=='true';i++)await step(1);
 assert.equal((await state()).edge,'true');await p.keyboard.down('Space');await step(140);assert.equal((await state()).ground,'stitch');await snap('holding');
 await p.keyboard.up('Space');await step(2);await p.keyboard.down('Space');await step(67);await p.keyboard.up('Space');await p.keyboard.up('ArrowRight');await step(36);assert.equal((await state()).bank,'5');
 await step(65);await p.keyboard.down('ArrowRight');await step(82);await p.keyboard.up('ArrowRight');const saved=await state();
 assert.equal(saved.mail,'7');assert.equal(saved.low,'true');
 await click('#pause');await click('#safe');await scene('play');assert.equal((await state()).ground,'sod');assert.equal((await state()).low,'false');
 assert.equal((await state()).mail,saved.mail);assert.equal((await state()).pins,saved.pins);
 await click('#pause');await click('#assist');await scene('play');assert.equal((await state()).easy,'true');await t.open();assert.equal((await state()).easy,'true');await t.close();
 console.log('PASS animated field guide, immediate edge cue, planned stitch, held stop, second hop, persistent Breeze');
}
module.exports={lesson};if(require.main===module)main(lesson).catch(e=>{console.error(e);process.exitCode=1});