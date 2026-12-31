"""Pack rendered frames for the site.

usage: python pack.py <case|phone> <frames dir> <count> <out dir> [tier ...]

Each tier becomes one file: a 4-byte little-endian header length, a JSON
header {"sizes":[...]}, then the WebP frames back to back.
"""
import io, json, os, struct, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

mode, src, count, out = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
tiers = [int(t) for t in sys.argv[5:]] or [900, 1440, 2160]
QUALITY = {900: 74, 1440: 80, 2160: 80}
os.makedirs(out, exist_ok=True)


def find(i):
    for ext in ('webp', 'png'):
        p = os.path.join(src, f'{i:04d}.{ext}')
        if os.path.exists(p):
            return p


have = [i for i in range(count) if find(i)]
if len(have) < count:
    print(f'warning: {count - len(have)} frames missing, using the nearest one')


def soften(im):
    """Fade the floor shadow before it reaches the frame edge; leave the object alone."""
    a = np.asarray(im).astype(np.float32) / 255
    h, w = a.shape[:2]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    x, y = x / w, y / h
    ramp = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))
    mask = ramp(x / .2) * ramp((1 - x) / .16) * ramp((1 - y) / .22) * ramp(y / .2)
    solid = ramp((a[..., 3] - .86) / .12)
    a[..., 3] *= solid + (1 - solid) * mask * .86
    return Image.fromarray((a * 255 + .5).astype('uint8'), 'RGBA')


def encode(i):
    i = min(have, key=lambda j: abs(j - i))
    im = Image.open(find(i)).convert('RGBA')
    if mode == 'case':
        im = soften(im)
    # resize with premultiplied alpha so edges keep their colour
    pm = im.convert('RGBa')
    res = []
    for t in tiers:
        r = (pm if pm.width == t else pm.resize((t, t), Image.LANCZOS)).convert('RGBA')
        b = io.BytesIO()
        r.save(b, 'WEBP', quality=QUALITY.get(t, 80), alpha_quality=88, method=4)
        res.append(b.getvalue())
    return res


with ThreadPoolExecutor(4) as ex:
    rows = list(ex.map(encode, range(count)))
for k, t in enumerate(tiers):
    blobs = [r[k] for r in rows]
    head = json.dumps({'sizes': [len(b) for b in blobs]}, separators=(',', ':')).encode()
    path = os.path.join(out, f'{mode}-{t}.bin')
    with open(path, 'wb') as f:
        f.write(struct.pack('<I', len(head)) + head + b''.join(blobs))
    print(path, round(os.path.getsize(path) / 1e6, 2), 'MB')
