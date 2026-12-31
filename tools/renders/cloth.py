# Drops sheets of film on each other and saves the settled meshes.
import sys; from lib import *
rng=np.random.default_rng(4); s=reset()
bpy.ops.mesh.primitive_plane_add(size=14); g=bpy.context.object; g.modifiers.new('c','COLLISION'); g.collision.thickness_outer=.01; g.collision.cloth_friction=30
out=[]
NS=11
for k in range(NS):
    nx,ny=84,56; W,H=(2.6+rng.random()*.8,1.7+rng.random()*.5) if k<8 else (1.9,1.3)
    u,v=np.meshgrid(np.linspace(-.5,.5,nx),np.linspace(-.5,.5,ny)); a=rng.random()*6.28; q=u*(.55+rng.random()*.2)
    # start already bunched up, so it lands crumpled
    P=np.stack([q*W,v*H*.62,.75+.05*k+.28*np.sin(u*(17+rng.random()*8)+v*5+a)+.20*np.sin(v*(13+rng.random()*6)+u*7+k)+.08*np.sin(u*41+v*23)],-1).reshape(-1,3)
    c,z=math.cos(a),math.sin(a); r=(k/NS)**.6*.75 if k<8 else .2; off=rng.random()*6.28
    P=np.c_[P[:,0]*c-P[:,1]*z+math.cos(off)*r*1.35,P[:,0]*z+P[:,1]*c+math.sin(off)*r*.7,P[:,2]]
    i=np.arange(nx*ny).reshape(ny,nx); f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    o=mesh('sheet%d'%k,P,f,smooth=True,uv=np.stack([u*W,v*H],-1).reshape(-1,2)); bpy.context.view_layer.objects.active=o
    m=o.modifiers.new('cl','CLOTH'); cs=m.settings; cs.quality=6; cs.mass=.12; cs.tension_stiffness=22; cs.compression_stiffness=22; cs.bending_stiffness=.35; cs.air_damping=2.2; cs.bending_damping=.6
    m.collision_settings.use_self_collision=True; m.collision_settings.self_distance_min=.008; m.collision_settings.distance_min=.01; m.collision_settings.collision_quality=3
    m.point_cache.frame_start=1; m.point_cache.frame_end=46; s.frame_end=46
    for fr in range(1,47): s.frame_set(fr)
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; co=np.empty(len(e.vertices)*3,'f4'); e.vertices.foreach_get('co',co); co=co.reshape(-1,3)
    o.modifiers.clear(); o.data.vertices.foreach_set('co',co.ravel()); o.data.update(); s.frame_set(1)
    cm=o.modifiers.new('c','COLLISION'); o.collision.thickness_outer=.008; o.collision.thickness_inner=.02; o.collision.cloth_friction=25
    out.append((co,f,np.stack([u*W,v*H],-1).reshape(-1,2))); print(k,co[:,2].max().round(2),co.min(0).round(1),co.max(0).round(1),flush=True)
np.savez('heap.npz',co=np.array([o[0] for o in out]),f=out[0][1],uv=np.array([o[2] for o in out]))
