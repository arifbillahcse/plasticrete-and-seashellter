# Two cups of wrapped film cut in half inside a box of sand: the empty one is crushed, the filled one holds.
import sys,os,time; from lib import *
def prof(t,filled,nl=9,nu=64):
    k=0 if filled else max(0,(t-.35)/.65)**1.4; W=[]
    for j in range(nl):
        q=j/(nl-1); w=.62-.17*q; u=np.linspace(0,1,nu); y=.62-u*(1.62-.17*q); rd=np.where(u>.62,np.sqrt(np.clip(1-((u-.62)/.38)**2,0,1)),1.)
        gap=(1-t)*.012*np.sin(u*37+j*2.1); a=np.exp(-((u-.40)/.19)**2); b=np.exp(-((u-.55)/.17)**2)
        L=np.c_[-w*rd+gap+k*(a*.40+.035*np.sin(u*21)),y-k*.10*(1-u)]; R=np.c_[w*rd-gap-k*(b*.43+.035*np.sin(u*17+1)),y-k*.14*(1-u)]
        W.append(np.r_[L,R[::-1]])
    return np.array(W)
def pose(S,t):
    for o in [o for o in bpy.data.objects if o.name.startswith('dyn')]: bpy.data.objects.remove(o,do_unlink=True)
    rng=np.random.default_rng(3); lvl=lerp(-1.25,.50,min(1,t*1.15))
    for side,cx in ((0,-1.02),(1,1.02)):
        W=prof(t,side==1); D=np.linspace(0,.9,18)
        for j,w in enumerate(W):
            n=len(w); v=np.concatenate([np.c_[w[:,0]*(1-.0*d)+cx,np.full(n,d),w[:,1]] for d in D]); i=np.arange(n*18).reshape(18,n); f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
            o=mesh('dynfilm',v,f,S['film'][j%3],smooth=True); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.0125; m.offset=0
        # grains on the cut face
        outer,inner=W[0],W[-1]
        def inside(P,poly):
            x,y=P[:,0][:,None],P[:,1][:,None]; a=poly; b=np.roll(poly,-1,0); c=((a[:,1]>y)!=(b[:,1]>y))&(x<(b[:,0]-a[:,0])*(y-a[:,1])/(b[:,1]-a[:,1]+1e-9)+a[:,0]); return c.sum(1)%2==1
        g=S['pts']+rng.normal(0,.004,S['pts'].shape); out=~inside(g,outer*[1.03,1.0]); inn=inside(g,inner*[.965,1.0]); out&=~((g[:,1]>.30)&(g[:,0]>outer[:3,0].min())&(g[:,0]<outer[-3:,0].max()))
        sel=(out&(g[:,1]<lvl+.03*np.sin(g[:,0]*3+side)))|((inn&(g[:,1]<.42)) if side else False)
        p=g[sel]; dots(p[:,0]+cx,rng.random(len(p))*.02,p[:,1],S['size'][sel],S['tone'][sel],S,rng)
        # surface of the sand behind the cut
        k=26000; x=(rng.random(k)-.5)*2.04; y=rng.random(k)*.95; P2=np.c_[x,np.full(k,lvl)]
        r=np.abs(x)>.60 if not(t>.5 and side==0) else np.abs(x)>.52; r&=(y>.0); dots(x[r]+cx,y[r],lvl+.03*np.sin(x[r]*3+side)+rng.normal(0,.012,r.sum())-.012,.011+rng.random(r.sum())*.012,S['pal'][rng.integers(0,6,r.sum())]*(.8+.4*rng.random(r.sum()))[:,None],S,rng)
        # dark backing between the grains, only where there is sand
        c=.03; gx,gz=np.meshgrid(np.arange(-1.02,1.02,c),np.arange(-1.6,.6,c)); q=np.c_[gx.ravel()+c/2,gz.ravel()+c/2]
        keep=(~inside(q,outer*[1.05,1.02]))&(q[:,1]<lvl-.03)
        if side: keep|=inside(q,inner*[.98,1.])&(q[:,1]<.38)
        q=q[keep]; v=np.stack([q+[-c/2,-c/2],q+[c/2,-c/2],q+[c/2,c/2],q+[-c/2,c/2]],1).reshape(-1,2); mesh('dynback',np.c_[v[:,0]+cx,np.full(len(v),.034),v[:,1]],np.arange(len(v)).reshape(-1,4),S['back'])
ICO=None
def dots(x,y,z,r,col,S,rng):
    global ICO
    if ICO is None:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1); o=bpy.context.object; ICO=(np.array([v.co for v in o.data.vertices]),np.array([p.vertices[:] for p in o.data.polygons])); bpy.data.objects.remove(o)
    V,F=ICO; n=len(x)
    if not n: return
    sq=.75+rng.random((n,1,3))*.5; v=V[None]*sq*np.asarray(r)[:,None,None]+np.stack([x,y,z],-1)[:,None]; f=F[None]+np.arange(n)[:,None,None]*len(V)
    mesh('dyngrain',v.reshape(-1,3),f.reshape(-1,3),S['grain'],np.repeat(col,len(V),0),smooth=True)
def lerp(a,b,t): return a+(b-a)*t
def build(w,h,spp):
    s=reset(w,h,spp); rng=np.random.default_rng(2); S={}
    S['pal']=np.array([[.56,.40,.23],[.70,.55,.35],[.42,.28,.15],[.78,.66,.47],[.30,.21,.13],[.64,.50,.33]])
    st=.0205; X,Z=np.meshgrid(np.arange(-1.02,1.02,st),np.arange(-1.6,.62,st)); X[::2]+=st/2; S['pts']=np.c_[X.ravel(),Z.ravel()]+rng.normal(0,.003,(X.size,2)); n=X.size; S['size']=.0105+rng.random(n)**3*.014; S['tone']=S['pal'][rng.integers(0,6,n)]*(.75+.5*rng.random(n))[:,None]
    g=N('grain'); a=g.n('Attribute',attribute_name='Col'); b=g.n('BsdfPrincipled',i_Roughness=.5); g.l(a.outputs[0],b.inputs['Base Color']); g.l(b.outputs[0],g.out.inputs[0]); S['grain']=g.m
    g=N('back'); b=g.n('BsdfPrincipled',i_Roughness=1.); b.inputs['Base Color'].default_value=(.16,.10,.055,1); g.l(b.outputs[0],g.out.inputs[0]); S['back']=g.m; S['film']=[]
    for c in ((.82,.83,.81),(.70,.72,.70),(.035,.035,.035)):
        f=N('film'); tc=f.n('TexCoord'); b=f.n('BsdfPrincipled',i_Roughness=.25); nn=f.noise(tc.outputs['Object'],5,8,.65); mud=f.ramp(nn,[(.52,(0,0,0)),(.66,(1,1,1))]); f.l(f.mix(mud,c,(.22,.15,.08)),b.inputs['Base Color']); bu=f.n('Bump',i_Strength=.4,i_Distance=.02); f.l(f.noise(tc.outputs['Object'],16,5),bu.inputs['Height']); f.l(bu.outputs[0],b.inputs['Normal']); f.l(b.outputs[0],f.out.inputs[0]); S['film'].append(f.m)
    # back wall and table
    p=N('wall'); b=p.n('BsdfPrincipled',i_Roughness=.9); b.inputs['Base Color'].default_value=(.80,.72,.58,1); p.l(b.outputs[0],p.out.inputs[0]); mesh('table',[[-9,-6,-1.6],[9,-6,-1.6],[60,60,-1.6],[-60,60,-1.6]],[[0,1,2,3]],p.m).is_shadow_catcher=True; s.render.film_transparent=True
    world((1,1,1),(.9,.87,.8),.55); sun(3.2,.12,(math.radians(48),0,math.radians(-28)),(1,.95,.86)); s.view_settings.exposure=.2
    c=cam((0,-8.6,1.1),(0,0,-.36),70); return s,S
if __name__=='__main__':
    a=sys.argv; s,S=build(int(a[1]),int(a[2]),int(a[3])); s.render.threads_mode='FIXED'; s.render.threads=int(a[4])
    for t in map(float,a[6].split(',')):
        q=time.time(); pose(S,t); s.render.filepath=os.path.abspath(a[5]+'%04d.png'%round(t*1000)); bpy.ops.render.render(write_still=True); print('frame',t,round(time.time()-q,1),flush=True)
