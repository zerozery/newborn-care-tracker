# -*- coding: utf-8 -*-
"""生成 Android 启动图标：legacy / round / adaptive foreground"""
import math
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, "android", "app", "src", "main", "res")

S = 4  # 超采样
BASE = 512


def gradient(size, top, bottom):
    img = Image.new("RGB", (1, size), top)
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / max(1, size - 1)
        c = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        d.point((0, y), fill=c)
    return img.resize((size, size), Image.BILINEAR)


def crescent_mask(n, scale=0.30, offset=(0.11, -0.10)):
    """返回月牙 + 星星的白色遮罩（n=画布边长，scale=相对半径）"""
    mask = Image.new("L", (n, n), 0)
    d = ImageDraw.Draw(mask)
    cx, cy = n * 0.5, n * 0.5
    r = n * scale
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    ox, oy = cx + n * offset[0], cy + n * offset[1]
    ro = n * (scale * 0.92)
    d.ellipse([ox - ro, oy - ro, ox + ro, oy + ro], fill=0)

    sx, sy = cx + n * 0.21, cy + n * 0.19
    sr = n * 0.085
    star = []
    for k in range(8):
        ang = math.pi / 4 * k - math.pi / 2
        rad = sr if k % 2 == 0 else sr * 0.32
        star.append((sx + math.cos(ang) * rad, sy + math.sin(ang) * rad))
    d.polygon(star, fill=255)
    return mask


def full_icon(size):
    n = size * S
    img = gradient(n, (247, 182, 122), (232, 145, 62)).convert("RGBA")
    white = Image.new("RGBA", (n, n), (255, 252, 248, 255))
    img = Image.composite(white, img, crescent_mask(n))
    return img.resize((size, size), Image.LANCZOS)


def round_icon(size):
    n = size * S
    img = full_icon(size).resize((n, n), Image.LANCZOS)
    mask = Image.new("L", (n, n), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, n, n], fill=255)
    out = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out.resize((size, size), Image.LANCZOS)


def foreground(size):
    """透明前景：月牙缩到画布 ~55%，给自适应图标留安全区"""
    n = size * S
    img = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    white = Image.new("RGBA", (n, n), (255, 252, 248, 255))
    img = Image.composite(white, img, crescent_mask(n, scale=0.30 * 0.86))
    return img.resize((size, size), Image.LANCZOS)


DENSITIES = {
    "mdpi": {"icon": 48, "fg": 108},
    "hdpi": {"icon": 72, "fg": 162},
    "xhdpi": {"icon": 96, "fg": 216},
    "xxhdpi": {"icon": 144, "fg": 324},
    "xxxhdpi": {"icon": 192, "fg": 432},
}

for dens, sizes in DENSITIES.items():
    d = os.path.join(RES, "mipmap-" + dens)
    os.makedirs(d, exist_ok=True)
    full_icon(sizes["icon"]).save(os.path.join(d, "ic_launcher.png"))
    round_icon(sizes["icon"]).save(os.path.join(d, "ic_launcher_round.png"))
    foreground(sizes["fg"]).save(os.path.join(d, "ic_launcher_foreground.png"))
    print("icon", dens, sizes)

# 自适应图标背景色
bg = os.path.join(RES, "values", "ic_launcher_background.xml")
with open(bg, "w", encoding="utf-8") as f:
    f.write(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        "<resources>\n"
        '    <color name="ic_launcher_background">#F2A65A</color>\n'
        "</resources>\n"
    )
print("background ->", bg)
