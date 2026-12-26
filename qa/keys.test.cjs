const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const K=fs.existsSync('src/keys.js')?require('../src/keys'):null;
test('remapping never strands a move or steals browser shortcuts',()=>{
 assert.ok(K?.defaults,'no configurable controls');const m=K.defaults();assert.equal(K.lookup(m,'KeyA'),'left');
 assert.equal(K.lookup(m,'KeyD'),'right');assert.equal(K.lookup(m,'KeyJ'),'hop');assert.equal(K.lookup(m,'KeyX'),'sew');
 assert.ok(K.assign(m,'hop','KeyD'));assert.equal(K.lookup(m,'KeyD'),'hop');assert.equal(K.lookup(m,'ArrowRight'),'right');
 assert.ok(K.assign(m,'right','KeyD'));assert.equal(K.lookup(m,'ArrowRight'),'hop');
 for(const s of ['Escape','MetaLeft','ShiftRight','F1','AltLeft','<script>','ControlLeft','Tab','Enter'])assert.equal(K.assign(m,'sew',s),false);
 for(let i=0;i<4096;i++){
    K.assign(m,Object.keys(m)[i%4],'Key'+String.fromCharCode(65+(19*i)%26));
    assert.ok(K.valid(m));for(const [act,key] of Object.entries(m))assert.equal(K.lookup(m,key),act);
 }
 assert.ok(!K.valid({...m,talk:'KeyH'}));assert.ok(!K.valid({...m,sew:m.hop}));
});
