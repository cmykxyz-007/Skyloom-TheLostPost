// Turn the same fixed-tick game inputs used by the Chromium pilot into a portable
// event stream for the macOS WebKit engine. No score, puzzle or position is injected.
const {groups,pilot}=require('./pilot.cjs'),R=require('../src/routes'),L=require('../src/letters');
const trail=[],click=id=>trail.push(['click','#'+id]),want=(k,v)=>trail.push(['assert',k,String(v)]);
const walk=steps=>trail.push(['flight',groups(steps)]);
function board(key){
  const q=L.create(key);want('scene','puzzle');want('puzzle',key);
  let n=0;while(!L.won(q)){const i=L.hint(q);if(!L.tap(q,i)||++n>100)throw Error('plan '+key);trail.push(['click',`[data-cell="${i}"]`])}
  want('scene','solved');click('carry');
}
want('scene','cover');click('start');
for(let id=0;id<R.routes.length;id++){
  const level=R.get(id),plan=pilot(id);
  if(id){click('ch'+level.chapter);click('route'+id);click('depart')}
  want('scene','play');want('id',id);let offset=0;
  if(level.mid){
    offset=plan.events.find(e=>e.type==='land'&&e.x>=level.pads[level.scraps[1]].x-7).t;
    walk(plan.trace.slice(0,offset));board(level.mid);
  }
  walk(plan.trace.slice(offset));if(level.puzzle)board(level.puzzle);
  want('scene','letter');want('pins',3);want('mail',7);want('count',id+1);want('tick',plan.t);
  trail.push(['reply',id]);click('next');want('scene','map');trail.push(['break']);
}
click('album');want('scene','album');click('medal15');want('scene','letter');trail.push(['reply',15]);click('toAlbum');click('back');
click('build');want('scene','loom');click('brush2');trail.push(['click','[data-tile="1"]']);click('undo');click('redo');click('test');click('go');want('scene','play');click('pause');click('edit');want('scene','loom');click('titleScreen');want('scene','cover');want('collected','34');
const raw=JSON.stringify(trail);if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],raw);else process.stdout.write(raw);
