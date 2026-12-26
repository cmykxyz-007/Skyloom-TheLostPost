const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const Save=fs.existsSync('src/save.js')?require('../src/save'):null;
const P=require('../src/post'),R=require('../src/routes'),L=require('../src/letters');
const {pilot}=require('./pilot.cjs');
function store(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}}
test('round trip positions, letters, pins and creations without private data',()=>{
 assert.equal(typeof Save?.fresh,'function','No portable save');
 const data=Save.fresh();const b=data.book;
 const job=P.begin(b,0);P.land(b,job,pilot(0).state);assert.ok(P.deliver(b,job));
 const j=P.begin(b,2);P.land(b,j,pilot(2).state);const q=P.fold(j,'wire0');L.tap(q,L.hint(q));P.mark(j,q);
 data.works[1].tiles[7]=7;
 const raw=Save.encode(data);assert.deepEqual(Save.decode(raw),data);assert.ok(raw.length<16000);assert.ok(!/name|recipient|user|cookie|\/Users/.test(raw));
 const bad=change=>{const fake=structuredClone(data);change(fake);assert.throws(()=>Save.decode(JSON.stringify(fake)))};
 bad(f=>f.book.last=99);bad(f=>f.book.runs[2].safe=-1);bad(f=>f.book.stamps[0].pins=10);bad(f=>f.book.stamps[9].done=true);
 bad(f=>f.book.runs[2].folded.key='other');bad(f=>f.works[0].tiles.push(1));bad(f=>f.works[0].tiles[0]='<img>');bad(f=>f.extra='garbage');
 assert.throws(()=>Save.decode('a'.repeat(35000)));assert.throws(()=>Save.decode('{"__proto__":{}}'));
});
test('two tabs: a later option change cannot roll back a delivery or island',()=>{
 assert.equal(typeof Save.open,'function');const x=store(),p=Save.open(()=>x,false),q=Save.open(()=>x,false);
 const j=P.begin(p.data.book,0);P.land(p.data.book,j,pilot(0).state);P.deliver(p.data.book,j);p.data.works[0].tiles[8]=3;
 assert.ok(p.write());q.data.options.easy=true;assert.ok(q.write());
 const r=Save.open(()=>x,false);assert.equal(P.total(r.data.book),1);assert.equal(r.data.works[0].tiles[8],3);assert.ok(r.data.options.easy);
 q.data.works[0].tiles[8]=5;assert.equal(q.write(),false);assert.equal(q.problem,'conflict');
 assert.equal(Save.open(()=>x,false).data.works[0].tiles[8],3);
});
test('denied storage, invalid saves and disk-full failures preserve other bytes',()=>{
 assert.equal(typeof Save.open,'function');const a=Save.open(()=>{throw Error('denied')},true);assert.ok(a.data.options.still);assert.equal(a.write(),false);
 const x=store(),s=Save.open(()=>x,false);x.setItem(s.key,'not intact');const k=Save.open(()=>x,false);assert.equal(k.problem,'damaged');
 k.data.options.fx=false;assert.equal(k.write(),false);assert.equal(x.getItem(k.key),'not intact');
 const z=store(),p=Save.open(()=>z,false);p.data.options.music=false;assert.ok(p.write());const raw=z.getItem(p.key);
 z.setItem=()=>{throw Error('quota')};p.data.options.easy=true;assert.equal(p.write(),false);assert.ok(p.problem);assert.equal(z.getItem(p.key),raw);
});
test('explicit import keeps an undo copy and malformed imports do not write',()=>{
 const z=store(),p=Save.open(()=>z,false);const old=Save.encode(p.data),v=Save.fresh();v.works[0].tiles[6]=3;
 assert.ok(p.replace(Save.encode(v)));const again=Save.open(()=>z,false);assert.equal(again.data.works[0].tiles[6],3);
 assert.throws(()=>again.replace('bad'));assert.equal(z.getItem(p.key),Save.encode(v));assert.equal(again.previous(),old);
 assert.ok(again.replace(again.previous()));assert.equal(z.getItem(p.key),old);
});
test('a companion cannot be equipped before its stamp has been earned',()=>{
 const a=Save.fresh();assert.equal(a.options.buddy,0);a.options.buddy=1;assert.throws(()=>Save.encode(a));
 for(let i=0;i<4;i++)a.book.stamps[i].done=true;
 assert.equal(Save.decode(Save.encode(a)).options.buddy,1);
});
test('older two-bag saves without partners retain their progress; edits do not touch the stored copy until the player plays',()=>{
 const db=store(),p=Save.open(()=>db,false);const data=p.data;
 const j=P.begin(data.book,0);P.land(data.book,j,pilot(0).state);P.deliver(data.book,j);data.works[1].tiles[6]=14;delete data.options.buddy;
 const raw=JSON.stringify(data);db.setItem(p.key,raw);const s=Save.open(()=>db,false);assert.equal(s.problem,'');assert.equal(s.data.options.buddy,0);
 assert.equal(s.data.works[1].tiles[6],14);assert.equal(P.total(s.data.book),1);assert.equal(db.getItem(p.key),raw);
 s.data.options.fx=false;assert.ok(s.write());assert.equal(Save.decode(db.getItem(p.key)).options.fx,false);
});

test('without storage, a confirmed file can fly for one session and be undone without touching disk',()=>{
 const initial=Save.fresh();initial.options.easy=true;initial.works[2].tiles[6]=9;const text=Save.encode(initial);
 const z=store();const good=Save.open(()=>z,false);assert.equal(good.forThisTab(text),false);
 for(const issue of ['blocked','damaged','conflict']){
   const db=store();const key=good.key;
   if(issue==='damaged')db.setItem(key,'broken');
   const p=Save.open(()=>{if(issue==='blocked')throw Error('denied');return db},false);
   if(issue==='conflict'){
     const other=Save.fresh();other.options.coat=2;db.setItem(key,Save.encode(other));p.data.options.coat=3;assert.equal(p.write(),false);
   }
   const disk=db.getItem(key),old=Save.encode(p.data);assert.equal(p.problem,issue);assert.equal(p.replace(text),false);
   assert.throws(()=>p.forThisTab('broken'));assert.equal(Save.encode(p.data),old);assert.equal(p.previous(),null);
   assert.ok(p.forThisTab(text));assert.equal(p.problem,issue);assert.equal(p.data.options.easy,true);
   assert.equal(p.data.works[2].tiles[6],9);assert.equal(p.write(),false);assert.equal(p.previous(),old);
   assert.ok(p.forThisTab(p.previous()));assert.equal(Save.encode(p.data),old);
   assert.equal(db.getItem(key),disk);assert.equal(db.getItem(key+'.beforeRestore'),null);
 }
});
