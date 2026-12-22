#!/usr/bin/env python3
"""Return pixel dimensions for local candidate image files (JSON manifest)."""
import argparse
import json
from pathlib import Path

from PIL import Image


def dhash(image):
    resampling = getattr(Image, 'Resampling', Image).LANCZOS
    small = image.convert('L').resize((9, 8), resampling)
    pixels = list(small.getdata())
    bits = 0
    for row in range(8):
        for col in range(8):
            left = pixels[row * 9 + col]
            right = pixels[row * 9 + col + 1]
            bits = (bits << 1) | (1 if left > right else 0)
    return format(bits, '016x')


def inspect_file(path):
    try:
        with Image.open(path) as image:
            width = image.width
            height = image.height
            fmt = (image.format or '').lower()
            try:
                hash_value = dhash(image)
            except Exception:
                hash_value = ''
            return {
                'width': width,
                'height': height,
                'format': fmt,
                'dhash': hash_value,
            }
    except Exception as exc:
        return {'error': str(exc)[:200]}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--manifest', required=True)
    args = parser.parse_args()
    manifest = json.loads(Path(args.manifest).read_text(encoding='utf-8'))
    results = []
    for entry in manifest:
        info = inspect_file(entry['path'])
        results.append({'id': entry['id'], **info})
    print(json.dumps({'results': results}))


if __name__ == '__main__':
    main()
