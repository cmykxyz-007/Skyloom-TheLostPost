// Local-only check for the published layout. Never send test traffic to the live site.
const {main,assert,fresh,url,game,hash,fs,path}=require('./browser.cjs');
const {fly}=require('./tour.cjs');
async function site(b){
 assert.equal(process.env.SKYLOOM_REHEARSE,'1','opt in to the local rehearsal');
 assert.equal(url,'https://cmykxyz-007.github.io/Skyloom-TheLostPost/');
 const t=await fresh(b,{w:844,h:390,mobile:true});await t.open();const {p,scene,click,state}=t;
 assert.equal((await state()).for,'You');assert.equal(await p.evaluate(()=>navigator.onLine),false);
 for(const [key,val] of [['og:url',url],['og:image',url+'preview.png'],['og:title','Skyloom: The Lost Post']]){
  assert.equal(await p.locator(`meta[property="${key}"]`).getAttribute('content'),val);
 }
 const pic=path.join(path.dirname(game),'preview.png');assert.ok(fs.statSync(pic).size>1024);
 const buf=fs.readFileSync(pic);assert.equal(buf.toString('ascii',1,4),'PNG');
 assert.deepEqual([buf.readUInt32BE(16),buf.readUInt32BE(20)],[1200,630]);
 await click('#start');await fly(t,0);await click('#next');await t.open();await scene('cover');
 assert.equal((await state()).count,'1');await click('#start');await scene('map');
 assert.deepEqual(t.requests,[url,url]);await t.close();console.log('PASS local Pages response, links, first stamp survived reload, no external resources. Preview:',hash(pic));
}
if(require.main===module)main(site).catch(e=>{console.error(e);process.exitCode=1});
