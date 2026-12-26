// Exhaustive graph of real arrow-key focus transitions in every visited menu.
// Focus returns to its entry point. Only key presses and button selection change gameplay.
const {main,fresh,assert,out,path,fs}=require('./browser.cjs');
const {fly,select}=require('./tour.cjs');
async function audit(t,key){
 const graph=await t.p.evaluate(()=>{
  const list=[...document.querySelectorAll('button[data-act]:not(:disabled)')].filter(e=>e.getClientRects().length);
  const name=e=>e?.dataset?.act;
  const prev=document.activeElement;
  function press(code){window.dispatchEvent(new KeyboardEvent('keydown',{key:code,code,bubbles:true,cancelable:true}))}
  const edges={};
  function arcs(){const arcs=[];for(const dir of ['Left','Right','Up','Down']){
     const b=document.activeElement;press('Arrow'+dir);const target=name(document.activeElement);if(target&&!arcs.includes(target))arcs.push(target);
     if(b?.dataset.act)b.focus({preventScroll:true});else document.activeElement.blur();
   }return arcs}
  if(!list.length)return {bad:[],count:0};
  document.activeElement?.blur();const starts=arcs();
  for(const el of list){el.focus({preventScroll:true});edges[name(el)]=arcs()}
  const reach=new Set(starts);for(const v of reach)for(const n of edges[v]||[])reach.add(n);
  const bad=list.map(name).filter(id=>!reach.has(id));
  if(prev&&prev.dataset.act)prev.focus();else{document.activeElement.blur();document.querySelector('.focus')?.classList.remove('focus')}
  return {starts,total:list.length,count:reach.size,bad,scene:document.body.dataset.scene};
 });
 return {key,...graph};
}
async function run(b){
 const records=[];
 for(const [w,h,mobile] of [[1280,750,false],[844,390,true],[360,640,true]]){
  const t=await fresh(b,{w,h,mobile,reduce:true}),{p,click}=t;
  const at=async k=>records.push(await audit(t,k+'@'+w));
  await t.open();await at('title');await click('#prefs');await at('prefs');await click('#bindings');await at('bindings');await click('#back');await click('#saves');await at('saves');await click('#back');await click('#back');
  await click('#build');await at('workroom');await click('#clear');await at('clear');await click('#edit');await click('#test');await at('test');await click('#go');await click('#pause');await at('editor-pause');await click('#edit');await click('#titleScreen');
  await click('#start');await click('#pause');await at('pause');await click('#resume');await fly(t,0);await at('reply');await click('#next');await at('chart');await click('#route2');await at('brief');await click('#map');await t.close();
 }
 const bad=records.filter(r=>r.bad.length);fs.writeFileSync(path.join(out,'focus.json'),JSON.stringify(records,null,2));
 console.log('Focus graph:',records.length,'menus,',records.reduce((a,r)=>a+r.total,0),'targets. Unreachable:',JSON.stringify(bad.map(r=>[r.key,r.bad.slice(0,12)])));
 assert.equal(bad.length,0);
}
module.exports={audit,run};if(require.main===module)main(run).catch(e=>{console.error(e);process.exitCode=1});
