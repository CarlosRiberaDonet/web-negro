import os
from PIL import Image, ImageChops, ImageStat

SRC = '/opt/data/profiles/web/cache/scratch/wallapop'
DST = '/opt/data/workspace/compraventa-web-v3/assets/img/coches'
MAP = [
    ('seat-6.jpg', 'mv-001.jpg'), ('seat-1.jpg', 'mv-001-2.jpg'), ('seat-4.jpg', 'mv-001-3.jpg'),
    ('seat-3.jpg', 'mv-001-4.jpg'), ('seat-7.jpg', 'mv-001-5.jpg'), ('seat-9.jpg', 'mv-001-6.jpg'),
    ('seat-8.jpg', 'mv-001-7.jpg'), ('seat-10.jpg', 'mv-001-8.jpg'),
    ('c3-1.jpg', 'mv-002.jpg'), ('c3-4.jpg', 'mv-002-2.jpg'), ('c3-7.jpg', 'mv-002-3.jpg'),
    ('c3-2.jpg', 'mv-002-4.jpg'), ('c3-5.jpg', 'mv-002-5.jpg'), ('c3-10.jpg', 'mv-002-6.jpg'),
    ('c3-11.jpg', 'mv-002-7.jpg'), ('c3-12.jpg', 'mv-002-8.jpg'),
]

def diff(a, b, crop=None):
    ia = Image.open(a).convert('RGB')
    ib = Image.open(b).convert('RGB')
    if crop:
        ia = ia.crop(crop(ia.size))
    size = (256, 256)
    return sum(ImageStat.Stat(ImageChops.difference(ia.resize(size), ib.resize(size))).mean) / 3

for s, d in MAP:
    print(f'{d:14} <- {s:12} diff={diff(os.path.join(SRC, s), os.path.join(DST, d)):.2f}')

# hero: c3-1 cropped to 16:9 then scaled
im = Image.open(os.path.join(SRC, 'c3-1.jpg')).convert('RGB')
w, h = im.size
tr = 16 / 9
if w / h > tr:
    nw = round(h * tr); left = (w - nw) // 2; box = (left, 0, left + nw, h)
else:
    nh = round(w / tr); top = (h - nh) // 2; box = (0, top, w, top + nh)
print(f'hero.jpg       <- c3-1 crop {diff(os.path.join(DST, "hero.jpg"), os.path.join(SRC, "c3-1.jpg"), crop=lambda sz: box):.2f}  src_size={im.size}')
# cross-check: wrong-vehicle diff (should be large)
print('control mv-001 vs c3-1:', f'{diff(os.path.join(SRC, "c3-1.jpg"), os.path.join(DST, "mv-001.jpg")):.2f}')
