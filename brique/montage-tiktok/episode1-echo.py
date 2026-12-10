"""« La phrase qui change le jeu », episode 1 : Echo. Video 9:16 (1080x1920, 30 i/s, ~30 s) : accroche, version 1 (labyrinthe visible),
la phrase tapee, version 2 (tout noir, les ondes de pas), appel final. Usage : python episode1-echo.py -> episode1-echo.mp4 (a cote du script).
Necessite ffmpeg et verif/capture-pilote.exe (compiler-capture-pilote.bat). Les images du jeu sont rejouees avec un pilote de boutons
(G = bit 0, D = bit 1, P3 = bit 2, un octet par image a 60 i/s), une image sur deux gardee = 30 i/s."""
import sys, subprocess, pathlib, os, tempfile
from PIL import Image, ImageDraw, ImageFont
ICI = pathlib.Path(__file__).parent; B = ICI.parent
sys.path.insert(0, str(B / 'verif')); import captures
W, H, FPS = 1080, 1920, 30
F = lambda s: ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', s)
VERT, SOMBRE, CLAIR, GRIS = (120, 230, 160), (14, 28, 22), (255, 255, 255), (150, 175, 160)
G, D, P = 1, 2, 4
PHRASE = 'Tout est noir. Chaque pas fait une onde qui montre les murs, mais les gardes l’entendent.'

def jouer(be, segs):
    """rejoue le jeu avec le pilote [(images, boutons)...] ; rend la liste des images 320x240 (30 i/s)"""
    pil = bytes(b for n, m in segs for b in [m] * n); n = len(pil)
    with tempfile.NamedTemporaryFile(delete=False) as f: f.write(pil)
    try:
        out = subprocess.run([str(B / 'verif/capture-pilote.exe')] + [str(i) for i in range(0, n, 2)], input=(B / be).read_bytes(),
                             capture_output=True, timeout=300, env=dict(os.environ, PILOTE=f.name)).stdout.decode('utf-8', 'replace')
    finally: os.unlink(f.name)
    assert not [l for l in out.splitlines() if l.startswith('E ')], out[-300:]
    im = captures.rendre(out, []); return [im[k] for k in sorted(im)]

def centre(d, y, t, font, fill):
    w = d.textlength(t, font=font); d.text(((W - w) / 2, y), t, font=font, fill=fill)

def cadre(titre, sous=None, num=1):
    """fond commun : bandeau, titre de version, barre de progression, pied de page"""
    im = Image.new('RGB', (W, H), SOMBRE); d = ImageDraw.Draw(im)
    centre(d, 150, 'LA PHRASE QUI CHANGE LE JEU', F(46), VERT); centre(d, 215, 'Épisode 1 · Echo', F(40), GRIS)
    if titre:
        centre(d, 360, titre, F(96), CLAIR if num == 1 else VERT)
        for i in range(2): d.rounded_rectangle([W / 2 - 230 + i * 240, 1570, W / 2 - 10 + i * 240, 1590], 10, fill=VERT if i < num else (40, 62, 50))
    if sous: centre(d, 1340, sous[0], F(54), CLAIR); centre(d, 1410, sous[1], F(46), GRIS)
    centre(d, 1720, 'bricode.fr · lien en bio', F(54), VERT); return im

def ecran(base, jeu):
    im = base.copy(); ImageDraw.Draw(im).rectangle([52, 552, 1027, 1287], outline=(60, 90, 72), width=4)
    im.paste(jeu.resize((960, 720), Image.NEAREST), (60, 560)); return im

def lignes(d, t, font, largeur):
    res, cur = [], ''
    for m in t.split(' '):
        if d.textlength((cur + ' ' + m).strip(), font=font) > largeur and cur: res.append(cur); cur = m
        else: cur = (cur + ' ' + m).strip()
    return res + [cur]

def tape(n, clignote):
    """carte de la phrase : champ de saisie, n lettres tapees"""
    im = cadre(None); d = ImageDraw.Draw(im); centre(d, 470, 'Tu écris une phrase…', F(70), CLAIR)
    d.rounded_rectangle([60, 640, 1020, 1240], 36, fill=(24, 46, 36), outline=VERT, width=5)
    f = F(62); txt = PHRASE[:n] + ('|' if clignote else '')
    for i, l in enumerate(lignes(d, PHRASE, f, 860)):   # mise en page de la phrase entiere : le texte ne saute pas pendant la frappe
        debut = sum(len(x) + 1 for x in lignes(d, PHRASE, f, 860)[:i])
        d.text((110, 690 + i * 96), (PHRASE[debut:debut + len(l)])[:max(0, n - debut)] + ('|' if clignote and debut <= n <= debut + len(l) else ''), font=f, fill=CLAIR)
    centre(d, 1340, '…et l’IA réécrit le jeu.', F(60), VERT); return im

def accroche(n):
    im = cadre(None); d = ImageDraw.Draw(im)
    for i, (t, c) in enumerate([('Un jeu où', CLAIR), ('tu ne vois', CLAIR), ('RIEN ?', VERT)]):
        if n >= i * 15: centre(d, 640 + i * 190, t, F(150), c)
    return im

def outro(n):
    im = cadre(None); d = ImageDraw.Draw(im)
    centre(d, 600, 'Et toi,', F(130), CLAIR); centre(d, 770, 'tu changerais', F(130), CLAIR); centre(d, 940, 'quoi ?', F(130), VERT)
    if n >= 30: centre(d, 1230, 'Écris ta phrase,', F(64), CLAIR); centre(d, 1320, 'le jeu change sous tes yeux.', F(64), CLAIR)
    return im

def main():
    v1 = jouer('versions/echo-avant-portage-c.be', [(30, 0), (90, D), (6, P), (90, D), (6, P), (90, D), (6, P), (90, D)])
    v2 = jouer('echo.be', [(60, 0), (150, P), (6, D), (150, P), (6, G), (150, P), (6, D), (150, P)])
    b1 = cadre('VERSION 1', ('Tout le labyrinthe est visible.', 'Trop facile. Aucun suspense.'), 1)
    b2 = cadre('VERSION 2', ('Tu ne vois que ce que ton bruit éclaire.', 'Mais les gardes t’entendent…'), 2)
    # durees en images : accroche 75, v1 180, phrase 180, v2 330, outro 120
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', str(ICI / 'episode1-echo.mp4')], stdin=subprocess.PIPE)
    def put(im): ff.stdin.write(im.tobytes())
    for n in range(75): put(accroche(n))
    for n in range(180): put(ecran(b1, v1[min(n, len(v1) - 1)]))
    for n in range(180): put(tape(min(len(PHRASE), max(0, (n - 20) * 22 // FPS + 1) if n >= 20 else 0), n % 30 < 15))
    for n in range(330): put(ecran(b2, v2[min(n, len(v2) - 1)]))
    for n in range(120): put(outro(n))
    ff.stdin.close(); ff.wait()

if __name__ == '__main__': main()
