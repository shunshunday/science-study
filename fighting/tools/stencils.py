"""Paint masks in airframe-local coordinates. Four quadrants, metres per pixel."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import math,random
N=2048
a=Image.new('RGBA',(2*N,2*N),(0,0,0,0))
d=ImageDraw.Draw(a)
ivory='#e6e4dc'
rust='#ca4322'
ink='#122132'
amber='#fdb83f'
black='#0e141c'
coral='#eb6253'
mist='#b9e6e1'
def coords(x,z):return (round(ox+x*k),round(oz+z*k))
def path(p,color,w):
 d.line([coords(*v) for v in p],color,width=max(1,round(w*k)),joint='curve')
def poly(p,c):
 d.polygon([coords(*v) for v in p],fill=c)
def line(x,z,h,w,c):
 path([(x-h*.5,z),(x+h*.5,z)],c,w)
def label(x,z,sz,val,c=ink,weight=775,turn=0):
 f=ImageFont.truetype('vendor/Oxanium.ttf',max(6,int(sz*k)))
 f.set_variation_by_axes([weight])
 if turn:
  w=max(10,round(f.getlength(val))+10);h=round(sz*k*1.8)+5
  mask=Image.new('L',(w,h),0)
  ImageDraw.Draw(mask).text((w//2,h//2),val,font=f,fill=255,anchor='mm')
  b=mask.rotate(turn,expand=True,resample=Image.Resampling.BICUBIC)
  l,t=coords(x,z)
  a.paste(c,(l-b.width//2,t-b.height//2,l-b.width//2+b.width,t-b.height//2+b.height),b)
 else:d.text(coords(x,z),val,font=f,fill=c,anchor='mm')
def patch(x,z,f,bg,fg,code):
 poly([(x+u*f,z+v*f) for u,v in [(-.48,-.18),(.48,-.18),(.48,.115),(.4,.18),(-.48,.18)]],bg)
 label(x,z-.017*f,.22*f,code,fg)
 line(x,z+.244*f,.94*f,.021*f,bg)
def badge(x,z,h,fg):
 for start,end in [(-22,109),(131,324)]:
  path([(x+h*.76*math.cos(math.radians(i)),z+h*.76*math.sin(math.radians(i))) for i in range(start,end)],fg,h*.09)
 poly([(x+u*h,z+v*h) for u,v in [(-.88,.91),(.43,-1.11),(.04,-.04)]],fg)
 poly([(x+u*h,z+v*h) for u,v in [(.43,-1.11),(.67,.58),(.13,-.07)]],fg)
def strip(x,z,h,s,c,angle=.1):
 for i in range(5):
  off=(i-2)*h*.2
  poly([(x+s*h*u,z+off+v*h) for u,v in [(-.23,.03+angle),(-.23,-.058+angle),(.23,-.058),(.23,.03)]],c)
def hatch(x,z,l,w,c,b):
 path([(x-l*.45,z-w*.5),(x+l*.5,z-w*.5),(x+l*.5,z+w*.3),(x+l*.44,z+w*.5),(x-l*.5,z+w*.5),(x-l*.5,z-w*.31),(x-l*.45,z-w*.5)],c,.018)
 for s in [-1,1]:line(x+s*l*.48,z,l*.09,w*.33,b)
for j in range(4):
 k=N/(20 if j<3 else 64)
 ox=(j%2+.5)*N;oz=(j//2+.5)*N
 if j==0:
  for s in (-1,1):
   x=s*5.99
   badge(x,3.19,.392,ink)
   label(x,3.74,.135,'AURORA',ink)
   line(x,3.87,.62,.022,rust)
   label(s*4.57,2.17,.28,'07',ivory,800)
   patch(s*2.21,-.13,.68,ink,ivory,'J-01')
   line(s*2.24,.17,.65,.047,rust)
   for i in range(4):line(s*2.27,.256+i*.048,.55-.06*i,.021,ink)
   label(1.5*s,-1.13,.124,'/ / /',ivory)
   strip(s*.98,-1.1,.37,s,amber)
   line(s*.89,-1.54,.14,.12,black)
   line(s*.91,-1.38,.11,.029,ivory)
   path([(s*4.7,1.487),(s*6.4,2.94),(s*6.51,3.07),(s*7.38,3.83)],ink,.047)
   patch(s*5.14,3.69,.56,black,amber,'LIFT')
   hatch(s*1.97,1.28,.45,.68,ink,rust)
  label(0,-5.34,.164,'07',ivory)
  line(0,-5.16,.25,.03,ivory)
  patch(0,.43,.5,ivory,ink,'K-7')
  strip(0,2.93,.34,1,ink)
 elif j==1:
  for s in (-1,1):
   label(s*2.54,-1.11,.243,'A-12',ivory)
   line(s*2.54,-.93,.75,.027,'#22cfbd')
   for n in range(3):line(s*2.54,-.85+.04*n,.6-.05*n,.013,mist)
   badge(s*2.73,1.032,.31,ivory)
   patch(s*5.38,3.93,.68,ivory,ink,'FAST')
   strip(s*5.54,3.38,.42,s,ivory,-.12)
   strip(s*1.42,-.81,.32,s,ink)
   line(s*2.78,-2.74,.52,.096,ink)
   line(s*2.78,-2.95,.52,.23,'#0a948f')
   line(s*2.78,-3.16,.5,.08,ink)
   path([(s*2.65,-4.84),(s*2.51,-3.75),(s*2.51,-3.28)],rust,.034)
   patch(s*3,3.69,.49,ink,ivory,'ION')
   line(s*2.94,3.3,.84,.089,ink)
   strip(s*2.78,2.63,.46,s,amber)
  label(0,.24,.36,'12',ink)
  label(0,.69,.158,'NEEDLE',ink)
  hatch(0,1.51,.46,.79,ink,amber)
  label(0,-7.57,.181,'12',ink)
 elif j==2:
  for s in (-1,1):
   label(s*7.98,-.2,.79,'33',ink,800)
   patch(s*7.98,.367,1.09,ink,ivory,'HVY')
   line(s*7.98,-.79,1.206,.071,ink)
   badge(s*3.18,-2.96,.52,ink)
   strip(s*3.18,-3.849,.65,s,ink)
   patch(s*3.18,1.81,.79,ink,ivory,'T-64')
   strip(6.13*s,2.18,.47,s,ink,.192)
   label(6.13*s,.08,.42,'CAUTION',ink,780,90*s)
   path([(s*5.48,-1.29),(s*5.48,.34),(s*5.31,.63),(s*5.31,1.98)],ivory,.032)
   hatch(s*4.87,-.46,.56,1.42,ink,amber)
  patch(0,-.43,1.21,ink,ivory,'MR-33')
  label(0,.029,.126,'ORBITAL DEFENSE',ink)
  hatch(0,1.94,1.22,1.83,ink,amber)
  label(0,1.96,.43,'07',ivory)
  label(0,2.35,.132,'HEAVY',ivory)
  line(0,1.53,.64,.041,amber)
 else:
  badge(0,-22,2.45,ivory)
  label(0,-18.1,1.27,'A U R O R A',ivory)
  label(0,7.6,3.68,'07',ivory)
  label(0,10.14,1.07,'CATAPULT',amber)
  line(0,11.25,7,.14,ivory)
  for s in (-1,1):
   for i in range(6):
    z=-14+i*7.64
    path([(s*2.97,z+1.28),(s*4.32,z),(s*5.65,z+1.28)],amber,.32)
    path([(s*2.97,z+2.022),(s*4.32,z+.73),(s*5.65,z+2.022)],ivory,.12)
    line(s*4.28,z-2.16,2.6,.117,ivory)
    label(s*4.28,z-1.37,.72,'DECK',ivory)
   path([(s*2.67,-27),(s*2.67,24)],ivory,.074)
   for i in range(84):line(s*2.4,-26+i*.613,.32 if i%4 else .57,.062,ivory)
  for i in range(4):
   z=-14+i*4
   path([(-1.57,z+1.34),(0,z),(1.57,z+1.34)],ivory,.38)
  for i in range(4):line(0,18+i*.79,3.26,.3,ivory)
  for x,name,number,subtitle,paint in [(-20,'D E I M O S','18','DRY DOCK',amber),(20,'C A L L I S T O','42','INDUCTION','#8ceaff')]:
   label(x,-19,1.34,name,ivory)
   label(x,7.54,3.49,number,ivory)
   label(x,10.12,1.02,subtitle,paint)
   if x<0:
    for s in (-1,1):
     for i in range(20):
      z=-16+i*2.1
      path([(x+s*3.1,z),(x+s*4.9,z+.95)],amber,.57)
      line(x+s*5.49,z,.64,.13,ivory)
     path([(x+s*2.63,-16),(x+s*2.63,27)],amber,.17)
    for i in range(4):path([(x-2.28,-13+i*4),(x,-14+i*4),(x+2.28,-13+i*4)],ivory,.67)
    badge(x,-23,2.53,amber)
   else:
    for s in (-1,1):
     for i in range(7):
      z=-16+i*6.18
      path([(x+s*5.24,z+1.24),(x+s*4.38,z-.61),(x+s*3.49,z+1.24)],paint,.31)
      line(x+s*4.38,z+2.16,1.86,.1,ivory)
     path([(x+s*2.74,-16),(x+s*2.74,27)],paint,.09)
     path([(x+s*2.55,-16),(x+s*2.55,27)],ivory,.046)
    for i in range(5):patch(x,-13+i*3,2.98,paint,ink,'R 0'+str(5-i))
    badge(x,-23,2.43,ivory)
   for i in range(6):line(x,14+i*.92,1.5+i*.42,.39,paint)
a.save(Path('data/stencils.png'))
