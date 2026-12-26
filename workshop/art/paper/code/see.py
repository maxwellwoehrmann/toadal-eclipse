# ways of looking at a picture.  see.py in.png out.png how [args]
#   crop x y w h [zoom]   phone (390 px, three times enlarged beside itself)   sizes (1600, 400 and 90 px of a square crop x y w)   turn (upside down, mirrored, grey, squint)
import sys
from PIL import Image, ImageFilter, ImageOps
a = sys.argv; im = Image.open(a[1]).convert('RGB'); how = a[3]; n = [float(v) for v in a[4:]]
if how == 'crop': x, y, w, h = map(int, n[:4]); z = n[4] if len(n) > 4 else 1; im = im.crop((x, y, x + w, y + h)).resize((round(w * z), round(h * z)), Image.LANCZOS)
elif how == 'phone': p = im.resize((390, round(390 * im.height / im.width)), Image.LANCZOS); q = Image.new('RGB', (390 + 20 + 1170, p.height * 3), (24, 30, 34)); q.paste(p, (0, 0)); q.paste(p.resize((1170, p.height * 3), Image.NEAREST), (410, 0)); im = q
elif how == 'sizes': x, y, w = map(int, n[:3]); c = im.crop((x, y, x + w, y + w)); q = Image.new('RGB', (900 + 20 + 400 + 20 + 90, 900), (24, 30, 34)); q.paste(c.resize((900, 900), Image.LANCZOS), (0, 0)); q.paste(c.resize((400, 400), Image.LANCZOS), (920, 0)); q.paste(c.resize((90, 90), Image.LANCZOS), (1340, 0)); q.paste(c.resize((90, 90), Image.LANCZOS).resize((360, 360), Image.NEAREST), (920, 420)); im = q
elif how == 'turn': s = im.resize((840, round(840 * im.height / im.width)), Image.LANCZOS); q = Image.new('RGB', (1690, s.height * 2 + 10), (24, 30, 34)); g = ImageOps.grayscale(s); t = g.filter(ImageFilter.GaussianBlur(9)).point(lambda v: 20 if v < 58 else 86 if v < 100 else 150 if v < 158 else 235); q.paste(s.rotate(180), (0, 0)); q.paste(ImageOps.mirror(s), (850, 0)); q.paste(g.convert('RGB'), (0, s.height + 10)); q.paste(t.convert('RGB'), (850, s.height + 10)); im = q
im.save(a[2])
