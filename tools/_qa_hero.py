import os
from PIL import Image, ImageChops, ImageStat
SRC = '/opt/data/profiles/web/cache/scratch/wallapop'
DST = '/opt/data/workspace/compraventa-web-v3/assets/img/coches'
src = Image.open(os.path.join(SRC, 'c3-1.jpg')).convert('RGB')
w, h = src.size
tr = 16 / 9
if w / h > tr:
    nw = round(h * tr); left = (w - nw) // 2; box = (left, 0, left + nw, h)
else:
    nh = round(w / tr); top = (h - nh) // 2; box = (0, top, w, top + nh)
sc = src.crop(box)
hero = Image.open(os.path.join(DST, 'hero.jpg')).convert('RGB')
sz = (256, 256)
d = sum(ImageStat.Stat(ImageChops.difference(sc.resize(sz), hero.resize(sz))).mean) / 3
print('hero vs c3-1 crop diff =', round(d, 2), 'src', src.size, 'box', box)
for n in ['seat-6.jpg', 'c3-2.jpg', 'c3-4.jpg']:
    o = Image.open(os.path.join(SRC, n)).convert('RGB')
    dd = sum(ImageStat.Stat(ImageChops.difference(o.resize(sz), hero.resize(sz))).mean) / 3
    print('hero vs', n, round(dd, 2))
