# python tools/samepng.py old new       which painted parts are no longer the same
import sys, os
from PIL import Image, ImageChops
a, b = sys.argv[1:3]; n = 0
for s in ('small', 'large'):
    A = set(f for f in os.listdir(f'{a}/{s}') if f.endswith('.png')); B = set(f for f in os.listdir(f'{b}/{s}') if f.endswith('.png'))
    print(s, 'new:', sorted(B - A), 'gone:', sorted(A - B))
    for f in sorted(A & B):
        p, q = Image.open(f'{a}/{s}/{f}').convert('RGBA'), Image.open(f'{b}/{s}/{f}').convert('RGBA')
        if p.size != q.size: print('  ', f, p.size, '->', q.size); n += 1
        else:
            d = ImageChops.difference(p, q); m = max(e[1] for e in d.getextrema())
            if m: print('  ', f, 'differs by up to', m, 'in', d.getbbox()); n += 1
print(n, 'changed')
