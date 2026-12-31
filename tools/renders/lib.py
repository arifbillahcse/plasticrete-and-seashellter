import bpy, numpy as np, math
from mathutils import Vector
def reset(w=1280,h=720,spp=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.04
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.transparent_max_bounces=12; c.caustics_reflective=False; c.caustics_refractive=False
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.image_settings.file_format='PNG'; s.render.use_persistent_data=True
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    return s
def mesh(name,v,f,mat=None,col=None,smooth=False,uv=None):
    m=bpy.data.meshes.new(name); v=np.asarray(v,'f4'); f=np.asarray(f,'i4'); k=f.shape[1]
    m.vertices.add(len(v)); m.vertices.foreach_set('co',v.ravel()); m.loops.add(f.size); m.loops.foreach_set('vertex_index',f.ravel())
    m.polygons.add(len(f)); m.polygons.foreach_set('loop_start',np.arange(0,f.size,k)); m.update(calc_edges=True)
    if smooth: m.polygons.foreach_set('use_smooth',np.ones(len(f),bool))
    if col is not None:
        a=m.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[col,np.ones(len(col))].astype('f4').ravel())
    if uv is not None:
        l=m.uv_layers.new(name='UV'); l.data.foreach_set('uv',np.asarray(uv,'f4')[f.ravel()].ravel())
    o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o)
    if mat: m.materials.append(mat)
    return o
class N:
    """small node helper"""
    def __init__(s,name):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.t.nodes.clear(); s.out=s.t.nodes.new('ShaderNodeOutputMaterial')
    def n(s,k,**p):
        x=s.t.nodes.new('ShaderNode'+k)
        for a,b in p.items():
            if a.startswith('i_'):
                key=a[2:].replace('_',' '); 
                x.inputs[int(key) if key.isdigit() else key].default_value=b
            else: setattr(x,a,b)
        return x
    def l(s,a,b): s.t.links.new(a,b)
    def ramp(s,fac,stops):
        r=s.n('ValToRGB'); e=r.color_ramp.elements
        while len(e)<len(stops): e.new(.5)
        for q,(p,c) in zip(e,stops): q.position=p; q.color=(*c,1) if len(c)==3 else c
        s.l(fac,r.inputs[0]); return r.outputs[0]
    def noise(s,vec,scale,detail=6,rough=.55,dist=0):
        x=s.n('TexNoise'); x.inputs['Scale'].default_value=scale; x.inputs['Detail'].default_value=detail; x.inputs['Roughness'].default_value=rough; x.inputs['Distortion'].default_value=dist
        if vec: s.l(vec,x.inputs['Vector'])
        return x.outputs[0]
    def math(s,op,a,b=0.,c=0.,clamp=False):
        x=s.n('Math',operation=op,use_clamp=clamp)
        for i,v in enumerate((a,b,c)):
            if hasattr(v,'node'): s.l(v,x.inputs[i])
            else: x.inputs[i].default_value=v
        return x.outputs[0]
    def mix(s,f,a,b):
        x=s.n('Mix',data_type='RGBA')
        for i,v in ((0,f),(6,a),(7,b)):
            if hasattr(v,'node'): s.l(v,x.inputs[i])
            else: x.inputs[i].default_value=v if i==0 else (*v,1)
        return x.outputs[2]
def sun(energy,angle,rot,color=(1,1,1)):
    l=bpy.data.lights.new('sun','SUN'); l.energy=energy; l.angle=angle; l.color=color; o=bpy.data.objects.new('sun',l); o.rotation_euler=rot; bpy.context.collection.objects.link(o); return o
def world(top,horizon,strength=1):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; t=w.node_tree; bg=t.nodes.get('Background') or t.nodes.new('ShaderNodeBackground')
    out=t.nodes.get('World Output') or t.nodes.new('ShaderNodeOutputWorld'); t.links.new(bg.outputs[0],out.inputs[0])
    g=t.nodes.new('ShaderNodeTexCoord'); sx=t.nodes.new('ShaderNodeSeparateXYZ'); r=t.nodes.new('ShaderNodeValToRGB'); t.links.new(g.outputs['Generated'],sx.inputs[0]); t.links.new(sx.outputs[2],r.inputs[0]); t.links.new(r.outputs[0],bg.inputs[0])
    r.color_ramp.elements[0].color=(*horizon,1); r.color_ramp.elements[0].position=.0; r.color_ramp.elements[1].color=(*top,1); r.color_ramp.elements[1].position=.5; bg.inputs[1].default_value=strength; return r,bg
def cam(loc,at,lens=50,fstop=None):
    c=bpy.data.cameras.new('c'); c.lens=lens; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; aim(o,loc,at)
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=(Vector(at)-Vector(loc)).length
    return o
def aim(o,loc,at): o.location=loc; o.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def blades(root,direc,length,width,col,bend=None,up=None,mat=None,name='blades'):
    """thin 2-segment ribbons. root,direc,bend: (n,3)"""
    n=len(root); up=np.tile([0,0,1.],(n,1)) if up is None else up
    side=np.cross(direc,up); side/=np.linalg.norm(side,axis=1,keepdims=True)+1e-6; side*=width[:,None]/2; L=length[:,None]; bend=np.zeros((n,3)) if bend is None else bend
    p0,p1,p2=root,root+direc*L*.5+bend*L*.25,root+direc*L+bend*L
    v=np.stack([p0-side,p0+side,p1+side*.9,p1-side*.9,p2+side*.25,p2-side*.25],1).reshape(-1,3); b=np.arange(n)[:,None]*6
    f=np.concatenate([b+[0,1,2,3],b+[3,2,4,5]]); return mesh(name,v,f,mat,np.repeat(col,6,0))
