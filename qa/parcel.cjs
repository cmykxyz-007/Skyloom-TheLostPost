const {main,assert,fs,path,fresh,out}=require('./browser.cjs');
const W=require('../src/loom');
const {fly}=require('./tour.cjs');
async function run(b){
 const a=await fresh(b,{w:1100,h:720,reduce:true});await a.open();await a.click('#build');
 await a.click('#clear');await a.click('#confirm');await a.click('#parcel');await a.scene('exchange');assert.ok(await a.p.locator('#wrap').isDisabled());await a.click('#edit');
 await a.click('#brush15');for(const i of [85,91,96])await a.click(`[data-tile="${i}"]`);
 await a.click('#brush10');await a.click('[data-tile="90"]');await a.click('#sky');await a.click('#parcel');await a.scene('exchange');await a.snap('exchange');
 const downloaded=a.p.waitForEvent('download');await a.click('#wrap');const file=await downloaded;
 assert.equal(file.suggestedFilename(),'Skyloom-island.json');const data=fs.readFileSync(await file.path()),model=W.unseal(data.toString());assert.equal(model.tiles[90],10);assert.equal(model.sky,1);
 assert.ok(data.length<512);await a.close();
 const ctx=await fresh(b,{w:390,h:844,reduce:true,mobile:true});const {p,click,scene,state,snap,step}=ctx;
 await ctx.open();await click('#start');await fly(ctx,0);await click('#next');await click('#build');
 const saved=()=>p.evaluate(()=>JSON.stringify(localStorage));const before=await saved();await click('#parcel');
 const load=async buf=>{const fc=p.waitForEvent('filechooser');await click('#unwrap');const ch=await fc;await ch.setFiles({name:'Skyloom-island.json',mimeType:'application/json',buffer:buf})};
 for(const invalid of [Buffer.from('not JSON'),Buffer.from('{"format":"skyloom-island-1","sky":0}'),Buffer.alloc(5300,74)]){
   await load(invalid);await p.locator('#exchangeInfo').filter({hasText:'not'}).waitFor();assert.equal(await saved(),before);await scene('exchange');
 }
 await load(data);await p.locator('#visit').waitFor();await scene('guest');await snap('guest');await click('#visit');await scene('play');
 assert.equal(await p.locator('#place').innerText(),'Visiting island');await p.keyboard.down('ArrowRight');await step(290);await p.keyboard.up('ArrowRight');await scene('guestWon');
 assert.equal((await state()).count,'1');assert.equal((await state()).mail,'7');assert.equal(await saved(),before);await snap('guestWon');
 await click('#keep');await scene('keep');await click('#leaveAlone');await scene('guest');assert.equal(await saved(),before);
 await click('#keep');await click('#keepNow');await scene('loom');assert.equal(await p.locator('[data-tile="90"]').getAttribute('data-kind'),'10');
 assert.notEqual(await saved(),before);await click('#undo');assert.equal(await saved(),before);
 await click('#redo');await ctx.open();assert.equal((await state()).count,'1');await click('#build');assert.equal(await p.locator('[data-tile="90"]').getAttribute('data-kind'),'10');await ctx.close();
 console.log('PASS island-only download → separate mobile profile → play without writing → cancel/confirm → undo/redo → reload; bad/truncated files rejected');
}
module.exports={run};if(require.main===module)main(run).catch(e=>{console.error(e);process.exitCode=1});
