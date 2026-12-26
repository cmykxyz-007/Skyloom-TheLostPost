// Reject a reachable, but partly offscreen menu or a fixed panel that obscures input.
const {main,assert,fs,path,out,fresh}=require('./browser.cjs');
const cases=[[320,568,true],[360,640,true],[390,844,true],[430,932,true],[480,320,true],[568,320,true],[640,360,true],[667,375,true],[740,360,true],[844,390,true],[932,430,true],[768,1024,true],[1024,768,true],[800,500,false],[1280,720,false],[1366,768,false],[1920,1080,false]];
async function inspect(t,{w,h,mobile},phase){
 const info=await t.p.evaluate(phase=>{
   const elList=[...document.querySelectorAll('button:not(:disabled),#lesson,#notice,#progress,#address,.banner,.logo')].filter(el=>el.getClientRects().length&&el.textContent.trim()||el.id==='pause'&&el.getClientRects().length||el.classList.contains('logo')&&el.getClientRects().length);
   const errors=[];let total=0;
   for(const e of elList){
     const r=e.getBoundingClientRect(),name=e.id||e.dataset.act||e.dataset.press||e.className.baseVal||e.className;
     if(r.width<=0||r.height<=0)continue;
     if(r.x<-.6||r.right>innerWidth+.6||r.y<-.6||r.bottom>innerHeight+.6)errors.push([name,'bounds',...[r.x,r.y,r.width,r.height].map(Math.round)]);
     if(e.tagName==='BUTTON'){
       total++;if(Math.min(r.width,r.height)<43.8)errors.push([name,'small control']);
       if(!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))errors.push([name,'miss']);
     }
   }
   const q=document.getElementById('world'),a=q.getContext('2d'),rgb=new Set();
   for(let x=1;x<q.width;x+=Math.ceil(q.width/24))for(let y=1;y<q.height;y+=Math.ceil(q.height/24))rgb.add(a.getImageData(x,y,1,1).data.slice(0,3).join('/'));
   if(rgb.size<40)errors.push(['blank canvas',rgb.size]);
   const rect=id=>document.getElementById(id).getBoundingClientRect();
   function intersects(a,b){return Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1}
   if(phase==='game'&&document.body.classList.contains('touch')){
     for(const el of document.querySelectorAll('[data-press]'))if(intersects(rect('lesson'),el.getBoundingClientRect()))errors.push(['hint over control',el.dataset.press]);
   }
   if(phase==='game'&&intersects(rect('progress'),rect('notice')))errors.push(['notice overlaps mail']);
   if(phase==='return'||phase==='title'){
     const p=document.querySelector('.banner').getBoundingClientRect();if(intersects(p,rect('start')))errors.push(['title over start']);
   }
   return {scene:document.body.dataset.scene,total,rgb:rgb.size,errors};
 },phase);
 return {w,h,mobile,phase,...info};
}
async function layout(b){
 const results=[];
 for(const [w,h,mobile] of cases){
   const t=await fresh(b,{w,h,mobile,reduce:true});const c=async phase=>{
     const info=await inspect(t,{w,h,mobile},phase);results.push(info);
     if(info.errors.length||[320,568,740,1280,1920].includes(w))await t.snap(`${phase}-${w}`);
   };
   await t.open();await c('title');await t.click('#start');await t.p.keyboard.down('ArrowRight');await t.step(36);await t.p.keyboard.up('ArrowRight');await c('game');
   await t.click('#pause');await t.click('#titleScreen');await c('return');await t.close();
 }
 fs.writeFileSync(path.join(out,'layout.json'),JSON.stringify(results,null,2));const bad=results.filter(x=>x.errors.length);
 console.log('Layout samples',results.length,'bad',bad.length,JSON.stringify(bad.map(x=>[x.phase,x.w,x.errors])));assert.equal(bad.length,0);
}
module.exports={layout};if(require.main===module)main(layout).catch(e=>{console.error(e);process.exitCode=1});
