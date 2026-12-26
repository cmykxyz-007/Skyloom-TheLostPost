// x is the courier centre, y the soles of her boots. 60 updates per second.
const clamp = (v,l,h) => Math.max(l,Math.min(h,v));
const speed = 3.9;
const capacity=s=>s.buddy===2?2:1;
function partner(s,id){
  const used=capacity(s)-s.spool;s.buddy=id;
  s.spool=Math.max(0,capacity(s)-used);
}
function start(level, record, easy=false,buddy=0){
  const s={level,buddy,t:0,x:0,y:0,vx:0,vy:0,face:1,easy,low:false,ground:null,
    mail:record?.mail||0,pins:record?.pins||0,atPost:false,need:false,
    safe:0,band:record?.band||0,inDraft:false,thread:null,spool:1,grace:0,queue:0,events:[],landed:0};
  return home(s,level.pads[record?.safe]?record.safe:0);
}
function emit(s,type,detail){s.events.push({type,detail,x:s.x,y:s.y,t:s.t});if(s.events.length>64)s.events.shift()}
function left(s,p,t=s.t){return p.kind==='ferry'?p.x+40*Math.sin(t*Math.PI/120):p.x}
function bridge(s){
  if(!s.band)return;
  const pads=s.level.pads,i=pads.findIndex(p=>p.kind==='loom');
  if(i<0||!pads[i+1])return;
  const p=pads[i],x=p.x+p.w;
  return {x,w:pads[i+1].x-x,y:p.y,kind:'bridge'};
}
function home(s,i=s.safe){
  const pad=s.level.pads[i];
  Object.assign(s,{x:left(s,pad)+Math.min(92,pad.w/2),y:pad.y,face:1,ground:pad,
    low:false,inDraft:false,catchDir:0,armed:false,vx:0,vy:0,need:false,atPost:false,thread:null,spool:capacity(s),safe:i,grace:0,queue:0,landed:s.t});
  return s;
}
function steer(s,a){
  let dx=clamp(a.dx||0,-1,1);
  // A stick held across a catch must not walk its owner off a brand new step.
  if(!s.ground||s.ground!==s.thread||dx!==s.catchDir)s.catchDir=0;
  if(s.catchDir)dx=0;
  if(dx)s.face=Math.sign(dx);
  const accel=(dx*s.vx<0 || !dx) ? 1.65 : .85;
  s.vx+=clamp(dx*speed-s.vx,-accel,accel);
  s.x=clamp(s.x+s.vx,18,s.level.end-18);
}
function seam(s){
  const p=s.level.pads[s.safe],q=s.level.pads[s.safe+1];
  return q&&q.gap>=300&&p.kind==='sod'?p.x+p.w+q.gap*.48:null;
}
function motion(s,a={}){
  s.t++;
  if(s.low){
    if(a.hop){home(s);emit(s,'return');return}
    steer(s,a);return;
  }
  if(s.ground?.kind==='ferry')s.x+=left(s,s.ground)-left(s,s.ground,s.t-1);
  if(a.sew&&s.ground?.kind==='loom'){
    s.band=s.band===1?2:1;emit(s,'woven',s.band);
  }
  const target=seam(s);
  if(a.sew&&target!==null&&s.spool&&s.ground===s.level.pads[s.safe]){
    s.armed=!s.armed;emit(s,s.armed?'armed':'manual');
  }
  if((a.sew||(s.armed&&target!==null&&s.x>=target)) && !s.ground && (s.spool || s.easy)){
    s.armed=false;
    s.thread={kind:'stitch',x:s.x-61,y:Math.min(s.y,457),w:122,birth:s.t};
    s.catchDir=a.dx||0;s.ground=s.thread;s.spool=s.easy?capacity(s):s.spool-1;s.vy=s.vx=0;s.y=s.thread.y;
    s.queue=0;s.landed=s.t;emit(s,'stitch');
  }
  if(a.hop)s.queue=9;
  if(s.queue && (s.ground||s.grace>0)){
    const boost=(s.ground||s.level.pads[s.safe])?.kind==='spring';
    s.vy=boost?-14.6:-10.1;s.ground=null;s.queue=s.grace=0;emit(s,boost?'spring':'hop');
  }
  steer(s,a);
  const y0=s.y, old=s.ground;
  s.vy=Math.min((a.hold?2.35:10),s.vy+(a.hold?.43:.59));
  if(s.easy&&a.hold&&!old) s.vy=Math.min(-2.2,s.vy);
  const draft=!!(a.hold&&!old&&s.level.fans.some(v=>s.x>v.from&&s.x<v.to));
  if(draft){if(!s.inDraft)emit(s,'wind');s.vy=Math.min(-3.65,s.vy)}
  s.inDraft=draft;
  s.y+=s.vy;
  if(s.y<86){s.y=86;s.vy=Math.max(0,s.vy)}
  s.ground=null;
  if(s.vy>=0){
    const band=bridge(s);
    for(const p of [s.thread,band,...s.level.pads]){
      if(!p)continue;
      const x=left(s,p);
      if(y0<=p.y+.001 && s.y>=p.y && s.x>=x-6 && s.x<=x+p.w+6){
        s.y=p.y;s.vy=0;s.ground=p;
      }
    }
  }
  if(s.ground){
    s.grace=8;
    if(s.ground!==old && !(old?.kind==='bridge'&&s.ground.kind==='bridge')){s.landed=s.t;emit(s,'land')}
    if(s.ground!==s.thread&&s.ground.kind!=='bridge'){if(s.ground!==s.level.pads[s.safe])s.armed=false;s.safe=s.level.pads.indexOf(s.ground);s.spool=capacity(s)}
  }else if(s.grace>0)s.grace--;
  if(s.queue>0)s.queue--;
  if(s.y>514){s.low=true;s.vx=s.vy=0;s.y=386;s.grace=s.queue=0;emit(s,'cloud')}
}
function record(s){return {mail:s.mail,pins:s.pins,safe:s.safe,band:s.band}}
function taken(s,o){return Boolean((o.type==='scrap'?s.mail:s.pins)&o.bit)}
function step(s,a={}){
  if(s.atPost)return;
  motion(s,a);
  for(const item of s.level.items){
    if(Boolean(item.low)!==s.low||taken(s,item))continue;
    const dx=item.x-s.x,dy=item.y-s.y+32,assist=(item.type==='scrap'&&s.buddy===1)||(item.type==='pin'&&s.buddy===3);
    if(Math.abs(dx)>43||Math.abs(dy)>49){
      if(!assist||Math.hypot(dx,dy)>154)continue;
      emit(s,'fetch',{x:item.x,y:item.y});
    }
    if(item.type==='scrap')s.mail|=item.bit;
    else s.pins|=item.bit;
    emit(s,item.type,item.bit);
  }
  const doorstep=s.level.custom?s.level.pads[0]:s.level.pads.at(-1);
  const near= !s.low && s.ground===doorstep && s.x>=s.level.door-38;
  if(near&&!s.need){
    if(s.mail===7){s.atPost=true;emit(s,'post')}
    else{s.need=true;emit(s,'missing')}
  }else if(!near)s.need=false;
}
function findMail(s){
  const o=s.level.items.find(it=>it.type==='scrap'&&!taken(s,it));
  if(!o)return false;
  home(s,o.idx);s.x=o.x;if(s.level.custom){s.y=o.y+24;s.ground=null}emit(s,'return');return true;
}
module.exports={start,step,home,speed,record,taken,findMail,left,bridge,seam,capacity,partner};