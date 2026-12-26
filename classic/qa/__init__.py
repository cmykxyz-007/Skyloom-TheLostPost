"""Checks for the files that ship. Run from the project folder:

  python -m unittest discover -s qa -t .

They read ../world/Skyloom.mcworld unless CANDIDATE names another world.
"""
import os,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'src'));sys.path.insert(0,str(ROOT))
os.environ.setdefault('CANDIDATE',str(ROOT.parent/'world'/'Skyloom.mcworld'))