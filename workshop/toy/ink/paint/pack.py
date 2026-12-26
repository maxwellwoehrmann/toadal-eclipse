"""pack.py in.png out.webp [colours]     a sheet of flat colours needs no more than 256 of them. They are chosen here so that nobody sees it:
the colours that cover a lot are kept exactly, the rest are the best middle ones for the soft pixels along the edges."""
import sys, numpy as np
from PIL import Image
def main(src, dst, n=256):
    a = np.array(Image.open(src).convert('RGBA')); h, w = a.shape[:2]; al = a[..., 3]; a[al < 4] = 0
    key = (a[..., 0].astype(np.uint32) << 24) | (a[..., 1].astype(np.uint32) << 16) | (a[..., 2].astype(np.uint32) << 8) | a[..., 3]
    u, inv, cnt = np.unique(key.ravel(), return_inverse=True, return_counts=True); inv = inv.ravel()
    c = np.stack([(u >> 24) & 255, (u >> 16) & 255, (u >> 8) & 255, u & 255], 1).astype(np.float32)
    if len(u) > n:
        # compare what one sees: colour times cover, and cover itself
        f = np.concatenate([c[:, :3] * c[:, 3:] / 255, c[:, 3:] * 0.9], 1); wt = np.sqrt(cnt.astype(np.float32))
        big = np.argsort(-cnt)[:40]; big = big[cnt[big] > w * h * 0.0004]; k = n - len(big); cen = [f[i] for i in big]
        rng = np.random.default_rng(1); d = np.min([((f - q) ** 2).sum(1) for q in cen], 0) if cen else np.full(len(f), 1e9)
        for _ in range(k):
            p = d * wt; i = rng.choice(len(f), p=p / p.sum()) if p.sum() > 0 else 0; cen.append(f[i]); d = np.minimum(d, ((f - f[i]) ** 2).sum(1))
        cen = np.array(cen, np.float32); fix = len(big)
        def near():
            out = np.empty(len(f), np.int32)
            for s in range(0, len(f), 20000): q = f[s:s + 20000]; out[s:s + 20000] = ((q ** 2).sum(1)[:, None] + (cen ** 2).sum(1)[None] - 2 * q @ cen.T).argmin(1)
            return out
        for _ in range(14):
            lab = near(); ws = np.bincount(lab, wt, n)
            for j in range(4):
                m = np.bincount(lab, wt * f[:, j], n) / np.maximum(ws, 1e-6); ok = ws > 0; ok[:fix] = False; cen[ok, j] = m[ok]
        lab = near(); alp = np.clip(cen[:, 3] / 0.9, 0, 255); rgb = np.where(alp[:, None] > 0.5, cen[:, :3] * 255 / np.maximum(alp[:, None], 1), 0); pal = np.concatenate([np.clip(rgb, 0, 255), alp[:, None]], 1).round().astype(np.uint8)
        # the soft edge of a colour is that colour, only less of it: otherwise one sees a line where it lies on itself
        main_ = c[big][c[big][:, 3] > 250][:, :3]
        if len(main_):
            q = pal[:, :3].astype(np.float32); dd = ((q[:, None] - main_[None]) ** 2).sum(2); j = dd.argmin(1); near_ = (dd.min(1) < 15 ** 2) & (pal[:, 3] < 251); pal[near_, :3] = main_[j[near_]].astype(np.uint8)
        pal[:fix] = c[big].astype(np.uint8); pal[pal[:, 3] > 251, 3] = 255; pal[pal[:, 3] < 4] = 0; out = pal[lab][inv].reshape(h, w, 4)
    else: out = a
    Image.fromarray(out).save(dst, 'WEBP', lossless=True, quality=100, method=6, exact=False)
    e = (out.astype(int) - a.astype(int)); e = np.abs(e[..., :3] * (a[..., 3:] / 255)).max(2); print('%d colours, worst %d, more than 12 off: %.3f%%' % (len(u), e.max(), 100 * (e > 12).mean()))
main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 256)
