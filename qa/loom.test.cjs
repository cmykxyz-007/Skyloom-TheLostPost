const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const W=fs.existsSync('src/loom.js')?require('../src/loom'):null;
const F=require('../src/flight');
test('a stroke is one undo, redo is reversible, and changing islands preserves each design',()=>{
  assert.equal(typeof W?.editor,'function','Need a working island loom');
  const book=W.fresh(),e=W.editor(book);const first=JSON.stringify(book[0]);
  e.stroke([3,4,5],2);assert.equal(e.current().tiles[4],2);assert.equal(e.undo(),true);assert.equal(JSON.stringify(book[0]),first);
  assert.equal(e.redo(),true);assert.equal(book[0].tiles[4],2);
  e.choose(1);e.stroke([4],0);assert.equal(book[1].tiles[4],0);e.choose(0);assert.equal(e.current().tiles[4],2);
  assert.equal(e.undo(),true);assert.equal(JSON.stringify(e.current()),first);
});
test('any island can be erased and rebuilt as a real playable three-letter course',()=>{
 const book=W.fresh(),e=W.editor(book);assert.equal(typeof W.level,'function');
 for(const i of [0,1,2]){
   e.choose(i);assert.equal(W.level(e.current()).items.length,3);
   assert.ok(e.clear());assert.ok(!W.level(e.current()));
   const floor=(W.rows-1)*W.cols;e.stroke([floor+1,floor+6,floor+12],W.mail);
   assert.equal(e.stroke([floor+7],W.mail),false);assert.equal(e.stroke([333],2),false);
   const s=F.start(W.level(e.current()));for(let t=0;t<620&&!s.atPost;t++)F.step(s,{dx:1});
   assert.ok(s.atPost);assert.equal(s.mail,7);
   e.stroke([floor+4],8);const l=W.level(e.current());assert.equal(l.pads[1].kind,'spring');
   assert.ok(e.restore());assert.deepEqual(book[i],W.fresh()[i]);
 }
});
test('placing a tile in the flight path really changes where the player lands',()=>{
 const base=W.fresh(),e=W.editor(base);e.clear();e.stroke([10,25,27],W.mail);e.stroke([5*W.cols+2,5*W.cols+3],4);
 const s=F.start(W.level(e.current()));for(let t=0;t<100;t++)F.step(s,{dx:t<64?1:0,hop:t===20,hold:t>=20&&t<64});
 assert.notEqual(s.safe,0);assert.ok(s.y<s.level.pads[0].y);
});
test('a sealed course shares only terrain, never its mailbag, and can be kept reversibly',()=>{
 assert.equal(typeof W.seal,'function');const a=W.fresh(),b=W.fresh(),e=W.editor(a),f=W.editor(b);
 e.stroke([4,6,9],4);e.sky();const raw=W.seal({...e.current(),extra:'not for export'}),record=JSON.parse(raw);
 assert.deepEqual(Object.keys(record).sort(),['format','sky','tiles']);assert.ok(raw.length<512);
 assert.equal(record.format,'skyloom-island-1');assert.ok(!raw.includes('export'));
 const guest=W.unseal(raw);assert.deepEqual(guest,e.current());assert.ok(W.level(guest));
 const before=JSON.stringify(b);assert.ok(f.keep(guest));guest.tiles[9]=0;assert.deepEqual(f.current(),e.current());
 assert.ok(f.undo());assert.equal(JSON.stringify(b),before);assert.ok(f.redo());assert.deepEqual(f.current(),e.current());
 for(const fake of ['<script>', '1'.repeat(3000),'null',JSON.stringify({...record,sky:'1'}),JSON.stringify({...record,format:'different'}),JSON.stringify({...record,more:'not allowed'}),JSON.stringify({...record,tiles:record.tiles.slice(1)}),JSON.stringify({...record,tiles:record.tiles.map(v=>v===15?0:v)})])assert.throws(()=>W.unseal(fake));
 e.clear();assert.throws(()=>W.seal(e.current()));
});
