# presses raw dots into WebP. bake.js calls this: [[raw file, width, height, webp file, quality], ..]. exact: the colours under the transparent part are kept as bake.js laid them
import json, os, sys
from PIL import Image
for raw, w, h, out, q in json.loads(sys.argv[1]):
    Image.frombytes('RGBA', (w, h), open(raw, 'rb').read()).save(out, quality=q, method=5, alpha_quality=100, exact=True); os.remove(raw)
