"""Captures App Store 6,9" (1290x2796) : fond pastel, iPhone dessiné, titres arrondis, mascottes."""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1290, 2796
NUN = '/tmp/claude-0/s/186151105942/scratchpad/fonts/nunito/Nunito-{}.ttf'
INTER = '/usr/share/fonts/opentype/inter/Inter-{}.otf'
ROBOTS = '/home/user/scout/app/assets/robots/{}.webp'
INK = (29, 27, 34)

TEXT = {
    'fr': [
        ('Les repos qui\ndécollent', 'Expliqués en une phrase, mis à jour\ntoutes les 3 heures'),
        ("Compris d'un\ncoup d'œil", "À quoi ça sert, pour qui,\net si c'est facile à prendre en main"),
        ('Repère-les avant\ntout le monde', "Les repos que les devs les plus suivis\nviennent d'étoiler"),
        ('Suis un repo,\nScout veille', 'Une alerte quand il décolle.\nUne par jour au maximum.'),
        ('Beau de jour\ncomme de nuit', 'Sans compte, sans pub, sans traceur'),
    ],
    'en': [
        ('Repos taking\noff right now', 'Explained in one sentence,\nrefreshed every 3 hours'),
        ('Understood at\na glance', "What it does, who it's for,\nand how easy it is to start"),
        ('Spot them before\neveryone else', 'Repos the most-followed developers\njust starred'),
        ('Follow a repo,\nScout keeps watch', 'One alert when it takes off.\nOne a day, at most.'),
        ('Beautiful day\nand night', 'No account, no ads, no tracking'),
    ],
}
SHOTS = ['01_tendances', '02_fiche', '03_radar', '04_suivis', '05_nuit']
# fond (haut, bas), encre, robot (nom, x, y, hauteur, miroir)
STYLE = [
    ((212, 244, 226), (236, 250, 242), INK, None),
    ((231, 225, 252), (244, 241, 254), INK, ('bolt', -20, 2330, 470, False)),
    ((217, 236, 255), (238, 246, 255), INK, ('scout', 935, 2120, 560, True)),
    ((255, 241, 196), (255, 249, 228), INK, ('nap', 880, 2230, 430, False)),
    ((24, 22, 30), (44, 40, 56), (244, 242, 247), None),
]


def gradient(top, bottom):
    g = Image.new('RGB', (1, H))
    for y in range(H):
        t = y / (H - 1)
        g.putpixel((0, y), tuple(round(a + (b - a) * t) for a, b in zip(top, bottom)))
    return g.resize((W, H))


def status_bar(screen, dark):
    """Barre d'état iOS dessinée (9:41, réseau, Wi-Fi, batterie) + Dynamic Island."""
    d = ImageDraw.Draw(screen)
    fg = (255, 255, 255) if dark else (0, 0, 0)
    sw = screen.width
    # Dynamic Island : 126 x 37 pt, à 11 pt du haut (échelle 3)
    iw, ih = 378, 111
    d.rounded_rectangle([(sw - iw) // 2, 33, (sw + iw) // 2, 33 + ih], radius=ih // 2, fill=(0, 0, 0))
    cy = 33 + ih // 2
    f = ImageFont.truetype(INTER.format('SemiBold'), 52)
    d.text((170, cy), '9:41', font=f, fill=fg, anchor='mm')
    # réseau
    x = sw - 330
    for i in range(4):
        h = 14 + i * 9
        d.rounded_rectangle([x + i * 16, cy + 18 - h, x + i * 16 + 10, cy + 18], radius=3, fill=fg)
    # Wi-Fi
    wx, wy = sw - 235, cy + 18
    for r, wdt in ((40, 8), (26, 8)):
        d.arc([wx - r, wy - r, wx + r, wy + r], 225, 315, fill=fg, width=wdt)
    d.pieslice([wx - 11, wy - 11, wx + 11, wy + 11], 225, 315, fill=fg)
    # batterie
    bx = sw - 175
    d.rounded_rectangle([bx, cy - 17, bx + 75, cy + 17], radius=10, outline=fg + (110,) if False else fg, width=3)
    d.rounded_rectangle([bx + 6, cy - 11, bx + 69, cy + 11], radius=6, fill=fg)
    d.rounded_rectangle([bx + 80, cy - 6, bx + 85, cy + 6], radius=2, fill=fg)


def device(raw_path, dark):
    content = Image.open(raw_path).convert('RGB')  # 1320 x 2682
    ground = (18, 16, 21) if dark else (244, 242, 247)
    screen = Image.new('RGB', (1320, 2868), ground)
    screen.paste(content, (0, 186))
    status_bar(screen, dark)
    d = ImageDraw.Draw(screen)
    hc = (255, 255, 255) if dark else (0, 0, 0)
    d.rounded_rectangle([(1320 - 402) // 2, 2868 - 39, (1320 + 402) // 2, 2868 - 24], radius=8, fill=hc)
    # cadre : écran arrondi + bordure titane
    b = 42
    dev = Image.new('RGBA', (1320 + 2 * b, 2868 + 2 * b), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dev)
    dd.rounded_rectangle([0, 0, dev.width - 1, dev.height - 1], radius=210, fill=(58, 56, 62))
    dd.rounded_rectangle([6, 6, dev.width - 7, dev.height - 7], radius=204, fill=(14, 14, 16))
    mask = Image.new('L', screen.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, 1319, 2867], radius=168, fill=255)
    dev.paste(screen, (b, b), mask)
    return dev


def robot(name, height, mirror):
    im = Image.open(ROBOTS.format(name))
    im.seek(0)
    im = im.convert('RGBA')
    bbox = im.getbbox()
    im = im.crop(bbox)
    im = im.resize((round(im.width * height / im.height), height), Image.LANCZOS)
    return im.transpose(Image.FLIP_LEFT_RIGHT) if mirror else im


def soft_shadow(img, blur=40, alpha=90, offset=(0, 30)):
    a = img.split()[-1].point(lambda v: v * alpha // 255)
    sh = Image.new('RGBA', img.size, (20, 16, 40, 0))
    sh.putalpha(a)
    pad = blur * 3
    big = Image.new('RGBA', (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0))
    big.paste(sh, (pad, pad))
    return big.filter(ImageFilter.GaussianBlur(blur)), pad


def compose(lang, i):
    top, bottom, ink, bot = STYLE[i]
    dark = i == 4
    canvas = gradient(top, bottom).convert('RGBA')
    # halo doux derrière le téléphone
    halo = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    hc = (127, 224, 172, 70) if dark else (255, 255, 255, 150)
    ImageDraw.Draw(halo).ellipse([120, 900, W - 120, 2600], fill=hc)
    canvas.alpha_composite(halo.filter(ImageFilter.GaussianBlur(160)))

    title, sub = TEXT[lang][i]
    d = ImageDraw.Draw(canvas)
    ft = ImageFont.truetype(NUN.format(900), 128)
    fs = ImageFont.truetype(INTER.format('Medium'), 50)
    d.multiline_text((W // 2, 200), title, font=ft, fill=ink, anchor='ma', align='center', spacing=6)
    tb = d.multiline_textbbox((W // 2, 200), title, font=ft, anchor='ma', align='center', spacing=6)
    sub_col = tuple(round(c * 0.72 + (255 if dark else 0) * 0.0) for c in ink) if dark else (88, 84, 98)
    d.multiline_text((W // 2, tb[3] + 44), sub, font=fs, fill=sub_col, anchor='ma', align='center', spacing=14)
    sb = d.multiline_textbbox((W // 2, tb[3] + 44), sub, font=fs, anchor='ma', align='center', spacing=14)

    dev = device(f'raw/{lang}_{SHOTS[i]}.png', dark)
    scale = 1010 / dev.width
    dev = dev.resize((round(dev.width * scale), round(dev.height * scale)), Image.LANCZOS)
    x, y = (W - dev.width) // 2, sb[3] + 90
    sh, pad = soft_shadow(dev, blur=50, alpha=110)
    canvas.alpha_composite(sh, (x - pad, y - pad + 40))
    canvas.alpha_composite(dev, (x, y))

    if bot:
        name, bx, by, bh, mirror = bot
        r = robot(name, bh, mirror)
        rs, rpad = soft_shadow(r, blur=30, alpha=80, offset=(0, 20))
        canvas.alpha_composite(rs, (bx - rpad, by - rpad + 25))
        canvas.alpha_composite(r, (bx, by))

    out = f'final/{lang}/{SHOTS[i]}.png'
    canvas.convert('RGB').save(out, optimize=True)
    return out


if __name__ == '__main__':
    import os
    for lang in sys.argv[1:] or ['fr', 'en']:
        os.makedirs(f'final/{lang}', exist_ok=True)
        for i in range(5):
            print(compose(lang, i))
