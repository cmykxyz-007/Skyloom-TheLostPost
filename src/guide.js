const F=require('./flight'),R=require('./routes'),A=require('./art'),S=require('./scenery');
function onEdge(s){
 const p=s.ground;
 return !!p&&!s.level.custom&&p===s.level.pads[s.safe]&&s.safe<s.level.pads.length-1&&s.x>=F.left(s,p)+p.w-72;
}
// The field guide plays a real flight on the first long gap without writing a save.
function rehearsal(){
 const s=F.start(R.get(0),{safe:4}),rows=[],p=s.level.pads[4],goal=s.level.pads[5].x+85;
 F.step(s,{sew:true});
 function move(dx,hold=false,hop=false){
   F.step(s,{dx,hold,hop});rows.push({x:s.x-p.x-p.w,y:s.y,air:!s.ground,mark:s.thread?[s.thread.x-p.x-p.w,s.thread.y]:null});
 }
 for(let i=0;i<30;i++)move(0);
 for(let i=0;i<60&&!onEdge(s);i++)move(1);
 move(1,true,true);for(let i=0;i<95&&!s.thread;i++)move(1,true);
 for(let i=0;i<45;i++)move(1);
 move(1,true,true);for(let i=0;i<140&&s.safe!==5;i++)move(+(s.x<goal),s.x<goal);
 for(let i=0;i<42;i++)move(0);
 return rows;
}
const example=rehearsal();
function demo(el,t,still,coat){
 const d=A.tools(el.getContext('2d')),p=S.colors(0);d.c.setTransform(1.25,0,0,1.25,204,0);
 d.box(-180,0,680,235,0,d.grad(0,235,'#546ab3','#9bcbdf','#ffd3c8'));
 S.puff(d,320,125,132,'#fff5da8f');S.puff(d,51,173,114,'#fff9da90');
 S.slab(d,-148,174,148,p,2,false);S.slab(d,332,183,166,p,1,false);
 for(let i=0;i<9;i++)d.stars(i*43,85-44*Math.sin(i*Math.PI/4),4,A.paper);
 d.letter(420,139,40,-.16);
 const item=still?example.find(r=>r.mark):example[Math.floor(t)%example.length];
 if(item.mark){const [x,y]=item.mark;d.box(x,y-162,122,18,9,A.red,A.ink,3);d.stars(x+61,y-153,11,A.gold)}
 A.moth(d,item.x,item.y-162,.51,t,{coat,air:item.air,walk:!item.air&&!still});
 if(still){A.moth(d,-52,174,.46,7,{coat});A.moth(d,368,181,.46,10,{coat,smile:true})}
}
function hint(s,input){
 const hop=input.label('hop'),sew=input.label('sew'),right=input.label('right');
 if(s.level.custom)return s.mail===7?'Bring the mail to the red mailbox →':`Hold ${hop} to fly up. Let go to land.`;
 if(s.low)return `Explore the clouds or tap ${input.source()==='touch'?'Return':hop} to fly back.`;
 if(s.ground===s.thread&&s.thread)return `Release ${hop}. Hold it again and move right to fly on.`;
 const kind=s.level.pads[s.safe].kind,next=s.level.pads[s.safe+1];
 if(s.ground?.kind==='bridge')return 'A road of ribbon! Keep walking →';
 if(kind==='loom'&&s.ground)return s.band?`Walk across, or tap ${sew} again to change the color.`:`Stand on the loom and tap ${sew} to weave a bridge.`;
 if(s.easy)return `Breeze wings: hold ${hop} to fly. Let go to land.`;
 if(s.armed)return s.ground?`Step planned! At the gold seam, hold ${hop} + ${right}.`:'Keep floating. Your step is ready.';
 if(F.seam(s)!==null&&s.spool){
   if(s.ground)return `Wide gap! Tap ${sew} here to plan a step. Then hop.`;
   return `Tap ${sew} over the star to make a step.`;
 }
 if(kind==='spring')return `Hold ${hop} on the flowers for a high jump!`;
 if(kind==='draft')return `Hold ${hop} all the way through the rising wind →`;
 if(kind==='ferry')return `Ride the ferry, then hold ${hop} to jump right.`;
 if(s.mail===7)return 'Bring the letter to the red mailbox →';
 if(s.safe===0&&s.x<175&&s.level.id===0)return 'Move right to catch the first piece of mail →';
 if(s.safe<2||onEdge(s))return `Move right. Hold ${hop} at the gold seam to float.`;
 if(!s.ground)return `Float with ${hop}. Let go to land.`;
 return 'Find three pieces of mail. Gold pins are a bonus.';
}
module.exports={hint,demo,onEdge};
