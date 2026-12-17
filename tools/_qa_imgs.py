import glob, os
from PIL import Image
os.chdir('/opt/data/workspace/compraventa-web-v3')
for f in sorted(glob.glob('assets/img/coches/*.jpg')):
    im = Image.open(f)
    print(os.path.basename(f), im.size, im.format, 'prog=', im.info.get('progressive'), os.path.getsize(f)//1024, 'KB', 'exif=', len(im.getexif()))
