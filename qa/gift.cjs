// A phone can use its own copy of the gift as a local address slip. No HTML is ever inserted.
const {main,assert,fs,path,fresh,url,game,who,hash,out}=require('./browser.cjs');
const {fly}=require('./tour.cjs');
async function check(b,opt={}){
 const pathname=process.env.GIFT_FILE;const expected=process.env.EXPECT_GIFT;
 assert.ok(pathname&&fs.existsSync(pathname)&&expected,'Expected an addressed copy for this test');
 assert.equal(who,'You','only run the address-reader test from the neutral page');
 const named=fs.readFileSync(pathname);const t=await fresh(b,{w:390,h:844,mobile:true,...opt}),{p,scene,click,snap,state}=t;
 await t.open();const href=p.url();await click('#start');await fly(t,0);await click('#next');await click('#titleScreen');
 const snapshot=async()=>p.evaluate(()=>[JSON.stringify(localStorage),JSON.stringify(sessionStorage),document.URL,document.title]);
 const old=await snapshot();const requests=t.requests.length;
 await click('#prefs');await click('#gift');await scene('gift');await snap('open-local');
 const choose=async buffer=>{const ready=p.waitForEvent('filechooser');await click('#selectGift');const chooser=await ready;await chooser.setFiles({name:'Skyloom.html',mimeType:'text/html',buffer})};
 for(const bad of ['nothing',fs.readFileSync(game,'utf8'),named.toString().replace(`content="${expected}"`,`content="<b>Bad</b>"`),'x'.repeat(500000)]){
   await choose(Buffer.from(bad));await p.locator('#giftInfo').filter({hasText:'not'}).waitFor();await scene('gift');assert.equal((await state()).for,'You');
 }
 const hostile=Buffer.concat([named,Buffer.from('<script>window.untrusted=true;document.title="no"</script>')]);
 await choose(hostile);await p.locator('#acceptGift').waitFor();await scene('giftCheck');assert.equal((await state()).for,'You');
 await click('#acceptGift');await scene('cover');assert.equal((await state()).for,expected);assert.match(await p.locator('#address').innerText(),new RegExp('for '+expected+'$'));
 assert.equal(await p.evaluate(()=>typeof window.untrusted),'undefined');assert.deepEqual(await snapshot(),old);assert.equal(p.url(),href);assert.equal(t.requests.length,requests);
 await snap('personal-on-device');await click('#prefs');await click('#gift');await click('#forgetGift');await scene('cover');assert.equal((await state()).for,'You');
 await click('#prefs');await click('#gift');await choose(named);await p.locator('#acceptGift').waitFor();await click('#acceptGift');await scene('cover');assert.equal((await state()).for,expected);
 await t.open();await scene('cover');assert.equal((await state()).for,'You');assert.equal((await state()).count,'1');assert.deepEqual(await snapshot(),old);
 await t.close();console.log('PASS local address only: real file chooser, confirm, forget, reload, no code execution, no requests, no changes to URL/storage; gift SHA',hash(pathname));
}
module.exports={check};if(require.main===module)main(b=>check(b)).catch(e=>{console.error(e);process.exitCode=1});
