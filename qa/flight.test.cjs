const test = require('node:test');
const assert = require('node:assert/strict');
const fs=require('node:fs');
const flight=fs.existsSync('src/flight.js') ? require('../src/flight.js') : null;
function ground(x=0,y=355,w=280,kind='sod'){return {x,y,w,kind}}
function visit(pads=[ground(),ground(442,355,320)],easy=false){
  return flight.start({pads,items:[],fans:[],end:760},null,easy);
}
function run(s,n,dx=0,hold=false){for(let i=0;i<n;i++)flight.step(s,{dx,hold})}
function leap(s,n=75,dx=1,hold=true){flight.step(s,{dx,hop:true,hold});run(s,n-1,dx,hold)}
test('a held Hop crosses to the far bank, a tap reaches the playable Undersky',()=>{
  assert.equal(typeof flight?.step,'function','Need the independent flight simulation');
  const a=visit(), b=visit();
  for(const s of [a,b]){ assert.ok(s.ground); run(s,39,1); assert.ok(s.x>210&&s.x<268); leap(s,84,1,s===a); }
  assert.equal(a.ground, a.level.pads[1]);assert.equal(a.low,false);
  assert.equal(b.low,true);const x=b.x;run(b,6,-1);assert.ok(b.x<x);
  flight.step(b,{hop:true,hold:true});assert.equal(b.low,false);assert.equal(b.ground,b.level.pads[0]);
});
test('a stitch catches you in the gap, is solid, and refills on a real bank',()=>{
  const a=visit([ground(), ground(655,355,345)]);a.level.end=1000;
  run(a,39,1);leap(a,49);flight.step(a,{sew:true});
  assert.equal(a.ground?.kind,'stitch');assert.equal(a.spool,0);
  const position=a.x;run(a,12);assert.ok(Math.abs(a.x-position)<5);
  leap(a,18);flight.step(a,{dx:1,hold:true,sew:true});assert.equal(a.ground,null);
  run(a,91,1,true);assert.equal(a.ground,a.level.pads[1]);assert.equal(a.spool,1);
  assert.equal(a.events.filter(e=>e.type==='stitch').length,1);
});
test('edge grace and breeze assist give the courier time to react',()=>{
  const a=visit();while(a.ground&&a.t<80)run(a,1,1);run(a,5,1);leap(a,90);assert.equal(a.ground,a.level.pads[1]);
  const b=visit([ground(),ground(630,215,290)],true);b.level.end=920;
  run(b,39,1);leap(b,120);run(b,65);assert.equal(b.ground,b.level.pads[1]);
  assert.ok(!b.events.some(e=>e.type==='cloud'));
});
test('the bloom launcher clears a high shelf, a plain hop does not',()=>{
  const runKind=kind=>{const s=visit([ground(0,400,280,kind),ground(391,222,320)]);run(s,39,1);leap(s,53);run(s,70);return s};
  const a=runKind('spring'), b=runKind('sod');assert.equal(a.safe,1);assert.equal(b.safe,0);
  assert.ok(a.events.some(e=>e.type==='spring'));
});
test('catching a thermal carries the courier above a high cliff',()=>{
  const s=visit([ground(0,404,280),ground(489,203,330)]);s.level.fans=[{from:300,to:469}];
  run(s,39,1);leap(s,96);run(s,51);assert.equal(s.safe,1);assert.ok(s.events.some(e=>e.type==='wind'));
});
test('a ferry carries a motionless passenger without drift or false falls',()=>{
  const s=visit([ground(0,352,256,'ferry')]);const start=s.x;run(s,58);assert.ok(Math.abs(s.x-start)>20);run(s,182);
  assert.ok(Math.abs(s.x-start)<.001);assert.equal(s.low,false);
});
test('a loom turns a choice into a real bridge, with both weaves preserved on reload',()=>{
  for(const band of [1,2]){
    const pads=[ground(0,362,280,'loom'),ground(783,362,310)];const s=visit(pads);s.level.end=1093;
    for(let i=0;i<band;i++)flight.step(s,{sew:true});
    assert.equal(s.band,band);const next=flight.start(s.level,flight.record(s));
    run(next,190,1);assert.equal(next.safe,1);assert.equal(next.band,band);assert.equal(next.low,false);
  }
});
test('a woven step above the post office is not the destination doorstep',()=>{
 const s=visit([ground(),ground(442,355,320)]);s.level.door=513;s.mail=7;
 run(s,41,1);leap(s,63);flight.step(s,{sew:true});assert.equal(s.ground?.kind,'stitch');assert.ok(s.x>s.level.door-38);assert.equal(s.atPost,false);
 run(s,38,1);assert.ok(s.atPost);assert.equal(s.safe,1);
});
test('the three postkeepers bring different useful abilities, one at a time',()=>{
 const trials=[];
 for(let buddy=0;buddy<=3;buddy++){
   const l={pads:[ground(0,355,280),ground(800,355,300)],end:1100,fans:[],items:[
     {x:150,type:'scrap',y:242,bit:1},{x:175,type:'pin',y:202,bit:1}]};
   const s=flight.start(l,null,false,buddy);run(s,39,1);leap(s,43);flight.step(s,{sew:true});
   const saved=s.spool;leap(s,47);flight.step(s,{sew:true});trials.push([s.mail,s.pins,saved,s.ground?.kind==='stitch']);
 }
 assert.deepEqual(trials,[[0,0,0,false],[1,0,0,false],[0,0,1,true],[0,1,0,false]]);
});
