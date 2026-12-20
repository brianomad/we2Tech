#!/usr/bin/env python3
"""Generate related JPG/WebP cover images for all cases.

Reads src/sections/case-data.js (id, title, tags) and writes:
  public/images/cases/case-<id>.jpg       (800x500)
  public/images/cases/case-<id>-400.jpg   (400x250)
  public/images/cases/case-<id>.webp
  public/images/cases/case-<id>-400.webp

Run: python3 scripts/generate-case-images.py
Requires Pillow.
"""
import re
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'src' / 'sections' / 'case-data.js'
OUT = ROOT / 'public' / 'images' / 'cases'
LOGO_OUT = OUT / 'logos'

ACCENTS = {
    'Booking': '#0E7490',
    'Cloud System': '#2563EB',
    'Membership': '#7C3AED',
    'eCommerce': '#DB2777',
    'Order Placement': '#F97316',
    'Web/Website': '#0EA5E9',
    'Mobile App': '#10B981',
    'Attendance': '#14B8A6',
    'Visitor Management': '#6366F1',
    'Blockchain': '#8B5CF6',
    'Loyalty': '#F59E0B',
    'Inventory': '#64748B',
    'Logistics': '#0284C7',
    'Data & Analytics': '#06B6D4',
    'Payment': '#16A34A',
    'Ticketing': '#E11D48',
}

TAG_LABELS = {
    'Booking': 'Booking',
    'Cloud System': 'Cloud System',
    'Membership': 'Membership',
    'eCommerce': 'eCommerce',
    'Order Placement': 'Order Placement',
    'Web/Website': 'Web/Website',
    'Mobile App': 'Mobile App',
    'Attendance': 'Attendance',
    'Visitor Management': 'Visitor Management',
    'Blockchain': 'Blockchain',
    'Loyalty': 'Loyalty',
    'Inventory': 'Inventory',
    'Logistics': 'Logistics',
    'Data & Analytics': 'Data & Analytics',
    'Payment': 'Payment',
    'Ticketing': 'Ticketing',
}

def load_font(size, bold=True):
    candidates = [
        '/System/Library/Fonts/Supplemental/Arial Bold.ttf' if bold else '/System/Library/Fonts/Supplemental/Arial.ttf',
        '/System/Library/Fonts/Helvetica.ttc',
        '/Library/Fonts/Arial.ttf',
        '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
        '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    ]
    for path in candidates:
        if Path(path).exists():
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                pass
    return ImageFont.load_default()

def parse_cases():
    text = DATA.read_text(encoding='utf-8')
    pattern = re.compile(
        r"\{\s*id:\s*(\d+),[\s\S]*?title:\s*'((?:\\'|[^'])*)'[\s\S]*?tags:\s*\[([^\]]*)\]\s*,?\s*\}",
        re.MULTILINE,
    )
    out = []
    for match in pattern.finditer(text):
        cid = int(match.group(1))
        title = match.group(2).replace("\\'", "'")
        tags = re.findall(r"'([^']+)'", match.group(3))
        out.append({'id': cid, 'title': title, 'tags': tags})
    if not out:
        raise SystemExit('Could not parse cases from case-data.js')
    return out

def hex_rgb(value):
    return tuple(int(value[i:i+2], 16) for i in (1, 3, 5))

def blend(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def wrap_text(draw, text, font, max_width, max_lines=2):
    words = text.split()
    lines = []
    current = ''
    for word in words:
        trial = (current + ' ' + word).strip()
        if draw.textlength(trial, font=font) <= max_width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
            if len(lines) >= max_lines:
                break
    if current and len(lines) < max_lines:
        lines.append(current)
    if len(lines) == max_lines and words:
        joined = ' '.join(lines)
        if len(joined) < len(text):
            while draw.textlength(lines[-1] + '…', font=font) > max_width and len(lines[-1]) > 1:
                lines[-1] = lines[-1][:-1]
            lines[-1] = lines[-1].rstrip() + '…'
    return lines

def draw_icon(draw, tag, cx, cy, scale, white, accent):
    s = scale
    if tag == 'Booking':
        draw.rounded_rectangle([cx-55*s, cy-48*s, cx+55*s, cy+55*s], radius=12*s, fill=white)
        draw.rounded_rectangle([cx-55*s, cy-48*s, cx+55*s, cy-20*s], radius=12*s, fill=accent)
        for i in range(3):
            draw.ellipse([cx-36*s+i*30*s, cy-10*s, cx-26*s+i*30*s, cy], fill=accent)
        draw.line([(cx-28*s, cy+22*s), (cx-5*s, cy+42*s), (cx+32*s, cy+5*s)], fill=accent, width=int(8*s), joint='curve')
    elif tag == 'Cloud System':
        draw.ellipse([cx-70*s, cy-32*s, cx-8*s, cy+30*s], fill=white)
        draw.ellipse([cx-32*s, cy-58*s, cx+38*s, cy+12*s], fill=white)
        draw.ellipse([cx+12*s, cy-28*s, cx+68*s, cy+28*s], fill=white)
        draw.rounded_rectangle([cx-48*s, cy+10*s, cx+62*s, cy+48*s], radius=14*s, fill=white)
        for i in range(3):
            draw.rounded_rectangle([cx-28*s, cy+20*s, cx+42*s, cy+25*s], radius=3*s, fill=accent)
            draw.rounded_rectangle([cx-28*s, cy+20*s+11*s, cx+42*s, cy+25*s+11*s], radius=3*s, fill=accent)
    elif tag == 'Membership':
        draw.rounded_rectangle([cx-68*s, cy-48*s, cx+68*s, cy+50*s], radius=12*s, fill=white)
        draw.rounded_rectangle([cx-68*s, cy-12*s, cx+68*s, cy+4*s], fill=accent)
        draw.ellipse([cx-44*s, cy+18*s, cx-20*s, cy+42*s], fill=accent)
        draw.rounded_rectangle([cx+4*s, cy+20*s, cx+50*s, cy+28*s], radius=4*s, fill=accent)
        draw.rounded_rectangle([cx+4*s, cy+34*s, cx+38*s, cy+41*s], radius=3*s, fill=accent)
    elif tag == 'eCommerce':
        draw.rounded_rectangle([cx-52*s, cy-34*s, cx+52*s, cy+58*s], radius=12*s, fill=white)
        draw.arc([cx-34*s, cy-70*s, cx+34*s, cy+8*s], start=180, end=360, fill=white, width=int(10*s))
        draw.ellipse([cx-30*s, cy-6*s, cx-10*s, cy+14*s], fill=accent)
        draw.ellipse([cx+10*s, cy-6*s, cx+30*s, cy+14*s], fill=accent)
    elif tag == 'Order Placement':
        draw.rounded_rectangle([cx-46*s, cy-62*s, cx+46*s, cy+66*s], radius=10*s, fill=white)
        for i in range(3):
            y = cy - 36*s + i * 28*s
            draw.ellipse([cx-32*s, y, cx-18*s, y+14*s], fill=accent)
            draw.rounded_rectangle([cx-4*s, y+4*s, cx+30*s, y+10*s], radius=3*s, fill=accent)
        draw.polygon([(cx+18*s, cy+54*s), (cx+46*s, cy+66*s), (cx+36*s, cy+38*s)], fill=white)
    elif tag == 'Web/Website':
        draw.rounded_rectangle([cx-68*s, cy-48*s, cx+68*s, cy+54*s], radius=10*s, fill=white)
        draw.rounded_rectangle([cx-68*s, cy-48*s, cx+68*s, cy-24*s], radius=10*s, fill=accent)
        for i in range(3):
            draw.ellipse([cx-56*s+i*14*s, cy-40*s, cx-48*s+i*14*s, cy-32*s], fill=white)
        draw.rounded_rectangle([cx-46*s, cy-12*s, cx+44*s, cy-2*s], radius=3*s, fill=accent)
        draw.rounded_rectangle([cx-46*s, cy+10*s, cx+16*s, cy+19*s], radius=3*s, fill=accent)
        draw.rounded_rectangle([cx-46*s, cy+30*s, cx+48*s, cy+38*s], radius=3*s, fill=accent)
    elif tag == 'Mobile App':
        draw.rounded_rectangle([cx-42*s, cy-68*s, cx+42*s, cy+68*s], radius=18*s, fill=white)
        draw.rounded_rectangle([cx-32*s, cy-52*s, cx+32*s, cy+48*s], radius=8*s, fill=accent)
        draw.ellipse([cx-7*s, cy+53*s, cx+7*s, cy+62*s], fill=accent)
        for i in range(2):
            draw.rounded_rectangle([cx-20*s, cy-26*s+i*26*s, cx+20*s, cy-14*s+i*26*s], radius=4*s, fill=white)
    elif tag == 'Attendance':
        draw.rounded_rectangle([cx-52*s, cy-66*s, cx+52*s, cy+64*s], radius=12*s, fill=white)
        draw.rounded_rectangle([cx-24*s, cy-78*s, cx+24*s, cy-56*s], radius=8*s, fill=accent)
        for i in range(3):
            y = cy - 28*s + i * 28*s
            draw.line([(cx-32*s, y+8*s), (cx-20*s, y+20*s), (cx-2*s, y-4*s)], fill=accent, width=int(6*s), joint='curve')
            draw.rounded_rectangle([cx+10*s, y+4*s, cx+34*s, y+11*s], radius=3*s, fill=accent)
    elif tag == 'Visitor Management':
        draw.rounded_rectangle([cx-62*s, cy-44*s, cx+62*s, cy+48*s], radius=12*s, fill=white)
        draw.ellipse([cx-48*s, cy-28*s, cx-8*s, cy+12*s], fill=accent)
        draw.rounded_rectangle([cx+8*s, cy-22*s, cx+48*s, cy-14*s], radius=4*s, fill=accent)
        draw.rounded_rectangle([cx+8*s, cy-2*s, cx+38*s, cy+5*s], radius=3*s, fill=accent)
        draw.rounded_rectangle([cx-48*s, cy+24*s, cx+48*s, cy+32*s], radius=4*s, fill=accent)
        draw.rounded_rectangle([cx-16*s, cy+50*s, cx+16*s, cy+80*s], radius=6*s, fill=white)
    elif tag == 'Blockchain':
        nodes = [(cx, cy-44*s), (cx-52*s, cy+28*s), (cx+52*s, cy+28*s)]
        for i in range(3):
            a = nodes[i]; b = nodes[(i+1) % 3]
            draw.line([a, b], fill=white, width=int(7*s))
        for nx, ny in nodes:
            draw.rounded_rectangle([nx-20*s, ny-20*s, nx+20*s, ny+20*s], radius=6*s, fill=white)
        draw.ellipse([cx-9*s, cy+36*s, cx+9*s, cy+54*s], fill=accent)
    elif tag == 'Loyalty':
        pts = []
        for i in range(10):
            r = (52 if i % 2 == 0 else 24) * s
            ang = -math.pi / 2 + i * math.pi / 5
            pts.append((cx + r * math.cos(ang), cy - 8*s + r * math.sin(ang)))
        draw.polygon(pts, fill=white)
        draw.ellipse([cx-14*s, cy+52*s, cx+14*s, cy+68*s], fill=accent)
    elif tag == 'Inventory':
        for i, (ox, oy) in enumerate([(-46, -38), (0, -38), (46, -38), (-23, 16), (23, 16)]):
            draw.rounded_rectangle([cx+ox*s-20*s, cy+oy*s-20*s, cx+ox*s+20*s, cy+oy*s+20*s], radius=5*s, fill=white)
            draw.line([(cx+ox*s-20*s, cy+oy*s-4*s), (cx+ox*s+20*s, cy+oy*s-4*s)], fill=accent, width=int(4*s))
    elif tag == 'Logistics':
        draw.rounded_rectangle([cx-68*s, cy-28*s, cx+30*s, cy+30*s], radius=8*s, fill=white)
        draw.rounded_rectangle([cx+30*s, cy-8*s, cx+66*s, cy+30*s], radius=8*s, fill=white)
        draw.polygon([(cx+30*s, cy-8*s), (cx+52*s, cy-28*s), (cx+66*s, cy-8*s)], fill=white)
        draw.ellipse([cx-44*s, cy+20*s, cx-20*s, cy+44*s], fill=white)
        draw.ellipse([cx+30*s, cy+20*s, cx+54*s, cy+44*s], fill=white)
        draw.ellipse([cx-36*s, cy+28*s, cx-28*s, cy+36*s], fill=accent)
        draw.ellipse([cx+38*s, cy+28*s, cx+46*s, cy+36*s], fill=accent)
    elif tag == 'Data & Analytics':
        draw.line([(cx-58*s, cy+48*s), (cx+62*s, cy+48*s)], fill=white, width=int(7*s))
        draw.line([(cx-58*s, cy+48*s), (cx-58*s, cy-50*s)], fill=white, width=int(7*s))
        heights = [42, 76, 58, 96]
        for i, h in enumerate(heights):
            x = cx - 38*s + i * 24*s
            draw.rounded_rectangle([x, cy+40*s-h*s, x+14*s, cy+40*s], radius=3*s, fill=white if i % 2 == 0 else accent)
    elif tag == 'Payment':
        draw.rounded_rectangle([cx-68*s, cy-44*s, cx+68*s, cy+44*s], radius=12*s, fill=white)
        draw.rectangle([cx-68*s, cy-18*s, cx+68*s, cy-4*s], fill=accent)
        draw.rounded_rectangle([cx-50*s, cy+10*s, cx-22*s, cy+30*s], radius=4*s, fill=accent)
        draw.rounded_rectangle([cx+6*s, cy+14*s, cx+48*s, cy+22*s], radius=4*s, fill=accent)
    elif tag == 'Ticketing':
        draw.rounded_rectangle([cx-68*s, cy-36*s, cx+68*s, cy+36*s], radius=10*s, fill=white)
        draw.ellipse([cx-82*s, cy-13*s, cx-56*s, cy+13*s], fill=accent)
        draw.ellipse([cx+56*s, cy-13*s, cx+82*s, cy+13*s], fill=accent)
        draw.line([(cx-34*s, cy-16*s), (cx-34*s, cy+16*s)], fill=accent, width=int(4*s))
        for i in range(3):
            draw.rounded_rectangle([cx-14*s, cy-14*s+i*11*s, cx+44*s, cy-7*s+i*11*s], radius=3*s, fill=accent)
    else:
        draw.ellipse([cx-54*s, cy-54*s, cx+54*s, cy+54*s], fill=white)
        draw.ellipse([cx-22*s, cy-22*s, cx+22*s, cy+22*s], fill=accent)

def draw_cover(case):
    cid = case['id']
    tags = case['tags'] or ['Web/Website']
    primary = tags[0]
    accent = hex_rgb(ACCENTS.get(primary, '#0E7490'))
    W, H = 800, 500
    img = Image.new('RGB', (W, H), '#04211f')
    draw = ImageDraw.Draw(img, 'RGBA')
    dark = (4 + (cid * 7) % 9, 28 + (cid * 3) % 14, 28 + (cid * 5) % 12)
    mid = blend(dark, accent, 0.40)
    for y in range(H):
        t = y / H
        draw.line([(0, y), (W, y)], fill=blend(dark, mid, t))
    # soft glows and subtle shapes (no text; keeps card overlay readable)
    draw.ellipse([W - 360, -220, W + 140, 300], fill=(127, 253, 253, 20))
    draw.ellipse([-200, H - 260, 240, H + 180], fill=accent + (30,))
    # subtle dot grid in upper-right area
    for gx in range(5):
        for gy in range(3):
            x = 520 + gx * 34 + (cid % 3) * 6
            y = 70 + gy * 34 + (cid % 4) * 4
            draw.ellipse([x, y, x + 3, y + 3], fill=(255, 255, 255, 32))
    # large related icon, upper-right, no wording
    cx = 560 + (cid % 3) * 22
    cy = 190 + (cid % 2) * 12
    draw.ellipse([cx - 132, cy - 132, cx + 132, cy + 132], outline=(255, 255, 255, 42), width=2)
    draw_icon(draw, primary, cx, cy, 1.45, (255, 255, 255, 240), accent + (255,))
    # bottom darkening for overlay text clarity
    for y in range(H):
        t = max(0.0, (y - H * 0.42) / (H * 0.58))
        draw.line([(0, y), (W, y)], fill=(0, 25, 25, int(120 * t)))
    return img

STOP_WORDS = {'a', 'an', 'the', 'and', 'or', 'of', 'for', '&', 'hong', 'kong'}


def logo_initials(title):
    words = [re.sub(r'[^A-Za-z0-9]', '', w) for w in title.split()]
    words = [w for w in words if w and w.lower() not in STOP_WORDS]
    if not words:
        return 'W2'
    if len(words) == 1:
        return words[0][:2].upper()
    return (words[0][0] + words[1][0]).upper()


def draw_logo(case):
    tags = case['tags'] or ['Web/Website']
    primary = tags[0]
    accent = hex_rgb(ACCENTS.get(primary, '#0E7490'))
    cid = case['id']
    size = 128
    # App-icon style rounded square with category gradient
    c1 = accent
    c2 = blend(accent, (4, 33, 31), 0.42 + (cid % 3) * 0.08)
    grad = Image.new('RGB', (size, size), c1)
    gd = ImageDraw.Draw(grad)
    for y in range(size):
        gd.line([(0, y), (size, y)], fill=blend(c1, c2, y / (size - 1)))
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([1, 1, size - 2, size - 2], radius=28, fill=255)
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    img.paste(grad, (0, 0), mask)
    draw = ImageDraw.Draw(img, 'RGBA')
    draw.rounded_rectangle([1, 1, size - 2, size - 2], radius=28, outline=(255, 255, 255, 52), width=2)

    # Rotate between three logo types: number, letters, simple icon
    style = cid % 3
    if style == 0:
        label = str(cid).zfill(2)
        f = load_font(60 if len(label) <= 2 else 46, True)
        bbox = draw.textbbox((0, 0), label, font=f)
        x = (size - (bbox[2] - bbox[0])) / 2 - bbox[0]
        y = (size - (bbox[3] - bbox[1])) / 2 - bbox[1]
        draw.text((x, y), label, font=f, fill=(255, 255, 255, 250))
    elif style == 1:
        initials = logo_initials(case['title'])
        f = load_font(58 if len(initials) == 2 else 72, True)
        bbox = draw.textbbox((0, 0), initials, font=f)
        x = (size - (bbox[2] - bbox[0])) / 2 - bbox[0]
        y = (size - (bbox[3] - bbox[1])) / 2 - bbox[1]
        draw.text((x, y), initials, font=f, fill=(255, 255, 255, 250))
    else:
        # simple category image inside the app badge
        dark_detail = (6, 38, 36, 220)
        draw_icon(draw, primary, size // 2, size // 2, 0.56, (255, 255, 255, 245), dark_detail)
    return img


def main():
    cases = parse_cases()
    OUT.mkdir(parents=True, exist_ok=True)
    LOGO_OUT.mkdir(parents=True, exist_ok=True)
    for case in cases:
        img = draw_cover(case)
        big_jpg = OUT / f"case-{case['id']}.jpg"
        big_webp = OUT / f"case-{case['id']}.webp"
        small = img.resize((400, 250), Image.LANCZOS)
        small_jpg = OUT / f"case-{case['id']}-400.jpg"
        small_webp = OUT / f"case-{case['id']}-400.webp"
        img.save(big_jpg, 'JPEG', quality=82, optimize=True)
        img.save(big_webp, 'WEBP', quality=80, method=4)
        small.save(small_jpg, 'JPEG', quality=82, optimize=True)
        small.save(small_webp, 'WEBP', quality=80, method=4)
        logo = draw_logo(case)
        logo.save(LOGO_OUT / f"case-{case['id']}.png", 'PNG', optimize=True)
    print(f'Generated images and logos for {len(cases)} cases')

if __name__ == '__main__':
    main()
