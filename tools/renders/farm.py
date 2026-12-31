import sys; from lib import *
R,LEN=.62,1.24; C=np.array([0,0,R])
def build(w,h,spp):
    s=reset(w,h,spp); rng=np.random.default_rng(1); P={}
    # straw
    n=N('straw'); a=n.n('Attribute',attribute_name='Col'); b=n.n('BsdfPrincipled',i_Roughness=.55); n.l(a.outputs[0],b.inputs['Base Color']); tr=n.n('BsdfTranslucent'); n.l(a.outputs[0],tr.inputs[0]); mx=n.n('MixShader',i_0=.25); n.l(b.outputs[0],mx.inputs[1]); n.l(tr.outputs[0],mx.inputs[2]); n.l(mx.outputs[0],n.out.inputs[0]); straw=n.m
    core=N('core'); b=core.n('BsdfPrincipled',i_Roughness=.9); b.inputs['Base Color'].default_value=(.10,.065,.025,1); core.l(b.outputs[0],core.out.inputs[0])
    bpy.ops.mesh.primitive_cylinder_add(radius=R*.975,depth=LEN*.985,vertices=96,location=C,rotation=(0,math.pi/2,0)); o=bpy.context.object; o.data.materials.append(core.m); bale=[o]
    pal=np.array([[.62,.45,.17],[.74,.58,.27],[.50,.36,.13],[.66,.53,.26],[.42,.36,.14]])
    k=95000; th=rng.random(k)*6.283; x=(rng.random(k)-.5)*LEN; r=R*(.965+rng.random(k)*.04)
    root=np.c_[x,np.cos(th)*r,np.sin(th)*r]+C; d=np.c_[rng.normal(0,.28,k),-np.sin(th),np.cos(th)]; out=np.c_[np.zeros(k),np.cos(th),np.sin(th)]; d+=out*rng.normal(.02,.10,k)[:,None]; d/=np.linalg.norm(d,axis=1,keepdims=True)
    col=pal[rng.integers(0,5,k)]*(.65+rng.random(k)*.6)[:,None]; bale.append(blades(root,d,.05+rng.random(k)*.13,.0025+rng.random(k)*.0035,col,-out*(.12+rng.random(k)*.1)[:,None],out,straw,'side'))
    k=80000; rr=np.sqrt(rng.random(k))*R*.985; th=rng.random(k)*6.283; sg=np.where(rng.random(k)<.8,-1,1); lay=.5+.5*np.sin(rr/R*62+th)
    root=np.c_[sg*(LEN/2-.02+.022*lay+rng.random(k)*.012),np.cos(th)*rr,np.sin(th)*rr]+C; d=np.c_[sg*rng.normal(.03,.16,k),-np.sin(th)+rng.normal(0,.25,k),np.cos(th)+rng.normal(0,.25,k)]; d/=np.linalg.norm(d,axis=1,keepdims=True)
    col=pal[rng.integers(0,5,k)]*(.35+.75*lay*(.6+rng.random(k)*.6))[:,None]; bale.append(blades(root,d,.03+rng.random(k)*.09,.0025+rng.random(k)*.003,col,None,np.tile([1.,0,0],(k,1)),straw,'face')); P['bale']=bale
    # film shell
    f=N('film'); g=f.n('TexCoord'); sep=f.n('SeparateXYZ'); f.l(g.outputs['Object'],sep.inputs[0]); X,Y,Z=sep.outputs; ang=f.math('ARCTAN2',Y,Z)
    rad=f.math('SQRT',f.math('ADD',f.math('MULTIPLY',Y,Y),f.math('MULTIPLY',Z,Z)))
    cv=f.n('CombineXYZ'); f.l(f.math('MULTIPLY',X,9),cv.inputs[0]); f.l(f.math('MULTIPLY',ang,1.1),cv.inputs[1]); f.l(f.math('MULTIPLY',rad,2),cv.inputs[2]); wr=f.noise(cv.outputs[0],2.6,8,.6,.6)
    cv2=f.n('CombineXYZ'); f.l(f.math('MULTIPLY',f.math('ADD',ang,f.math('MULTIPLY',rad,1.6)),7),cv2.inputs[0]); f.l(f.math('MULTIPLY',rad,2.2),cv2.inputs[1]); pl=f.noise(cv2.outputs[0],2.2,6,.6,.3)
    face=f.math('GREATER_THAN',f.math('ABSOLUTE',X),LEN/2+.001); hgt=f.math('ADD',f.math('MULTIPLY',wr,f.math('SUBTRACT',1,face)),f.math('MULTIPLY',pl,f.math('MULTIPLY',face,2.)))
    band=f.math('FRACT',f.math('ADD',f.math('MULTIPLY',X,5.2),f.math('MULTIPLY',ang,.159))); hgt=f.math('ADD',hgt,f.math('MULTIPLY',f.math('MULTIPLY',band,.22),f.math('SUBTRACT',1,face)))
    bp=f.n('Bump',i_Strength=.75,i_Distance=.035); f.l(hgt,bp.inputs['Height'])
    dirt=f.math('SMOOTH_MIN',f.math('MAXIMUM',f.math('SUBTRACT',f.math('ADD',f.noise(g.outputs['Object'],4,8,.65),f.math('MULTIPLY',Z,-.45)),.62),0),1,.1); dv=f.n('Value'); dirt=f.math('MULTIPLY',dirt,dv.outputs[0],clamp=True)
    colr=f.mix(dirt,(.80,.815,.80),(.16,.105,.055)); b=f.n('BsdfPrincipled',i_Roughness=.24,i_IOR=1.5); f.l(colr,b.inputs['Base Color']); f.l(bp.outputs[0],b.inputs['Normal']); f.l(f.math('ADD',.22,f.math('MULTIPLY',dirt,.6)),b.inputs['Roughness'])
    tl=f.n('BsdfTranslucent'); f.l(colr,tl.inputs[0]); m1=f.n('MixShader',i_0=.18); f.l(b.outputs[0],m1.inputs[1]); f.l(tl.outputs[0],m1.inputs[2])
    # masks: wound on from one end; torn open at the front
    wv=f.n('Value'); tv=f.n('Value'); pos=f.math('ADD',X,f.math('MULTIPLY',ang,.055)); on=f.math('LESS_THAN',pos,wv.outputs[0])
    tn=f.math('ADD',f.noise(g.outputs['Object'],2.2,5,.55),f.math('ADD',f.math('MULTIPLY',X,-.42),f.math('MULTIPLY',Z,-.34))); keep=f.math('LESS_THAN',tn,tv.outputs[0]); al=f.math('MULTIPLY',on,keep)
    t=f.n('BsdfTransparent'); m2=f.n('MixShader'); f.l(al,m2.inputs[0]); f.l(t.outputs[0],m2.inputs[1]); f.l(m1.outputs[0],m2.inputs[2]); f.l(m2.outputs[0],f.out.inputs[0]); P['wrap'],P['tear'],P['dirt']=wv.outputs[0],tv.outputs[0],dv.outputs[0]
    # shell geometry: rounded edges, slightly lumpy
    na,nl=360,60; prof=[]; e=.07; Rf,Lf=R*1.085,LEN/2+.075
    prof+=[(-Lf,Rf*q) for q in np.linspace(.0,1-e/Rf,22)]+[(-Lf+e*(1-math.cos(q)),Rf-e+e*math.sin(q)) for q in np.linspace(.15,1.45,7)]+[(q,Rf) for q in np.linspace(-Lf+e,Lf-e,40)]
    prof=np.array(prof+[(-q[0],q[1]) for q in prof[:29][::-1]]); A=np.linspace(0,6.283185,na,endpoint=False); px,pr=np.meshgrid(prof[:,0],A)[0],np.meshgrid(prof[:,1],A)[0]; aa=np.meshgrid(prof[:,0],A)[1]
    lump=1+.012*np.sin(aa*3+px*4)+.008*np.sin(aa*7-px*9)+.004*np.sin(aa*19+px*23); pr=pr*lump; v=np.c_[px.ravel(),(np.sin(aa)*pr).ravel(),(np.cos(aa)*pr).ravel()]; m=len(prof); i=np.arange(na*m).reshape(na,m); i2=np.roll(i,-1,0); q=np.stack([i[:,:-1],i[:,1:],i2[:,1:],i2[:,:-1]],-1).reshape(-1,4)
    sh=mesh('film',v,q,f.m,smooth=True); sh.location=C; P['film']=sh
    fm=f.m.copy(); vals=[x for x in fm.node_tree.nodes if x.bl_idname=='ShaderNodeValue']; orig=[x for x in f.t.nodes if x.bl_idname=='ShaderNodeValue']; P['mirror']=[(a.outputs[0],b.outputs[0]) for a,b in zip(orig,vals) if a.outputs[0]!=tv.outputs[0]]
    for a,b in zip(orig,vals):
        if a.outputs[0]==tv.outputs[0]: b.outputs[0].default_value=9
    P['farmat']=fm
    # ground: soil, grass, snow
    gN=240; gx,gy=np.meshgrid(np.linspace(-22,22,gN*2),np.linspace(-6,60,gN*2)); hz=.05*np.sin(gx*.9)*np.cos(gy*.7)+.03*np.sin(gx*2.3+gy*1.7)+np.clip(gy-14,0,99)**1.25*.045*(1+.35*np.sin(gx*.17+1)); hz*=np.clip((np.hypot(gx,gy)-.6)/2,0,1)
    gm=N('soil'); g2=gm.n('TexCoord'); n1=gm.noise(g2.outputs['Object'],1.3,9,.62); n2=gm.noise(g2.outputs['Object'],14,6,.6); gc=gm.ramp(n1,[(.35,(.055,.036,.018)),(.62,(.13,.09,.045))]); gv=gm.n('Value'); gc=gm.mix(gv.outputs[0],gc,gm.ramp(n1,[(.3,(.10,.125,.035)),(.7,(.23,.22,.075))])); P['green']=gv.outputs[0]
    b=gm.n('BsdfPrincipled',i_Roughness=.85); gm.l(gc,b.inputs['Base Color']); wet=gm.ramp(n1,[(.36,(.8,)*3),(.47,(.9,)*3)]); gm.l(wet,b.inputs['Roughness']); bu=gm.n('Bump',i_Strength=.7,i_Distance=.06); gm.l(gm.math('ADD',n2,gm.math('MULTIPLY',n1,2)),bu.inputs['Height']); gm.l(bu.outputs[0],b.inputs['Normal']); gm.l(b.outputs[0],gm.out.inputs[0])
    M=gN*2; i=np.arange(M*M).reshape(M,M); gf=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); mesh('ground',np.c_[gx.ravel(),gy.ravel(),hz.ravel()],gf,gm.m,smooth=True)
    def H(x,y): return (.05*np.sin(x*.9)*np.cos(y*.7)+.03*np.sin(x*2.3+y*1.7)+np.clip(y-14,0,99)**1.25*.045*(1+.35*np.sin(x*.17+1)))*np.clip((np.hypot(x,y)-.6)/2,0,1)
    gr=N('grass'); a=gr.n('Attribute',attribute_name='Col'); b=gr.n('BsdfPrincipled',i_Roughness=.6); gr.l(a.outputs[0],b.inputs['Base Color']); tr=gr.n('BsdfTranslucent'); gr.l(a.outputs[0],tr.inputs[0]); mx=gr.n('MixShader',i_0=.35); gr.l(b.outputs[0],mx.inputs[1]); gr.l(tr.outputs[0],mx.inputs[2]); gr.l(mx.outputs[0],gr.out.inputs[0])
    k=300000; y=-4.5+rng.random(k)**2.2*26; x=(rng.random(k)-.5)*(8+np.clip(y+4.5,0,99)*1.6); L=(.05+rng.random(k)**2*.12)*(1+np.clip(y,0,99)*.05); d=np.c_[rng.normal(0,.45,k),rng.normal(0,.45,k),np.ones(k)]; d/=np.linalg.norm(d,axis=1,keepdims=True)
    gp=np.array([[.16,.22,.05],[.24,.28,.08],[.38,.34,.13],[.12,.17,.04],[.50,.42,.20]]); col=gp[rng.integers(0,5,k)]*(.6+rng.random(k)*.6)[:,None]
    P['grass']=blades(np.c_[x,y,H(x,y)-.005],d,L,(.003+rng.random(k)*.004)*(1+np.clip(y,0,99)*.12),col,np.c_[rng.normal(0,.3,k),rng.normal(0,.3,k),-np.ones(k)*.25],np.c_[rng.normal(0,1,k),rng.normal(0,1,k),np.zeros(k)],gr.m,'grass')
    # loose feed around the opened bale
    k=9000; x=-LEN/2-.05-np.abs(rng.normal(0,.55,k)); y=rng.normal(-.1,.62,k); d=np.c_[rng.normal(0,1,k),rng.normal(0,1,k),rng.normal(.1,.2,k)]; d/=np.linalg.norm(d,axis=1,keepdims=True)
    P['spill']=blades(np.c_[x,y,H(x,y)+.075+.06*rng.random(k)*0],d,.04+rng.random(k)*.14,.003+rng.random(k)*.003,pal[rng.integers(0,5,k)]*(.45+rng.random(k)*.6)[:,None],None,None,straw,'spill')
    # snow: a second ground, raised with P['snow'], plus a cap on the bale
    sn=N('snow'); g3=sn.n('TexCoord'); sb=sn.noise(g3.outputs['Object'],7,7,.6); b=sn.n('BsdfPrincipled',i_Roughness=.55); b.inputs['Base Color'].default_value=(.86,.89,.94,1); b.inputs['Subsurface Weight'].default_value=.25; b.inputs['Subsurface Radius'].default_value=(.06,.08,.1); bu=sn.n('Bump',i_Strength=.35,i_Distance=.05); sn.l(sb,bu.inputs['Height']); sn.l(bu.outputs[0],b.inputs['Normal']); sv=sn.n('Value'); sm1=sn.math('ADD',sn.math('MULTIPLY',sn.noise(g3.outputs['Object'],1.1,3,.5),.55),sn.math('MULTIPLY',sn.noise(g3.outputs['Object'],17,8,.75),.45)); sal=sn.math('MULTIPLY',sn.math('SUBTRACT',sv.outputs[0],sm1),14,clamp=True); st=sn.n('BsdfTransparent'); sx=sn.n('MixShader'); sn.l(sal,sx.inputs[0]); sn.l(st.outputs[0],sx.inputs[1]); sn.l(b.outputs[0],sx.inputs[2]); sn.l(sx.outputs[0],sn.out.inputs[0]); P['snowy']=sv.outputs[0]
    dr=.05*np.sin(gx*1.4+gy*.6)+.04*np.sin(gx*.7-gy*1.3+2)+.025*np.sin(gx*3.1+gy*2.7); foot=.10*np.exp(-((np.abs(gy)-.0)/.75)**4-(np.clip(np.abs(gx)-LEN/2,0,9)/.22)**2)
    P['snow']=mesh('snow',np.c_[gx.ravel(),gy.ravel(),(hz+.07+dr*.6+foot).ravel()],gf,sn.m,smooth=True)
    a1=np.linspace(-.8,.8,90); x1=np.linspace(-1,1,110); AA,XX=np.meshgrid(a1,x1); wob=.12*np.sin(XX*6)+.07*np.sin(XX*13+1); edge=np.clip(1-np.abs(AA/(.68+wob*.5))**3-np.abs(XX)**10,-.6,1); th=.105*np.where(edge>0,np.abs(edge)**.55,edge)*(1+.14*np.sin(XX*4+AA*3)); rr=R*1.085+th-.006-.13*np.clip((np.abs(XX)-.86)/.14,0,1)**2.2; v=np.c_[(XX*(LEN/2+.035)).ravel(),(np.sin(AA)*rr).ravel(),(np.cos(AA)*rr).ravel()]+C; i=np.arange(110*90).reshape(110,90); P['cap']=mesh('cap',v,np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4),sn.m,smooth=True)
    # more bales in the distance
    P['far']=[]
    for (x,y,rz) in [(-3.6,8.5,.3),(2.9,7.2,-.25),(6.4,13,.5),(-8.5,15,-.4)]:
        for src in bale+[sh,P['cap']]:
            c=src.copy(); c.location=(0,0,0); e=bpy.data.objects.new('e',None); 
            from mathutils import Matrix
            c.matrix_world=Matrix.Translation((x,y,float(H(np.array(x),np.array(y)))))@Matrix.Rotation(rz,4,'Z')@src.matrix_basis; bpy.context.collection.objects.link(c); P['far'].append((c,src))
            if src is sh: c.data=c.data.copy(); c.data.materials[0]=P['farmat']
    # heap
    P['heap']=[]
    try:
        z=np.load('heap.npz'); tone=[((.70,.71,.69),(.02,.02,.02)),((.72,.72,.69),(.72,.72,.69)),((.025,.025,.025),(.6,.6,.57)),((.33,.42,.31),(.33,.42,.31)),((.74,.74,.71),(.03,.03,.03))]
        for k in range(len(z['co'])):
            f=N('film%d'%k); g=f.n('TexCoord'); ge=f.n('NewGeometry'); mp=f.n('Mapping'); f.l(g.outputs['UV'],mp.inputs[0]); mp.inputs['Location'].default_value=(k*3.1,k*1.7,0); vv=mp.outputs[0]
            big=f.noise(vv,1.9,9,.66,.5); fine=f.noise(vv,11,8,.65); mud=f.math('MULTIPLY',f.math('SUBTRACT',f.math('ADD',big,f.math('MULTIPLY',fine,.42)),.70),7,clamp=True); dust=f.math('MULTIPLY',f.noise(vv,3.2,8,.7),.42)
            a,b2=tone[[0,1,4,2,0,3,1,4,0,2,4][k]]; c=f.mix(ge.outputs['Backfacing'],a,b2); c=f.mix(dust,c,(.30,.23,.15)); c=f.mix(mud,c,(.085,.052,.026))
            b=f.n('BsdfPrincipled'); f.l(c,b.inputs['Base Color']); f.l(f.math('ADD',.23,f.math('MULTIPLY',mud,.55)),b.inputs['Roughness']); bu=f.n('Bump',i_Strength=.9,i_Distance=.035); cr=f.n('TexVoronoi',feature='DISTANCE_TO_EDGE'); cr.inputs['Scale'].default_value=5; f.l(vv,cr.inputs['Vector']); f.l(f.math('ADD',f.math('MULTIPLY',f.noise(vv,6,8,.62,1.2),1.),f.math('ADD',f.math('MULTIPLY',cr.outputs[0],.7),f.math('MULTIPLY',mud,.3))),bu.inputs['Height']); f.l(bu.outputs[0],b.inputs['Normal'])
            tl=f.n('BsdfTranslucent'); f.l(c,tl.inputs[0]); mx=f.n('MixShader',i_0=.15); f.l(b.outputs[0],mx.inputs[1]); f.l(tl.outputs[0],mx.inputs[2]); f.l(mx.outputs[0],f.out.inputs[0])
            q=z['co'][k].copy(); q[:,2]=.02+np.maximum(q[:,2],0)**.85*.47; q[:,:2]*=1.12+.10*np.sin(k*2.1); q[:,0]+=.10*np.sin(k*4.); o=mesh('h%d'%k,q,z['f'],f.m,smooth=True,uv=z['uv'][k]); u=o.modifiers.new('s','SUBSURF'); u.render_levels=2; u.levels=2
            for kind,sc,stg in (('CLOUDS',.24,.085),('CLOUDS',.075,.030)):
                tx=bpy.data.textures.new('t',kind); tx.noise_scale=sc; dm=o.modifiers.new('d','DISPLACE'); dm.texture=tx; dm.strength=stg; dm.mid_level=.5 if kind=='CLOUDS' else .3
            P['heap'].append(o)
    except FileNotFoundError: pass
    P['sky'],P['bg']=world((.12,.32,.72),(.78,.86,.92),1.0); s.view_settings.exposure=.55; P['sun']=sun(3.6,.03,(math.radians(58),0,math.radians(-20)),(1,.90,.74))
    P['cam']=cam((0,0,1),(0,0,.5),42,5.6); return s,P
def lerp(a,b,t): return a+(b-a)*t
def sm(p,a,b): t=min(1,max(0,(p-a)/(b-a))); return t*t*(3-2*t)
def pose(P,p):
    """p 0..1 over the year"""
    wrap=sm(p,.17,.40); snow=sm(p,.47,.58)*(p<.80); open_=sm(p,.60,.70); spring=p>=.80
    P['wrap'].default_value=lerp(-.85,.85,wrap); P['tear'].default_value=lerp(1.6,.60,open_); P['dirt'].default_value=lerp(.0,2.4,sm(p,.4,.7))
    for a,b in P['mirror']: b.default_value=a.default_value
    for o in P['bale']+[P['film']]: o.hide_render=spring
    P['film'].hide_render=spring or wrap==0; P['snowy'].default_value=lerp(.2,.95,snow); P['snow'].location.z=lerp(-.05,0,snow); P['snow'].hide_render=snow==0
    P['cap'].hide_render=snow<.02 or spring; P['cap'].scale=(1,1,1); P['cap'].location.z=lerp(-.09,0,snow)
    P['spill'].hide_render=open_<.4
    for c,src in P['far']: c.hide_render=src.hide_render
    for o in P['heap']: o.hide_render=not spring
    P['grass'].hide_render=False; P['grass'].scale=(1,1,lerp(1,.45,sm(p,.45,.8))); P['green'].default_value=lerp(1,.25,sm(p,.45,.9))
    cold=snow; su=P['sun'].data; su.energy=lerp(4.4,1.5,cold) if not spring else 2.6; su.color=[lerp(a,b,cold) for a,b in zip((1,.90,.74),(.95,.96,1))]; su.angle=lerp(.03,.3,cold)
    e=P['sky'].color_ramp.elements; g=max(cold,.75 if spring else 0); e[0].color=(*[lerp(a,b,g) for a,b in zip((.78,.86,.92),(.80,.82,.85))],1); e[1].color=(*[lerp(a,b,g) for a,b in zip((.12,.32,.72),(.50,.58,.68))],1)
    a=math.radians(lerp(-62,-28,p)); d=lerp(5.3,4.5,p); aim(P['cam'],(math.sin(a)*d,-math.cos(a)*d,lerp(.85,1.25,p)),(0,0,lerp(.72,.42,sm(p,.7,.9)))); P['cam'].data.shift_x=-.10; P['cam'].data.dof.focus_distance=d-.5
if __name__=='__main__':
    a=sys.argv; w,h,spp=int(a[1]),int(a[2]),int(a[3]); s,P=build(w,h,spp); s.render.threads_mode='FIXED'; s.render.threads=int(a[4])
    import os,time
    for p in map(float,a[6].split(',')):
        t=time.time(); pose(P,p); s.render.filepath=os.path.abspath(a[5]+'%04d.png'%round(p*1000)); bpy.ops.render.render(write_still=True); print('frame',p,round(time.time()-t,1),flush=True)
