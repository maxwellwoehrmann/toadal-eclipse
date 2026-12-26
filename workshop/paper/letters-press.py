#!/tmp/claude-0/s/994539699558/scratchpad/studio/env/bin/python
"""Presses sheets of FLAT paper (letters, signs, black shapes) for bake.js: 150 colours, chosen by k-means, then lossless WebP.
   Half the size of the usual lossy press and crisper, for there is nothing in a letter but three colours and their edges. Not for anything with a painted grain.
       cd paper/kit;  PY=../letters-press.py node bake.js ../bake/letters.json --out ../out --name letters --density 1,2
   bake.js calls it as it calls webp.py: -I, the script it would have run, [[raw dots, width, height, webp file, quality], ..]"""
import json, os, sys
import numpy as np
from PIL import Image
for raw, w, h, out, _ in json.loads(sys.argv[-1]):
    A = np.frombuffer(open(raw, 'rb').read(), np.uint8).reshape(h * w, 4).copy()
    A[A[:, 3] < 8] = 0
    U, back, n = np.unique(A, axis=0, return_inverse=True, return_counts=True)
    back = back.reshape(-1)
    X = U.astype(np.float64); P = np.concatenate([X[:, :3] * X[:, 3:] / 255, X[:, 3:]], 1)  # what the eye gets: colour times paint
    W = np.sqrt(n.astype(np.float64))
    K = min(int(os.environ.get("COLOURS", 150)), len(U)); first = np.argsort(-n)[:24]; C = [P[i] for i in first]  # the colours of the paper itself, exactly; then always whatever is furthest from all chosen so far
    d = np.min([((P - c) ** 2).sum(1) for c in C], 0)
    while len(C) < K:
        i = int(np.argmax(d * W)); C.append(P[i]); d = np.minimum(d, ((P - P[i]) ** 2).sum(1))
    C = np.array(C)
    for _i in range(14):
        D = (P ** 2).sum(1)[:, None] + (C ** 2).sum(1)[None] - 2 * P @ C.T; a = D.argmin(1)
        for k in range(24, len(C)):
            m = a == k
            if m.any(): C[k] = (P[m] * W[m, None]).sum(0) / W[m].sum()
    D = (P ** 2).sum(1)[:, None] + (C ** 2).sum(1)[None] - 2 * P @ C.T; a = D.argmin(1)
    al = np.clip(C[:, 3:], 0, 255); rgb = np.where(al > 0.5, C[:, :3] * 255 / np.maximum(al, 0.5), 0); Q = np.clip(np.rint(np.concatenate([rgb, al], 1)), 0, 255).astype(np.uint8)
    img = Image.fromarray(Q[a][back].reshape(h, w, 4), 'RGBA'); img.save(out, lossless=True, quality=100, method=6, exact=False); os.remove(raw)
    err = np.abs(P - C[a]).max(1); print('%s: %d colours of %d, worst %.0f of 255, %.1f KB' % (os.path.basename(out), len(C), len(U), err.max(), os.path.getsize(out) / 1024))
