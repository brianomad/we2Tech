#!/usr/bin/env python3
"""Compose unified we2Tech branded social images per platform.

Brand system:
  - Deep teal background #073B40
  - Yellow accent #FFC440
  - White logo chip with trimmed logo
  - One message: kicker + Chinese headline + article image card + brand footer

Platforms:
  instagram -> 1080x1350: top headline, middle article card, bottom service line + @we2tech
  threads   -> 1080x1080: top full-width article image, bottom kicker/headline/prompt
  linkedin  -> 1200x627:  left logo/kicker/headline, right article image card

Usage:
  python3 scripts/compose-social-image.py --platform instagram \
    --input article.jpg --output out.jpg --logo logo.png \
    --kicker "AI · 應用" --headline "18–28 字中文大標題" \
    --service-line "香港網站・App・系統開發" --threads-prompt "一句互動提問"
"""
import argparse
import re
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps

WIDTHS = {
    'instagram': (1080, 1350),
    'threads': (1080, 1080),
    'linkedin': (1200, 627),
}

BG = (7, 59, 64, 255)          # #073B40
BG_SOFT = (11, 74, 80, 255)    # subtle panel
YELLOW = (255, 196, 64, 255)   # #FFC440
WHITE = (255, 255, 255, 255)
SOFT = (196, 226, 222, 255)

DEFAULT_KICKER = '科技觀察'
DEFAULT_HEADLINE = 'we2Tech 科技觀察'
DEFAULT_SERVICE = '香港網站・App・系統開發'
DEFAULT_PROMPT = '你點睇呢個發展？'


def resample():
    if hasattr(Image, 'Resampling'):
        return Image.Resampling.LANCZOS
    return Image.LANCZOS


@lru_cache(maxsize=64)
def load_cjk_font(bold=False, size=32):
    """Load a Traditional-Chinese-capable font on Ubuntu or macOS."""
    candidates = []
    if bold:
        candidates += [
            ('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', ('HK', 'TC', 'SC')),
            ('/System/Library/Fonts/Hiragino Sans GB.ttc', ('W6',)),
            ('/System/Library/Fonts/STHeiti Medium.ttc', ('TC',)),
            ('/usr/share/fonts/truetype/droid/DroidSansFallbackFull.ttf', ()),
            ('/System/Library/Fonts/Supplemental/Arial Bold.ttf', ()),
        ]
    else:
        candidates += [
            ('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc', ('HK', 'TC', 'SC')),
            ('/System/Library/Fonts/Hiragino Sans GB.ttc', ('W3',)),
            ('/System/Library/Fonts/STHeiti Light.ttc', ('TC',)),
            ('/System/Library/Fonts/STHeiti Medium.ttc', ('TC',)),
            ('/usr/share/fonts/truetype/droid/DroidSansFallbackFull.ttf', ()),
            ('/System/Library/Fonts/Supplemental/Arial.ttf', ()),
        ]
    for path, prefer in candidates:
        if not Path(path).exists():
            continue
        if path.endswith('.ttc'):
            best = None
            for index in range(10):
                try:
                    font = ImageFont.truetype(path, size, index=index)
                except Exception:
                    break
                name = ' '.join(font.getname())
                if best is None:
                    best = font
                if any(token.upper() in name.upper() for token in prefer):
                    return font
            if best is not None:
                return best
        else:
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                continue
    return ImageFont.load_default()


def trim_logo(image):
    """Trim transparent and near-white margins around a logo."""
    image = ImageOps.exif_transpose(image).convert('RGBA')
    alpha_bbox = image.getchannel('A').getbbox()
    if alpha_bbox:
        image = image.crop(alpha_bbox)
    r, g, b, a = image.split()
    white = ImageChops.lighter(
        ImageChops.lighter(
            r.point(lambda v: 255 if v < 242 else 0),
            g.point(lambda v: 255 if v < 242 else 0),
        ),
        b.point(lambda v: 255 if v < 242 else 0),
    )
    opaque = a.point(lambda v: 255 if v > 16 else 0)
    mask = ImageChops.multiply(white, opaque)
    content_bbox = mask.getbbox()
    if content_bbox:
        image = image.crop(content_bbox)
    return image


def draw_logo_chip(canvas, logo_path, box):
    x, y, w, h, radius = box
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle([x, y, x + w, y + h], radius=radius, fill=WHITE)
    drawn = False
    if logo_path and Path(logo_path).exists():
        try:
            logo = trim_logo(Image.open(logo_path))
            max_w, max_h = w - 40, h - 24
            scale = min(max_w / logo.width, max_h / logo.height)
            new_size = (max(1, int(logo.width * scale)), max(1, int(logo.height * scale)))
            logo = logo.resize(new_size, resample())
            lx = x + (w - logo.width) // 2
            ly = y + (h - logo.height) // 2
            canvas.alpha_composite(logo, (lx, ly))
            drawn = True
        except Exception:
            drawn = False
    if not drawn:
        font = load_cjk_font(True, int(h * 0.42))
        text = 'we2Tech'
        tw = draw.textlength(text, font=font)
        draw.text((x + (w - tw) / 2, y + h * 0.2), text, font=font, fill=(15, 42, 46, 255))
    return canvas


def draw_backdrop(width, height):
    canvas = Image.new('RGBA', (width, height), BG)
    # Very subtle depth only; flat brand colour remains dominant.
    overlay = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    od.ellipse([width - 260, -220, width + 140, 180], fill=(255, 196, 64, 12))
    od.ellipse([-260, height - 260, 180, height + 180], fill=(11, 74, 80, 160))
    overlay = overlay.filter(ImageFilter.GaussianBlur(26))
    canvas.alpha_composite(overlay)
    return canvas


def rounded_mask(size, radius):
    mask = Image.new('L', size, 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=radius, fill=255)
    return mask


def paste_photo(canvas, article, box, radius=30, shadow=True):
    x, y, w, h = box
    if shadow:
        layer = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
        ld = ImageDraw.Draw(layer)
        ld.rounded_rectangle([x, y + 16, x + w, y + h + 16], radius=radius, fill=(0, 0, 0, 120))
        layer = layer.filter(ImageFilter.GaussianBlur(24))
        canvas.alpha_composite(layer)

    fitted = ImageOps.fit(article, (w, h), method=resample(), centering=(0.5, 0.5)).convert('RGBA')
    fitted.putalpha(rounded_mask((w, h), radius))
    canvas.alpha_composite(fitted, (x, y))

    if shadow:
        border = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
        bd = ImageDraw.Draw(border)
        bd.rounded_rectangle([x, y, x + w, y + h], radius=radius, outline=(255, 255, 255, 44), width=2)
        canvas.alpha_composite(border)


def tokenize(text):
    # Keep Latin words together; CJK and punctuation wrap per glyph.
    tokens = re.findall(r'[A-Za-z0-9]+(?:[.,%+\-][A-Za-z0-9]+)*|\s+|.', text or '')
    return tokens


def wrap_text(text, font, max_width):
    draw = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    lines = []
    current = ''
    for token in tokenize(str(text or '').strip()):
        if token.isspace():
            if current:
                current += ' '
            continue
        trial = current + token
        width = draw.textlength(trial, font=font)
        if width <= max_width or not current:
            current = trial
            continue
        lines.append(current.rstrip())
        current = token.lstrip()
        # Break a single very long word if needed.
        while draw.textlength(current, font=font) > max_width and len(current) > 1:
            cut = len(current)
            while cut > 1 and draw.textlength(current[:cut], font=font) > max_width:
                cut -= 1
            lines.append(current[:cut])
            current = current[cut:]
    if current.strip():
        lines.append(current.rstrip())
    return [line for line in lines if line]


def ellipsize(line, font, max_width):
    draw = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    value = line.rstrip()
    while value and draw.textlength(value + '…', font=font) > max_width:
        value = value[:-1]
    return (value.rstrip() + '…') if value else '…'


def fit_lines(text, bold, max_width, max_lines, max_size, min_size, step=2):
    """Return (font, lines, line_height) fitting within width and max lines."""
    size = max_size
    chosen = None
    while size >= min_size:
        font = load_cjk_font(bold, size)
        lines = wrap_text(text, font, max_width)
        if len(lines) <= max_lines and all(
            ImageDraw.Draw(Image.new('RGB', (1, 1))).textlength(line, font=font) <= max_width
            for line in lines
        ):
            chosen = (font, lines)
            break
        size -= step
    if chosen is None:
        font = load_cjk_font(bold, min_size)
        lines = wrap_text(text, font, max_width)[:max_lines]
        if not lines:
            lines = [' ']
        lines[-1] = ellipsize(lines[-1], font, max_width)
        chosen = (font, lines)
    font, lines = chosen
    return font, lines, int(font.size * 1.2)


def text_width(draw, text, font):
    return draw.textlength(text, font=font)


def draw_kicker(draw, x, y, text, size=28, max_width=900):
    font, lines, _ = fit_lines(text or DEFAULT_KICKER, True, max_width - 26, 1, size, 18)
    text_value = lines[0] if lines else ''
    bar_y = y + int(font.size * 0.28)
    draw.rounded_rectangle([x, bar_y, x + 10, bar_y + max(10, int(font.size * 0.45))], radius=3, fill=YELLOW)
    draw.text((x + 24, y), text_value, font=font, fill=YELLOW)
    return font.size


def draw_headline(draw, x, y, text, max_width, max_lines, max_size, min_size):
    font, lines, line_height = fit_lines(text or DEFAULT_HEADLINE, True, max_width, max_lines, max_size, min_size)
    current_y = y
    for line in lines:
        draw.text((x, current_y), line, font=font, fill=WHITE)
        current_y += line_height
    return current_y, font.size


def compose_instagram(canvas, article, logo_path, copy):
    width, height = WIDTHS['instagram']
    draw = ImageDraw.Draw(canvas)
    margin = 72
    content_w = width - margin * 2

    draw_kicker(draw, margin, 58, copy['kicker'], size=30, max_width=content_w)
    draw_headline(draw, margin, 112, copy['headline'], content_w, 2, 80, 54)

    paste_photo(canvas, article, (margin, 430, content_w, 640), radius=30)

    # Brand footer: white logo chip left, service line + handle right.
    draw_logo_chip(canvas, logo_path, (margin, 1134, 256, 92, 22))
    draw = ImageDraw.Draw(canvas)
    right_x = width - margin
    service_font, service_lines, _ = fit_lines(
        copy['service_line'] or DEFAULT_SERVICE, True, 640, 1, 34, 24
    )
    service = service_lines[0] if service_lines else ''
    draw.text(
        (right_x - text_width(draw, service, service_font), 1132),
        service,
        font=service_font,
        fill=WHITE,
    )
    handle_font = load_cjk_font(True, 30)
    handle = '@we2tech'
    draw.text(
        (right_x - text_width(draw, handle, handle_font), 1186),
        handle,
        font=handle_font,
        fill=YELLOW,
    )
    return canvas


def compose_threads(canvas, article, logo_path, copy):
    width, height = WIDTHS['threads']
    # Top half: full-width article image (no text overlay).
    image_height = 540
    fitted = ImageOps.fit(article, (width, image_height), method=resample(), centering=(0.5, 0.5)).convert('RGBA')
    canvas.alpha_composite(fitted, (0, 0))

    draw = ImageDraw.Draw(canvas)
    margin = 64
    content_w = width - margin * 2

    draw_kicker(draw, margin, 582, copy['kicker'], size=27, max_width=content_w)
    end_y, _ = draw_headline(draw, margin, 626, copy['headline'], content_w, 2, 68, 46)

    prompt_y = max(806, min(838, end_y + 24))
    prompt_font, prompt_lines, prompt_lh = fit_lines(
        copy['threads_prompt'] or DEFAULT_PROMPT, True, content_w, 2, 34, 24
    )
    for line in prompt_lines:
        draw.text((margin, prompt_y), line, font=prompt_font, fill=SOFT)
        prompt_y += prompt_lh

    draw_logo_chip(canvas, logo_path, (margin, 956, 232, 80, 20))
    draw = ImageDraw.Draw(canvas)
    handle_font = load_cjk_font(True, 28)
    handle = '@we2tech'
    draw.text(
        (width - margin - text_width(draw, handle, handle_font), 980),
        handle,
        font=handle_font,
        fill=YELLOW,
    )
    return canvas


def compose_linkedin(canvas, article, logo_path, copy):
    width, height = WIDTHS['linkedin']
    draw = ImageDraw.Draw(canvas)
    margin = 56
    left_w = 510

    paste_photo(canvas, article, (616, 52, 532, 523), radius=28)
    draw = ImageDraw.Draw(canvas)

    draw_logo_chip(canvas, logo_path, (margin, 54, 224, 78, 20))
    draw = ImageDraw.Draw(canvas)

    draw_kicker(draw, margin, 172, copy['kicker'], size=25, max_width=left_w)
    draw_headline(draw, margin, 216, copy['headline'], left_w, 3, 54, 34)

    # Brand footer
    draw.rounded_rectangle([margin, 506, margin + 64, 511], radius=2, fill=YELLOW)
    footer_font = load_cjk_font(True, 26)
    draw.text((margin, 528), 'we2tech.pro', font=footer_font, fill=WHITE)
    service_font, service_lines, _ = fit_lines(
        copy['service_line'] or DEFAULT_SERVICE, False, left_w, 1, 21, 15
    )
    if service_lines:
        draw.text((margin, 568), service_lines[0], font=service_font, fill=SOFT)
    return canvas


def compose(input_path, output_path, logo_path=None, platform='instagram', copy=None):
    if platform not in WIDTHS:
        platform = 'instagram'
    width, height = WIDTHS[platform]
    copy = copy or {}
    article = ImageOps.exif_transpose(Image.open(input_path)).convert('RGB')
    canvas = draw_backdrop(width, height)

    if platform == 'instagram':
        canvas = compose_instagram(canvas, article, logo_path, copy)
    elif platform == 'threads':
        canvas = compose_threads(canvas, article, logo_path, copy)
    else:
        canvas = compose_linkedin(canvas, article, logo_path, copy)

    out = canvas.convert('RGB')
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    out.save(output_path, 'JPEG', quality=90, optimize=True, progressive=True)
    return output_path


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--input', required=True)
    parser.add_argument('--output', required=True)
    parser.add_argument('--logo', default='')
    parser.add_argument('--platform', default='instagram', choices=['instagram', 'threads', 'linkedin'])
    parser.add_argument('--kicker', default=DEFAULT_KICKER)
    parser.add_argument('--headline', default=DEFAULT_HEADLINE)
    parser.add_argument('--service-line', default=DEFAULT_SERVICE)
    parser.add_argument('--threads-prompt', default=DEFAULT_PROMPT)
    args = parser.parse_args()
    copy = {
        'kicker': args.kicker or DEFAULT_KICKER,
        'headline': args.headline or DEFAULT_HEADLINE,
        'service_line': args.service_line or DEFAULT_SERVICE,
        'threads_prompt': args.threads_prompt or DEFAULT_PROMPT,
    }
    path = compose(args.input, args.output, args.logo or None, args.platform, copy)
    print(f'wrote {path} ({path.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
