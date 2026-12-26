const test=require('node:test'),assert=require('node:assert/strict');
const F=require('../src/flight'),R=require('../src/routes');
function startAtLedge(id,i,x=46){
 const l=R.get(id),s=F.start(l,{safe:i});
 for(let tick=0;tick<180&&s.x<l.pads[i].x+l.pads[i].w-x;tick++)F.step(s,{dx:1});return s;
}
test('sewn step catches a held direction until the player makes a fresh choice',()=>{
 const s=startAtLedge(0,4,36);
 for(let t=0;t<55;t++)F.step(s,{dx:1,hop:t===0,hold:true});F.step(s,{dx:1,hold:true,sew:true});
 const x=s.x;
 for(let t=0;t<95;t++)F.step(s,{dx:1,hold:true});
 assert.equal(s.ground?.kind,'stitch',JSON.stringify({x,now:s.x,low:s.low}));assert.equal(s.x,x);
 // The next hop should work even if the direction never comes up.
 F.step(s,{dx:1});F.step(s,{dx:1,hold:true,hop:true});
 const q=s.level.pads[5];for(let i=0;i<168&&s.safe!==5;i++)F.step(s,{dx:s.x<q.x+65?1:0,hold:s.x<q.x+65});assert.equal(s.safe,5);
});
test('one tap after walking into open air can be rescued by a stitch and a pause',()=>{
 const s=startAtLedge(0,4,26);for(let i=0;i<16;i++)F.step(s,{dx:1});F.step(s,{dx:1,sew:true});
 assert.equal(s.ground.kind,'stitch');for(let t=0;t<40;t++)F.step(s,{dx:1});assert.equal(s.ground.kind,'stitch');
 F.step(s,{dx:0});const x=s.x;for(let i=0;i<12;i++)F.step(s,{dx:-1});assert.ok(s.x<x-20);
});
test('take the wide-gap advice literally, with early and late launches and either reading of hold',()=>{
 let cases=0;
 for(const [id] of R.routes.entries()){
  const l=R.get(id);
  for(const p of l.pads){
   const q=l.pads[p.i+1];if(!q||q.gap<300||p.kind!=='sod')continue;
   for(const away of [14,32,57,78])for(const wait of [14,80])for(const keep of [false,true]){
    const s=startAtLedge(id,p.i,away);
    F.step(s,{sew:true});assert.ok(s.armed,'need a planned stitch at '+id+'/'+p.i);
    for(let i=0;i<100&&!s.thread;i++)F.step(s,{dx:1,hold:true,hop:i===0});
    assert.equal(s.ground?.kind,'stitch');assert.equal(s.armed,false);
    for(let i=0;i<wait;i++)F.step(s,{dx:1,hold:keep});
    F.step(s,{dx:1});const at=s.x;assert.equal(s.ground?.kind,'stitch');
    for(let i=0;i<120&&s.safe===p.i;i++){
     const moving=s.x<q.x+q.w*.45;F.step(s,{dx:moving?1:0,hold:moving,hop:i===0});
    }
    assert.equal(s.safe,p.i+1,JSON.stringify({id,x:s.x,at,away,wait,keep}));
    assert.ok(!s.events.some(e=>e.type==='cloud'));cases++;
   }
  }
 }
 assert.ok(cases>=160);console.log('successful planned stitch variations',cases);
});
