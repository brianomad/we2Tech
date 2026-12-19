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
    title = case['title']
    tags = case['tags'] or ['Web/Website']
    primary = tags[0]
    accent = hex_rgb(ACCENTS.get(primary, '#0E7490'))
    # vary base gradient slightly per case
    W, H = 800, 500
    img = Image.new('RGB', (W, H), '#04211f')
    draw = ImageDraw.Draw(img, 'RGBA')
    dark = (4 + (cid * 7) % 9, 30 + (cid * 3) % 12, 29 + (cid * 5) % 11)
    mid = blend(dark, accent, 0.42)
    for y in range(H):
        t = y / H
        draw.line([(0, y), (W, y)], fill=blend(dark, mid, t))
    # decorative shapes vary by id
    draw.ellipse([W - 220 - (cid % 5) * 10, -150, W + 120, 190], fill=(127, 253, 253, 18))
    draw.ellipse([-160, H - 210, 180 + (cid % 4) * 20, H + 140], fill=accent + (34,))
    for i in range(4):
        x = 520 + ((cid * 37 + i * 73) % 240)
        y = 60 + ((cid * 53 + i * 47) % 360)
        draw.ellipse([x, y, x + 4, y + 4], fill=(255, 255, 255, 55))
    # left accent and eyebrow
    draw.rounded_rectangle([44, 70, 100, 76], radius=3, fill=accent + (255,))
    f_small = load_font(16, True)
    f_title = load_font(38, True)
    f_tag = load_font(15, True)
    f_panel = load_font(17, True)
    draw.text((44, 88), 'CASE STUDY', font=f_small, fill=(127, 253, 253, 230))
    # title
    lines = wrap_text(draw, title, f_title, 470, max_lines=2)
    y = 122
    for line in lines:
        draw.text((44, y), line, font=f_title, fill=(255, 255, 255, 255))
        y += 46
    # tag chips
    x = 44
    y = max(y + 12, 250)
    for tag in tags[:3]:
        label = TAG_LABELS.get(tag, tag)
        w = int(draw.textlength(label, font=f_tag)) + 26
        if x + w > 500:
            break
        draw.rounded_rectangle([x, y, x + w, y + 30], radius=15, fill=(255, 255, 255, 24), outline=(255, 255, 255, 85), width=1)
        draw.text((x + 13, y + 6), label, font=f_tag, fill=(255, 255, 255, 240))
        x += w + 10
    draw.text((44, 448), 'we2Tech', font=f_small, fill=(255, 255, 255, 170))
    # right icon panel
    px0, py0, px1, py1 = 560, 78, 756, 422
    draw.rounded_rectangle([px0, py0, px1, py1], radius=22, fill=(255, 255, 255, 18), outline=(255, 255, 255, 78), width=2)
    draw_icon(draw, primary, (px0 + px1) // 2, (py0 + py1) // 2 - 18, 0.92, (255, 255, 255, 238), accent + (255,))
    label = TAG_LABELS.get(primary, primary)
    tw = draw.textlength(label, font=f_panel)
    draw.text(((px0 + px1 - tw) / 2, py1 - 42), label, font=f_panel, fill=(255, 255, 255, 240))
    return img

def main():
    cases = parse_cases()
    OUT.mkdir(parents=True, exist_ok=True)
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
    print(f'Generated images for {len(cases)} cases')

if __name__ == '__main__':
    main()
