const test=require('node:test'),assert=require('node:assert/strict');
const F=require('../src/flight'),R=require('../src/routes'),Guide=require('../src/guide');
// The gold line is a promise the whole way across, even with a moving boat.
function traverse(l,i,lead,phase,pause){
 const p=l.pads[i],q=l.pads[i+1];const s=F.start(l,{safe:i});
 for(let k=0;k<phase;k++)F.step(s,{});
 for(let n=0;n<145&&s.x<F.left(s,p)+p.w-lead;n++)F.step(s,{dx:1});
 if(!Guide.onEdge(s))return null;
 if(pause)for(let k=0;k<20;k++)F.step(s,{});
 for(let k=0;k<190&&s.safe===i&&!s.low;k++){
   const flying=s.x<q.x+q.w*.5;
   F.step(s,{hop:k===0,hold:flying,dx:flying?1:0});
 }
 if(s.safe!==i+1||s.low)return {i,lead,phase,kind:p.kind,to:q.kind,x:Math.round(s.x),y:Math.round(s.y),target:q.x};
 return true;
}
test('holding Hop at either end of each visible takeoff stripe reaches the next island',()=>{
 let cases=0;const misses=[],counts={};
 for(const [id] of R.routes.entries()){
   const l=R.get(id);
   for(const [i,p] of l.pads.entries()){
     const q=l.pads[i+1];if(!q||p.kind==='loom'||p.kind==='sod'&&q.gap>=300)continue;
     const ferry=p.kind==='ferry'||q.kind==='ferry';
     for(let t=0;t<(ferry?240:1);t+=ferry?6:1)for(const pause of [true,false])for(const lead of [4,14,32,50,62,70,72]){
       const result=traverse(l,i,lead,t,pause);if(result===null)continue;cases++;
       if(result!==true){const k=`${id} ${i} ${p.kind}→${q.kind}`;counts[k]=(counts[k]||0)+1;if(misses.length<8)misses.push({id,pause,...result})}
     }
   }
 }
 console.log('Gold takeoffs checked',cases,JSON.stringify(counts));assert.ok(cases>4200);assert.deepEqual(misses,[]);
});