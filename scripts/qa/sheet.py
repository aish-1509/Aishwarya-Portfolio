# Contact sheets: n screenshots per sheet, 2 columns, labelled.
import sys, glob, os
from PIL import Image, ImageDraw
src, prefix, out = sys.argv[1], sys.argv[2], sys.argv[3]
per = int(sys.argv[4]) if len(sys.argv) > 4 else 6
cols = int(sys.argv[5]) if len(sys.argv) > 5 else 2
files = sorted(glob.glob(os.path.join(src, prefix + "*.png")))
W = 760
for s in range(0, len(files), per):
    chunk = files[s:s + per]
    ims = []
    for f in chunk:
        im = Image.open(f).convert("RGB")
        h = int(im.height * W / im.width)
        ims.append((os.path.basename(f), im.resize((W, h))))
    rows = (len(ims) + cols - 1) // cols
    rh = max(i.height for _, i in ims) + 22
    sheet = Image.new("RGB", (cols * W + (cols - 1) * 8, rows * rh), "white")
    d = ImageDraw.Draw(sheet)
    for k, (name, im) in enumerate(ims):
        x = (k % cols) * (W + 8); y = (k // cols) * rh
        sheet.paste(im, (x, y + 20)); d.text((x + 4, y + 4), name, fill=(200, 0, 80))
    p = f"{out}-{s // per:02d}.png"; sheet.save(p); print(p)
