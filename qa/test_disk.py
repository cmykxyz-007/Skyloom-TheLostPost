"""Exercise final, freshly extracted save, independent Amulet terrain decoder."""
from pathlib import Path
from importlib.util import find_spec
import unittest,tempfile,os,stat,struct,zipfile,hashlib,json
from isles import make,world_title,WINDOWS

class Disk(unittest.TestCase):
 def test_read_in_amulet(self):
  self.assertIsNotNone(find_spec('export_world'),'Missing Bedrock save writer')
  import export_world as ex,amulet,amulet_nbt as n,leveldb
  with tempfile.TemporaryDirectory(prefix='Luna á ') as folder:
   f=Path(folder);m=make();path=os.environ.get('CANDIDATE')
   if path:path=Path(path).resolve(strict=True)
   else:path=ex.build(m,f/'Slice.mcworld',None)
   self.assertTrue(path.is_file()); target=f/'Independently opened';target.mkdir()
   with zipfile.ZipFile(path) as z:
    self.assertIsNone(z.testzip()); self.assertEqual(len(z.namelist()),len(set(z.namelist())))
    for i in z.infolist():
     self.assertFalse(i.filename.startswith('/') or '..' in Path(i.filename).parts or stat.S_ISLNK(i.external_attr>>16))
     self.assertRegex(i.filename,r'^(level\.dat|levelname\.txt|world_icon\.jpeg|db/(CURRENT|MANIFEST-\d+|\d+\.(ldb|log)))$')
    self.assertTrue({'level.dat','levelname.txt','db/CURRENT'}<=set(z.namelist()));z.extractall(target)
   data=(target/'level.dat').read_bytes();self.assertEqual(struct.unpack('<II',data[:8]),(10,len(data)-8))
   level=n.load(data[8:],compressed=False,little_endian=True).compound
   self.assertEqual(level['LevelName'].py_str,(target/'levelname.txt').read_text());self.assertEqual(level['LevelName'].py_str,world_title())
   self.assertEqual(tuple(level['Spawn'+i].py_int for i in 'XYZ'),m.spawn)
   self.assertEqual((level['GameType'].py_int,level['Difficulty'].py_int),(2,0))
   for flag in ('commandsEnabled','commandblocksenabled','keepinventory','hasBeenLoadedInCreative'):self.assertEqual(level[flag].py_int,1,flag)
   for flag in ('pvp','domobspawning','falldamage','MultiplayerGame','LANBroadcast','educationFeaturesEnabled'):self.assertEqual(level[flag].py_int,0,flag)
   db=leveldb.LevelDB(str(target/'db')); actors={};regions=set();keys=0
   try:
    for key,val in db.items():
     keys+=1;self.assertIn(len(key),(9,10));cx,cz,t=struct.unpack('<iiB',key[:9]);self.assertIn(t,(43,44,47,49,54))
     if t==44:regions.add((cx,cz));self.assertEqual(val,bytes([40]))
     if t==49:
      while val:
       ctx=n.ReadContext();tag=n.load(val,compressed=False,little_endian=True,read_context=ctx).compound
       self.assertGreater(ctx.offset,0);val=val[ctx.offset:];p=tuple(tag[a].py_int for a in 'xyz');self.assertNotIn(p,actors);actors[p]=tag
       self.assertEqual((cx,cz),(p[0]//16,p[2]//16))
     if t==54:self.assertEqual(val,struct.pack('<i',2))
   finally:db.close()
   self.assertEqual(set(m.be),set(actors))
   for pos,tag in actors.items():
    src=m.be[pos];self.assertEqual(src['id'],tag['id'].py_str)
    if src['id']=='Sign':self.assertEqual(tag['FrontText']['Text'].py_str,src['text']);self.assertEqual(tag['IsWaxed'].py_int,1)
    else:
     self.assertEqual(src['cmd'],tag['Command'].py_str);self.assertEqual(src['auto'],bool(tag['auto'].py_int));self.assertEqual(tag['Version'].py_int,33)
   world=amulet.load_level(str(target));dimension='minecraft:overworld';total=0; seen=set()
   try:
    self.assertEqual(set(world.all_chunk_coords(dimension)),regions)
    for cx,cz in regions:
     c=world.get_chunk(cx,cz,dimension);seen.update(c.block_entities.keys())
     # every physical voxel must survive the independent Amulet decode
     for cy in c.blocks.sub_chunks:
      import numpy as np
      a=c.blocks.get_sub_chunk(cy)
      for ident in np.unique(a):
       b=world.block_palette[int(ident)]
       if b.base_name in ('air','cave_air'):continue
       for rx,ry,rz in np.argwhere(a==ident):
        xyz=int(16*cx+rx),int(cy*16+ry),int(cz*16+rz);self.assertIn(xyz,m.blocks,(xyz,b));total+=1
    self.assertEqual(total,len(m.blocks));self.assertEqual(set(m.be),seen)
    for p in set(m.be)|{(x,h+1,z) for x,h,z in m.pads.values()}|set(WINDOWS)|{(0,80,0)}:
     b,e=world.get_version_block(*p,dimension,('bedrock',(1,21,0)))
     self.assertEqual(b.base_name,m.at(*p),(p,b))
     if p in m.attrs:
      for k,v in m.attrs[p].items():self.assertEqual(b.properties[k].py_data,v,(k,b,p))
   finally:world.close()
   print(json.dumps(dict(file=str(path),sha256=hashlib.sha256(path.read_bytes()).hexdigest(),bytes=path.stat().st_size,chunks=len(regions),keys=keys,voxels=total,actors=len(actors),plates=len(m.pads),validator=amulet.__version__)))
if __name__=='__main__':unittest.main(verbosity=2)
