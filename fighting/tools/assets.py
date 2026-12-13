from pathlib import Path
import os
import numpy as np
from PIL import Image, ImageFont, ImageDraw
import scipy.ndimage as ndi
import random,sys,soundfile as sf
out=Path('data')
def audio():
 for name,s in dict(drive='drive0',pass1='pass0',pass2='pass2',hit='hit1',burst='laser0',shot='laser2',boom='boom2',heavy='boom1',thunder='blast2',warning='alarm2',launch='warp0',pulse='ion0',boost='thrust0',radio='radio2',menu='void0',battle='war1',chase='run2',final='wing1',saturn='war2',crescendo='run0',trailer='end1',victory='wing2').items():
  x,sr=sf.read('sounds/'+s+'.wav')
  if name in ('hit','shot','burst','boom','heavy','radio','boost','warning','thunder','pulse'):
   j=np.where(abs(x).max(axis=1)>.10)[0][0]
   x=x[max(0,j-350):]
  if name=='crescendo':x=x[9*sr:60*sr]
  if name=='shot':x=x[:12500]
  if name=='radio':x=x[:16400]
  if name=='victory':x=x[16*sr:30*sr]
  if name in ('drive','menu','battle','chase','final','saturn','crescendo'):
   n=sr*(1 if name=='drive' else 3)
   fade=np.linspace(0,1,n)[:,None]
   x[-n:]=x[-n:]*(1-fade)+x[:n]*fade
   x=x[n:]
  else:
   n=min(len(x)//4,round(sr*(.9 if len(x)>sr*6 else .11)))
   x[-n:]*=np.linspace(1,0,n)[:,None]
   x[:80]*=np.linspace(0,1,80)[:,None]
  x*=min(0.92/np.max(np.abs(x)),.156/np.std(x))
  sf.write(out/(name+'.wav'),x,sr,subtype='PCM_16')
def fonts():
 chars=set(''.join(f.read_text('utf-8') for f in Path('src').glob('*.*') if f.suffix in ('.cpp','.h','.inl')))
 chars=sorted({c for c in chars if ord(c)>127}|set(chr(c) for c in range(32,127)))
 a=Image.new('L',(2048,2048));d=ImageDraw.Draw(a)
 fonts=[ImageFont.truetype(f,s) for f,s in [('vendor/Oxanium.ttf',86),(os.getenv('NOTO_SANS_JP', str(Path(os.environ['WINDIR'])/'Fonts'/'NotoSansJP-VF.ttf')),54)]]
 for f,w in zip(fonts,[650,630]):f.set_variation_by_axes([w])
 x=y=4;line=0
 with open(out/'glyphs.dat','w') as l:
  for c in chars:
   j=ord(c)>127;f=fonts[j]
   l0,t,r,b=f.getbbox(c,anchor='ls')
   w,h=r-l0+6,b-t+6
   if x+w>=2048:x=4;y+=line+3;line=0
   assert y+h<=2048,(c,y)
   d.text((x+3-l0,y+3-t),c,fill=255,font=f,anchor='ls')
   print(ord(c),x,y,w,h,l0-3,t-3,f.getlength(c),f.size,file=l)
   line=max(line,h);x+=w+3
 d.rectangle((0,0,2,2),fill=255)
 a.save(out/'font.png')
 print('glyphs',len(chars),y+line)
def material():
 random.seed(404);rand=random.random;ri=random.randint
 N=2048
 a=Image.new('L',(N,N),58);d=ImageDraw.Draw(a)
 mask=Image.new('L',(N,N));m=ImageDraw.Draw(mask)
 def panel(x,y,w,h,k):
  if k>0 and ((w>95 or h>95) and rand()<.92 or max(w,h)>220):
   if w>h*(.65+rand()*.7):
    b=ri(int(w*.25),int(w*.75));panel(x,y,b,h,k-1);panel(x+b,y,w-b,h,k-1)
   else:
    b=ri(int(h*.25),int(h*.75));panel(x,y,w,b,k-1);panel(x,y+b,w,h-b,k-1)
   return
  v=ri(138,172) if rand()>.16 else ri(90,127)
  p=ri(2,4) if rand()>.93 else 1
  x+=p;y+=p;w-=p*2+1;h-=p*2+1
  if w<2 or h<2:return
  c=min(ri(2,13),w//3,h//3) if rand()<.45 else 0
  d.polygon([(x+c,y),(x+w,y),(x+w,y+h-c),(x+w-c,y+h),(x,y+h),(x,y+c)],v)
  if w>30 and h>30:
   for i,j in [(5,5),(w-5,5),(w-5,h-5),(5,h-5)]:
    d.ellipse((x+i-1,y+j-1,x+i+1,y+j+1),fill=v-54)
   if rand()<.13:
    for j in range(10,h-10,6):d.rectangle((x+9,y+j,x+w-9,y+j+3),v-65)
   elif rand()<.37:
    for i in range(4):
     l=ri(3,min(w-17,26));m.rectangle((x+10,y+10+2*i,x+10+l,y+10+2*i),ri(110,240))
   elif rand()<.25:d.rectangle((x+9,y+9,x+w-9,y+h-9),outline=v-36,width=2)
 for i in range(4):
  for j in range(4):panel(i*512,j*512,512,512,9)
 r=np.random.default_rng(437)
 def noise(n):
  return np.asarray(Image.fromarray(r.normal(size=(n,n)).astype('f')).resize((N,N),Image.Resampling.BICUBIC))
 f=np.asarray(a).astype('f');b=ndi.gaussian_filter(f,.82,mode='wrap')
 y,x=np.gradient(b)
 wear=noise(2048)*4+noise(512)*3+noise(60)*4+noise(13)*5+noise(5)*3
 lumin=f*.68+wear+34+(b-ndi.gaussian_filter(b,7))*0.48+np.asarray(mask)*.3
 im=np.stack([128+x*1.45+wear*.33,128+y*1.45+noise(N)*3,lumin,128+noise(90)*13+wear*2],axis=2)
 Image.fromarray(np.clip(im,0,255).astype('uint8')).save(out/'plates.png',compress_level=2)
def field():
 rng=np.random.default_rng(2012)
 def fbm(s=1024):
  a=np.zeros((s,s),'f')
  for k in range(2,10):
   f=rng.normal(size=(2**k,2**k)).astype('f')
   from scipy.ndimage import zoom
   a+=zoom(f,s/len(f),order=3,grid_mode=True,mode='grid-wrap')*(.72**(k-2))
  return a
 data=np.stack([fbm() for i in range(4)],axis=-1)
 Image.fromarray(np.clip(128+data*33,0,255).astype('uint8')).save(out/'field.png')
if __name__=='__main__':
 for a in sys.argv[1:]:globals()[a]()
