"""Build Skyloom: one map in, a Minecraft world and a browser game out.

  python build.py                              rebuild the copies in this project
  python build.py --for Robin --out ~/Robin    make a copy addressed to someone
  python build.py --art                        redraw the cover first (uses fonts that come with macOS)
"""
import argparse,os,shutil,sys,tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT/'src'))

def main():
 p=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
 p.add_argument('--for',dest='name',metavar='NAME',help='a first name of 1 to 8 letters, A to Z')
 p.add_argument('--out',type=Path,metavar='FOLDER',help='where to put a copy made with --for')
 p.add_argument('--art',action='store_true',help='redraw the cover before building')
 a=p.parse_args()
 if (a.name is None)!=(a.out is None):p.error('use --for and --out together')
 out=a.out and a.out.expanduser().resolve()
 if out and (out==ROOT.parent or ROOT.parent in out.parents):p.error('choose a folder outside this project, so a personal copy is never committed by accident')
 os.environ['SKYLOOM_FOR']='You' if a.name is None else a.name
 import isles
 try:isles.recipient()
 except ValueError as e:p.error(str(e))
 import book,export_world,proof
 with tempfile.TemporaryDirectory(prefix='skyloom-') as td:
  t=Path(td);art=ROOT/'art'
  if a.art or not isles.neutral():
   import cover
   art=t/'art';art.mkdir();cover.draw(art)
  world=export_world.build(isles.make(),t/'Skyloom.mcworld',art/'shelf.jpeg')
  # Read the finished file back and compare it with the map before anything is replaced.
  book.wrap(book.project(proof.read_save(world)),t/'Skyloom.html',art)
  goes=out or ROOT;shelf=out or ROOT.parent/'world'
  for d in (goes,shelf):d.mkdir(parents=True,exist_ok=True)
  if a.art and not out:
   (ROOT/'art').mkdir(exist_ok=True)
   for f in art.iterdir():shutil.copyfile(f,ROOT/'art'/f.name)
  for name,d in (('Skyloom.html',goes),('Skyloom.mcworld',shelf),('Skyloom.receipt.json',shelf)):shutil.copyfile(t/name,d/name)
 print('Built',isles.world_title(),'in',goes)
if __name__=='__main__':main()