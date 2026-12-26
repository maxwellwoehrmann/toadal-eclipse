# python3 strip.py out.png cols width dir...
import sys,glob,os
from PIL import Image,ImageDraw
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=[]
for d in sys.argv[4:]: fs+=sorted(glob.glob(d+'/*.jpg')) if os.path.isdir(d) else [d]
ims=[]
for f in fs:
    i=Image.open(f).convert('RGB'); i=i.resize((w,int(i.height*w/i.width)),Image.LANCZOS); ImageDraw.Draw(i).text((6,4),os.path.basename(f)[:-4],fill=(255,255,0)); ims.append(i)
h=max(i.height for i in ims); rows=(len(ims)+cols-1)//cols; S=Image.new('RGB',(cols*(w+6),rows*(h+6)),(20,20,20))
for k,i in enumerate(ims): S.paste(i,((k%cols)*(w+6),(k//cols)*(h+6)))
S.save(out); print(S.size)
