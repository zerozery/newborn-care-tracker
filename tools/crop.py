# -*- coding: utf-8 -*-
"""把 500px 视口截图居中裁成 390px 应用宽度"""
import os
import sys
from PIL import Image

folder = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "shots")
APP_W = int(sys.argv[2]) if len(sys.argv) > 2 else 780  # 390 * 2x

for name in sorted(os.listdir(folder)):
    if not name.startswith("raw-") or not name.endswith(".png"):
        continue
    src = os.path.join(folder, name)
    im = Image.open(src)
    w, h = im.size
    if w <= APP_W:
        out = im
    else:
        left = (w - APP_W) // 2
        out = im.crop((left, 0, left + APP_W, h))
    dst = os.path.join(folder, name[4:])
    out.save(dst)
    print("cropped", name, "->", os.path.basename(dst), out.size)
