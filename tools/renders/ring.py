# Cut through the ring: film is wound on, sand buries it, heat fuses the layers, loose sand falls away.
import sys,os,time; from lib import *
import sand
CORE,LOOSE,TIGHT,TURNS=.34,.034,.0262,13; EDGE=CORE+.012+TURNS*TIGHT
cl=lambda v:min(1,max(0,v)); 
def sp(p,a,b): t=cl((p-a)/(b-a)); return t*t*(3-2*t)
def build(w,h,spp):
    s=reset(w,h,spp); rng=np.random.default_rng(2); S={}
    pal=S['pal']=np.array([[.56,.40,.23],[.70,.55,.35],[.42,.28,.15],[.78,.66,.47],[.30,.21,.13],[.64,.50,.33]])
    st=.0172; X,Z=np.meshgrid(np.arange(-1.06,1.06,st),np.arange(-1.06,1.06,st)); X[::2]+=st/2; P=np.c_[X.ravel(),Z.ravel()]+rng.normal(0,.0035,(X.size,2)); P=P[np.hypot(*P.T)>EDGE+.012]; n=len(P)
    a=rng.random(620)*6.283; d=EDGE+.006+rng.random(620)*.024; S['skin']=np.r_[np.zeros(n,bool),np.ones(620,bool)]; S['P']=np.r_[P,np.c_[np.cos(a)*d,np.sin(a)*d]]; n=len(S['P']); S['r']=.0088+rng.random(n)**3*.0125; S['c']=pal[rng.integers(0,6,n)]*(.75+.5*rng.random(n))[:,None]; S['k']=rng.random(n); S['y']=rng.random(n)*.02
    g=N('grain'); a=g.n('Attribute',attribute_name='Col'); b=g.n('BsdfPrincipled',i_Roughness=.5); g.l(a.outputs[0],b.inputs['Base Color']); b.inputs['Emission Color'].default_value=(1,.22,.03,1); b.inputs['Emission Strength'].default_value=0; S['hot']=b.inputs['Emission Strength']; g.l(b.outputs[0],g.out.inputs[0]); S['grain']=g.m
    g=N('back'); b=g.n('BsdfPrincipled',i_Roughness=1.); b.inputs['Base Color'].default_value=(.16,.10,.055,1); g.l(b.outputs[0],g.out.inputs[0]); S['back']=g.m; S['film']=[]
    for c in ((.83,.84,.82),(.05,.05,.05)):
        f=N('film'); tc=f.n('TexCoord'); b=f.n('BsdfPrincipled',i_Roughness=.24); mud=f.ramp(f.noise(tc.outputs['Object'],6,8,.65),[(.55,(0,0,0)),(.68,(1,1,1))]); f.l(f.mix(mud,c,(.30,.20,.11)),b.inputs['Base Color']); b.inputs['Emission Color'].default_value=(1,.30,.05,1); b.inputs['Emission Strength'].default_value=0; S.setdefault('warm',[]).append(b.inputs['Emission Strength']); bu=f.n('Bump',i_Strength=.3,i_Distance=.01); f.l(f.noise(tc.outputs['Object'],26,5),bu.inputs['Height']); f.l(bu.outputs[0],b.inputs['Normal']); f.l(b.outputs[0],f.out.inputs[0]); S['film'].append(f.m)
    # corrugated cardboard: two liners and a wave between them
    cb=N('card'); tc=cb.n('TexCoord'); b=cb.n('BsdfPrincipled',i_Roughness=.85); cb.l(cb.ramp(cb.noise(tc.outputs['Object'],40,5),[(.3,(.36,.22,.11)),(.7,(.52,.34,.18))]),b.inputs['Base Color']); cb.l(b.outputs[0],cb.out.inputs[0])
    A=np.linspace(0,6.2832,721)
    for rad,th in ((CORE,.009),(CORE-.052,.009),(CORE-.026+.018*np.sin(A*52),.006)):
        r=np.broadcast_to(rad,A.shape); v=np.r_[np.c_[np.cos(A)*r,np.zeros(721),np.sin(A)*r],np.c_[np.cos(A)*r,np.full(721,.6),np.sin(A)*r]]; i=np.arange(720); o=mesh('card',v,np.c_[i,i+721,i+722,i+1],cb.m,smooth=True); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=th; m.offset=0
    s.render.film_transparent=True; world((1,1,1),(.92,.9,.85),.6); S['sun']=sun(3.2,.12,(math.radians(50),0,math.radians(-30)),(1,.95,.87)); s.view_settings.exposure=.2
    cam((.0,-7.8,.0),(0,0,0),7.8*36/(2*EDGE/.72)); return s,S
def pose(S,p):
    for o in [o for o in bpy.data.objects if o.name.startswith('dyn')]: bpy.data.objects.remove(o,do_unlink=True)
    rng=np.random.default_rng(3); wrap=cl(p/.21)*TURNS; pour=cl((p-.24)/.2); press=sp(p,.3,.46); heat=cl((p-.48)/.23); warm=sp(p,.44,.54)*(1-sp(p,.72,.82)); leave=cl((p-.77)/.19)
    face=0.
    if wrap>.02:
        U=np.linspace(0,wrap,int(wrap*110)+4); a=np.pi/2-U*6.2832; lay=np.floor(U).clip(0,TURNS-1); q=(TURNS-1-U)/TURNS*.85; melt=np.clip((heat*1.25-q)/.28,0,1); melt=melt*melt*(3-2*melt); k=np.maximum(press*.55,melt); gap=LOOSE+(TIGHT-LOOSE)*k
        wob=(np.sin(a*3+U*1.7)+np.sin(a*5-U*2.3)+.7*np.sin(a*11+U*3.1))*.0058*(1-np.maximum(press*.6,melt)); r=CORE+.014+U*gap+wob; face=max(0,CORE+.012+TURNS*(LOOSE+(TIGHT-LOOSE)*max(press*.55,min(1,heat*1.25/.28)))-EDGE)
        for j,(off,t0,t1) in enumerate(((.0,.0085,.0215),(-.0125,.0035,.0026))):
            o1=off*(.55+.45*melt); D=[0,.3,.6]; n=len(U); v=np.concatenate([np.c_[np.cos(a)*(r+o1),np.full(n,d-.004*j),np.sin(a)*(r+o1)] for d in D]); i=np.arange(n*3).reshape(3,n); f=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); o=mesh('dynfilm',v,f,S['film'][j],smooth=True); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=t0+(t1-t0)*float(sp(heat,.05,1)); m.offset=0
    for w in S['warm']: w.default_value=.16*warm*(heat if heat<1 else 1)
    S['hot'].default_value=.10*warm; S['sun'].data.color=(1,.95-.18*warm,.87-.38*warm)
    if pour>0:
        P,k=S['P'],S['k']; d=np.hypot(*P.T); u=P/d[:,None]; push=np.where(d<1.15,face*(1-(d-EDGE)/(1.15-EDGE)),0)[:,None]*u; Q=P+push
        fall=np.clip((pour*1.5-(1.06+P[:,1])/2.12-k*.12)/.38,0,1); Q[:,1]+=(1-fall**2)*2.4; ok=fall>0
        l=np.clip(leave*1.5-(1.06+P[:,1])/2.12*.3-k*.2,0,None)*~S['skin']; Q[:,1]-=l*l*3; ok&=(np.abs(Q[:,1])<1.12); moving=(fall<1)|(l>0); ok&=~(moving&(np.hypot(*Q.T)<EDGE+face+.004))
        sand.dots(Q[ok,0],S['y'][ok]+np.where(moving[ok],-.02+.3*k[ok],0),Q[ok,1],S['r'][ok],S['c'][ok],S,rng)
        c=.02; gx,gz=np.meshgrid(np.arange(-1.06,1.06,c),np.arange(-1.06,1.06,c)); q=np.c_[gx.ravel()+c/2,gz.ravel()+c/2]; e=(1.06+q[:,1])/2.12; kp=(np.hypot(*q.T)>EDGE+face-.045)&(np.clip((pour*1.5-e-.12)/.38,0,1)>=1)&(leave*1.5-e*.3<.02); q=q[kp]
        if len(q): v=np.stack([q+[-c/2,-c/2],q+[c/2,-c/2],q+[c/2,c/2],q+[-c/2,c/2]],1).reshape(-1,2); mesh('dynback',np.c_[v[:,0],np.full(len(v),.034),v[:,1]],np.arange(len(v)).reshape(-1,4),S['back'])
if __name__=='__main__':
    a=sys.argv; s,S=build(int(a[1]),int(a[2]),int(a[3])); s.render.threads_mode='FIXED'; s.render.threads=int(a[4])
    for t in map(float,a[6].split(',')):
        q=time.time(); pose(S,t); s.render.filepath=os.path.abspath(a[5]+'%04d.png'%round(t*1000)); bpy.ops.render.render(write_still=True); print('frame',t,round(time.time()-q,1),flush=True)
