const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const F=require('../src/flight'),R=fs.existsSync('src/routes.js') ? require('../src/routes') : null;
const inputs=(s,n,a)=>{for(let i=0;i<n;i++)F.step(s,a)};
test('first route saves a scrap, offers a second world underneath and remembers the landing',()=>{
  assert.ok(R?.get,'No flight path yet');const l=R.get(0);assert.equal(l.dest,'Nib');
  const s=F.start(l);inputs(s,40,{dx:1});assert.equal(s.mail,1);assert.ok(!s.atPost);
  inputs(s,100,{dx:1});assert.ok(s.low);assert.equal(s.mail,1);assert.ok(s.pins&2);
  F.step(s,{hop:true});assert.equal(s.safe,0);assert.ok(!s.low);
  const next=F.start(l,F.record(s));assert.equal(next.mail,1);assert.ok(next.pins&2);
  assert.equal(next.level.pads[0],next.ground);
});
const {pilot}=require('./pilot.cjs');
test('a courier can reach the actual door after collecting all three scraps and both pins',()=>{
  for(const easy of [false,true]){
    const run=pilot(0,easy);assert.equal(run.state.mail,7);assert.equal(run.state.pins,3);
    const log=run.events.map(e=>e.type);assert.equal(log.filter(t=>t==='post').length,1);
    if(!easy)assert.ok(log.includes('stitch'));
  }
});
test('delivery is not granted just for reaching a door with incomplete mail',()=>{
  const l=R.get(0),s=F.start(l,{safe:l.pads.length-1,mail:5});inputs(s,70,{dx:1});assert.ok(!s.atPost&&s.need);
  assert.equal(typeof F.findMail,'function');F.findMail(s);assert.equal(s.safe,l.scraps[1]);inputs(s,9,{dx:1});assert.equal(s.mail,7);
});
test('seventeen complete deliveries: full launch grid, no repeats or orphaned destinations',()=>{
  const defs=R.routes;assert.equal(defs.length,17);assert.equal(new Set(defs.map(o=>o.name)).size,defs.length);
  for(const [id,r] of defs.entries()){
    const l=R.get(id);assert.equal(l.chapter,Math.floor(id/4));assert.ok(l.pads.length>=8&&l.end>2600);
    assert.ok(l.ask.length>30&&l.reply.length>30);
    assert.equal(new Set(l.scraps).size,3);assert.equal(l.items.length,5);
    assert.ok(l.pads[l.high].y>=247);assert.ok(l.pads[l.below+1].gap>96);
    for(const k of [...l.scraps,l.high,l.below])assert.notEqual(l.pads[k].kind,'ferry');
    for(const p of l.pads)if(p.kind==='loom')assert.equal(p.y,l.pads[p.i+1].y);
  }
});
test('two orders open after the wharf; both inland and sea are needed to reach the last mailbox',()=>{
  const cleared=new Set(),can=i=>R.open(i,j=>cleared.has(j),0);
  assert.equal(typeof R.open,'function');assert.ok(can(0)&&!can(1));cleared.add(0);assert.ok(can(2)&&can(1));
  cleared.add(2);assert.ok(!can(3));cleared.add(1);assert.ok(can(3));cleared.add(3);
  assert.ok(can(8)&&can(4)&&!can(12));for(let i=8;i<12;i++)cleared.add(i);assert.ok(!can(12));
  for(let i=4;i<8;i++)cleared.add(i);assert.ok(can(12));
  for(let i=12;i<=15;i++){assert.ok(can(i));cleared.add(i)}
  assert.ok(!can(16));assert.ok(R.open(16,i=>cleared.has(i),12));
});
test('every route can be completed on both wing settings with all optional pins',()=>{
 const errors=[],totals=[];
 for(const easy of [false,true]){
  let ticks=0;
  for(const id of R.routes.keys())try{
    const run=pilot(id,easy);ticks+=run.t;
    assert.equal(run.state.mail,7);assert.equal(run.state.pins,3);assert.equal(run.events.filter(e=>e.type==='cloud').length,1);
    if(R.routes[id].layout.some(a=>a[3]==='loom'))assert.ok(run.state.band);
  }catch(e){errors.push([id,e.message])}
  totals.push(ticks);
 }
 assert.deepEqual(errors,[]);console.log('route-only ticks, both wings',totals);
});
