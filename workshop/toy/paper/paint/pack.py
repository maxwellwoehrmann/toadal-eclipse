# python pack.py            lays the painted parts (out/<set>/*.png) into sheets (page/sheets/<group>-<set>.webp) and writes their places into page/paper.js, between /*SHEETS*/ and /*END*/
# A group that has not been painted anew (there is no out/<set>/<group>.json) keeps its sheet and its places
# one part: [x, y, w, h in the sheet, left, top from its origin]; what else is known about it stands in "about"
import json, os, sys, glob, hashlib, zlib
from PIL import Image
import numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
PAGE = R + os.environ.get('PAGE', 'page') + '/'
Q = json.load(open(R + 'paint/quality.json'))  # group: quality of the paint
def pack(items, W):  # skyline, tallest first
    sky = [(0, 0, W)]; at = {}; H = 0
    for n, w, h in sorted(items, key=lambda q: (-q[2], -q[1])):
        w += 2; h += 2; best = None
        for i in range(len(sky)):
            x = sky[i][0]
            if x + w > W: break
            y = 0; j = i; left = w
            while left > 0 and j < len(sky): y = max(y, sky[j][1]); left -= sky[j][2] if j > i else sky[j][0] + sky[j][2] - x; j += 1
            if left <= 0 and (best is None or (y + h, y) < best[0]): best = ((y + h, y), x, y)
        _, x, y = best; at[n] = (x + 1, y + 1); H = max(H, y + h); new = []
        for (a, b, c) in sky:
            if a + c <= x or a >= x + w: new.append((a, b, c)); continue
            if a < x: new.append((a, b, x - a))
            if a + c > x + w: new.append((x + w, b, a + c - x - w))
        new.append((x, y + h, w)); new.sort(); sky = []
        for s in new:
            if sky and sky[-1][1] == s[1] and sky[-1][0] + sky[-1][2] == s[0]: sky[-1] = (sky[-1][0], s[1], sky[-1][2] + s[2])
            else: sky.append(s)
    return at, H
def bleed(im, far=5):  # the colour of the paper runs on for a few dots under the transparent part, or the compressor would mix it with black and leave a grey seam round every piece
    a = np.array(im); done = a[..., 3] >= 40; rgb = np.where(done[..., None], a[..., :3], 0).astype(np.float32); flat = np.array([70, 90, 80], np.float32)
    def round_it(q):  # the sum over the eight dots round each
        p = np.pad(q, [(1, 1), (1, 1)] + [(0, 0)] * (q.ndim - 2)); return sum(p[1 + y:p.shape[0] - 1 + y, 1 + x:p.shape[1] - 1 + x] for y in (-1, 0, 1) for x in (-1, 0, 1) if x or y)
    for r in range(1, far + 1):  # one ring of dots after the other, and towards the last one it goes over into the plain colour
        n = round_it(done.astype(np.float32)); ring = ~done & (n > 0); t = max(0, (r - 2) / (far - 2)) * 0.5; rgb[ring] = (round_it(rgb * done[..., None])[ring] / n[ring][:, None]) * (1 - t) + flat * t; done |= ring
    a[..., :3] = np.where(done[..., None], np.clip(rgb, 0, 255), flat).astype(np.uint8); return Image.fromarray(a)
def main():
    T = {}; total = {}; js = PAGE + 'paper.js'; was = {}
    if os.path.exists(js): t = open(js).read(); was = json.loads(t[t.index('/*SHEETS*/') + 10:t.index('/*END*/')].strip().rstrip(';') or '{}')
    for s in ('small', 'large'):
        T[s] = dict(was.get(s, {}))
        for f in sorted(glob.glob(R + 'out/' + s + '/*.json')):
            g = os.path.basename(f)[:-5]; J = json.load(open(f)); ims = {n: Image.open(R + 'out/' + s + '/' + n + '.png').convert('RGBA') for n in J if J[n]['w']}
            if not ims: continue
            o = '%s-%s.webp' % (g, s); q = Q.get(g, Q['*']); q = q if isinstance(q, int) else q[s]; key = hashlib.md5((open(f).read() + str(q) + 'b%d' % (g in Q['bleed']) + str(Q.get('alpha')) + ''.join('%s%d' % (n, zlib.crc32(open(R + 'out/' + s + '/' + n + '.png', 'rb').read())) for n in ims)).encode()).hexdigest(); kept = R + 'out/' + s + '/' + g + '.kept'
            if os.path.exists(kept) and os.path.exists(PAGE + 'sheets/' + o):
                k = json.load(open(kept))
                if k['key'] == key: T[s][g] = k['table']; total[s] = total.get(s, 0) + k['kb']; continue
            area = sum((i.width + 2) * (i.height + 2) for i in ims.values()); wide = max(i.width for i in ims.values()) + 2; best = None
            for W in range(max(wide, 256), max(wide, 2305) + 1, 128):
                at, H = pack([(n, i.width, i.height) for n, i in ims.items()], W)
                if H > 3400: continue
                if best is None or W * H < best[0]: best = (W * H, W, H, at)
            _, W, H, at = best; sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            for n, i in ims.items(): sheet.paste(i, at[n])
            (bleed(sheet) if g in Q['bleed'] else sheet).save(PAGE + 'sheets/' + o, quality=q, method=6, alpha_quality=Q.get('alpha', 90), exact=g in Q['bleed'])
            kb = os.path.getsize(PAGE + 'sheets/' + o) / 1024; total[s] = total.get(s, 0) + kb
            print('%-22s %4d x %4d  %3d parts, %3.0f%% used, %6.1f KB' % (o, W, H, len(ims), 100 * area / W / H, kb))
            T[s][g] = {'size': [W, H], 'p': {n: [*at[n], ims[n].width, ims[n].height, J[n]['x'], J[n]['y']] for n in ims}}; json.dump({'key': key, 'table': T[s][g], 'kb': kb}, open(kept, 'w'))
        T[s] = {g: T[s][g] for g in sorted(T[s])}
    about = {n: q for n, q in was.get('about', {}).items() if any(n in T['small'][g]['p'] for g in T['small'])}
    for f in sorted(glob.glob(R + 'out/small/*.json')):
        for n, j in json.load(open(f)).items():
            if j.get('meta'): about[n] = j['meta']
    out = json.dumps({**T, 'about': about}, separators=(',', ':'))
    if os.path.exists(js):
        t = open(js).read(); a = t.index('/*SHEETS*/') + 10; b = t.index('/*END*/'); open(js, 'w').write(t[:a] + out + '; ' + t[b:])
    open(R + 'out/table.json', 'w').write(out); print('table %.1f KB;' % (len(out) / 1024), ', '.join('%s %.0f KB' % q for q in total.items()))
main()
