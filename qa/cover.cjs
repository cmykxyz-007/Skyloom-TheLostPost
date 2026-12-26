// The link preview uses the game's title frame without interactive buttons.
const {main,assert,fresh,who}=require('./browser.cjs');
async function cover(b){
 const t=await fresh(b,{w:1200,h:630});await t.open();await t.scene('cover');
 assert.equal(who,'You');assert.equal((await t.state()).for,'You');
 assert.ok(await t.p.locator('#address').getByText('A sky full of mail for you',{exact:true}).count()||await t.p.locator('#address').innerText()==='A sky full of mail for you');
 await t.p.locator('#launch').evaluate(e=>e.style.visibility='hidden');await t.step(44);await t.snap('cover');await t.close();
}
if(require.main===module)main(cover).catch(e=>{console.error(e);process.exitCode=1});
