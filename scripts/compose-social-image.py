#!/usr/bin/env python3
"""Compose a 1080x1350 social image: article image on a we2Tech backdrop.

Usage:
  python3 scripts/compose-social-image.py --input article.jpg --output out.jpg \
      [--logo src/assets/we2Tech/we2Tech_logo2.png]
"""
import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

W, H = 1080, 1350
CARD_X, CARD_Y, CARD_W, CARD_H = 70, 110, 940, 940


def hex_rgb(value):
    value = value.lstrip('#')
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def blend(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def resample():
    if hasattr(Image, 'Resampling'):
        return Image.Resampling.LANCZOS
    return Image.LANCZOS


def find_font(bold=False):
    candidates = (
        [
            '/usr/share/fonts/truetype/ubuntu/Ubuntu-B.ttf',
            '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
            '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
            '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
            '/Library/Fonts/Arial Bold.ttf',
        ]
        if bold
        else [
            '/usr/share/fonts/truetype/ubuntu/Ubuntu-R.ttf',
            '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
            '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
            '/System/Library/Fonts/Supplemental/Arial.ttf',
            '/Library/Fonts/Arial.ttf',
        ]
    )
    for candidate in candidates:
        if Path(candidate).exists():
            try:
                return ImageFont.truetype(candidate, 30)
            except Exception:
                continue
    return ImageFont.load_default()


def rounded_mask(size, radius):
    mask = Image.new('L', size, 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=radius, fill=255)
    return mask


def build_backdrop():
    base = Image.new('RGB', (W, H), '#04211f')
    draw = ImageDraw.Draw(base)
    top = hex_rgb('#04211f')
    bottom = hex_rgb('#0a3b3a')
    accent = hex_rgb('#006D6D')
    for y in range(H):
        t = y / max(1, H - 1)
        color = blend(top, bottom, t)
        if t > 0.35:
            color = blend(color, accent, (t - 0.35) * 0.25)
        draw.line([(0, y), (W, y)], fill=color)

    overlay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    od.ellipse([W - 430, -240, W + 220, 410], fill=(0, 196, 180, 28))
    od.ellipse([-260, H - 460, 360, H + 160], fill=(0, 109, 109, 46))
    od.ellipse([W - 260, H - 260, W + 180, H + 180], fill=(0, 196, 180, 18))
    for gx in range(8):
        for gy in range(6):
            x = 800 + gx * 34 + gy * 6
            y = 48 + gy * 34
            od.ellipse([x, y, x + 4, y + 4], fill=(255, 255, 255, 26))
    overlay = overlay.filter(ImageFilter.GaussianBlur(28))
    base.paste(overlay, (0, 0), overlay)
    return base


def compose(input_path, output_path, logo_path=None):
    article = Image.open(input_path)
    article = ImageOps.exif_transpose(article).convert('RGB')
    backdrop = build_backdrop()

    # Soft shadow behind the article card.
    shadow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    sd.rounded_rectangle(
        [CARD_X, CARD_Y + 26, CARD_X + CARD_W, CARD_Y + CARD_H + 26],
        radius=36,
        fill=(0, 0, 0, 150),
    )
    shadow = shadow.filter(ImageFilter.GaussianBlur(34))
    backdrop_rgba = backdrop.convert('RGBA')
    backdrop_rgba.alpha_composite(shadow)

    fitted = ImageOps.fit(
        article,
        (CARD_W, CARD_H),
        method=resample(),
        centering=(0.5, 0.5),
    ).convert('RGBA')
    mask = rounded_mask((CARD_W, CARD_H), 36)
    fitted.putalpha(mask)
    backdrop_rgba.alpha_composite(fitted, (CARD_X, CARD_Y))

    # Thin light border around the photo.
    border = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    bd = ImageDraw.Draw(border)
    bd.rounded_rectangle(
        [CARD_X, CARD_Y, CARD_X + CARD_W, CARD_Y + CARD_H],
        radius=36,
        outline=(255, 255, 255, 66),
        width=3,
    )
    backdrop_rgba.alpha_composite(border)

    # Bottom brand strip.
    strip_y = 1120
    draw = ImageDraw.Draw(backdrop_rgba)
    chip = [CARD_X, strip_y, CARD_X + 430, strip_y + 118]
    draw.rounded_rectangle(chip, radius=26, fill=(248, 252, 252, 255))

    logo_drawn = False
    if logo_path and Path(logo_path).exists():
        try:
            logo = Image.open(logo_path).convert('RGBA')
            logo = ImageOps.exif_transpose(logo)
            bbox = logo.getbbox()
            if bbox:
                logo = logo.crop(bbox)
            max_w, max_h = 360, 68
            logo.thumbnail((max_w, max_h), resample())
            lx = CARD_X + (430 - logo.width) // 2
            ly = strip_y + (118 - logo.height) // 2
            backdrop_rgba.alpha_composite(logo, (lx, ly))
            logo_drawn = True
        except Exception:
            logo_drawn = False

    font_brand = find_font(bold=True)
    font_brand = ImageFont.truetype(font_brand.path, 46) if hasattr(font_brand, 'path') else font_brand
    font_sub = find_font(bold=False)
    font_sub = ImageFont.truetype(font_sub.path, 24) if hasattr(font_sub, 'path') else font_sub

    if not logo_drawn:
        draw.text((CARD_X + 46, strip_y + 26), 'we2Tech', font=font_brand, fill=(15, 42, 46, 255))

    right_x = CARD_X + CARD_W
    brand_text = 'we2tech.pro'
    sub_text = 'Hong Kong · Software Development'
    tw = draw.textlength(brand_text, font=font_brand)
    sw = draw.textlength(sub_text, font=font_sub)
    draw.text((right_x - tw, strip_y + 12), brand_text, font=font_brand, fill=(236, 250, 248, 255))
    draw.text((right_x - sw, strip_y + 72), sub_text, font=font_sub, fill=(158, 214, 210, 255))

    out = backdrop_rgba.convert('RGB')
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    out.save(output_path, 'JPEG', quality=90, optimize=True, progressive=True)
    return output_path


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--input', required=True)
    parser.add_argument('--output', required=True)
    parser.add_argument('--logo', default='')
    args = parser.parse_args()
    path = compose(args.input, args.output, args.logo or None)
    print(f'wrote {path} ({path.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
