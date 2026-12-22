#!/usr/bin/env python3
"""Return pixel dimensions for local candidate image files (JSON manifest)."""
import argparse
import json
from pathlib import Path

from PIL import Image


def inspect_file(path):
    try:
        with Image.open(path) as image:
            image.verify()
        with Image.open(path) as image:
            return {
                'width': image.width,
                'height': image.height,
                'format': (image.format or '').lower(),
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
