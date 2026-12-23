// A second opinion on the world file, from PrismarineJS instead of our own reader.
// Takes the world's records as JSON on stdin and prints every block, sign and command it finds.
const registry=require('prismarine-registry')('bedrock_1.21.0'),nbt=require('prismarine-nbt');
const Chunk=require('prismarine-chunk')({version:{type:'bedrock',majorVersion:'1.18'},blockRegistry:registry});
(async()=>{
 const input=JSON.parse(require('node:fs').readFileSync(0,'utf8')),raw=v=>Buffer.from(v,'base64');
 const blocks=[],actors=[];
 for(const [k,v] of input.records.map(r=>r.map(raw))){
  const cx=k.readInt32LE(0),cz=k.readInt32LE(4),tag=k[8];
  if(tag===47){
   const y=k.readInt8(9),c=new Chunk({x:cx,z:cz,chunkVersion:40});await c.newSection(y,0,v);
   for(let i=0;i<4096;i++){
    const p={x:i>>8,y:y*16+(i&15),z:(i>>4)&15},b=c.getBlock(p);
    if(b.name!=='air')blocks.push([cx*16+p.x,p.y,cz*16+p.z,b.name,b.getProperties()]);
   }
  }
  if(tag===49)for(let at=0;at<v.length;){
   const {parsed,metadata}=await nbt.parse(v.subarray(at),'little');actors.push(nbt.simplify(parsed));at+=metadata.size;
  }
 }
 const level=nbt.simplify((await nbt.parse(raw(input.level).subarray(8),'little')).parsed);
 process.stdout.write(JSON.stringify({blocks,actors,level:{name:level.LevelName,spawn:[level.SpawnX,level.SpawnY,level.SpawnZ],creative:level.GameType,commands:level.commandsEnabled}}));
})().catch(e=>{console.error(e);process.exitCode=1});
