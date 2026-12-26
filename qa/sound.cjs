const {assert,fs,main,fresh,game}=require('./browser.cjs');
async function offline(b){
 const p=await b.newPage({offline:true});
 const text=fs.readFileSync(game,'utf8');assert.ok(text.includes("'./audio':function"),'Missing an original offline mixer');
 const source=fs.readFileSync(require.resolve('../src/audio'),'utf8').trim();assert.ok(text.includes(source));
 await p.addScriptTag({content:`{const module={};${source}\nwindow.voice=module.exports}`});
 const result=await p.evaluate(async()=>{
   const peaks=[];let live=0;window.AudioContext=function(){live++;throw Error('unexpected')};
   const factory=()=>{const m=voice();if(live)throw Error('autoplay');return m};
   for(const rate of [44100,48000]){
     const names=['hop','spring','wind','stitch','woven','scrap','pin','land','cloud','return','ring','wrong','cell','post','solved','deliver','start','missing','click'];
     const period=1.4,duration=period*(names.length+4);
     const ctx=new OfflineAudioContext(2,Math.ceil(duration*rate),rate),m=factory();
     m.unlock(ctx);m.unlock(ctx);m.mix(false,true);m.play('invalid',0,.12);
     names.forEach((n,i)=>m.play(n,1,.06+(i+1)*period));
     const buf=await ctx.startRendering();const a=buf.getChannelData(0);
     const peak=(t,n=period)=>{let pk=0;for(let i=Math.floor(t*rate);i<(t+n)*rate&&i<a.length;i++)pk=Math.max(pk,Math.abs(a[i]));return pk};
     if(peak(0)>1e-6)throw Error('unexpected sound');const seen=names.map((k,i)=>peak((i+1)*period));
     if(seen.some(x=>!Number.isFinite(x)||x<.002||x>.88))throw Error('missing or clipping '+JSON.stringify(Object.fromEntries(names.map((k,i)=>[k,seen[i]]))));
     async function score(ch,music,fx,dense=false){
       const ctx=new OfflineAudioContext(2,rate*6,rate),m=factory();m.unlock(ctx);m.mix(music,fx);m.scene(ch);
       for(let k=0;k<30;k++){m.pulse(k*.2);if(dense)for(const n of names)m.play(n,2,.025+k*.2)}
       const buf=await ctx.startRendering();const x=buf.getChannelData(0);let peak=0,energy=0,tail=0;
       for(let j=0;j<x.length;j++){const u=x[j];peak=Math.max(peak,Math.abs(u));energy+=u*u;if(j>rate*4)tail+=u*u}
       return {peak,rms:Math.sqrt(energy/x.length),tail};
     }
     const silence=await score(0,false,false,true),music=await score(0,true,false),night=await score(3,true,false),dense=await score(1,true,true,true);
     if(silence.peak>1e-6||music.rms<.002||music.tail<.01||Math.abs(night.rms-music.rms)<1e-8||!(dense.peak<.9&&dense.peak>music.peak))throw Error(JSON.stringify({silence,music,night,dense}));
     peaks.push({rate,keys:names.length,min:Math.min(...seen),max:Math.max(...seen),music,night,dense});
   }
   return peaks;
 });console.log('PASS silent offline renders',JSON.stringify(result));await p.close();
}
async function live(b,failed){
 const t=await fresh(b,{fast:false,setup:failed?()=>{window.AudioContext=function(){throw Error('denied')};window.webkitAudioContext=window.AudioContext}:()=>{
   const Original=window.AudioContext;window.realCount=0;window.oscs=0;
   window.AudioContext=class extends Original{constructor(...args){super(...args);window.realCount++;window.lastAC=this}createOscillator(){window.oscs++;return super.createOscillator()}};
 }});
 const {p,click,state}=t;await t.open();assert.equal(await p.evaluate(()=>qa.routed),0);await click('#start');
 await p.keyboard.down('ArrowRight');await p.waitForFunction(()=>document.body.dataset.mail==='1');await p.keyboard.up('ArrowRight');
 const obs=await p.evaluate(()=>({graphs:window.realCount,sinks:qa.routed,osc:window.oscs,state:window.lastAC?.state,fx:document.body.dataset.cue}));
 assert.equal(obs.fx,'scrap');if(!failed){assert.equal(obs.graphs,1);assert.equal(obs.sinks,1);assert.equal(obs.state,'running');assert.ok(obs.osc>=3)}else assert.equal(obs.sinks,0);
 await click('#pause');await click('#prefs');await click('#music');await click('#effects');await click('#back');await click('#resume');
 const a=await p.evaluate(()=>window.oscs);await p.keyboard.press('Space');await p.waitForFunction(()=>+document.body.dataset.tick>85);
 assert.equal(await p.evaluate(()=>window.oscs),a);if(!failed){await click('#pause');await click('#prefs');await click('#effects');await click('#back');await click('#resume');await p.keyboard.press('Space');await p.waitForFunction(n=>window.oscs>n,a);assert.equal(await p.evaluate(()=>window.realCount),1)}
 await t.close();console.log('PASS live route, muted QA, blocked audio?',failed,obs);
}
async function check(b){await offline(b);await live(b,false);await live(b,true)}
module.exports={check};if(require.main===module)main(check).catch(e=>{console.error(e);process.exitCode=1});
