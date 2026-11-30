# -*- coding: utf-8 -*-
"""Generate app icons for the newborn care tracker (offline, local assets)."""
from PIL import Image, ImageDraw
import math, os

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "icons")
os.makedirs(OUT, exist_ok=True)

S = 4  # supersample factor
BASE = 512


def gradient(size, top, bottom):
    img = Image.new("RGB", (1, size), top)
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / max(1, size - 1)
        c = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        d.point((0, y), fill=c)
    return img.resize((size, size), Image.BILINEAR)


def draw_moon(size, bg, pad_ratio=0.0):
    n = size * S
    img = gradient(n, (247, 182, 122), (232, 145, 62)).convert("RGBA")
    mask = Image.new("L", (n, n), 0)
    d = ImageDraw.Draw(mask)

    # crescent = big circle minus offset circle
    cx, cy = n * 0.47, n * 0.50
    r = n * (0.30 - pad_ratio * 0.05)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    ox, oy = n * 0.58, n * 0.40
    ro = n * (0.275 - pad_ratio * 0.05)
    d.ellipse([ox - ro, oy - ro, ox + ro, oy + ro], fill=0)

    # sparkle (4-point star)
    sx, sy = n * 0.68, n * 0.66
    sr = n * 0.085
    star = []
    for k in range(8):
        ang = math.pi / 4 * k - math.pi / 2
        rad = sr if k % 2 == 0 else sr * 0.32
        star.append((sx + math.cos(ang) * rad, sy + math.sin(ang) * rad))
    d.polygon(star, fill=255)

    white = Image.new("RGBA", (n, n), (255, 252, 248, 255))
    img = Image.composite(white, img, mask)
    img = img.resize((size, size), Image.LANCZOS)

    if pad_ratio:  # maskable: extra safe padding inside a solid bg
        m = int(size * pad_ratio)
        full = gradient(size, (247, 182, 122), (232, 145, 62)).convert("RGBA")
        inner = img.resize((size - 2 * m, size - 2 * m), Image.LANCZOS)
        full.paste(inner, (m, m), inner)
        return full
    return img


icon = draw_moon(BASE, None)
icon.save(os.path.join(OUT, "icon-512.png"))
icon.resize((192, 192), Image.LANCZOS).save(os.path.join(OUT, "icon-192.png"))
icon.resize((180, 180), Image.LANCZOS).save(os.path.join(OUT, "apple-touch-icon.png"))
draw_moon(BASE, None, pad_ratio=0.12).save(os.path.join(OUT, "maskable-512.png"))
icon.resize((32, 32), Image.LANCZOS).save(os.path.join(OUT, "favicon-32.png"))
icon.resize((64, 64), Image.LANCZOS).save(os.path.join(OUT, "favicon-64.png"))
print("icons written to", OUT)
