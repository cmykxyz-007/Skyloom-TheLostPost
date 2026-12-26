// Make the extra island with the in-game tools, exactly as a player could.
const {assert,fresh,fs,path,main,out,keys,hash}=require('./browser.cjs');
const W=require('../src/loom');
const shape=['.m..rr...rr...','...r..r.r..r..','...r...r...r..','l...r..E..r..l','.E...r...r..E.','.gs...r.r..sg.','tgd....r...dgt'];
const tiles=Array.from(shape.join(''),k=>({'.':0,m:13,r:2,E:15,g:5,s:4,d:11,t:9,l:10})[k]);
const plan={sky:3,tiles};
async function make(b){
 const t=await fresh(b,{w:1200,h:800,reduce:true}),{p,click,snap}=t;
 await t.open();await click('#build');await click('#clear');await click('#confirm');
 for(let k=0;k<plan.sky;k++)await click('#sky');
 for(const material of new Set(tiles))if(material){
  await click('#brush'+material);
  for(const [i,m] of tiles.entries())if(m===material)await click(`[data-tile="${i}"]`);
 }
 await snap('heartlight');await click('#parcel');const dl=p.waitForEvent('download');await click('#wrap');const file=await dl;
 assert.equal(await file.failure(),null);const dst=path.join(out,'Heartlight.json');await file.saveAs(dst);
 assert.deepEqual(W.unseal(fs.readFileSync(dst,'utf8')),plan);await t.close();return dst;
}
async function visit(b,file){
 const t=await fresh(b,{mobile:true,w:390,h:844}),{p,click,snap,scene,state}=t;
 await t.open();await click('#build');await click('#parcel');const before=await p.evaluate(()=>JSON.stringify(localStorage));
 const choose=p.waitForEvent('filechooser');await click('#unwrap');await (await choose).setFiles(file);
 await p.locator('#visit').waitFor();await scene('guest');await snap('heartlight-visit');await click('#visit');await scene('play');
 const tape=[[33],[10,1],[59],[20,1],[57],[6,1],[80]].map(([n,hold])=>({n,dx:1,hold}));
 await keys(t,tape,async a=>{if(a.n===20)await snap('heartlight-flight')});await scene('guestWon');
 const r=await state();assert.equal(r.mail,'7');assert.equal(r.count,'0');assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),before);
 await click('#edit');await scene('loom');await click('#titleScreen');await scene('cover');await t.close();
 console.log('PASS play a first visit by keyboard in a fresh phone-sized profile; three envelopes, no story writes:',hash(file));
}
async function check(b){
 const made=await make(b),entry=process.env.ISLAND||made;
 assert.ok(fs.readFileSync(entry).equals(fs.readFileSync(made)),'extra island is not the one made with the current controls');
 await visit(b,entry);
}
module.exports={make,visit,check};if(require.main===module)main(check).catch(e=>{console.error(e);process.exitCode=1});
