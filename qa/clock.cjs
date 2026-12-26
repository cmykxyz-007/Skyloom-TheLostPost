// Compare native RAF against a local blank page. Does not try to certify device FPS.
const {main,fresh,assert,out,fs,path}=require('./browser.cjs');
function watch(){
 let live=requestAnimationFrame.bind(window);window.traces=[];window.draws=0;
 const original=CanvasRenderingContext2D.prototype.drawImage;
 CanvasRenderingContext2D.prototype.drawImage=function(...args){
   if(this.canvas.id==='world'&&args.length===5&&args[1]===0&&args[2]===0&&args[3]===innerWidth)window.draws++;
   return original.apply(this,args);
 };
 window.requestAnimationFrame=fn=>live(fn.name!=='frame'?fn:t=>{
   const f=window.draws,before=Number(document.body.dataset.tick||0);fn(t);
   window.traces.push([t,before,Number(document.body.dataset.tick||0),draws-f,document.body.dataset.scene]);
 });
}
function measures(list){const step=list.slice(1).map((v,i)=>v-list[i]);assert.ok(step.every(d=>d>0));step.sort((a,b)=>a-b);
 return {frames:list.length,hz:+(1000*(list.length-1)/(list.at(-1)-list[0])).toFixed(1),p95:+step[Math.floor(.95*(step.length-1))].toFixed(2),worst:+step.at(-1).toFixed(2)};
}
async function run(b){
 const blank=await b.newPage({offline:true,viewport:{width:1280,height:720}});
 const a=await blank.evaluate(()=>new Promise(done=>{const times=[];function measure(t){times.push(t);if(times.length===100)done(times.slice(10));else requestAnimationFrame(measure)}requestAnimationFrame(measure)}));
 await blank.close();const stats={blank:measures(a),game:[]};
 for(const [w,h] of [[1280,720],[390,844],[1920,1080]]){
   const t=await fresh(b,{fast:false,w,h,mobile:w<400,setup:watch});const {p,click}=t;
   await t.open();await click('#start');await p.waitForFunction(()=>+document.body.dataset.tick>=15);
   await p.keyboard.down('ArrowRight');await p.waitForFunction(()=>document.body.dataset.low==='true');await p.keyboard.up('ArrowRight');
   await p.keyboard.press('Space');await p.waitForFunction(()=>document.body.dataset.low==='false');
   await p.waitForFunction(()=>+document.body.dataset.tick>=168);
   const trace=await p.evaluate(()=>traces.filter(r=>r[4]==='play'&&r[1]>12));
   const live=trace.filter(r=>r[3]>0);assert.ok(live.length>30);
   assert.ok(trace.every(r=>r[2]>=r[1]&&r[2]-r[1]<=7&&r[3]===(r[2]>r[1]?1:0)),'paint/tick drift');
   const active={w,h,raf:measures(trace.map(r=>r[0])),canvas:measures(live.map(r=>r[0])),zero:trace.filter(r=>r[1]===r[2]).length,multi:trace.filter(r=>r[2]-r[1]>1).length};
   await click('#pause');await p.waitForFunction(()=>traces.filter(r=>r[4]==='pause').length>=15);
   assert.ok(await p.evaluate(()=>traces.slice(-12).every(r=>r[3]===0&&r[1]===r[2])),'paused still repainting');
   stats.game.push(active);fs.writeFileSync(path.join(out,`native-${w}.json`),JSON.stringify(trace));await t.close();
 }
 console.log('PASS native input, frame submission and pause freeze',JSON.stringify(stats));
 fs.writeFileSync(path.join(out,'native-clock.json'),JSON.stringify(stats,null,2));
}
module.exports={run};if(require.main===module)main(run).catch(e=>{console.error(e);process.exitCode=1});
