# Crumpled-film texture for the hero: red and green hold the surface direction, blue holds the mud.
import numpy as np; from PIL import Image
r=np.random.default_rng(8); n=1024; u=np.linspace(0,1,n); x,y=np.meshgrid(u,u); 
def noise(s,seed):
    q=np.random.default_rng(seed).random((s+2,s+2)); a,b=x*s,y*s; i,j=a.astype(int),b.astype(int); f,g=a-i,b-j; f=f*f*(3-2*f); g=g*g*(3-2*g); return (q[j,i]*(1-f)+q[j,i+1]*f)*(1-g)+(q[j+1,i]*(1-f)+q[j+1,i+1]*f)*g
def fbm(s,seed,o=6): return sum(noise(s*2**k,seed+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
wx,wy=x+.10*(fbm(3,1)-.5)+.02*(fbm(14,3)-.5),y+.10*(fbm(3,20)-.5)+.02*(fbm(14,9)-.5); h=np.zeros((n,n))
for k in range(170):
    a=r.random()*np.pi; cx,cy=r.random(2); q=(wx-cx)*np.cos(a)+(wy-cy)*np.sin(a); t=-(wx-cx)*np.sin(a)+(wy-cy)*np.cos(a); L=.08+r.random()**2*.5; env=np.exp(-(t/L)**4)*np.exp(-np.abs(q)/(.05+L*.4)); h+=env*np.sqrt(q*q+.0000025)*r.choice([-1,1])*(.35+r.random())*1.3
h+=.0025*(fbm(40,50)-.5)
gy,gx=np.gradient(h,1/n); s=np.percentile(np.hypot(gx,gy),98); mud=np.clip((fbm(3,70,8)+.32*(fbm(26,90)-.5)-.55)*7,0,1); mud=np.maximum(mud,np.clip(.45*(fbm(9,120,7)-.42)*3,0,.35))
im=np.stack([.5-gx/s*.5,.5-gy/s*.5,mud],-1); Image.fromarray((np.clip(im,0,1)*255).astype('u1')).save('filmtex.png')
