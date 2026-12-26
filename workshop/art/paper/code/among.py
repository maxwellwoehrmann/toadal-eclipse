# the picture among published games, all cropped to the same size; and squint tests
import sys
from PIL import Image, ImageFilter, ImageOps
R = '/tmp/claude-0/s/994539699558/scratchpad/'; me = Image.open(sys.argv[1]).convert('RGB'); out = sys.argv[2]; s = 400
def fit(p, cx=0.5): im = Image.open(R + p).convert('RGB'); k = s / min(im.size); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); x = round((im.width - s) * cx); y = (im.height - s) // 2; return im.crop((x, y, x + s, y + s))
m = me.resize((s, round(s * me.height / me.width)), Image.LANCZOS)
cells = [fit('refs/art/pub/lamb-library_hero.jpg'), fit('refs/art/pub/mutazione-library_hero.jpg', 0.75), fit('refs/art/pub/oldman-library_hero.jpg', 0.8), fit('refs/art/pub/pikuniku-library_hero.jpg'), m, fit('refs/art/pub/carto-library_hero.jpg'), fit('refs/art/steam/1717510-library_hero.jpg', 0.4), fit('refs/art/pub/grindstone-library_hero.jpg', 0.9), fit('refs/art/pub/frogdet-library_hero.jpg', 0.8)]
W = Image.new('RGB', (3 * (s + 10) + 10, 3 * (s + 10) + 10), (28, 40, 52))
for i, c in enumerate(cells): W.paste(c, (10 + i % 3 * (s + 10), 10 + i // 3 * (s + 10)))
W.save(out)
if len(sys.argv) > 3:
    a = me.resize((560, 533), Image.LANCZOS); g = ImageOps.grayscale(a).filter(ImageFilter.GaussianBlur(7)); t = g.point(lambda v: 18 if v < 60 else 90 if v < 105 else 160 if v < 165 else 240); q = Image.new('RGB', (3 * 570 + 10, 553), (128, 128, 128)); q.paste(a, (10, 10)); q.paste(g.convert('RGB'), (580, 10)); q.paste(t.convert('RGB'), (1150, 10)); q.save(sys.argv[3])
