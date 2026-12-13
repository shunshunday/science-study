import soundfile as sf, numpy as np, sys
from scipy.signal import resample_poly
A=[]
for n in sys.argv[1:]:
 name,*off = n.split(':')
 x,r=sf.read(('sounds/'+name+'.wav' if '/' not in name else name),always_2d=True)
 if off:x=x[int(r*float(off[0])):int(r*float(off[0]))+int(r*float(off[1]))]
 y=resample_poly(x.mean(axis=1),16000,r)
 y=y/(abs(y).max()+1e-7)*.76
 A.extend((y,np.zeros(4000)))
sf.write('aud.wav',np.concatenate(A),16000)
