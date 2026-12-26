# python tools/crop.py in.png out.png x y w h scale      a part of a picture, magnified dot by dot
import sys
from PIL import Image
i, o, x, y, w, h, s = sys.argv[1:8]; x, y, w, h = map(int, (x, y, w, h)); s = float(s)
im = Image.open(i).convert('RGB').crop((x, y, x + w, y + h)); im.resize((round(w * s), round(h * s)), Image.NEAREST if s >= 1 else Image.LANCZOS).save(o)
