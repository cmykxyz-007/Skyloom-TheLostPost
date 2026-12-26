const {main,fresh,assert,path,out,fs,who}=require('./browser.cjs');
const {fly,select}=require('./tour.cjs');const {keys}=require('./browser.cjs');
const {pilot,groups}=require('./pilot.cjs');const Save=require('../src/save'),L=require('../src/letters');
async function persist(b){
 const ctx=await b.newContext({offline:true,viewport:{width:1280,height:750}});
 const a=await fresh(b,{profile:ctx});await a.open();await a.click('#start');await a.p.keyboard.down('ArrowRight');await a.step(43);await a.p.keyboard.up('ArrowRight');
 assert.equal((await a.state()).mail,'1');await a.close();
 const t=await fresh(b,{profile:ctx});const {p,state,click,scene,snap}=t;await t.open();assert.equal(await p.locator('#start').innerText().then(x=>x.includes('Continue')),true,'missing saved flight');
 await click('#start');assert.equal((await state()).mail,'1');await click('#pause');await click('#titleScreen');await click('#build');await click('#brush3');await click('[data-tile="5"]');
 await t.open();await click('#build');assert.equal(await p.locator('[data-tile="5"]').getAttribute('data-kind'),'3');await click('#titleScreen');
 await click('#start');await fly(t,0,{record:{safe:0,mail:1,pins:0,band:0}});await click('#next');await select(t,2);
 await keys(t,groups(pilot(2).trace));await scene('puzzle');const q=L.create('wire0'),first=L.hint(q);L.tap(q,first);await click(`[data-cell="${first}"]`);
 const picture=await p.locator('#activity').innerHTML();await t.open();await click('#start');await scene('puzzle');assert.equal(await p.locator('#activity').innerHTML(),picture);
 while(!L.won(q)){const k=L.hint(q);L.tap(q,k);await click(`[data-cell="${k}"]`)}
 await click('#carry');await scene('letter');await click('#next');await click('#titleScreen');await click('#prefs');await click('#saves');
 await scene('saves');const waiting=p.waitForEvent('download');await click('#export');const drop=await waiting;
 assert.equal(drop.suggestedFilename(),'Skyloom-save.json');const raw=fs.readFileSync(await drop.path());const decoded=Save.decode(raw.toString());assert.equal(decoded.book.stamps.filter(x=>x.done).length,2);assert.equal(decoded.works[0].tiles[5],3);
 await click('#switchBag');await scene('cover');assert.equal((await state()).count,'0');await click('#prefs');await click('#saves');
 const upload=buffer=>p.locator('#incoming').setInputFiles({name:'Save.json',mimeType:'application/json',buffer});
 await upload(Buffer.from('{"version":99}'));await p.locator('#report').filter({hasText:'not'}).waitFor();assert.equal((await state()).count,'0');
 await upload(raw);await p.locator('#useSave').waitFor();await scene('import');await click('#useSave');await scene('cover');
 await t.open();assert.equal((await state()).count,'2');await click('#prefs');await click('#saves');await snap('restored');await click('#previous');await click('#useSave');await scene('cover');assert.equal((await state()).count,'0');
 await click('#prefs');await click('#saves');await click('#switchBag');assert.equal((await state()).count,'2');await t.close();await ctx.close();
 console.log('PASS close/reopen during flight, saved tile and partly turned circuit, both bags, export, bad import, restore and undo');
}
async function unavailable(b){
 for(const setup of [()=>{Object.defineProperty(window,'localStorage',{get(){throw Error('storage denied')}})},
 ()=>{Storage.prototype.setItem=()=>{throw Error('full disk')}},
 ()=>{for(const k of ['plain','gift'])localStorage.setItem('skyloom.post.v2.'+k+'.1','<bad>')}]){
   const t=await fresh(b,{setup});await t.open();await t.click('#start');await fly(t,0);await t.scene('letter');
   assert.ok(await t.p.locator('#warning').isVisible());const type=(await t.state()).storage;assert.ok(['blocked','damaged'].includes(type));
   if(type==='damaged')assert.equal(await t.p.evaluate(()=>localStorage.getItem('skyloom.post.v2.plain.1')),'<bad>');await t.close();
 }
 console.log('PASS denied, full, damaged storage: no false saves, no gameplay block');
}
async function check(b){await persist(b);await unavailable(b)}
module.exports={check};if(require.main===module)main(check).catch(e=>{console.error(e);process.exitCode=1});
