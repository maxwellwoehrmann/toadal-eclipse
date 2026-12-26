# Are two folders of stills the same, dot for dot, and was every stroke the same on the way there?   python3 same.py before after [out.png]
import sys, json, os
from PIL import Image, ImageChops
a, b = sys.argv[1:3]; bad = 0; n = 0; frames = 0; ponds = 0; dots = 0; strokes = 0; worst = []
for f in sorted(os.listdir(a)):
    if not f.endswith('.trace.json'): continue
    act = f[:-11]; A = json.load(open(os.path.join(a, f)))
    if not os.path.exists(os.path.join(b, f)): print('MISSING', act); bad += 1; continue
    B = json.load(open(os.path.join(b, f)))
    if A['errs'] or B['errs']: print('ERRORS', act, A['errs'][:2], B['errs'][:2]); bad += 1
    k = next((i for i, (p, q) in enumerate(zip(A['frames'], B['frames'])) if p != q), None)
    frames += len(A['frames']); strokes += max([s['strokes'] for s in A['shots'].values()] or [0])
    if k is not None or len(A['frames']) != len(B['frames']): print(f'STROKES {act}: frame {k} of {len(A["frames"])}/{len(B["frames"])} is not the same'); bad += 1
    for s in A['shots']:
        n += 1
        if s not in B['shots']: print('MISSING', s); bad += 1; continue
        if A['shots'][s]['touches'] != B['shots'][s]['touches']: print('TOUCHES', s); bad += 1
        P, Q = A['shots'][s], B['shots'][s]
        if 'pond' in P and 'pond' in Q:
            if P['pond'] == Q['pond'] and P['dots'] == Q['dots']: ponds += 1; dots += P['dots']
            else: print('POND', s, 'is not the same'); bad += 1
        p, q = Image.open(os.path.join(a, s)).convert('RGB'), Image.open(os.path.join(b, s)).convert('RGB')
        if p.size != q.size: print('SIZE', s, p.size, q.size); bad += 1; continue
        d = ImageChops.difference(p, q); box = d.getbbox()
        if box and 'at' in P and P.get('pond') == Q.get('pond') and (box[0] >= P['at'][2] or box[2] <= P['at'][0] or box[1] >= P['at'][3] or box[3] <= P['at'][1]): print(f'       {s}: a few dots of the page beside the pond, in {box}'); page = globals().get('page', 0) + 1; continue
        if box:
            m = sum(1 for v in d.convert('L').point(lambda v: 255 if v else 0).getdata() if v); print(f'DOTS {s}: {m} dots differ, in {box}, by up to {max(x[1] for x in d.getextrema())}'); bad += 1; worst.append((m, s, box))
print(f'{n} stills, in {ponds} of them the pond is the same in all of its dots ({dots:,} in all), {frames} frames, {strokes:,} strokes of the pen: ' + ('all the same' if not bad else f'{bad} differences'))
if len(sys.argv) > 3 and worst:
    m, s, box = max(worst); p, q = Image.open(os.path.join(a, s)).convert('RGB'), Image.open(os.path.join(b, s)).convert('RGB'); x0, y0, x1, y1 = [max(0, v) for v in (box[0] - 40, box[1] - 40, box[2] + 40, box[3] + 40)]; P, Q = p.crop((x0, y0, x1, y1)), q.crop((x0, y0, x1, y1)); w = Image.new('RGB', (P.width * 2 + 10, P.height), 'white'); w.paste(P, (0, 0)); w.paste(Q, (P.width + 10, 0)); w.thumbnail((1800, 1400)); w.save(sys.argv[3])
