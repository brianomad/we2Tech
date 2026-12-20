#!/usr/bin/env python3
"""Generate clean text-free cover images for the 6 featured real projects.

Outputs 1200x630 WebP files in public/images/real-projects/.
Run: python3 scripts/generate-real-project-images.py
Requires Pillow.
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'images' / 'real-projects'

PROJECTS = [
    ('pet-care-marketplace', '#C08A55', 'pet'),
    ('candle-brand-storefront', '#C97B63', 'candle'),
    ('driving-school-marketplace', '#2F80ED', 'car'),
    ('student-community-app', '#F2994A', 'cap'),
    ('qimen-dun-jia-app', '#7C3AED', 'grid'),
    ('couples-private-space-app', '#DB2777', 'heart'),
]


def hex_rgb(value):
    return tuple(int(value[i:i+2], 16) for i in (1, 3, 5))


def blend(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def draw_heart(d, cx, cy, s, fill):
    r = s * 0.32
    d.ellipse([cx-r*1.05, cy-r*1.1, cx+r*0.95, cy+r*0.9], fill=fill)
    d.ellipse([cx-r*0.15, cy-r*1.1, cx+r*1.55, cy+r*0.9], fill=fill)
    d.polygon([(cx-r*1.0, cy-r*0.05), (cx+r*1.45, cy-r*0.05), (cx+r*0.22, cy+r*1.45)], fill=fill)


def draw_icon(d, kind, cx, cy, accent):
    white = (255, 255, 255, 238)
    soft = (255, 255, 255, 45)
    if kind == 'pet':
        d.ellipse([cx-70, cy-10, cx+70, cy+95], fill=white)
        for ox, oy in [(-78, -70), (-25, -105), (35, -105), (88, -68)]:
            d.ellipse([cx+ox-27, cy+oy-27, cx+ox+27, cy+oy+27], fill=white)
        d.ellipse([cx+120, cy-120, cx+150, cy-90], fill=accent + (255,))
    elif kind == 'candle':
        d.rounded_rectangle([cx-45, cy-10, cx+45, cy+105], radius=12, fill=white)
        d.rectangle([cx-8, cy-42, cx+8, cy-10], fill=white)
        d.polygon([(cx, cy-115), (cx+24, cy-62), (cx-24, cy-62)], fill=accent + (255,))
        d.ellipse([cx-28, cy-82, cx+28, cy-38], fill=accent + (230,))
        d.line([(cx+50, cy+15), (cx+98, cy+15), (cx+82, cy+90), (cx+66, cy+90)], fill=soft, width=10)
    elif kind == 'car':
        d.rounded_rectangle([cx-105, cy-25, cx+105, cy+55], radius=26, fill=white)
        d.rounded_rectangle([cx-65, cy-62, cx+65, cy+5], radius=22, fill=white)
        d.ellipse([cx-95, cy+35, cx-45, cy+85], fill=(4, 33, 31, 255), outline=white, width=10)
        d.ellipse([cx+45, cy+35, cx+95, cy+85], fill=(4, 33, 31, 255), outline=white, width=10)
        d.rounded_rectangle([cx-20, cy+40, cx+20, cy+65], radius=6, fill=accent + (255,))
    elif kind == 'cap':
        d.polygon([(cx, cy-80), (cx+140, cy-15), (cx, cy+50), (cx-140, cy-15)], fill=white)
        d.rounded_rectangle([cx-72, cy+38, cx+72, cy+92], radius=12, fill=white)
        d.line([(cx+120, cy+10), (cx+120, cy+88)], fill=white, width=10)
        d.ellipse([cx+108, cy+82, cx+132, cy+106], fill=accent + (255,))
    elif kind == 'grid':
        n = 3
        size = 62
        gap = 12
        total = n * size + (n - 1) * gap
        x0 = cx - total // 2
        y0 = cy - total // 2
        for i in range(n):
            for j in range(n):
                fill = accent + (220,) if (i + j) % 2 == 0 else soft
                d.rounded_rectangle([x0+i*(size+gap), y0+j*(size+gap), x0+i*(size+gap)+size, y0+j*(size+gap)+size], radius=10, fill=fill, outline=white, width=2)
        d.ellipse([cx-108, cy-108, cx+108, cy+108], outline=white, width=4)
    elif kind == 'heart':
        draw_heart(d, cx-42, cy-18, 92, white)
        d.rounded_rectangle([cx-18, cy+42, cx+118, cy+108], radius=28, fill=white)
        d.polygon([(cx+42, cy+100), (cx+20, cy+138), (cx+62, cy+104)], fill=white)
        for k in range(3):
            d.ellipse([cx+8+k*30, cy+64, cx+20+k*30, cy+76], fill=accent + (255,))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    W, H = 1200, 630
    for index, (slug, accent_hex, kind) in enumerate(PROJECTS):
        accent = hex_rgb(accent_hex)
        img = Image.new('RGB', (W, H), '#04211f')
        d = ImageDraw.Draw(img, 'RGBA')
        for y in range(H):
            t = y / H
            d.line([(0, y), (W, y)], fill=blend((4, 25, 25), blend((4, 25, 25), accent, 0.40), t))
        d.ellipse([W - 420, -220, W + 160, 360], fill=(127, 253, 253, 20))
        d.ellipse([-220, H - 300, 300, H + 220], fill=accent + (26,))
        for gx in range(6):
            for gy in range(4):
                x = 780 + gx * 36 + index * 5
                y = 60 + gy * 36 + index * 4
                d.ellipse([x, y, x + 3, y + 3], fill=(255, 255, 255, 28))
        cx, cy = 870 + (index % 2) * 20, 290
        d.ellipse([cx - 190, cy - 190, cx + 190, cy + 190], outline=(255, 255, 255, 46), width=3)
        draw_icon(d, kind, cx, cy, accent)
        for y in range(H):
            t = max(0.0, (y - H * 0.45) / (H * 0.55))
            d.line([(0, y), (W, y)], fill=(0, 22, 22, int(100 * t)))
        path = OUT / f'{slug}.webp'
        img.save(path, 'WEBP', quality=84, method=6)
        print(path, path.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main()
