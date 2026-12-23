"""Fresh Bedrock save builder. Only writes new files, never reads an installed world.
The temporary libraries provide the Bedrock palette schema, NBT and Mojang-style LevelDB.
The independently tested chunk encoder below deliberately uses a stable 1.21.0 dialect.
"""
from pathlib import Path
import json,struct,collections,hashlib,tempfile,zipfile,sys,functools,re
import leveldb, PyMCTranslate
from amulet_nbt import IntTag as I, ByteTag as B, LongTag as L, FloatTag as F, StringTag as S, ListTag as V, CompoundTag as C, NamedTag
from isles import world_title,make,ROOT
# A fixed date keeps rebuilds identical, byte for byte.
MADE=(2026,12,23,0,0,0);PLAYED=1797984000
VERSION=(1,21,0);version=PyMCTranslate.new_translation_manager().get_version('bedrock',VERSION)
def nbt(c):return NamedTag(C(c)).save_to(little_endian=True,compressed=False)
def settings(m,title):
 t={}
 for value,keys in ((1,'commandblocksenabled commandsEnabled cheatsEnabled doimmediaterespawn hasBeenLoadedInCreative keepinventory naturalregeneration showtags doentitydrops'),(0,'dotiledrops commandblockoutput dodaylightcycle dofiretick doinsomnia domobloot domobspawning doweathercycle drowningdamage educationFeaturesEnabled falldamage firedamage freezedamage immutableWorld LANBroadcast LANBroadcastIntent mobgriefing MultiplayerGame MultiplayerGameIntent pvp sendcommandfeedback showcoordinates showdeathmessages spawnMobs startWithMapEnabled texturePacksRequired tntexplodes bonusChestEnabled bonusChestSpawned ForceGameType isFromWorldTemplate hasLockedResourcePack hasLockedBehaviorPack isFromLockedTemplate isWorldTemplateOptionLocked isSingleUseWorld isHardcore isCreatedInEditor isExportedFromEditor')):
  t.update({a:B(value) for a in keys.split()})
 for k,v in dict(StorageVersion=10,NetworkVersion=685,Generator=2,GameType=2,Difficulty=0,NetherScale=8,WorldVersion=1,Platform=2,eduOffer=0,spawnradius=0,randomtickspeed=0,serverChunkTickRange=4,maxcommandchainlength=65536,functioncommandlimit=10000,XBLBroadcastIntent=1,PlatformBroadcastIntent=1,playersleepingpercentage=100,permissionsLevel=0,playerPermissionsLevel=1,rainTime=100000,lightningTime=100000,SpawnX=m.spawn[0],SpawnY=m.spawn[1],SpawnZ=m.spawn[2]).items():t[k]=I(v)
 t.update({'abilities':C({**{k:B(k in ('build','mine','doorsandswitches','opencontainers','attackmobs')) for k in ('build','mine','doorsandswitches','opencontainers','attackmobs','attackplayers','instabuild','mayfly','flying','invulnerable','op','teleport','lightning')},'permissionsLevel':I(0),'playerPermissionsLevel':I(1),'walkSpeed':F(.1),'flySpeed':F(.05)}),
  'LevelName':S(title),'RandomSeed':L(17081),'LastPlayed':L(PLAYED),'Time':L(3100),'currentTick':L(1),'worldStartCount':L(4294967296),'rainLevel':F(0),'lightningLevel':F(0),'InventoryVersion':S('1.21.0'),'baseGameVersion':S('*'),'BiomeOverride':S(''),'prid':S(''),
  'lastOpenedWithVersion':V([I(v) for v in [*VERSION,3,0]]),'MinimumCompatibleClientVersion':V([I(v) for v in [*VERSION,0,0]]),
  'experiments':C({'experiments_ever_used':B(0),'saved_with_toggled_experiments':B(0)}),'world_policies':C({}),
  'FlatWorldLayers':S(json.dumps({'biome_id':1,'block_layers':[{'block_name':'minecraft:bedrock','count':1},{'block_name':'minecraft:dirt','count':2},{'block_name':'minecraft:grass_block','count':1}],'encoding_version':6,'structure_options':None},separators=(',',':'))+'\n')})
 d=nbt(t);return struct.pack('<II',10,len(d))+d

def actor(p,a):
 d={'id':S(a['id']),'x':I(p[0]),'y':I(p[1]),'z':I(p[2]),'isMovable':B(1)}
 if a['id']=='Sign':
  def side():return C({'Text':S(a['text']),'TextOwner':S(''),'IgnoreLighting':B(0),'PersistFormatting':B(1),'HideGlowOutline':B(0),'SignTextColor':I(-16777216)})
  d.update(FrontText=side(),BackText=side(),IsWaxed=B(1))
 elif a['id']=='CommandBlock':
  d.update(Command=S(a['cmd']),CustomName=S('Skyloom'),auto=B(a['auto']),conditionMet=B(0),conditionalMode=B(0),ExecuteOnFirstTick=B(1 if a['mode']==1 else 0),LastExecution=L(0),LastOutput=S(''),LastOutputParams=V([]),LPCommandMode=I(a['mode']),LPCondionalMode=B(0),LPRedstoneMode=B(not a['auto']),powered=B(0),SuccessCount=I(0),TickDelay=I(a['delay']),TrackOutput=B(0),Version=I(33))
 else:raise ValueError(a['id'])
 return nbt(d)

@functools.lru_cache(None)
def state(k,attr):
 spec=version.block.get_specification('minecraft',k);ds=dict(spec.default_properties)
 for a,b in attr:
  if a not in ds:raise KeyError((k,a))
  v=type(ds[a])(b); assert v in spec.valid_properties[a],(k,a,b)
  ds[a]=v
 return nbt({'name':S('minecraft:'+k),'states':C(ds),'version':I(version.data_version)})

def sub(cy,array,pal):
 bits=next(v for v in (1,2,3,4,5,6,8,16) if len(pal)<=1<<v);per=32//bits
 d=bytearray(struct.pack('<BBbB',9,1,cy,bits<<1));pack=struct.Struct('<I').pack
 for pos in range(0,4096,per):
  word=0
  for idx in reversed(array[pos:pos+per]):word=(word<<bits)|idx
  d.extend(pack(word))
 d.extend(pack(len(pal)));d.extend(b''.join(pal));return bytes(d)

def records(m):
 chunks=collections.defaultdict(list)
 for (x,y,z),k in m.blocks.items():chunks[x//16,z//16].append((x,y,z,k))
 for (cx,cz),entries in sorted(chunks.items()):
  root=struct.pack('<ii',cx,cz); out={root+b',':bytes([40]),root+b'6':struct.pack('<i',2)};heights=[0]*256;actors=[]
  storage=collections.defaultdict(lambda:([0]*4096,{state('air',()):0}))
  for x,y,z,k in sorted(entries):
   q=(x,y,z);a,b=x%16,z%16;array,pal=storage[y//16];idx=state(k,tuple(sorted(m.attrs.get(q,{}).items())))
   array[(a<<8)|(b<<4)|(y%16)]=pal.setdefault(idx,len(pal));heights[b*16+a]=max(heights[b*16+a],y+65)
   if q in m.be:actors.append(actor(q,m.be[q]))
  for cy,(a,pal) in storage.items():out[root+b'/'+struct.pack('<b',cy)]=sub(cy,a,pal)
  out[root+b'+']=struct.pack('<256H',*heights)+b'\x01\x01\x00\x00\x00'+(b'\xff'*24)
  if actors:out[root+b'1']=b''.join(actors)
  yield out

def sha(b):return hashlib.sha256(b).hexdigest()
def build(m,dest,icon):
 dest=Path(dest); assert dest.suffix=='.mcworld';title=world_title()
 with tempfile.TemporaryDirectory(prefix='post-') as td:
  d=Path(td);db=leveldb.LevelDB(str(d/'db'),True)
  try:
   for chunk in records(m):db.putBatch(chunk)
   db.compact()
  finally:db.close()
  family={'levelname.txt':title.encode(),'level.dat':settings(m,title)}
  if icon:family['world_icon.jpeg']=Path(icon).read_bytes()
  for file in sorted((d/'db').iterdir()):
   if re.fullmatch(r'CURRENT|MANIFEST-\d+|\d+\.(log|ldb)',file.name):family['db/'+file.name]=file.read_bytes()
  assert 'db/CURRENT' in family and 'db/'+family['db/CURRENT'].strip().decode() in family
  with zipfile.ZipFile(dest,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
   for k,v in family.items():
    info=zipfile.ZipInfo(k,MADE);info.create_system=3;info.external_attr=0o644<<16;z.writestr(info,v,zipfile.ZIP_DEFLATED,9)
  with zipfile.ZipFile(dest) as z:
   assert z.testzip() is None and sorted(z.namelist())==sorted(family)
   assert all(z.read(k)==v for k,v in family.items())
  if icon:
   (dest.parent/(dest.stem+'.receipt.json')).write_text(json.dumps({'world':sha(dest.read_bytes()),'members':{k:sha(v) for k,v in family.items()},'source':{k:sha((ROOT/k).read_bytes()) for k in ('isles.py','export_world.py')},'schema':list(VERSION),'geometry':len(m.blocks),'actors':len(m.be),'pads':m.pads},indent=2)+'\n')
  return dest
if __name__=='__main__':print(build(make(),Path(sys.argv[1]),Path(sys.argv[2])))
