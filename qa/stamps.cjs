const {main,fresh,assert,keys,path,fs,out}=require('./browser.cjs');
async function album(t,count,last=0){
 const {p,click,scene,state,snap}=t;
 await scene('map');await click('#album');await scene('album');assert.equal(await p.locator('#collection [data-earned="yes"]').count(),count);
 assert.equal(await p.locator('#collection button').count(),17);
 if(count===1){assert.equal(await p.locator('#medal1').isDisabled(),true);assert.equal(await p.locator('#medal0').isDisabled(),false)}
 await snap('album'+count);
 await click('#medal'+last);await scene('letter');assert.equal(+(await state()).count,count);
 await click('#toAlbum');await scene('album');await click('#back');await scene('map');
}
async function test(b){
 const {fly,select}=require('./tour.cjs');
 const t=await fresh(b);await t.open();await t.click('#start');await fly(t,0);
 await t.click('#next');await album(t,1);
 await select(t,1);await fly(t,1);await t.click('#next');await album(t,2,1);
 await t.close();console.log('PASS earn, inspect and reread stamps without advancing or resetting a route');
}
module.exports={test,album};if(require.main===module)main(test).catch(e=>{console.error(e);process.exitCode=1});
