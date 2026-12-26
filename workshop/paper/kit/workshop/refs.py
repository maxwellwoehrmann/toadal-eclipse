from PIL import Image, ImageDraw, ImageFont
A='/tmp/claude-0/s/994539699558/scratchpad/art/paper/'; R='/tmp/claude-0/s/994539699558/scratchpad/paper/ref/'
im={n:Image.open(A+n+'.png').convert('RGB') for n in ('screen','close','strike','cast')}
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
def wrap(d,s,w):
    L=['']
    for q in s.split(' '):
        if d.textlength((L[-1]+' '+q).strip(),font=F)>w and L[-1]: L.append(q)
        else: L[-1]=(L[-1]+' '+q).strip()
    return L
def row(out,items,h=360,pad=10,cols=9):
    d=ImageDraw.Draw(Image.new('RGB',(9,9))); cells=[]
    for name,box,cap in items:
        c=im[name].crop(box) if isinstance(name,str) else name; z=h/c.height; c=c.resize((round(c.width*z),h),Image.LANCZOS); cells.append((c,wrap(d,cap,c.width-4)))
    rows=[cells[i:i+cols] for i in range(0,len(cells),cols)]; W=max(sum(c.width+pad for c,_ in r)+pad for r in rows); tops=[max(len(t) for _,t in r)*21+10 for r in rows]; H=sum(h+t+pad for t in tops)
    o=Image.new('RGB',(W,H),(12,24,27)); d=ImageDraw.Draw(o); y=0
    for r,top in zip(rows,tops):
        x=pad
        for c,cap in r:
            o.paste(c,(x,y+top))
            for i,l in enumerate(cap): d.text((x,y+5+i*21),l,font=F,fill=(239,223,174))
            x+=c.width+pad
        y+=h+top+pad
    if W>1600: o=o.resize((1600,round(H*1600/W)),Image.LANCZOS)
    o.save(R+out,optimize=True); print(out,o.size)
row('1-piece.png',[('close',(0,1180,420,1480),'cut edge catches the light at the upper right, shadow at the lower left'),('close',(860,730,1180,960),'planes: three tones of ONE paint'),('close',(300,1380,700,1600),'a lip, a jaw, a throat: three pieces')],h=380)
row('2-planes.png',[('cast',(750,610,1570,1140),'dark at the lower left, light at the upper right, each edge of a plane cut with a few snips'),('cast',(100,690,690,1070),'the same on a small one: two planes are enough')],h=430)
row('3-slits.png',[('strike',(12,580,396,888),'a knife went through here: lids, mouth, nostrils. Nowhere else'),('cast',(1420,120,1850,560),'folds of a full throat; no line round it'),('close',(1180,170,1600,430),'three cuts make her face')],h=360)
row('4-shadow.png',[('close',(1120,560,1600,900),'far: a hair, 1 px'),('screen',(1090,795,1340,950),'near: 2 to 3 px, hard'),('close',(960,330,1130,640),'high up: 6 to 15 px, one soft step')],h=360)
row('5-eyes-frogs.png',[('cast',(960,640,1390,770),'him: gold, lid on the upper half'),('cast',(238,735,500,860),'toad: small, copper'),('cast',(1395,145,1690,275),'shut: a cushion and a line that hangs'),('cast',(690,1215,1000,1345),'tree frog: red ball, slit'),('cast',(1285,1215,1535,1345),'dart frog: black, a window'),('cast',(1925,1215,2190,1345),'bullfrog: gold, level look')],h=230,cols=3)
row('6-flies.png',[('screen',(282,392,552,580),'the big one'),('screen',(735,402,870,508),'arms folded: cap hangs low at the nose'),('screen',(596,290,700,385),'from the side'),('screen',(905,40,1190,190),'far off: four pieces and thick legs'),('close',(480,140,1115,650),'caught: the cap has flown up as brows')],h=300,cols=5)
row('8-hands.png',[('cast',(880,960,1090,1140),'him: 4 blunt fingers, cut in one go with the arm'),('cast',(745,1440,960,1575),'tree frog: a coin on every finger'),('cast',(930,410,1090,535),'dart frog: little axes'),('cast',(1680,1050,1830,1160),'Surinam: stars'),('screen',(395,575,560,700),'')][:4],h=260)
row('9-edges.png',[('screen',(330,600,770,730),'torn: only the dusk, clouds, one tree'),('screen',(465,565,600,810),'flames'),('screen',(1200,585,1360,800),'needles'),('screen',(100,370,330,790),'strips drawn over the scissors')],h=330)
