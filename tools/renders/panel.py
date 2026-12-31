import sys,os,time; from lib import *
import sand
def build(w,h,spp):
    s=reset(w,h,spp); rng=np.random.default_rng(5); L=[]; X,Y=2.3,1.5
    pal=np.array([[.56,.40,.23],[.70,.55,.35],[.42,.28,.15],[.78,.66,.47],[.30,.21,.13],[.64,.50,.33]])
    g=N('grain'); a=g.n('Attribute',attribute_name='Col'); b=g.n('BsdfPrincipled',i_Roughness=.5); g.l(a.outputs[0],b.inputs['Base Color']); g.l(b.outputs[0],g.out.inputs[0]); S={'grain':g.m}
    bk=N('back'); b=bk.n('BsdfPrincipled',i_Roughness=1.); b.inputs['Base Color'].default_value=(.22,.15,.09,1); bk.l(b.outputs[0],bk.out.inputs[0])
    def slab(z,mat,seed,H=0.0,wob=.006,nx=180,ny=120):
        x,y=np.meshgrid(np.linspace(-X/2,X/2,nx),np.linspace(-Y/2,Y/2,ny)); q=wob*(np.sin(x*9+seed)*np.cos(y*7-seed)+.6*np.sin(x*21-y*13+seed*2)); ex=.012*np.sin(y*23+seed*3)*(np.abs(x)>X/2-.02); ex=ex if wob else ex*0; P=np.c_[(x+ex).ravel(),(y+(.010 if wob else 0)*np.sin(x*19+seed)*(np.abs(y)>Y/2-.02)).ravel(),q.ravel()+z]
        i=np.arange(nx*ny).reshape(ny,nx); o=mesh('slab',P,np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4),mat,smooth=True); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=H; m.offset=0; return o
    films=[]
    for c in ((.82,.83,.81),(.66,.69,.66),(.03,.03,.03),(.36,.46,.35)):
        f=N('film'); tc=f.n('TexCoord'); b=f.n('BsdfPrincipled',i_Roughness=.22); nn=f.noise(tc.outputs['Object'],2.2,9,.66); mud=f.ramp(nn,[(.52,(0,0,0)),(.64,(1,1,1))]); f.l(f.mix(mud,c,(.24,.16,.09)),b.inputs['Base Color']); bu=f.n('Bump',i_Strength=.8,i_Distance=.03); vo=f.n('TexVoronoi',feature='DISTANCE_TO_EDGE'); vo.inputs['Scale'].default_value=6; f.l(tc.outputs['Object'],vo.inputs['Vector']); f.l(f.math('ADD',f.noise(tc.outputs['Object'],5,8,.65,1.5),f.math('MULTIPLY',vo.outputs[0],.8)),bu.inputs['Height']); f.l(bu.outputs[0],b.inputs['Normal']); f.l(b.outputs[0],f.out.inputs[0]); films.append(f.m)
    wd=N('wood'); tc=wd.n('TexCoord'); mp=wd.n('Mapping'); mp.inputs['Scale'].default_value=(.55,5.5,5.5); wd.l(tc.outputs['Object'],mp.inputs[0]); wa=wd.n('TexWave',wave_type='RINGS',rings_direction='X'); wa.inputs['Scale'].default_value=.75; wa.inputs['Distortion'].default_value=7; wa.inputs['Detail'].default_value=5; wa.inputs['Detail Scale'].default_value=.9; wd.l(mp.outputs[0],wa.inputs['Vector'])
    mp2=wd.n('Mapping'); mp2.inputs['Scale'].default_value=(2,90,90); wd.l(tc.outputs['Object'],mp2.inputs[0]); fi=wd.noise(mp2.outputs[0],1.5,6,.6); c=wd.ramp(wa.outputs[0],[(.0,(.30,.155,.065)),(.5,(.50,.29,.13)),(1,(.60,.37,.18))]); c=wd.mix(wd.math('MULTIPLY',fi,.45),c,(.20,.10,.04)); b=wd.n('BsdfPrincipled',i_Roughness=.5); wd.l(c,b.inputs['Base Color']); bu=wd.n('Bump',i_Strength=.15,i_Distance=.01); wd.l(fi,bu.inputs['Height']); wd.l(bu.outputs[0],b.inputs['Normal']); wd.l(b.outputs[0],wd.out.inputs[0])
    def crust(up):
        o=[slab(0,bk.m,2+up,.03,.004)]; k=62000; x=(rng.random(k)-.5)*X; y=(rng.random(k)-.5)*Y; z=np.where(rng.random(k)<.72,up*(.016+rng.random(k)*.008),(rng.random(k)-.5)*.034)
        e=rng.random(k)<.16; sd=rng.integers(0,2,k); x=np.where(e&(sd==0),-X/2+rng.normal(0,.006,k),x); y=np.where(e&(sd==1),-Y/2+rng.normal(0,.006,k),y); z=np.where(e,(rng.random(k)-.5)*.045,z)
        sand.dots(x,y,z,.0065+rng.random(k)**3*.012,pal[rng.integers(0,6,k)]*(.75+.5*rng.random(k))[:,None],S,rng); o.append(bpy.context.collection.objects[-1]); return o
    def film(a): return [slab((q-2.5)*.0125,films[[0,1,2,0,3,0][(q+a)%6]],q*1.7+a,.0085,.0035) for q in range(6)]
    L=[crust(-1),film(0),[slab(0,wd.m,1,.13,.0)],film(3),crust(1)]
    p=N('paper'); b=p.n('BsdfPrincipled',i_Roughness=.9); b.inputs['Base Color'].default_value=(.90,.87,.80,1); p.l(b.outputs[0],p.out.inputs[0]); mesh('floor',[[-30,-30,-1.35],[30,-30,-1.35],[30,30,-1.35],[-30,30,-1.35]],[[0,1,2,3]],p.m).is_shadow_catcher=True; s.render.film_transparent=True
    world((1,1,1),(.95,.93,.88),.75); sun(3.0,.15,(math.radians(42),0,math.radians(-35)),(1,.95,.87)); s.view_settings.exposure=.35; c=cam((0,0,1),(0,0,0),62); return s,L,c
def pose(L,c,t):
    k=1-min(1,max(0,t/.85)); k=k*k*(3-2*k); T=[.03,.075,.13,.075,.03]; z=0; tot=.34
    pos=[-.1475,-.105,0,.105,.1475]
    for i,o in enumerate(L):
        for q in o: q.location.z=pos[i]+(i-2)*.36*k
    a=math.radians(-34+16*t); aim(c,(math.sin(a)*7.1,-math.cos(a)*7.1,2.9),(0,0,-.05))
if __name__=='__main__':
    a=sys.argv; s,L,c=build(int(a[1]),int(a[2]),int(a[3])); s.render.threads_mode='FIXED'; s.render.threads=int(a[4])
    for t in map(float,a[6].split(',')):
        q=time.time(); pose(L,c,t); s.render.filepath=os.path.abspath(a[5]+'%04d.png'%round(t*1000)); bpy.ops.render.render(write_still=True); print('frame',t,round(time.time()-q,1),flush=True)
