# Tied bales of used film, stacked in a yard. Needs heap.npz from cloth.py. Usage: bales.py W H SAMPLES THREADS OUT.png [tall]
import sys,time; from lib import *; from mathutils import Matrix,Euler
t0=time.time(); W,H,SPP,TH,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; tall=len(sys.argv)>6
s=reset(W,H,SPP); s.render.threads_mode='FIXED'; s.render.threads=TH; rng=np.random.default_rng(12); s.cycles.max_bounces=8; s.cycles.transparent_max_bounces=6
BW,BD,BH=1.18,1.6,1.0
# film: the object colour tints it; alpha of the colour says how clear it is
def film(name,bump,attr=False):
    f=N(name); o=f.n('ObjectInfo'); g=f.n('TexCoord'); ca,al=(f.n('Attribute',attribute_name='Col').outputs[0],f.n('Attribute',attribute_name='Clear').outputs[2]) if attr else (o.outputs['Color'],o.outputs['Alpha']); v=f.n('VectorMath',operation='ADD'); f.l(g.outputs['Object'],v.inputs[0]); f.l(o.outputs['Random'],v.inputs[1]); vv=v.outputs[0]
    dirt=f.math('MULTIPLY',f.math('SUBTRACT',f.math('ADD',f.noise(vv,2.3,8,.62),f.math('MULTIPLY',f.noise(vv,13,6,.6),.35)),.64),3.0,clamp=True); c=f.mix(f.math('MULTIPLY',dirt,.72),(1,1,1),(.40,.29,.16))
    m=f.n('Mix',data_type='RGBA',blend_type='MULTIPLY'); m.inputs[0].default_value=1; f.l(ca,m.inputs[6]); f.l(c,m.inputs[7]); col=m.outputs[2]
    cr=f.n('TexVoronoi',feature='DISTANCE_TO_EDGE'); cr.inputs['Scale'].default_value=9*bump; f.l(vv,cr.inputs['Vector']); st=f.n('Mapping'); st.inputs['Scale'].default_value=(2,2,11); f.l(vv,st.inputs[0])
    h=f.math('ADD',f.math('ADD',f.noise(vv,7*bump,8,.6,1.4),f.math('MULTIPLY',cr.outputs[0],.6)),f.math('MULTIPLY',f.noise(st.outputs[0],3*bump,6,.6,.5),.5))
    bu=f.n('Bump',i_Strength=1.,i_Distance=.045/bump); f.l(h,bu.inputs['Height']); b=f.n('BsdfPrincipled',i_IOR=1.5); f.l(col,b.inputs['Base Color']); f.l(f.math('ADD',.24,f.math('MULTIPLY',dirt,.5)),b.inputs['Roughness']); f.l(bu.outputs[0],b.inputs['Normal'])
    tl=f.n('BsdfTranslucent'); f.l(col,tl.inputs[0]); f.l(bu.outputs[0],tl.inputs[1]); m1=f.n('MixShader',i_0=.34); f.l(b.outputs[0],m1.inputs[1]); f.l(tl.outputs[0],m1.inputs[2]); tr=f.n('BsdfTransparent'); m2=f.n('MixShader'); f.l(al,m2.inputs[0]); f.l(tr.outputs[0],m2.inputs[1]); f.l(m1.outputs[0],m2.inputs[2]); f.l(m2.outputs[0],f.out.inputs[0]); return f.m
fm,cm,sm_=film('sheet',2.2),film('core',1.),film('skin',1.,True)
z=np.load('heap.npz'); ny,nx=56,84; sheets=[]
for k in range(len(z['co'])):
    q=z['co'][k].reshape(ny,nx,3)
    for part in (q[:,:30],q[:,27:57],q[:,54:]):   # three crumpled pieces from each settled sheet
        p=part.reshape(-1,3).astype('f8'); p=p-p.mean(0); _,_,vt=np.linalg.svd(p,full_matrices=False); p=p@vt.T; p/=np.percentile(np.abs(p[:,:2]),97); n=part.shape[1]; i=np.arange(ny*n).reshape(ny,n)
        # ragged outline
        uu,vv=np.meshgrid(np.linspace(-1,1,n),np.linspace(-1,1,ny)); a=np.arctan2(vv,uu); rag=(np.maximum(abs(uu),abs(vv))<.86+.10*np.sin(a*5+k)+.06*np.sin(a*13+k*2)); f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); f=f[rag.ravel()[f].all(1)]
        o=mesh('s',p,f,fm,smooth=True); sheets.append(o.data); bpy.data.objects.remove(o)
wire=N('wire'); b=wire.n('BsdfPrincipled',i_Roughness=.5,i_Metallic=.6); b.inputs['Base Color'].default_value=(.045,.035,.028,1); wire.l(b.outputs[0],wire.out.inputs[0])
PAL=[((.86,.87,.86),.96,30),((.80,.82,.82),.80,22),((.78,.74,.64),1,13),((.64,.56,.42),1,6),((.58,.60,.60),1,7),((.07,.20,.52),1,1.8),((.05,.33,.30),1,.9),((.03,.03,.035),1,2.6),((.42,.56,.48),1,1.6),((.70,.52,.10),1,.2),((.45,.08,.06),1,.15)]
pw=np.array([p[2] for p in PAL]); pw/=pw.sum(); straps=np.array([-.36,-.12,.12,.36])*BW
def pinch(x): return np.min(np.abs(x[...,None]-straps),-1)
def tint(r,warm,i=None):
    c,a,_=PAL[r.choice(len(PAL),p=pw) if i is None else i]; j=.82+r.random()*.3; return (*[min(.9,x*j*w) for x,w in zip(c,warm)],a)
def surf(p,ph):
    """points on (or folded round) a unit cube -> the pressed bale: pillows between the wires, soft edges"""
    d=p/np.maximum(1e-9,(np.abs(p)**7).sum(-1,keepdims=True)**(1/7)); q=d*np.array([BW,BD,BH])/2; w=pinch(q[...,0]); nr=d**5; nr=nr/np.linalg.norm(nr,axis=-1,keepdims=True)
    pil=(np.clip(w/.12,0,1)**.55-.75)*.10; lum=.034*np.sin(q[...,2]*8+ph[0]+np.round(q[...,0]/.28)*2.1)+.02*np.sin(q[...,1]*8+ph[1]+q[...,2]*6)+.012*np.sin(q[...,0]*21+q[...,2]*17+ph[2])
    pleat=np.exp(-w/.05)*.011*(np.sin(q[...,2]*61+ph[3]+3*np.sin(q[...,2]*13))+np.sin(q[...,1]*57+ph[4]+3*np.sin(q[...,1]*11)))
    fold=(np.abs(d[...,0])>=.97)*(.030*np.abs(np.sin(q[...,2]*15+ph[5]+1.2*np.sin(q[...,1]*3+ph[6])))+.012*np.sin(q[...,2]*47+2*np.sin(q[...,1]*6)))
    return q+nr*(fold+pil*(np.abs(d[...,0])<.97)+lum*np.clip(w/.06,.15,1)+pleat)[...,None],nr,w
def cube(ax,sg,a,b):
    p=np.zeros(a.shape+(3,)); p[...,ax]=sg; o=[k for k in range(3) if k!=ax]; p[...,o[0]]=a; p[...,o[1]]=b; return p
def phase(seed): return np.random.default_rng(seed).random(9)*6.28
def core(seed):
    n=90; V=[];F=[]; c=0; a,bq=np.meshgrid(np.linspace(-1,1,n),np.linspace(-1,1,n))
    for ax in range(3):
        for sg in (-1,1):
            q,_,_=surf(cube(ax,sg,a,bq),phase(seed)); i=np.arange(n*n).reshape(n,n)+c; c+=n*n; V.append(q.reshape(-1,3)); F.append(np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4))
    o=mesh('core',np.concatenate(V),np.concatenate(F),cm,smooth=True); d=o.data; bpy.data.objects.remove(o); return d
def skin(seed,ax,sg,count,mixed=0):
    """large used sheets lying over a face, folded round its edges"""
    r=np.random.default_rng(seed*7+ax); V=[];F=[];C=[];c=0; half=np.array([BW,BD,BH])/2; o=[k for k in range(3) if k!=ax]
    for k in range(count):
        q=z['co'][r.integers(len(z['co']))].reshape(ny,nx,3); hgt=q[...,2]-q[...,2].mean(); i0=r.integers(0,nx-44); hgt=hgt[:,i0:i0+44]; hgt=hgt/(np.abs(hgt).max()+1e-6); n=44; gx_=np.arange(44)[None]; gy_=np.arange(ny)[:,None]; hgt=hgt+sum(.16*r.random()*np.abs(((gx_*math.cos(a_)+gy_*math.sin(a_))/r.uniform(5,13)+r.random()+.25*np.sin(gy_*.2+a_))%1*2-1) for a_ in r.uniform(0,3.14,6))-.25
        uu,vv=np.meshgrid(np.linspace(-1,1,n),np.linspace(-1,1,ny)); w,l=r.uniform(.10,.30),r.uniform(.16,.50); th=r.normal({1:0,2:1.57,0:1.57}[ax],.35); X=uu*w*(1+.18*np.sin(vv*3+k)); Y=vv*l; X,Y=X*math.cos(th)-Y*math.sin(th),X*math.sin(th)+Y*math.cos(th)
        a=r.uniform(-1,1)+X/half[o[0]]; b=r.uniform(-1,1)+Y/half[o[1]]; P,nr,pw_=surf(cube(ax,sg,a,b),phase(seed)); amp=r.uniform(.022,.055); edge=np.clip(np.maximum(abs(uu),abs(vv))-.72,0,1)/.28
        P=P+nr*((.010+.034*k/count+amp*hgt+edge**2*r.uniform(0,.06))*np.clip(pw_/.07,.10,1))[...,None]
        an=np.arctan2(vv,uu); rag=np.maximum(abs(uu),abs(vv))<.88+.07*np.sin(an*5+k)+.05*np.sin(an*13+k*2); i=np.arange(ny*n).reshape(ny,n); f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); f=f[rag.ravel()[f].all(1)]
        V.append(P.reshape(-1,3)); F.append(f+c); c+=ny*n; col=tint(r,(1,1,1),r.choice([1,4,5,6,7,7,0]) if r.random()<mixed else None); C.append(np.tile(col,(ny*n,1)))
    C=np.concatenate(C); ob=mesh('skin',np.concatenate(V),np.concatenate(F),sm_,col=C[:,:3],smooth=True); at=ob.data.attributes.new('Clear','FLOAT','POINT'); at.data.foreach_set('value',C[:,3].astype('f4')); d=ob.data; bpy.data.objects.remove(ob); return d
cores=[core(i) for i in range(5)]
def wires():
    V=[];F=[];c=0
    for x in straps:
        t=np.linspace(0,2*np.pi,120,endpoint=False); y,zc=np.cos(t),np.sin(t); m=(np.abs(y)**7+np.abs(zc)**7)**(1/7); y,zc=y/m*BD/2,zc/m*BH/2; R=.010
        for dx,dr in ((-R,0),(0,R),(R,0),(0,-R)): V.append(np.c_[x+dx+.008*np.sin(t*5),y*(1+(dr-.030)/BD*2),zc*(1+(dr-.030)/BH*2)])
        i=np.arange(480).reshape(4,120)+c; c+=480; i2=np.roll(i,-1,0); F.append(np.stack([i,np.roll(i,-1,1),np.roll(i2,-1,1),i2],-1).reshape(-1,4))
    o=mesh('wire',np.concatenate(V),np.concatenate(F),wire.m,smooth=True); d=o.data; bpy.data.objects.remove(o); return d
wd=wires(); link=bpy.context.collection.objects.link
def add(data,M,color=None):
    o=bpy.data.objects.new('o',data); o.matrix_world=M; 
    if color: o.color=color
    link(o)
SK={}
for key,ax,sg,c,mx in (('front',1,-1,62,0),('top',2,1,50,0),('mfront',1,-1,62,.55),('mtop',2,1,50,.55),('side',0,-1,64,.10),('mside',0,-1,64,.55)): SK[key]=[skin(i,ax,sg,c,mx) for i in range(5)]
def bale(M,seed,faces,dens=1.,mixed=0):
    r=np.random.default_rng(seed); warm=(1,1-.05*r.random(),1-.16*r.random()); add(cores[seed%5],M,(*[.62*w for w in warm],1)); add(wd,M)
    for name in faces:
        add(SK[('m' if mixed else '')+name][seed%5],M)
    for name in faces:
        n=int(dens*{'front':10,'side':55,'top':12}[name])
        for _ in range(n):
            u,v=r.uniform(-1,1,2); flat=.16+.14*r.random(); sz=.12+.16*r.random()
            if name=='front': p=(u*BW*.5,-BD/2-.005,v*BH*.49); R=Euler((math.pi/2,0,0)).to_matrix().to_4x4(); sp=(.62,1.25)     # bunched between the wires
            elif name=='top': p=(u*BW*.5,v*BD*.5,BH/2+.005); R=Matrix.Identity(4); sp=(.7,1.2); sz*=1.15
            else: p=(-BW/2-.005,u*BD*.49,v*BH*.49); R=Euler((math.pi/2,0,-math.pi/2)).to_matrix().to_4x4(); sp=(1.7,.30); flat*=1.1; u=u*.94; v=v*.95   # folded edges, lying in layers
            if name!='side' and pinch(np.array([p[0]]))[0]<.035: continue
            edge=max(abs(u),abs(v))>.9; tilt=Euler((r.normal(0,.10+.15*edge),r.normal(0,.10+.15*edge),r.normal(0,.35 if name!='side' else .12))).to_matrix().to_4x4()
            col=tint(r,warm)
            if mixed and r.random()<mixed: col=tint(r,warm,r.choice([4,5,6,7,7,5]))
            add(sheets[r.integers(len(sheets))],M@Matrix.Translation(p)@R@tilt@Matrix.Diagonal((sz*sp[0]*(1 if r.random()<.5 else -1),sz*sp[1],sz*flat*(1+1.2*edge),1)),col)
        # loose ends that hang out and catch the light
        for _ in range(int(dens*7)):
            u,v=r.uniform(-1,1,2); e={'front':(u*BW*.5,-BD/2-.05,v*BH*.5),'side':(-BW/2-.05,u*BD*.5,v*BH*.5),'top':(u*BW*.5,v*BD*.5,BH/2+.06)}[name]
            sz=.06+.11*r.random(); add(sheets[r.integers(len(sheets))],M@Matrix.Translation(e)@Euler(r.uniform(-3,3,3)).to_matrix().to_4x4()@Matrix.Diagonal((sz*.5,sz*1.3,sz*.5,1)),(.86,.87,.86,.55+.3*r.random()))
# the stack: a stepped wall running away from the camera
n=0
for row,(y0,hs) in enumerate([(0,[1,2,3,3,4,3,4,4,3]),(BD*1.04,[3,4,4,5,4,5,5,4,5])]):
    for i,hh in enumerate(hs):
        for k in range(hh):
            seed=row*100+i*10+k; r=np.random.default_rng(900+seed); below=hs[i-1] if i else 0; front=[1,2,3,3,4,3,4,4,3][i] if row else 0
            faces=[f for f,on in (('front',k>=front-0),('side',k>=below),('top',k==hh-1)) if on]
            M=Matrix.Translation((i*BW*1.05+r.normal(0,.03),y0+r.normal(0,.055),BH*(.5+k*.965)-.02))@Euler((r.normal(0,.012),r.normal(0,.016),r.normal(0,.035))).to_matrix().to_4x4()
            
            if not faces: add(cores[seed%5],M,(.5,.49,.45,1)); continue
            far=i>5 or row; bale(M,seed,faces,.6 if far else 1.,.5 if seed in (2,31,12,50) else 0); n+=1
print('bales',n,'objects',len(bpy.data.objects),round(time.time()-t0),flush=True)
# yard: packed earth with small scraps
gx,gy=np.meshgrid(np.linspace(-30,50,400),np.linspace(-12,70,400)); gz=.03*np.sin(gx*1.3)*np.cos(gy*.9)+.015*np.sin(gx*4+gy*3); i=np.arange(160000).reshape(400,400)
g=N('yard'); tc=g.n('TexCoord'); a=g.noise(tc.outputs['Object'],.5,10,.65); bq=g.noise(tc.outputs['Object'],22,8,.7); c=g.ramp(g.math('ADD',g.math('MULTIPLY',a,.75),g.math('MULTIPLY',bq,.25)),[(.34,(.060,.050,.038)),(.52,(.135,.115,.085)),(.68,(.215,.185,.135))]); b=g.n('BsdfPrincipled',i_Roughness=.9); g.l(c,b.inputs['Base Color']); bu=g.n('Bump',i_Strength=.7,i_Distance=.05); g.l(g.math('ADD',bq,a),bu.inputs['Height']); g.l(bu.outputs[0],b.inputs['Normal']); g.l(b.outputs[0],g.out.inputs[0])
mesh('yard',np.c_[gx.ravel(),gy.ravel(),gz.ravel()],np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4),g.m,smooth=True)
# a far treeline closes the horizon
q=np.random.default_rng(3); tx=np.linspace(-130,110,900); hz=1.6+.5*np.sin(tx*.11)+.35*np.sin(tx*.31+1)+.22*np.sin(tx*.9+2)+.2*np.abs(np.sin(tx*2.3))+q.random(900)*.3
tr=N('trees'); b=tr.n('BsdfDiffuse'); b.inputs[0].default_value=(.15,.18,.17,1); tr.l(b.outputs[0],tr.out.inputs[0]); i=np.arange(899); mesh('trees',np.r_[np.c_[tx,np.full(900,66.),np.full(900,-1.)],np.c_[tx,np.full(900,66.),hz]],np.c_[i,i+1,i+901,i+900],tr.m)
for _ in range(170):
    x=rng.uniform(-3,9); y=-BD/2-abs(rng.normal(0,.45)) if x>-.5 else rng.uniform(-2.5,4); sz=.05+.12*rng.random()**2; add(sheets[rng.integers(len(sheets))],Matrix.Translation((x,y,sz*.22+.01))@Euler((rng.normal(0,.2),rng.normal(0,.2),rng.uniform(0,6))).to_matrix().to_4x4()@Matrix.Diagonal((sz,sz*.8,sz*.35,1)),tint(rng,(1,.96,.86)))
world((.16,.34,.62),(.80,.84,.86),.62); s.view_settings.exposure=.72; bpy.context.scene.world.node_tree.nodes['Color Ramp'].color_ramp.elements[1].position=.30; sun(5.0,.015,(math.radians(52),0,math.radians(38)),(1,.90,.76))
if tall: cam((-3.3,-5.6,1.5),(1.75,0,1.9),34,11)
else: cam((-3.9,-5.9,1.4),(1.95,0,2.0),35,11)
s.render.filepath=OUT; bpy.ops.render.render(write_still=True); print('done',round(time.time()-t0),flush=True)
