/* A handful of original bell phrases. No audio files, samples or continuous timers. */
function skyBells(){
 let ac,master,enabled=true,failed=false,active=new Set();
 const motifs={start:[392,494,659,784],hop:[349,523],land:[392,294,196],stitch:[523,784], 'note.bell':[587,880,1175], 'note.chime':[659,784], 'note.harp':[440,554,659], 'note.flute':[392,493,659], 'note.banjo':[523,659,880,1046], 'random.levelup':[330,392,494,659,784,988]};
 function unlock(supplied){if(failed||(!enabled&&!supplied))return;try{if(!ac){ac=supplied||new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=enabled?.48:0;master.connect(ac.destination)}if(ac.state==='suspended'&&!supplied)ac.resume().catch(()=>{})}catch{failed=true;ac=null}}
 function play(key,pitch=1){if(!enabled||!ac||failed||!motifs[key])return;const at=ac.currentTime+.004;
 try{motifs[key].forEach((freq,j)=>{if(active.size>=20)return;const bell=ac.createOscillator(),gain=ac.createGain();const time=at+j*(key==='hop'?.042:.073),length=key==='hop'?.155:.335;
   bell.type=(key==='stitch'||key==='note.harp')?'triangle':'sine';bell.frequency.setValueAtTime(freq*pitch,time);bell.frequency.exponentialRampToValueAtTime(freq*pitch*(key==='hop'?1.19:.996),time+length);
   gain.gain.setValueAtTime(.00001,time);gain.gain.exponentialRampToValueAtTime(.155,time+.009);gain.gain.exponentialRampToValueAtTime(.00001,time+length);bell.connect(gain);gain.connect(master);active.add(bell);bell.onended=()=>{active.delete(bell);gain.disconnect();bell.disconnect()};bell.start(time);bell.stop(time+length+.025);
 })}catch{failed=true}}
 function toggle(){enabled=!enabled;if(master)master.gain.setTargetAtTime(enabled?.48:0,ac.currentTime,.008);return enabled}
 return {unlock,play,toggle,on:()=>enabled&&!failed}
}
