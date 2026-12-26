// Original pocket-orchestra score, generated at the player's sample rate.
// A single short look-ahead clock follows the Web Audio device, not display FPS.
const freq=n=>440*2**((n-69)/12);
const scores=[
 [[48,55,62,64],[52,59,62,67],[53,57,60,67],[50,57,64,65],[45,52,60,64],[48,55,59,62],[53,60,64,69],[43,55,60,62]],
 [[50,57,61,66],[47,54,62,66],[43,54,59,62],[52,59,64,67],[45,52,59,61],[50,57,62,66],[47,54,61,69],[43,57,62,66]],
 [[46,53,60,65],[50,57,60,65],[48,55,62,63],[43,53,58,62],[39,51,58,65],[46,55,62,65],[41,53,60,67],[48,58,63,67]],
 [[45,52,59,60],[41,53,60,67],[43,50,57,59],[40,52,59,64],[38,53,57,64],[45,52,60,64],[48,55,59,67],[43,53,57,62]],
 [[41,48,55,60],[45,52,55,60],[46,53,62,65],[48,55,60,65],[50,57,60,65],[43,53,58,62],[39,51,55,62],[41,48,57,60]]
];
const effects={
 // [frequency, onset, duration, final frequency ratio, type, amplitude]
 click:[[718,0,.08,.78]],start:[[471,0,.25,1],[717,.09,.35,1],[1053,.18,.43,1]],
 hop:[[327,0,.16,2.05,'sine',.105],[608,.028,.15,1.51,'sine',.04]],
 spring:[[232,0,.29,3.56,'triangle'],[533,.05,.34,1.88]],wind:[[528,0,.59,1.46,'sine',.06],[801,.11,.48,1.1,'sine',.055]],
 land:[[161,0,.099,.43,'triangle',.08]],cloud:[[603,0,.21,.54],[364,.098,.24,.69],[213,.209,.3,.94]],
 return:[[322,0,.21,1.51],[591,.071,.18,1.4],[1067,.152,.255,1.16]],
 stitch:[[911,0,.093,.55,'triangle'],[655,.07,.31,1.01],[979,.1,.37,.996]],
 woven:[[549,0,.23,1.11],[693,.06,.36,1.05],[977,.14,.53,1]],
 scrap:[[656,0,.21,1.24],[990,.065,.36,1.08],[1314,.105,.33,.991,'sine',.063]],
 pin:[[1048,0,.46,1],[1594,.045,.34,1],[1332,.14,.5,1],[1988,.22,.58,1,'sine',.049]],
 missing:[[473,0,.19,.81],[301,.09,.24,.91]],post:[[225,0,.25,.5,'triangle'],[734,.045,.41,.997]],
 ring:[[392,0,.67,1,'sine',.151],[791,.003,.46,.997,'sine',.052],[1274,.005,.17,1,'sine',.028]],
 cell:[[731,0,.146,.84,'triangle'],[1032,.02,.085,1]],wrong:[[264,0,.21,.91],[297,.045,.21,.9,'sine',.053]],
 solved:[[515,0,.25,1],[675,.094,.28,1],[884,.19,.47,1],[1316,.265,.54,.999]],
 deliver:[[440,0,.41,1],[660,.08,.37,1],[990,.167,.51,1],[836,.305,.49,1],[1320,.457,.72,1]]
};
function orchestra(){
 let ac,main,music,fx,failed=false,tune=true,notes=true,chapter=-1,cursor=0,next=0;
 const voices=new Set();
 function trim(bus){
   if(!ac)return;
   for(const v of voices)if(v.bus===bus){
     try{v.node.stop(ac.currentTime+.016);v.volume.gain.cancelScheduledValues(ac.currentTime);v.volume.gain.setTargetAtTime(0,ac.currentTime,.003)}catch{}
     voices.delete(v);
   }
 }
 function unlock(provided){
   if(failed||(!provided&&!tune&&!notes))return;
   try{
     if(!ac){
       ac=provided||new (window.AudioContext||window.webkitAudioContext)();
       main=ac.createGain();main.gain.value=.68;main.connect(ac.destination);
       fx=ac.createGain();fx.gain.value=.85;fx.connect(main);
       music=ac.createGain();music.gain.value=.63;music.connect(main);
     }
     if(!provided&&['suspended','interrupted'].includes(ac.state))ac.resume().catch(()=>{});
   }catch{failed=true;ac=null}
 }
 function tone(bus,at,hz,dur,scale=1,type='sine',amp=.115,attack=.008){
   if(!ac||failed)return;
   for(const v of voices)if(v.end<=at-.2)voices.delete(v);
   let active=0;for(const v of voices)if(v.end>at&&v.start<at+dur&&v.bus===bus)active++;
   if(active>=(bus===fx?12:10))return;
   const node=ac.createOscillator(),volume=ac.createGain();
   const v={node,volume,bus,start:at,end:at+dur};node.type=type;
   node.frequency.setValueAtTime(hz,at);if(scale!==1)node.frequency.exponentialRampToValueAtTime(hz*scale,at+dur);
   volume.gain.setValueAtTime(.00001,at);volume.gain.exponentialRampToValueAtTime(amp,at+attack);
   volume.gain.exponentialRampToValueAtTime(.00001,v.end);volume.gain.linearRampToValueAtTime(0,v.end+.009);
   node.connect(volume);volume.connect(bus);node.onended=()=>{voices.delete(v);node.disconnect();volume.disconnect()};
   voices.add(v);node.start(at);node.stop(v.end+.013);
 }
 function play(key,n=0,at){
   if(!ac||!notes||failed||!Object.hasOwn(effects,key))return;
   const k=key==='ring'?[1,1.262,1.496,1.887][n%4]:key==='scrap'?1+n*.043:key==='cell'?1+.055*(n%5):1;
   const when=at??ac.currentTime+.004;
   try{for(const [hz,dt,dur,scale,type,amp] of effects[key])tone(fx,when+dt,hz*k,dur,scale,type,amp)}catch{failed=true}
 }
 function mix(score,sounds){
   if(!score&&tune)trim(music);if(!sounds&&notes)trim(fx);
   if(!tune&&score)next=0;tune=score;notes=sounds;
 }
 function scene(n){if(chapter!==n){trim(music);chapter=n;cursor=0;next=0}}
 function pulse(time){
   if(!ac||failed||!tune||chapter<0||!scores[chapter])return;
   const now=time??ac.currentTime;if(!next||next<now-.18)next=now+.045;
   const dt=[.302,.264,.325,.37,.34][chapter];
   try{while(next<now+.27){
     const beat=cursor%8,bar=Math.floor(cursor/8)%8,variation=Math.floor(cursor/64)%4;
     const chord=scores[chapter][(bar+(variation===2?3:0))%8];
     const turn=(bar+variation*5+chapter*2)%7;
     if(!beat){
       tone(music,next,freq(chord[0]),dt*8.9,.998,'sine',.095,.065);
       tone(music,next,freq(chord[1]),dt*9.2,1.002,'sine',.035,.17);
     }
     const pick=[[1,0,3,2,0,3,0,2],[2,1,0,3,2,0,1,0],[1,0,2,0,3,0,1,0],[0,3,0,2,1,0,0,3]][(bar+variation)%4][beat];
     if(pick&&!(variation===3&&bar>4)){
       const hz=freq(chord[pick]+(pick===1?12:0));tone(music,next,hz,dt*3.8,.998,'triangle',.043,.019);
       tone(music,next,hz*2.007,dt*1.4,1,'sine',.013,.011);
     }
     if(variation!==1&&[2,5,7].includes(beat)&&((turn+beat)%3===1||bar===6)){
       const n=chord[1+(beat+turn)%3]+12;tone(music,next,freq(n),dt*4.3,.996,'sine',.041,.039);
     }
     cursor++;next+=dt;
   }}catch{failed=true}
 }
 function hush(){trim(music);trim(fx);next=0}
 return {unlock,mix,scene,pulse,play,hush,ready:()=>!!ac&&!failed};
}
module.exports=orchestra;
