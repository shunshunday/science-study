from PIL import Image,ImageDraw
s=4
im=Image.new('RGBA',(256*s,256*s))
d=ImageDraw.Draw(im)
def shape(*points):return [int(i*s) for i in points]
d.rounded_rectangle(shape(2,2,254,254),s*56,fill='#08111d',outline='#33465c',width=3*s)
for i in range(110,0,-1):
 v=i/110
 d.ellipse(shape(128-i,128-i,128+i,128+i),fill=(round(8+(1-v)*29),round(17+(1-v)*29),round(29+(1-v)*24)))
d.arc(shape(37,38,215,216),130,320,fill='#ff9855',width=10*s)
d.arc(shape(37,38,215,216),340,468,fill='#ff9855',width=10*s)
d.polygon(shape(26,232,171,11,131,122),fill='#fff2d9')
d.polygon(shape(171,11,193,187,141,121),fill='#ff843e')
im.resize((256,256),Image.Resampling.LANCZOS).save('src/flight.ico',sizes=[(i,i) for i in [16,24,32,48,64,128,256]])
