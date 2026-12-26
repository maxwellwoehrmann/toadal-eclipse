# python3 crop.py in.png out.png x y w h [zoom]
import sys
from PIL import Image
a = sys.argv; im = Image.open(a[1]).convert('RGB'); x, y, w, h = map(int, a[3:7]); z = float(a[7]) if len(a) > 7 else 1
im = im.crop((x, y, x + w, y + h)); im.resize((round(w * z), round(h * z)), Image.LANCZOS if z < 1 else Image.BICUBIC).save(a[2])
