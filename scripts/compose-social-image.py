#!/usr/bin/env python3
"""Compose per-platform social images on a we2Tech branded backdrop.

Platform variants:
  instagram  -> 1080x1350 portrait card
  threads    -> 1080x1080 square card
  linkedin   -> 1200x627 landscape split card

Usage:
  python3 scripts/compose-social-image.py --platform instagram \
      --input article.jpg --output out.jpg [--logo logo.png]
"""
import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

SPECS = {
    'instagram': {
        'width': 1080,
        'height': 1350,
        'photo': (70, 105, 940, 930, 36),
        'chip': (70, 1110, 430, 118, 26),
        'brand': (1010, 1122, 46, 'right'),
        'sub': (1010, 1182, 24, 'right'),
        'tagline': None,
    },
    'threads': {
        'width': 1080,
        'height': 1080,
        'photo': (64, 64, 952, 780, 34),
        'chip': (64, 884, 380, 110, 26),
        'brand': (1016, 894, 44, 'right'),
        'sub': (1016, 952, 22, 'right'),
        'tagline': None,
    },
    'linkedin': {
        'width': 1200,
        'height': 627,
        'photo': (620, 56, 530, 515, 28),
        'chip': (64, 72, 330, 92, 22),
        'brand': (64, 206, 54, 'left'),
        'sub': (64, 286, 25, 'left'),
        'tagline': (64, 340, 22, 'left', 'Practical insights for'),
        'tagline2': (64, 372, 22, 'left', 'business & product teams'),
    },
}


def hex_rgb(value):
    value = value.lstrip('#')
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def blend(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def resample():
    if hasattr(Image, 'Resampling'):
        return Image.Resampling.LANCZOS
    return Image.LANCZOS


def font_candidates(bold=False):
    if bold:
        return [
            '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
            '/usr/share/fonts/truetype/ubuntu/Ubuntu-B.ttf',
            '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
            '/Library/Fonts/Arial Bold.ttf',
        ]
    return [
        '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
        '/usr/share/fonts/truetype/ubuntu/Ubuntu-R.ttf',
        '/System/Library/Fonts/Supplemental/Arial.ttf',
        '/Library/Fonts/Arial.ttf',
    ]


def font_path(bold=False):
    for candidate in font_candidates(bold):
        if Path(candidate).exists():
            return candidate
    return None


def load_font(bold=False, size=24):
    path = font_path(bold)
    if path:
        try:
            return ImageFont.truetype(path, size)
        except Exception:
            pass
    return ImageFont.load_default()


def fit_font(draw, text, bold, max_size, max_width, min_size=12):
    size = max_size
    while size > min_size:
        font = load_font(bold, size)
        try:
            width = draw.textlength(text, font=font)
        except Exception:
            width = len(text) * size * 0.6
        if width <= max_width:
            return font
        size -= 1
    return load_font(bold, min_size)


def rounded_mask(size, radius):
    mask = Image.new('L', size, 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=radius, fill=255)
    return mask


def build_backdrop(width, height, platform):
    base = Image.new('RGB', (width, height), '#04211f')
    draw = ImageDraw.Draw(base)
    top = hex_rgb('#04211f')
    bottom = hex_rgb('#0a3b3a')
    accent = hex_rgb('#006D6D')
    for y in range(height):
        t = y / max(1, height - 1)
        color = blend(top, bottom, t)
        if t > 0.35:
            color = blend(color, accent, (t - 0.35) * 0.25)
        draw.line([(0, y), (width, y)], fill=color)

    overlay = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    if platform == 'linkedin':
        od.ellipse([520, -260, 1080, 300], fill=(0, 196, 180, 26))
        od.ellipse([-240, 360, 420, 760], fill=(0, 109, 109, 46))
        od.ellipse([-120, -180, 280, 220], fill=(0, 196, 180, 16))
        for gx in range(6):
            for gy in range(5):
                x = 56 + gx * 30
                y = 430 + gy * 28
                od.ellipse([x, y, x + 4, y + 4], fill=(255, 255, 255, 22))
    elif platform == 'threads':
        od.ellipse([width - 380, -230, width + 180, 330], fill=(0, 196, 180, 26))
        od.ellipse([-220, height - 320, 320, height + 220], fill=(0, 109, 109, 46))
        od.ellipse([width - 260, height - 260, width + 160, height + 160], fill=(0, 196, 180, 16))
        for gx in range(7):
            for gy in range(5):
                x = 760 + gx * 34 + gy * 5
                y = 40 + gy * 34
                od.ellipse([x, y, x + 4, y + 4], fill=(255, 255, 255, 24))
    else:
        od.ellipse([width - 430, -240, width + 220, 410], fill=(0, 196, 180, 28))
        od.ellipse([-260, height - 460, 360, height + 160], fill=(0, 109, 109, 46))
        od.ellipse([width - 260, height - 260, width + 180, height + 180], fill=(0, 196, 180, 18))
        for gx in range(8):
            for gy in range(6):
                x = 800 + gx * 34 + gy * 6
                y = 48 + gy * 34
                od.ellipse([x, y, x + 4, y + 4], fill=(255, 255, 255, 26))
    overlay = overlay.filter(ImageFilter.GaussianBlur(26))
    base = base.convert('RGBA')
    base.alpha_composite(overlay)
    return base


def paste_photo(backdrop, article, box):
    x, y, w, h, radius = box
    shadow = Image.new('RGBA', backdrop.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle([x, y + 24, x + w, y + h + 24], radius=radius + 2, fill=(0, 0, 0, 150))
    shadow = shadow.filter(ImageFilter.GaussianBlur(30))
    backdrop.alpha_composite(shadow)

    fitted = ImageOps.fit(article, (w, h), method=resample(), centering=(0.5, 0.5)).convert('RGBA')
    mask = rounded_mask((w, h), radius)
    fitted.putalpha(mask)
    backdrop.alpha_composite(fitted, (x, y))

    border = Image.new('RGBA', backdrop.size, (0, 0, 0, 0))
    bd = ImageDraw.Draw(border)
    bd.rounded_rectangle([x, y, x + w, y + h], radius=radius, outline=(255, 255, 255, 64), width=3)
    backdrop.alpha_composite(border)


def paste_logo_chip(backdrop, logo_path, chip):
    x, y, w, h, radius = chip
    draw = ImageDraw.Draw(backdrop)
    draw.rounded_rectangle([x, y, x + w, y + h], radius=radius, fill=(248, 252, 252, 255))
    if logo_path and Path(logo_path).exists():
        try:
            logo = ImageOps.exif_transpose(Image.open(logo_path)).convert('RGBA')
            bbox = logo.getbbox()
            if bbox:
                logo = logo.crop(bbox)
            logo.thumbnail((w - 76, h - 40), resample())
            lx = x + (w - logo.width) // 2
            ly = y + (h - logo.height) // 2
            backdrop.alpha_composite(logo, (lx, ly))
            return
        except Exception:
            pass
    font = fit_font(draw, 'we2Tech', True, int(h * 0.42), w - 56)
    tw = draw.textlength('we2Tech', font=font)
    draw.text((x + (w - tw) / 2, y + h * 0.25), 'we2Tech', font=font, fill=(15, 42, 46, 255))


def draw_right(draw, x, y, text, font, fill):
    width = draw.textlength(text, font=font)
    draw.text((x - width, y), text, font=font, fill=fill)


def draw_left(draw, x, y, text, font, fill, max_width=None):
    if max_width:
        font = fit_font(draw, text, False, getattr(font, 'size', 24), max_width, 12)
    draw.text((x, y), text, font=font, fill=fill)


def compose(input_path, output_path, logo_path=None, platform='instagram'):
    spec = SPECS.get(platform) or SPECS['instagram']
    width, height = spec['width'], spec['height']
    article = ImageOps.exif_transpose(Image.open(input_path)).convert('RGB')
    backdrop = build_backdrop(width, height, platform)

    paste_photo(backdrop, article, spec['photo'])
    paste_logo_chip(backdrop, logo_path, spec['chip'])

    draw = ImageDraw.Draw(backdrop)
    bx, by, bsize, balign = spec['brand']
    brand = 'we2tech.pro'
    brand_font = fit_font(draw, brand, True, bsize, 420)
    if balign == 'right':
        draw_right(draw, bx, by, brand, brand_font, (236, 250, 248, 255))
    else:
        draw_left(draw, bx, by, brand, brand_font, (236, 250, 248, 255), max_width=500)

    sx, sy, ssize, salign = spec['sub']
    sub = 'Hong Kong · Software Development'
    sub_font = fit_font(draw, sub, False, ssize, 450)
    if salign == 'right':
        draw_right(draw, sx, sy, sub, sub_font, (158, 214, 210, 255))
    else:
        draw_left(draw, sx, sy, sub, sub_font, (158, 214, 210, 255), max_width=500)

    if spec.get('tagline'):
        tx, ty, tsize, talign, ttext = spec['tagline']
        tfont = fit_font(draw, ttext, False, tsize, 480)
        draw_left(draw, tx, ty, ttext, tfont, (143, 211, 205, 255), max_width=480)
    if spec.get('tagline2'):
        tx, ty, tsize, talign, ttext = spec['tagline2']
        tfont = fit_font(draw, ttext, False, tsize, 480)
        draw_left(draw, tx, ty, ttext, tfont, (143, 211, 205, 255), max_width=480)

    out = backdrop.convert('RGB')
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    out.save(output_path, 'JPEG', quality=90, optimize=True, progressive=True)
    return output_path


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--input', required=True)
    parser.add_argument('--output', required=True)
    parser.add_argument('--logo', default='')
    parser.add_argument(
        '--platform',
        default='instagram',
        choices=['instagram', 'threads', 'linkedin'],
    )
    args = parser.parse_args()
    path = compose(args.input, args.output, args.logo or None, args.platform)
    print(f'wrote {path} ({path.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
