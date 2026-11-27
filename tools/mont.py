import sys, os
from PIL import Image
fs=sys.argv[2:]
ims=[Image.open(os.path.join(os.path.dirname(__file__),'..','shots',f+'.png')).resize((800,450)) for f in fs]
H=(len(ims)+1)//2
s=Image.new('RGB',(1600,450*H),'white')
for i,im in enumerate(ims): s.paste(im,((i%2)*800,(i//2)*450))
s.save(sys.argv[1])
