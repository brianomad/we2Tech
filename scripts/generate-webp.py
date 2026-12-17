#!/usr/bin/env python3
"""Generate WebP versions of public JPEG/PNG images for lighter page loads.

Requires Pillow: python3 -m pip install Pillow
Run from the repo root: python3 scripts/generate-webp.py

Existing originals are kept as fallbacks. The site uses <picture> with a
WebP <source> and the original image as the fallback <img>.
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
IMAGE_DIR = ROOT / 'public' / 'images'
QUALITY = 68
EXTS = {'.jpg', '.jpeg', '.png'}

count = 0
for path in sorted(IMAGE_DIR.rglob('*')):
    if path.suffix.lower() not in EXTS:
        continue
    out = path.with_suffix('.webp')
    if out.exists() and out.stat().st_mtime >= path.stat().st_mtime:
        continue
    with Image.open(path) as image:
        image = image.convert('RGB')
        image.save(out, 'WEBP', quality=QUALITY, method=6)
    count += 1

print(f'Generated/updated {count} WebP files')
