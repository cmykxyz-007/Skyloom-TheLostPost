const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const L=fs.existsSync('src/letters.js')?require('../src/letters'):null;
const R=require('../src/routes');
const ids=R.routes.flatMap(l=>[l.mid,l.puzzle]).filter(Boolean);
test('chimes preserve a correct prefix after a mistake, and call for two different echoes',()=>{
 assert.equal(typeof L?.create,'function','no folded letters');
 const q=L.create('bell0'),i=q.rounds[0][0];assert.ok(!L.won(q));assert.ok(!L.tap(q,(i+1)%4));
 assert.equal(L.hint(q),i);assert.ok(L.tap(q,i));const k=L.hint(q);L.tap(q,(k+1)%4);assert.equal(L.hint(q),k);
 for(const a of q.rounds[0].slice(1))L.tap(q,a);assert.ok(!L.won(q));
 for(const a of q.rounds[1])L.tap(q,a);assert.ok(L.won(q));
});
test('rotating a tile changes the thread and every circuit connects left to right',()=>{
  for(const id of ids.filter(i=>i.startsWith('wire'))){
    const q=L.create(id);assert.ok(q.n>=3);assert.ok(!L.won(q));
    let turns=0;
    while(!L.won(q)&&turns++<85){const k=L.hint(q),old=L.mask(q,k);assert.ok(L.tap(q,k));assert.notEqual(L.mask(q,k),old)}
    assert.ok(L.won(q),id);assert.ok(L.power(q).has(q.path.at(-1)));assert.equal(L.hint(q),null);
  }
});
test('a star chain cannot repeat or jump diagonally and helps back out of a wrong turn',()=>{
  const q=L.create('stars0');assert.ok(q.path?.length);assert.ok(!L.tap(q,q.path[1]));
  assert.ok(L.tap(q,q.path[0]));assert.ok(!L.tap(q,q.path[0]));assert.ok(!L.tap(q,q.path.at(-1)));
  assert.ok(L.undo(q));assert.deepEqual(q.data,[]);
});
test('a flower flips its four neighbours; repeating the move restores the board',()=>{
  const q=L.create('patch0');assert.equal(q.n,3);const snapshot=q.data.slice();
  assert.ok(L.tap(q,4));assert.deepEqual(q.data.map((v,i)=>v^snapshot[i]),[0,1,0,1,1,1,0,1,0]);
  assert.ok(L.tap(q,4));assert.deepEqual(q.data,snapshot);
});
test('all boards are winnable, serializable and recoverable after wrong guesses',()=>{
 assert.equal(ids.length,28);assert.equal(new Set(ids).size,28);
 for(const id of ids)for(let k=0;k<10;k++){
  const q=L.create(id);assert.ok(!L.won(q),id);assert.throws(()=>L.create(id,[999]));
  if(k>0)for(let i=0;i<q.n*q.n*3&&!L.won(q);i++)L.tap(q,(i*7+k*13)% (q.n*q.n));
  let count=0;
  while(!L.won(q)&&count++<105){
    const other=L.create(id,JSON.parse(JSON.stringify(q.data)));const i=L.hint(other);
    assert.ok(i===-1?L.undo(q):L.tap(q,i),id+' is stuck at '+q.data+' suggested '+i);
  }
  assert.ok(L.won(q),id);assert.equal(L.tap(q,0),false);
 }
});
