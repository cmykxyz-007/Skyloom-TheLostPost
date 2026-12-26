const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const R=require('../src/routes'),L=require('../src/letters');
const P=fs.existsSync('src/post.js')?require('../src/post'):null;
const {pilot}=require('./pilot.cjs');
function solve(q){let n=0;while(!L.won(q)&&++n<100)L.tap(q,L.hint(q));assert.ok(L.won(q));return q}
test('bank mail and pins during flight; nothing locked can be opened; do not award until at the mailbox',()=>{
 assert.equal(typeof P?.blank,'function','Need the post ledger');const b=P.blank();assert.ok(P.allowed(b,0));assert.ok(!P.allowed(b,1));
 let job=P.begin(b,0);assert.throws(()=>P.begin(b,1));assert.equal(P.deliver(b,job),false);
 P.land(b,job,{safe:2,mail:3,pins:2,band:0});job=P.begin(b,0);assert.equal(job.safe,2);assert.equal(job.mail,3);assert.equal(P.pins(b),1);
 P.land(b,job,pilot(0).state);assert.equal(P.deliver(b,job),true);assert.equal(P.total(b),1);assert.equal(P.pins(b),2);
 const again=P.begin(b,0);assert.equal(again.mail,0);assert.equal(again.pins,3);assert.equal(P.total(b),1);
 assert.equal(P.deliver(b,again),false);assert.equal(P.total(b),1);assert.ok(P.allowed(b,1)&&P.allowed(b,2));
});
test('a mid-flight puzzle survives a restart and an unsolved final never earns a stamp',()=>{
 let b=P.blank();
 for(const id of [0,2,1,3,8,9,10,11,4,6,5,7,12,14,13,15,16]){
  let job=P.begin(b,id),l=R.get(id);P.land(b,job,pilot(id).state);
  if(l.puzzle){
   assert.equal(P.deliver(b,job),false);
   for(const key of [l.mid,l.puzzle].filter(Boolean)){
    assert.equal(P.due(job,true),key);
    const q=P.fold(job,key);L.tap(q,L.hint(q));P.mark(job,q);
    b=JSON.parse(JSON.stringify(b));job=P.begin(b,id);const reopened=P.fold(job,key);assert.deepEqual(reopened.data,q.data);
    solve(reopened);assert.ok(P.mark(job,reopened));
   }
  }
  assert.ok(P.deliver(b,job));assert.ok(!P.deliver(b,job));
 }
 assert.equal(P.total(b),17);assert.equal(P.pins(b),34);
});
test('after a reload the chart goes where the player still has post, not invariably back to chapter one',()=>{
 const b=P.blank();assert.equal(typeof P.landing,'function');assert.equal(P.landing(b),0);
 for(const id of [0,1,2,3])b.stamps[id].done=true;assert.equal(P.landing(b),1);
 for(const id of [4,5,6,7])b.stamps[id].done=true;assert.equal(P.landing(b),2);
 for(const id of [8,9,10,11])b.stamps[id].done=true;assert.equal(P.landing(b),3);
 for(const id of [12,13,14,15])b.stamps[id].done=true;assert.equal(P.landing(b),3);
 for(const st of b.stamps)st.pins=3;assert.equal(P.landing(b),4);b.stamps[16].done=true;assert.equal(P.landing(b),4);
 P.begin(b,5);assert.equal(P.landing(b),1);
});
