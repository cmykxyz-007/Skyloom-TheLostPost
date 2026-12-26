// Plan only from the public board and state. Playback uses actual controls.
const F=require('../src/flight'),R=require('../src/routes');
function pilot(id,easy=false,{all=true,record=null,level=null,launch=32}={}){
  const l=level||R.get(id),s=F.start(l,record,easy),trace=[],events=[],flags=[];
  function status(){return JSON.stringify({id,easy,t:s.t,x:s.x,y:s.y,bank:s.safe,ground:s.ground?.i,low:s.low,mail:s.mail,pins:s.pins})}
  function tick(dx,hold=false,sew=false){
    if(trace.length>25000)throw Error('runaway '+status());
    const a={dx,hold,sew,hop:hold&&!trace.at(-1)?.hold};trace.push(a);F.step(s,a);events.push(...s.events.splice(0));
  }
  function idle(n=6){for(let i=0;i<n;i++)tick(0)}
  function move(x){
    const dir=Math.sign(x-s.x);for(let i=0;i<540&&(x-s.x)*dir>3&&!s.atPost;i++)tick(dir);
    idle();
  }
  function travel(p,q){
    const middle=q.x+q.w*.48;
    if(p.kind==='loom'){
      tick(0,false,true);idle(3);move(q.x+q.w*.47);
      if(s.ground!==q)throw Error('bridge '+status());
      return;
    }
    move(F.left(s,p)+p.w-(p.kind==='ferry'?60:launch));
    if(s.low||!s.ground)throw Error('takeoff '+status());
    const far=!easy&&p.kind!=='spring'&&p.kind!=='draft'&&(q.gap>188 || p.y-q.y>75);
    if(far){
      const stitch=p.x+p.w+Math.min(199,q.gap*.51);
      for(let i=0;i<64&&s.x<stitch;i++)tick(1,true);
      tick(0,false,true);idle(2);
      if(s.ground?.kind!=='stitch')throw Error('no stitch '+status());
    }
    for(let i=0;i<240;i++){
      const d=middle-s.x;
      tick(d>5?1:d< -6?-1:0,d>5);
      if(s.low||(i>4&&s.ground))break;
    }
    if(s.ground!==q)throw Error('missed '+q.i+' '+status());
    idle(3);
  }
  for(let n=s.safe;n<l.pads.length;n++){
    const p=l.pads[n],q=l.pads[n+1];flags[n]=trace.length;
    const scrap=l.items.find(o=>o.idx===n&&o.type==='scrap');if(scrap&&!F.taken(s,scrap))move(scrap.x);
    if(all&&n===l.high){
      const x=l.items.find(o=>o.type==='pin'&&o.bit===1).x;
      move(x);for(let i=0;i<28;i++)tick(0,true);idle(67);
      if(!(s.pins&1))throw Error('no upper pin '+status());
    }
    if(all&&n===l.below){
      const x=l.items.find(o=>o.low).x;
      for(let i=0;i<160&&!s.low;i++)tick(1);
      if(!s.low)throw Error('could not fall '+status());
      move(x);tick(0,true);idle();
      if(!(s.pins&2))throw Error('no lower pin '+status());
    }
    if(q)travel(p,q);else move(l.door);
  }
  if(!s.atPost)throw Error('undelivered '+status());
  return {trace,events,flags,t:s.t,state:F.record(s)};
}
function groups(trace){const rows=[];for(const a of trace){let r=rows.at(-1);if(r&&r.dx===a.dx&&r.hold===a.hold&&r.sew===a.sew)r.n++;else rows.push({...a,n:1})}return rows}
module.exports={pilot,groups};