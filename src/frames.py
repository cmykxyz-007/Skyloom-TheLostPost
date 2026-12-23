"""Freeze only the authored visible voxels and postgame deltas, no bundled resources."""
import proof
from isles import make

def freeze(path):
 b=proof.read_save(path);r=proof.Run(b)
 # Intentional missed jump to the hidden post, then a walk to every other marker.
 r.pos=(-21,64,0);r.step('Nib')
 for step in ('Pip','Honeycomb','Fig','Sea1','Rose2','Sea3','Purl','Send','Open'):r.step(step)
 m=make();visible=lambda q:q[1]>=64 and max(abs(q[0]),abs(q[2]))<62
 return {'sha':b['sha'],'before':[[*p,k] for p,k in b['blocks'].items() if visible(p)],'delta':[[*p,k] for p,k in r.changes.items() if visible(p)],'signs':[[*p,m.attrs[p]['ground_sign_direction'],t] for p,t in b['signs'].items()]}
