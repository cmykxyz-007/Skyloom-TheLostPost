// Four kinds of physical postmark. Only small integer arrays ever cross the save boundary.
const echoes=[['021','0312'],['3102','20113'],['0112','31203','12320'],['3021','12033','213021'],
 ['3110','23301','202113'],['33201','011232','3120023'],['12032','313200','0211203']];
const names={bell:'Bellflowers',wire:'Silk circuit',patch:'Pocket garden',stars:'Star stitch'};
const instructions={bell:'Ring the bells in the order shown. Peek as often as you like.',
 wire:'Turn the tiles to carry one golden thread from the spool on the left to the letter on the right.',
 patch:'Fill the garden with flowers. A tap flips one square and the squares beside it, not the corners.',
 stars:'Start at the gold star. Touch every star once, moving up, down or sideways. End at the heart.'};
const circuits=[
 [3,[3,4,1,2]], [3,[0,3,6,7,4,5]], [4,[8,9,5,1,2,6,10,11]],
 [4,[4,0,1,5,9,13,14,10,6,7]], [4,[12,8,9,5,4,0,1,2,6,10,11,15]],
 [5,[5,6,1,2,3,8,7,12,11,10,15,16,17,22,23,18,13,14]],
 [5,[10,5,0,1,6,11,16,15,20,21,22,23,18,17,12,7,2,3,8,13,14]]
];
function adjacent(n,k,j){return Math.abs(k%n-j%n)+Math.abs(Math.floor(k/n)-Math.floor(j/n))===1}
function direction(n,k,j){return j===k-n?1:j===k+1?2:j===k+n?4:8}
function mask(q,k){const t=q.data[k],v=q.target[k];return ((v<<t)|(v>>(4-t)))&15}
function power(q){
 const set=new Set(),start=q.path[0],n=q.n;
 if(mask(q,start)&8)set.add(start);
 for(const k of set)for(const j of [k-1,k+1,k-n,k+n]){
   if(j<0||j>=n*n||!adjacent(n,k,j)||set.has(j))continue;
   if((mask(q,k)&direction(n,k,j))&&(mask(q,j)&direction(n,j,k)))set.add(j);
 }
 return set;
}
const trails=[
 [3,[6,3,0,1,4,5,8]], [4,[0,1,5,4,8,9,10,6,7,11,15]],
 [4,[3,7,6,2,1,5,4,8,12,13,9,10,14,15]], [4,[12,8,4,0,1,2,3,7,6,5,9,13,14,10,11,15]],
 [5,[0,5,10,11,16,21,22,17,12,7,6,1,2,3,8,13,14,19,24]],
 [5,[2,1,6,5,10,15,16,11,12,17,22,23,18,13,8,3,4,9,14,19,24]],
 [5,[20,21,16,15,10,5,0,1,6,11,12,7,2,3,8,9,14,13,18,17,22,23,24,19]]
];
const gardens=[[3,[0,8]],[3,[0,2,4,7]],[4,[1,7,8,14]],[4,[5,11,2,8,12]],
 [4,[0,14,6,4,12,2,9]],[5,[0,21,16,4,8,13,17,2,6]],[5,[3,11,23,5,12,17,19,22,4,8,0,10]]];
function plant(a,n,i){
 for(const j of [i,i-1,i+1,i-n,i+n])if(j>=0&&j<n*n&&(j===i||adjacent(n,i,j)))a[j]^=1;
}
// Try the possible first rows. Then only the square below a bare spot can fix it.
function seeds(q){
 const n=q.n;let best;
 for(let row=0;row<1<<n;row++){
   const a=q.data.slice(),steps=[];
   for(let i=0;i<n*n;i++)if(i<n ? (row>>i)&1 : !a[i-n]){plant(a,n,i);steps.push(i)}
   if(a.every(Boolean)&&(!best||steps.length<best.length))best=steps;
 }
 return best;
}
function starLegal(q,path,i){
 if(!path.length)return i===q.path[0];
 if(!q.path.includes(i)||path.includes(i)||!adjacent(q.n,path.at(-1),i))return false;
 return i!==q.path.at(-1)||path.length===q.path.length-1;
}
function undo(q){if(q.kind!=='stars'||!q.data.length||won(q))return false;q.data.pop();return true}
function create(id,data){
 const m=/^(bell|wire|patch|stars)([0-6])$/.exec(id);if(!m)throw Error('No such postmark');
 const kind=m[1],index=+m[2],q={kind,id,index,title:names[kind],how:instructions[kind],data:[]};
 if(kind==='bell'){
   q.n=4;q.rounds=echoes[index].map(s=>Array.from(s,Number));q.data=[0,0];
 }
 if(kind==='wire'){
   [q.n,q.path]=circuits[index];const {n,path}=q;
   q.target=Array.from({length:n*n},(_,i)=>{
     const k=path.indexOf(i);
     if(k<0)return (i+index)%3?3:5;
     return (k===0?8:direction(n,i,path[k-1]))|(k===path.length-1?2:direction(n,i,path[k+1]));
   });
   q.data=q.target.map((_,i)=>{
     const pos=path.indexOf(i);if(pos===0)return 3;
     if(index===0&&pos>=0)return pos%2?0:3;
     return (i*7+index*3+Math.floor(i/n)*2)%4;
   });
 }
 if(kind==='stars')[q.n,q.path]=trails[index];
 if(kind==='patch'){
   const [n,start]=gardens[index];q.n=n;q.data=Array(n*n).fill(1);
   for(const i of start)plant(q.data,n,i);
 }
 if(data!==undefined){if(!valid(q,data))throw Error('Damaged letter');q.data=[...data]}
 return q;
}
function valid(q,a){
 if(!Array.isArray(a)||!a.every(Number.isSafeInteger))return false;
 if(q.kind==='patch')return a.length===q.n*q.n&&a.every(x=>x===0||x===1)&&!!seeds({...q,data:a});
 if(q.kind==='stars')return a.length<=q.path.length&&a.every((i,k)=>starLegal(q,a.slice(0,k),i));
 if(q.kind==='wire')return a.length===q.n*q.n&&a.every(v=>v>=0&&v<4);
 if(q.kind==='bell')return a.length===2&&a[0]>=0&&a[0]<=q.rounds.length&&a[1]>=0&&(a[0]===q.rounds.length?a[1]===0:a[1]<q.rounds[a[0]].length);
 return false;
}
function won(q){
 if(q.kind==='stars')return q.data.length===q.path.length;
 if(q.kind==='patch')return q.data.every(Boolean);
 if(q.kind==='wire'){const end=q.path.at(-1);return !!(mask(q,end)&2)&&power(q).has(end)}
 if(q.kind==='bell')return q.data[0]===q.rounds.length;
 return false;
}
function tap(q,i){
 if(won(q)||!Number.isInteger(i)||i<0||i>=(q.kind==='bell'?4:q.n*q.n))return false;
 const a=q.data;
 if(q.kind==='stars'){if(!starLegal(q,a,i))return false;a.push(i);return true}
 if(q.kind==='patch'){plant(a,q.n,i);return true}
 if(q.kind==='wire'){a[i]=(a[i]+1)%4;return true}
 if(q.kind==='bell'){
   if(q.rounds[a[0]][a[1]]!==i)return false;
   if(++a[1]===q.rounds[a[0]].length){a[0]++;a[1]=0}
   return true;
 }
 return false;
}
function hint(q){
 if(won(q))return null;
 if(q.kind==='stars')return q.data.every((v,i)=>q.path[i]===v)?q.path[q.data.length]:-1;
 if(q.kind==='patch')return seeds(q)[0];
 if(q.kind==='wire')return q.path.find(i=>mask(q,i)!==q.target[i]);
 if(q.kind==='bell')return q.rounds[q.data[0]][q.data[1]];
}
module.exports={create,tap,won,hint,mask,power,undo,adjacent};