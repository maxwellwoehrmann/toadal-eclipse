# Presses the sheets of parcel fx. These stamps are flat: a few dozen paints and the mixtures along their edges. Pressed like photographs they weigh twice as much and get a haze round every edge,
# so here every paint is kept exactly, the mixtures share what is left of 256 colours, and nothing is lost after that. bake.js calls it in place of webp.py when PY says so:
#   PY=<this folder>/fx.press.sh node bake.js ../bake/fx.json --out ../out --name fx --density 1,2      (in paper/kit)
import json, os, sys
import numpy as np
from PIL import Image

def palette(col, n, most=150, near=5.0, rounds=4):
    """col: unique colours (premultiplied, float), n: how often. gives <= 255 colours"""
    order = np.argsort(-n); keep = []
    for i in order[:4000]:                                  # the paints: what covers most of the sheet, each once
        if len(keep) >= most: break
        if n[i] < 30: break
        if keep and np.min(np.abs(col[keep] - col[i]).sum(1)) < near: continue
        keep.append(i)
    P = col[keep].copy(); fixed = len(P)
    if len(col) > 9000:                                     # mixtures that differ by a hair count as one while the palette is made: it is the same picture in a tenth of the time
        c, i = np.unique(np.round(col / 5), axis=0, return_inverse=True); i = i.ravel(); w = np.bincount(i, n); col = np.stack([np.bincount(i, n * col[:, j]) / w for j in range(4)], 1); n = w
    # the rest: always the colour that is furthest from everything so far, then a few rounds of settling. Paints stay where they are
    d = np.full(len(col), 1e9)
    for p in P: d = np.minimum(d, ((col - p) ** 2).sum(1))
    w = np.sqrt(n)
    while len(P) < 255:
        i = int(np.argmax(d * w)); P = np.vstack([P, col[i]]); d = np.minimum(d, ((col - col[i]) ** 2).sum(1))
    for _ in range(rounds):
        a = nearest(col, P)
        for k in range(fixed, len(P)):
            m = a == k
            if m.any(): P[k] = np.average(col[m], axis=0, weights=n[m])
    return P

def nearest(c, P):
    out = np.empty(len(c), np.int32)
    for s in range(0, len(c), 8192): q = c[s:s + 8192]; out[s:s + 8192] = ((q[:, None, :] - P[None]) ** 2).sum(2).argmin(1)
    return out

for raw, w, h, out, q in json.loads(sys.argv[-1]):
    a = np.frombuffer(open(raw, 'rb').read(), np.uint8).reshape(h, w, 4).copy(); a[a[..., 3] == 0] = 0
    flat = a.reshape(-1, 4).astype(np.uint32); key = (flat[:, 0] << 24) | (flat[:, 1] << 16) | (flat[:, 2] << 8) | flat[:, 3]; k, back, n = np.unique(key, return_inverse=True, return_counts=True)
    u = np.stack([(k >> 24) & 255, (k >> 16) & 255, (k >> 8) & 255, k & 255], 1).astype(np.uint8); back = back.ravel()
    f = u.astype(np.float64); f[:, :3] *= f[:, 3:] / 255; seen = u[:, 3] > 0
    P = palette(f[seen], n[seen].astype(np.float64)); idx = nearest(f, P); alpha = np.clip(np.round(P[:, 3] / 17) * 17, 17, 255)
    Q = np.empty((len(P), 4)); Q[:, 3] = alpha; Q[:, :3] = np.clip(P[:, :3] * 255 / np.maximum(P[:, 3:], 1), 0, 255); Q = np.round(Q).astype(np.uint8)
    new = Q[idx]; new[~seen] = 0; im = Image.fromarray(new[back].reshape(h, w, 4))
    im.save(out, lossless=True, quality=80, method=4, exact=False); os.remove(raw)
    e = np.abs(new.astype(int) - u.astype(int))[seen]; print('  %s: %d colours, off by %.1f of 255 on average, %.0f KB' % (os.path.basename(out), len(P) + 1, float(np.average(e.mean(1), weights=n[seen])), os.path.getsize(out) / 1024))
