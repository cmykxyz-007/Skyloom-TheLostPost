const R=require('./routes'),L=require('./letters');
function blank(){return {last:-1,stamps:R.routes.map(()=>({done:false,pins:0,band:0})),runs:R.routes.map(()=>null)}}
const total=b=>b.stamps.filter(a=>a.done).length;
const pins=b=>b.stamps.reduce((a,r)=>a+(r.pins&1)+(r.pins>>1),0);
const allowed=(b,id)=>R.open(id,j=>b.stamps[j].done,pins(b));
function begin(b,id){
 if(!allowed(b,id))throw Error('Finish earlier deliveries first.');
 b.last=id;
 return b.runs[id]??={id,mail:0,pins:b.stamps[id].pins,safe:0,band:0,mid:false,final:false,folded:null};
}
function land(b,job,mark){
 job.mail=mark.mail;job.safe=mark.safe;job.band=mark.band;job.pins|=mark.pins;
 b.stamps[job.id].pins|=mark.pins;
}
function due(job,atDoor=false){
 const l=R.routes[job.id];
 if(job.folded)return job.folded.key;
 if(l.mid&&!job.mid&&(atDoor||job.safe>=l.scraps[1]))return l.mid;
 if(atDoor&&l.puzzle&&!job.final)return l.puzzle;
 return null;
}
function fold(job,key){
 if(key!==due(job,true))throw Error('That letter is not on this route.');
 const q=L.create(key,job.folded?.data);mark(job,q);return q;
}
function mark(job,q){
 const l=R.routes[job.id];
 if(q.id!==l.mid&&q.id!==l.puzzle)throw Error('Wrong postmark');
 if(L.won(q)){
   job.folded=null;
   if(q.id===l.mid)job.mid=true;else job.final=true;
   return true;
 }
 job.folded={key:q.id,data:q.data.slice()};return false;
}
function deliver(b,job){
 const i=job.id;
 if(due(job,true)||job!==b.runs[i]||job.safe!==R.routes[i].layout.length-1||job.mail!==7)return false;
 b.stamps[i].done=true;b.stamps[i].band=job.band;b.runs[i]=null;
 if(b.last===i)b.last=-1;
 return true;
}
function landing(b){
 if(b.last>=0)return R.routes[b.last].chapter;
 const active=b.runs.find(r=>r!==null);
 if(active)return R.routes[active.id].chapter;
 const next=b.stamps.findIndex((stamp,id)=>!stamp.done&&allowed(b,id));
 return next<0?(b.stamps[16].done?4:3):R.routes[next].chapter;
}
module.exports={blank,total,pins,allowed,begin,land,deliver,due,fold,mark,landing};