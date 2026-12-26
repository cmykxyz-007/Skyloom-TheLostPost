const {main,fresh,assert,path,out,fs}=require('./browser.cjs');
const W=require('../src/loom');
async function play(b,opt={}){
 const t=await fresh(b,opt);const {p,scene,state,snap,click,step}=t;
 await t.open();await click('#build');await scene('loom');await snap('loom');
 const tile=k=>p.locator(`[data-tile="${k}"]`).getAttribute('data-kind');
 await click('#brush3');await click('[data-tile="4"]');assert.equal(await tile(4),'3');
 await click('#undo');assert.equal(await tile(4),'0');await click('#redo');assert.equal(await tile(4),'3');
 await click('#slot1');await click('#slot0');assert.equal(await tile(4),'3');
 const promise=p.waitForEvent('download');await click('#postcard');const drop=await promise;assert.equal(await drop.failure(),null);assert.equal(drop.suggestedFilename(),'Skyloom-postcard.png');
 const data=fs.readFileSync(await drop.path());assert.equal(data.readUInt32BE(16),1680);assert.equal(data.readUInt32BE(20),1080);fs.writeFileSync(path.join(out,'postcard.png'),data);
 await click('#clear');await scene('clean');await click('#confirm');await scene('loom');
 assert.equal(await tile(4),'0');await click('#test');await scene('loom');assert.match(await p.locator('#loomInfo').innerText(),/3|three/);
 await click('#brush15');for(const i of [85,91,96])await click(`[data-tile="${i}"]`);
 await click('#test');await scene('handoff');await click('#go');await scene('play');await snap('testIsland');
 await p.keyboard.down('ArrowRight');await step(300);await p.keyboard.up('ArrowRight');await scene('made');
 assert.equal((await state()).count,'0');assert.equal((await state()).mail,'7');await snap('homeVictory');
 await click('#edit');await scene('loom');await click('#undo');assert.equal(await tile(96),'0');
 await click('#titleScreen');await scene('cover');await click('#start');await scene('play');assert.equal((await state()).mail,'0');
 await t.close();console.log('PASS build, stroke, undo/redo, slots, PNG, custom run and campaign isolation');
}
module.exports={play};if(require.main===module)main(b=>play(b)).catch(e=>{console.error(e);process.exitCode=1});
