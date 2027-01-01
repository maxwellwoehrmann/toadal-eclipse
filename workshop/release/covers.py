"""Covers out of two pictures of the title page, cut above the menu:  python3 covers.py wide-0.png tall-0.png
   The pictures: node workshop/title/shot.js <online folder> 1600x1000@2 wide new '' '' 300, and 390x844@4 tall."""
import os, sys
from PIL import Image
w, t = [Image.open(p).convert('RGB') for p in sys.argv[1:3]]
out = os.path.dirname(os.path.abspath(__file__))
def cut(im, bottom, cx, size, name):
    b = im.height * bottom; r = size[0] / size[1]; W = min(b * r, im.width); h = W / r
    x = min(max(cx * im.width - W / 2, 0), im.width - W)
    im.crop((int(x), int(b - h), int(x + W), int(b))).resize(size, Image.LANCZOS).save(f'{out}/{name}', quality=90)
cut(w, .79, .55, (1200, 630), 'card.jpg'); cut(w, .79, .55, (1920, 1080), 'cover-landscape.jpg'); cut(w, .79, .55, (920, 430), 'header.jpg')
cut(t, .768, .5, (800, 1200), 'cover-portrait.jpg'); cut(t, .768, .5, (800, 800), 'cover-square.jpg'); cut(t, .768, .5, (1080, 1920), 'cover-story.jpg')
s = int(w.width * .245); x, y = int(w.width * .5 - s / 2), int(w.height * .795 - s)
w.crop((x, y, x + s, y + s)).resize((256, 256), Image.LANCZOS).save(out + '/icon.png')
