# out/*.png -> site webp sets (large and small)
import glob,os,sys; import numpy as np; from PIL import Image, ImageEnhance as E
def grade(im,i=0):
    if i>=35: return E.Color(E.Brightness(im.convert('RGB')).enhance(1.22)).enhance(1.12)
    return E.Color(E.Contrast(im.convert('RGB')).enhance(1.13)).enhance(1.22)
def soft(im):
    # fade the shadow out before it reaches the picture edge
    a=np.asarray(im).copy(); h,w=a.shape[:2]; x=np.minimum(np.arange(w),w-1-np.arange(w))/w; y=(h-1-np.arange(h))/h; s=lambda v,e:np.clip(v/e,0,1)**1.5
    solid=a[...,3]>200; f=s(x,.09)[None,:]*s(y,.10)[:,None]; a[...,3]=np.where(solid,a[...,3],a[...,3]*f*.55); return Image.fromarray(a)
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(H,'../../assets/img/r/'); O=os.path.join(H,'out/') # renders are written to tools/renders/out
def key(f): return int(f[:-4].rsplit('_',1)[1])
for n,big,small,q,box in (('farm',1440,None,56,(.10,1)),('sand',1200,600,60,None),('panel',1200,600,70,None),('ring',1000,560,62,None)):
    fs=sorted(glob.glob(O+n+'_*.png'),key=key); print(n,len(fs))
    if n in sys.argv[1:] or not sys.argv[1:]:
        os.makedirs(R+n+'s',exist_ok=True); os.makedirs(R+n,exist_ok=True)
        for i,f in enumerate(fs):
            im=Image.open(f); im=grade(im,i) if n=='farm' else soft(im) if n!='ring' else im
            im.save(R+n+'/%02d.webp'%i,quality=q,method=5)
            if n=='farm': w=im.width; c=im.crop((int(w*.6-.29*w),0,int(w*.6+.29*w),im.height)); c.resize((round(c.width*.9),round(c.height*.9)),Image.LANCZOS).save(R+'farms/%02d.webp'%i,quality=54,method=5)
            else: im.resize((small,round(small*im.height/im.width)),Image.LANCZOS).save(R+n+'s/%02d.webp'%i,quality=56,method=5)
        def still(i,name,w):
            im=Image.open(fs[i]); im=grade(im,i) if n=='farm' else soft(im) if n!='ring' else im; im.resize((w,round(w*im.height/im.width)),Image.LANCZOS).save(R+name+'.webp',quality=76)
        if n=='farm' and len(fs)==44:
            for i,s in ((2,'summer'),(18,'autumn'),(32,'winter'),(41,'spring')): still(i,'farm-'+s,960)
        if n=='sand': still(-1,'sand-still',1200)
        if n=='panel' and len(fs)>5: still(4,'panel-still',1200)
        if n=='ring' and len(fs)==36:
            for i,s in ((7,'wrap'),(14,'bury'),(21,'fuse'),(35,'cool')): still(i,'ring-'+s,700)
