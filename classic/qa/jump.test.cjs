const assert=require('node:assert/strict'),create=require('../src/flight.js'),board=require('./board.cjs');
const cases=[];
for(let fire=154;fire<208;fire++){
 const g=create(board);g.accept();for(let i=0;i<335;i++)g.tick(-1,0,i===fire);
 const outcome=g.state().last==='Pip'&&!g.state().lower,expected=fire>=155&&fire<=199;
 if(outcome!==expected)cases.push({fire,outcome,expected});
}
assert.deepEqual(cases,[],'Grant an entire runway and a five-tick grace period, not a nearly perfect timing window');console.log('PASS: takeoff sweep 154..207, including early, last supported, five late ticks, and fall beyond grace.');
