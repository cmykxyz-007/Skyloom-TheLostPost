// The home islands are separate from a delivery ledger. No editable text, code or links.
const cols=14,rows=7,count=cols*rows,mail=15;
const names=['Eraser','Meadow','Rose quilt','Sea silk','Buttercup','Grape jam','Window','Roof','Bellflower','Apple tree','Lantern','Daisy','Pool','Crescent','Crystal','Mail'];
const slots=['Garden','Harbor','Moonrise'];
function pattern(i){
 const tiles=Array(count).fill(0);
 const places=[
 [[14,1,6],[1,2,6],[1,3,6],[1,5,5],[1,6,5],[8,7,5],[9,0,6],[11,3,5],[2,9,4],[2,10,4],[2,11,4],[10,11,3],[6,12,6],[7,12,5],[15,2,5],[15,5,4],[15,9,3]],
 [[12,0,6],[12,1,6],[12,2,6],[12,7,6],[12,8,6],[12,9,6],[3,3,5],[3,4,5],[8,5,5],[4,6,3],[4,7,3],[4,8,3],[3,10,4],[3,11,4],[10,10,3],[6,12,6],[6,12,5],[7,12,4],[15,1,5],[15,7,2],[15,11,3]],
 [[13,11,0],[5,0,6],[5,1,6],[8,2,5],[14,1,5],[5,4,4],[5,5,4],[5,6,4],[14,6,3],[8,7,6],[4,9,3],[4,10,3],[4,11,3],[5,5,6],[5,12,6],[14,12,5],[15,2,4],[15,5,3],[15,10,2]]
 ];
 for(const [tile,x,y] of places[i])tiles[y*cols+x]=tile;
 return {sky:[0,2,3][i],tiles};
}
function fresh(){return slots.map((_,i)=>pattern(i))}
function valid(v){return !!v&&Number.isInteger(v.sky)&&v.sky>=0&&v.sky<5&&Array.isArray(v.tiles)&&v.tiles.length===count&&v.tiles.every(k=>Number.isInteger(k)&&k>=0&&k<names.length)&&letters(v)<=3}
const letters=v=>v.tiles.filter(n=>n===mail).length;
const copy=v=>({sky:v.sky,tiles:v.tiles.slice()});
// A route is a small, strict list of tile numbers, never executable level code.
const maxParcel=1024,format='skyloom-island-1';
function seal(v){
 if(!valid(v)||letters(v)!==3)throw Error('Place three letters first.');
 return JSON.stringify({format,...copy(v)});
}
function unseal(text){
 if(typeof text!=='string'||text.length>maxParcel)throw Error('Not an island file.');
 const data=JSON.parse(text);
 if(!data||data.format!==format||Object.keys(data).sort().join(',')!=='format,sky,tiles'||!valid(data)||letters(data)!==3)throw Error('Not an island file.');
 return copy(data);
}
function editor(book){
 let i=0;const past=slots.map(()=>[]),future=slots.map(()=>[]);
 const current=()=>book[i];
 function choose(n){if(Number.isInteger(n)&&n>=0&&n<slots.length)i=n}
 function set(v){
   if(!valid(v)||JSON.stringify(v)===JSON.stringify(current()))return false;
   past[i].push(current());if(past[i].length>64)past[i].shift();future[i]=[];book[i]=v;return true;
 }
 function stroke(cells,brush){
   const v=copy(current());
   if(!cells.length||cells.some(k=>!Number.isInteger(k)||k<0||k>=count))return false;
   for(const k of new Set(cells))v.tiles[k]=brush;
   return set(v);
 }
 function rewind(from,to){if(!from[i].length)return false;to[i].push(current());book[i]=from[i].pop();return true}
 return {current,choose,index:()=>i,stroke,keep:v=>valid(v)&&letters(v)===3&&set(copy(v)),undo:()=>rewind(past,future),redo:()=>rewind(future,past),
  canUndo:()=>past[i].length>0,canRedo:()=>future[i].length>0,
  clear:()=>set({sky:current().sky,tiles:Array(count).fill(0)}),restore:()=>set(pattern(i)),
  sky:()=>set({sky:(current().sky+1)%5,tiles:current().tiles.slice()})};
}
const size=48,origin=194,top=100,floor=top+rows*size;
function level(v,guests=[]){
 if(!valid(v)||letters(v)!==3)return null;
 const end=origin+cols*size+238;
 const pads=[{i:0,x:0,y:floor,kind:'floor',w:end}],items=[];
 v.tiles.forEach((k,i)=>{
   const x=origin+i%cols*size,y=top+Math.floor(i/cols)*size;
   if(k===mail)items.push({idx:0,type:'scrap',bit:1<<items.length,x:x+size/2,y:y+size/2});
   if(k>0&&k<=8)pads.push({i:pads.length,x,y,w:size,kind:k===8?'spring':'block'});
 });
 return {id:20,name:'My island',chapter:v.sky,custom:copy(v),pads,items,fans:[],end,door:end-83,guests};
}
module.exports={editor,fresh,valid,seal,unseal,maxParcel,cols,rows,count,names,slots,mail,letters,level,size,origin,top,floor};