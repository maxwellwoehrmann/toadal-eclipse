import sys,glob,os
from PIL import Image,ImageDraw
P='/tmp/claude-0/s/994539699558/scratchpad/shots/v/'; pre,out,cols=sys.argv[1],sys.argv[2],int(sys.argv[3])
fs=sorted(f for f in glob.glob(P+pre+'-*.png'))
ims=[(os.path.basename(f)[len(pre)+1:-4],Image.open(f).convert('RGB')) for f in fs]
w=max(i.width for _,i in ims); h=max(i.height for _,i in ims)+14; rows=(len(ims)+cols-1)//cols
s=Image.new('RGB',(cols*(w+6),rows*(h+4)),(18,24,24)); d=ImageDraw.Draw(s)
for k,(n,i) in enumerate(ims):
    x,y=(k%cols)*(w+6),(k//cols)*(h+4); s.paste(i,(x,y+13)); d.text((x+2,y),n,fill=(250,250,200))
s.save(P+out+'.png'); print(s.size,len(ims))
