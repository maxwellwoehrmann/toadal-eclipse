# blow up a screenshot with hard pixels, to judge what a 40 px picture really shows
import sys
from PIL import Image
a,b,k=sys.argv[1],sys.argv[2],int(sys.argv[3])
im=Image.open(a).convert('RGB')
if len(sys.argv)>4: im=im.crop(tuple(int(v) for v in sys.argv[4].split(',')))
im.resize((im.width*k,im.height*k),Image.NEAREST).save(b)
