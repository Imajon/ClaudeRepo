"""Captures d'ecran fideles des jeux (script Berry) : capture.exe rejoue le jeu et sort les appels de dessin,
ce script les dessine en 320x240 comme la console (police Adafruit 5x7). Usage : python captures.py [communaute.json] [images...]"""
import sys, re, json, base64, subprocess, urllib.request, pathlib
from PIL import Image, ImageDraw
ICI = pathlib.Path(__file__).parent; SORTIE = ICI.parent / 'captures'
FRAMES = [90, 240, 360, 540]                                    # 1,5 s / 4 s / 6 s / 9 s de jeu
FONT = re.findall(r'0x([0-9A-Fa-f]{2})', open(r'C:\Users\info\Documents\Arduino\libraries\Adafruit_GFX_Library\glcdfont.c').read().split('font[]')[1])
FONT = [int(x, 16) for x in FONT][:1280]

def rgb(c): r, g, b = (c >> 11) & 31, (c >> 5) & 63, c & 31; return (r << 3 | r >> 2, g << 2 | g >> 4, b << 3 | b >> 2)

def texte(d, x, y, t, col, s):
    cx = x
    for ch in t:
        o = ord(ch) if ord(ch) < 256 else 63
        for i in range(5):
            bits = FONT[o * 5 + i]
            for j in range(8):
                if bits >> j & 1: d.rectangle([cx + i * s, y + j * s, cx + i * s + s - 1, y + j * s + s - 1], fill=col)
        cx += 6 * s

def image(im, m, k, x, y, anim, z, mir):
    w, h, n = m['l'], m['h'], m['n']; px = base64.b64decode(m['px']); bpl = (w + 1) // 2; pal = m['pal']; a = anim % n
    for j in range(h):
        for i in range(w):
            c = px[(a * h + j) * bpl + i // 2]; c = c & 15 if i & 1 else c >> 4
            if not c: continue
            xi = (w - 1 - i) if mir else i
            im.paste(rgb(pal[c]), (x + xi * z, y + j * z, x + xi * z + z, y + j * z + z))

def rendre(sortie, images):
    cadres = {}; cur = None
    for l in sortie.splitlines():
        if l.startswith('F '): cur = {'ops': [], 'fond': 0x0841}; cadres[int(l[2:])] = cur; num = int(l[2:])
        elif l.startswith('B ') and cur is not None: cur['fond'] = int(l[2:]); cur = None
        elif cur is not None: cur['ops'].append(l)
    res = {}
    for f, c in cadres.items():
        im = Image.new('RGB', (320, 240), rgb(c['fond'] & 0xFFFF)); d = ImageDraw.Draw(im)
        for l in c['ops']:
            t = l.split(' ', 5 if l[0] == 'T' else 99); k = l[0]
            if k == 'T': x, y, col, s = map(int, t[1:5]); texte(d, x, y, t[5], rgb(col & 0xFFFF), s); continue
            v = list(map(int, t[1:])); col = rgb(v[-1] & 0xFFFF) if k != 'I' else None
            if k == 'R': d.rectangle([v[0], v[1], v[0] + v[2] - 1, v[1] + v[3] - 1], fill=col)
            elif k == 'C': d.rectangle([v[0], v[1], v[0] + v[2] - 1, v[1] + v[3] - 1], outline=col)
            elif k == 'D': d.ellipse([v[0] - v[2], v[1] - v[2], v[0] + v[2], v[1] + v[2]], fill=col)
            elif k == 'O': d.ellipse([v[0] - v[2], v[1] - v[2], v[0] + v[2], v[1] + v[2]], outline=col)
            elif k == 'L': d.line([v[0], v[1], v[2], v[3]], fill=col)
            elif k == 'V': d.polygon([(v[0], v[1]), (v[2], v[3]), (v[4], v[5])], fill=col)
            elif k == 'I' and 0 < v[0] <= len(images): image(im, images[v[0] - 1], v[0], v[1], v[2], v[3], max(1, min(8, v[4])), v[5])
        res[f] = im
    return res

if __name__ == '__main__':
    src = sys.argv[1] if len(sys.argv) > 1 else 'https://bricode.fr/api/communaute'
    data = json.load(urllib.request.urlopen(src) if src.startswith('http') else open(src, encoding='utf-8'))
    for n in data['niveaux']:
        v = n['niv']
        if not v.get('script'): continue
        nom = re.sub(r'[^A-Za-z0-9_-]+', '_', n['titre']).strip('_')
        p = subprocess.run([str(ICI / 'capture.exe')] + [str(f) for f in FRAMES], input=v['script'].encode('utf-8'), capture_output=True, timeout=120)
        out = p.stdout.decode('utf-8', 'replace')
        err = [l for l in out.splitlines() if l.startswith('E ')]
        imgs = rendre(out, v.get('images') or [])
        for f, im in imgs.items(): im.save(SORTIE / f'{nom}-{f}.png')
        if imgs:                                                   # planche : les 4 instants cote a cote
            pl = Image.new('RGB', (640, 480)); [pl.paste(im, ((i % 2) * 320, (i // 2) * 240)) for i, im in enumerate(imgs.values())]; pl.save(SORTIE / f'{nom}-planche.png')
        print(n['titre'], len(imgs), 'images', err[:1])
