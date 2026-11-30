# Builds the three-phone picture used on the Ten Telescopes GitHub profile page from three app screenshots.
# Same layout as the picture it replaces: 1200 x 900, white, three phones with dark rounded bezels, a caption under each.
import sys
from PIL import Image, ImageDraw, ImageFont
shots, caps, out = sys.argv[1:4], ["Pick what you’re up to", "Tonight’s best targets", "What you’ll see"], sys.argv[4]
W, H, PW = 1200, 900, 338
SS = 2                                   # draw at twice the size, then shrink: smooth corners
canvas = Image.new('RGB', (W * SS, H * SS), 'white'); d = ImageDraw.Draw(canvas)
font = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 26 * SS)
gap = (W - 3 * PW) / 4
for i, (f, cap) in enumerate(zip(shots, caps)):
    im = Image.open(f).convert('RGB'); ph = round(PW * im.height / im.width)
    x, y, bez, rad = round((gap + i * (PW + gap)) * SS), 56 * SS, 9 * SS, 44 * SS
    d.rounded_rectangle([x - bez, y - bez, x + PW * SS + bez, y + ph * SS + bez], radius=rad + bez, fill=(10, 12, 28))
    scr = im.resize((PW * SS, ph * SS), Image.LANCZOS)
    mask = Image.new('L', scr.size, 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, scr.width - 1, scr.height - 1], radius=rad, fill=255)
    canvas.paste(scr, (x, y), mask)
    tw = d.textlength(cap, font=font)
    d.text((x + PW * SS / 2 - tw / 2, y + ph * SS + 30 * SS), cap, font=font, fill=(34, 40, 66))
canvas.resize((W, H), Image.LANCZOS).save(out, quality=88, optimize=True, progressive=True)
print(out, Image.open(out).size)
