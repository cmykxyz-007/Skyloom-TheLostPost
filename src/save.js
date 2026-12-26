const P=require('./post'),R=require('./routes'),W=require('./loom'),L=require('./letters'),K=require('./keys');
const limit=32768;
function fresh(still=false){return {version:2,book:P.blank(),works:W.fresh(),options:{easy:false,still,music:true,fx:true,coat:0,buddy:0,keys:K.defaults(),buttons:[0,2]}}}
function need(v){if(!v)throw Error('This is not an intact Skyloom save.')}
function fields(o,s){
 const keys=s.split(' ');need(o&&typeof o==='object'&&!Array.isArray(o)&&keys.length===Object.keys(o).length&&keys.every(k=>Object.hasOwn(o,k)));
}
function list(a,n){need(Array.isArray(a)&&a.length===n)}
function num(v,max,min=0){need(Number.isSafeInteger(v)&&v>=min&&v<=max)}
function check(d){
 fields(d,'version book works options');need(d.version===2);const b=d.book,o=d.options,n=R.routes.length;
 fields(o,'easy still music fx coat buddy keys buttons');num(o.buddy,3);num(o.coat,7);need(K.valid(o.keys));list(o.buttons,2);
 need(o.buttons[0]!==o.buttons[1]&&o.buttons.every(x=>[0,2,3,4,5].includes(x)));
 for(const k of ['easy','still','music','fx'])need(typeof o[k]==='boolean');
 list(d.works,W.slots.length);for(const w of d.works){fields(w,'sky tiles');need(W.valid(w))}
 fields(b,'last stamps runs');num(b.last,n-1,-1);list(b.stamps,n);list(b.runs,n);need(b.last===-1||b.runs[b.last]);
 if(o.buddy)need(b.stamps[o.buddy*4-1]?.done===true);
 b.stamps.forEach(st=>{fields(st,'done pins band');num(st.pins,3);num(st.band,2);need(typeof st.done==='boolean')});
 for(const [i,l] of R.routes.entries()){
   const run=b.runs[i],st=b.stamps[i],last=l.layout.length-1,loom=l.layout.some(p=>p[3]==='loom');
   if(run||st.done||st.pins)need(P.allowed(b,i));
   need(!st.band||(st.done&&loom));
   if(run===null)continue;
   fields(run,'id mail pins safe band mid final folded');need(run.id===i);
   num(run.safe,last);num(run.mail,7);num(run.pins,3);num(run.band,2);
   need(run.pins===st.pins&&(!run.band||loom));
   need(typeof run.mid==='boolean'&&typeof run.final==='boolean'&&(!run.mid||l.mid)&&(!run.final||l.puzzle));
   if(run.final){need(run.folded===null&&run.mail===7&&run.safe===last&&(!l.mid||run.mid))}
   if(run.folded!==null){
     fields(run.folded,'key data');const {key,data}=run.folded;
     need(typeof key==='string'&&key===(!run.mid&&l.mid?l.mid:l.puzzle));
     need(key===l.mid||(run.safe===last&&run.mail===7));need(!L.won(L.create(key,data)));
   }
 }
 return d;
}
function decode(text){
 need(typeof text==='string'&&text.length<=limit);
 const data=JSON.parse(text);
 // The original V2 player had two mailbags but no partner field. Upgrade in
 // memory only; never write on open or normalize damaged fields by guessing.
 if(data?.version===2&&data.options&&typeof data.options==='object'&&!Object.hasOwn(data.options,'buddy'))data.options.buddy=0;
 return check(data);
}
function encode(data){const text=JSON.stringify(check(data));need(text.length<=limit);return text}
// Local to this edition and mailbag. Compare the last in-memory version *per area*;
// a stale settings tab must never silently undo an island built in another tab.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function open(getStorage,still,edition='plain',bag=1){
 const key='skyloom.post.v2.'+edition+'.'+bag,undo=key+'.beforeRestore';
 let data=fresh(still),storage,problem='',last,memoryUndo=null;
 try{storage=getStorage();last=storage.getItem(key)}catch{problem='blocked'}
 if(last!=null){try{data=decode(last)}catch{problem='damaged'}}
 let before=decode(encode(data));
 function write(){
   if(problem)return false;
   const text=encode(data);
   try{
     const raw=storage.getItem(key);
     let saved;
     if(raw===null&&last!=null){problem='conflict';return false}
     try{saved=raw===null?decode(encode(before)):decode(raw)}catch{problem='damaged';return false}
     function merge(target,old,local,k){
       if(same(old[k],local[k]))return;
       if(!same(old[k],target[k])&&!same(local[k],target[k])){problem='conflict';return}
       target[k]=local[k];
     }
     merge(saved,before,data,'book');
     for(let i=0;i<data.works.length;i++)merge(saved.works,before.works,data.works,i);
     for(const k of Object.keys(data.options))merge(saved.options,before.options,data.options,k);
     if(problem)return false;
     const merged=encode(saved);storage.setItem(key,merged);
     if(storage.getItem(key)!==merged){problem='conflict';return false}
     last=merged;before=decode(text);return true;
   }catch{problem='blocked';return false}
 }
 // This is a separate, confirmed, tab-only import. Never try to repair a
 // damaged or conflicting mailbag by overwriting it on the player's behalf.
 function forThisTab(text){
   if(!problem)return false;
   const next=decode(text);memoryUndo=encode(data);data=next;return true;
 }
 function previous(){
   if(problem)return memoryUndo;
   try{const old=storage.getItem(undo);if(old){decode(old);return old}}catch{}return null;
 }
 function replace(text){
   const other=decode(text);
   if(problem)return false;
   try{
     const raw=storage.getItem(key);
     if(raw!==last){problem='conflict';return false}
     const old=raw??encode(data);decode(old);storage.setItem(undo,old);
     if(storage.getItem(undo)!==old)throw Error('no backup');
     const next=encode(other);storage.setItem(key,next);
     if(storage.getItem(key)!==next){problem='conflict';return false}
     last=next;data=other;before=decode(next);return true;
   }catch{problem='blocked';return false}
 }
 return {key,get problem(){return problem},get data(){return data},write,previous,replace,forThisTab};
}
module.exports={fresh,encode,decode,limit,open};