// Each tuple is [open sky, landing height, width, optional detail].
// X coordinates are accumulated so that the art and the physics use the same edges.
const routes=[
  {name:'Thimble Wharf', dest:'Nib', place:'post office', chapter:0,
   ask:'The wind tore my first letter in three. Catch the pieces before they learn to swim!',
   reply:'I found an envelope in the tide pool. No address. Just three sleepy faces where the stamps should be.',
   layout:[[0,352,358],[103,352,246],[126,312,246],[124,372,203],[157,336,246],[332,345,264],[132,304,220],[141,368,354]],
   scraps:[0,2,5],high:4,below:0},
  {name:'Bellflower Rise',dest:'Dot',chapter:0,
   ask:'My alarm clock is a flower. It rings when it opens. Could you wake it up first?',
   reply:'It rang! My toes are still humming. Pip sleeps in the lighthouse. When you get there, ring twice for me.',
   layout:[[0,363,310],[129,327,194],[126,390,226,'spring'],[163,227,212],[110,316,202],[173,341,206],[146,395,172,'spring'],[172,218,216],[155,285,196],[142,352,360]],
   scraps:[1,4,8],high:5,below:2,puzzle:'bell0'},
  {name:'Kite Ferry',dest:'Flax',chapter:0,
   ask:'I put the wind in my pocket for safekeeping. Now my kite won’t fly. What am I missing?',
   reply:'The wind! Of course. I let it go. It blew all the way up to Pip’s window with your thread tied to its tail.',
   layout:[[0,362,321],[129,324,238],[132,324,202,'loom'],[570,324,192],[131,364,217],[328,360,225],[120,308,171],[130,271,167],[140,357,232],[168,356,351]],
   scraps:[1,5,8],high:4,below:6,puzzle:'wire0'},
  {name:'Pip’s Beacon',dest:'Pip',chapter:0,
   ask:'A moth is asleep beside the lighthouse lens. Carry the morning bell up the steps.',
   reply:'Was that you ringing? I dreamed my lamp was a star. Take this stamp. If you see Fig or Purl, tell them I’ve left the light on.',
   layout:[[0,356,319],[127,314,204],[116,259,186],[160,365,183,'spring'],[160,204,207],[145,294,196],[150,356,236],[346,360,234],[124,326,197],[140,380,184,'spring'],[162,213,186],[154,304,236],[160,350,356]],
   scraps:[2,6,10],high:7,below:3,mid:'bell1',puzzle:'stars0',seal:0},
  {name:'Honeycomb Hill',dest:'Clover',chapter:1,
   ask:'I posted a seed to Fig. The envelope sprouted. Can we deliver the flower instead?',
   reply:'My first delivery with roots! Fig will love it. She can tell where a bee has been just by the dust on its nose.',
   layout:[[0,366,318],[141,345,210],[155,399,226,'draft'],[278,242,178],[135,286,172],[116,345,235],[162,394,197,'draft'],[295,208,220],[154,290,208],[136,350,209],[161,337,360]],
   scraps:[1,5,8],high:4,below:5,puzzle:'patch0'},
  {name:'The Marmalade Mill',dest:'Tansy',chapter:1,
   ask:'The mill is turning backwards. It’s putting the marmalade back into the oranges.',
   reply:'Forward again! Three jars for the post office, two for the bees. And this sticky little sketch of the path through the orchard.',
   layout:[[0,346,323],[131,297,205],[158,375,189,'spring'],[166,207,206],[132,263,168],[128,313,190],[144,385,230,'draft'],[311,232,178],[154,313,203],[330,308,226],[136,350,203],[133,306,179],[151,345,351]],
   scraps:[1,6,11],high:9,below:4,mid:'wire1',puzzle:'bell2'},
  {name:'Orchard of Echoes',dest:'Cricket',chapter:1,
   ask:'The fruit is ripe. Tap the right bells and a pear will tell you a secret.',
   reply:'I asked a pear if Fig was hiding. It whispered, “Look where the birds leave their shoes.” I didn’t know birds wore shoes.',
   layout:[[0,357,319],[148,326,182],[142,378,197,'spring'],[172,211,178],[156,312,207],[134,368,226],[350,365,190],[129,314,199],[151,356,188,'spring'],[162,210,185],[134,266,179],[121,314,216],[151,397,184],[150,374,359]],
   scraps:[2,7,12],high:4,below:7,mid:'stars1',puzzle:'patch1'},
  {name:'Fig’s Greenhouse',dest:'Fig',chapter:1,
   ask:'Tiny boots hang from the branches. Follow the pairs to the glass house and wake Fig.',
   reply:'I fell asleep counting muddy boots. Here’s my stamp. I pressed a leaf into the glue, so whoever opens the letter gets a bit of spring.',
   layout:[[0,362,319],[135,311,168],[166,382,198,'draft'],[312,202,180],[129,261,173],[139,331,191,'loom'],[590,331,209],[157,363,191],[351,342,183],[153,362,182,'spring'],[159,218,217],[131,269,184],[135,331,189],[160,392,179,'draft'],[270,246,220],[152,329,364]],
   scraps:[3,8,14],high:6,below:9,mid:'patch2',puzzle:'wire2',seal:1},
  {name:'Saltwater Steps',dest:'Brine',chapter:2,
   ask:'My boat thinks it’s a swing. Ride the little ferries to the dock before it changes its mind.',
   reply:'I saw Purl’s ship sail past without a captain. The sails were all sewn from letters, with the writing on the inside.',
   layout:[[0,342,323],[139,327,211],[116,342,192,'ferry'],[115,354,238],[329,373,181],[127,322,221],[119,326,202,'ferry'],[107,327,217],[139,286,191],[150,364,360]],
   scraps:[1,4,7],high:8,below:3,puzzle:'stars2'},
  {name:'Postcard Reef',dest:'Mica',chapter:2,
   ask:'We’ve got a crate of postcards with blank fronts. Find us a view worth keeping.',
   reply:'On the way here you drew a line across the sea. From this angle it looks exactly like a smile. I’m keeping that one.',
   layout:[[0,362,324],[156,326,214],[111,338,200,'ferry'],[117,339,192],[142,395,205,'draft'],[306,231,195],[143,275,196],[154,351,208],[339,357,192],[118,363,202,'ferry'],[129,369,201],[145,326,209],[151,355,356]],
   scraps:[3,6,11],high:7,below:1,mid:'patch3',puzzle:'bell3'},
  {name:'Spindle Strait',dest:'Reed',chapter:2,
   ask:'Two shores, one spool. I need to get the orchestra across without getting the drums wet.',
   reply:'The drums made it. The drummer dropped a stick and the ocean played along. We’ll follow the current to the sleeping ship.',
   layout:[[0,334,329],[155,316,189],[311,338,226],[128,348,204,'ferry'],[120,350,225,'loom'],[650,350,221],[158,377,182,'spring'],[164,222,217],[170,297,208],[152,361,187],[119,370,189,'ferry'],[120,378,220],[152,342,208],[144,324,356]],
   scraps:[2,6,12],high:8,below:5,mid:'bell4',puzzle:'wire3'},
  {name:'Purl’s Night Sail',dest:'Purl',chapter:2,
   ask:'The ship is fast asleep. Slip a note under the captain’s pillow and mend the sail.',
   reply:'Goodness. I sewed my blanket to the mast. Take my stamp, and pull the loose thread. There. A sail for you and a blanket for me.',
   layout:[[0,357,319],[141,337,204],[119,351,187,'ferry'],[120,369,206,'draft'],[324,210,212],[132,283,176],[139,345,217],[352,334,224,'loom'],[629,334,206],[114,342,216,'ferry'],[125,354,199],[347,357,208],[151,385,199,'spring'],[166,219,190],[140,306,196],[157,362,365]],
   scraps:[1,7,13],high:11,below:6,mid:'wire4',puzzle:'stars3',seal:2},
  {name:'The Blue Hour',dest:'Sola',chapter:3,
   ask:'All three stamps are awake. The sky is still missing a piece. Bring me the corners.',
   reply:'When I hold them to the light, I see fingerprints in the clouds. Yours, I think. Try the observatory above the frost line.',
   layout:[[0,382,334],[134,336,184],[328,328,211],[145,387,176,'spring'],[137,195,212],[146,249,192],[138,310,202],[167,391,212,'draft'],[311,201,202],[157,283,190],[145,349,224],[336,359,219],[116,365,196,'ferry'],[117,369,207],[155,346,372]],
   scraps:[2,8,13],high:6,below:10,mid:'stars4',puzzle:'patch4'},
  {name:'Snowglass Station',dest:'Wisp',chapter:3,
   ask:'The night train’s whistle froze in the air. Please take the music to the next station.',
   reply:'I thawed the last note in my tea. It sounds just like the chime over the post office door. Are you sure this is going away from home?',
   layout:[[0,369,330],[146,333,196],[357,346,183],[109,356,204,'ferry'],[127,358,216],[134,398,197,'draft'],[353,202,216],[145,274,202],[151,363,221],[354,345,217],[147,385,207,'spring'],[172,206,197],[161,271,178],[146,329,204],[118,340,196,'ferry'],[122,361,205],[145,323,373]],
   scraps:[2,8,15],high:4,below:11,mid:'patch5',puzzle:'bell5'},
  {name:'The Missing Moon',dest:'Umbra',chapter:3,
   ask:'My telescope has a round hole in the sky. Please check the seams around the moon.',
   reply:'Not lost, just folded in half. Look through the telescope now. There’s a little red mailbox at the very end of your thread.',
   layout:[[0,360,322],[137,314,186],[160,389,196,'draft'],[336,207,183],[167,296,214],[131,341,198,'loom'],[642,341,212],[111,354,194,'ferry'],[134,358,198],[371,359,214],[131,316,194],[162,387,199,'spring'],[157,202,213],[147,268,206],[132,328,185],[333,326,201],[142,384,366]],
   scraps:[1,8,14],high:10,below:4,mid:'bell6',puzzle:'wire5'},
  {name:'The Last Post',dest:'The postkeepers',chapter:3,
   ask:'A loop of thread is waiting on the last three islands. Mend the sky. Then look at the address.',
   reply:'We tried to mail you the whole sky. It wouldn’t fit. So we sent you the thread.',
   layout:[[0,350,320],[137,304,186],[147,382,216,'spring'],[165,196,194],[161,276,197],[160,334,199],[368,346,235],[116,355,186,'ferry'],[123,364,222],[144,399,226,'draft'],[342,206,191],[157,283,197],[131,344,205],[351,325,215],[146,381,198,'spring'],[176,213,192],[150,299,249,'loom'],[707,299,223],[149,352,412]],
   scraps:[3,8,13],high:12,below:5,mid:'wire6',puzzle:'stars5',final:true},
  {name:'Clouds After Dark',dest:'Nib',chapter:4,
   ask:'P.S. Something in the Undersky is tickling the islands. Let’s find its return address.',
   reply:'All those pins held a pocket shut! Out tumbled a tiny, very pleased cloud. It has decided to live on your island.',
   layout:[[0,378,334],[113,319,203],[352,339,211],[118,348,189,'ferry'],[125,350,202],[137,392,210,'draft'],[365,206,197],[154,285,189],[149,356,212],[376,337,222],[153,397,181,'spring'],[164,211,200],[146,273,193],[147,342,218,'loom'],[655,342,206],[111,350,186,'ferry'],[125,370,206],[144,339,360]],
   scraps:[2,8,14],high:12,below:4,mid:'stars6',puzzle:'patch6',bonus:true}
];
function get(id){
  const def=routes[id];let x=0;
  const pads=def.layout.map(([gap,y,w,kind='sod'],i)=>{
    x+=gap;const pad={x,y,w,i,kind,gap};x+=w;return pad;
  });
  const items=[];
  for(const [i,idx] of def.scraps.entries()){
    const p=pads[idx];
    items.push({type:'scrap',bit:1<<i,x:p.x+(idx===0?210:p.w*.52),y:p.y-50,idx});
  }
  const high=pads[def.high],below=pads[def.below];
  items.push({type:'pin',bit:1,x:high.x+high.w*.53,y:high.y-153,idx:high.i});
  items.push({type:'pin',bit:2,x:below.x+below.w+84,y:346,idx:below.i,low:true});
  const fans=pads.filter(p=>p.kind==='draft').map(p=>({from:p.x+p.w+22,to:pads[p.i+1].x-20}));
  return {...def,id,pads,items,end:x,door:x-112,fans};
}
const chapters=['Windmill Row','Honeyglass','Ribbon Bay','Night Mail','The Undersky'];
const locks=[[],[0],[0],[1,2],[3],[4],[4],[5,6],[3],[8],[8],[9,10],[7,11],[12],[12],[13,14],[15]];
const open=(i,done,pins)=>!!locks[i]&&locks[i].every(done)&&(i!==16||pins>=12);
function next(from,done,pins){
  const order=routes.map((_,i)=>(i+from+1)%routes.length);
  return order.find(i=>!done(i)&&open(i,done,pins));
}
module.exports={routes,get,chapters,locks,open,next};