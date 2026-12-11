"""« La phrase qui change le jeu », episode 2 : Tetris en 6 phrases (apparence d'abord, gameplay ensuite). Video 9:16 (1080x1920, 30 i/s, ~47 s).
Usage : python episode2-tetris.py          -> episode2-tetris.mp4 (a cote du script)
        python episode2-tetris.py planche  -> planche-tetris.png (3 instants de chaque version, pour verifier les jeux)
Necessite ffmpeg et verif/capture-pilote.exe. Les jeux viennent de tetris-demo.be (pilote automatique) dont les lignes @nom sont activees version par version."""
import sys, subprocess, pathlib, os, tempfile, random
from PIL import Image, ImageDraw, ImageFont
ICI = pathlib.Path(__file__).parent; B = ICI.parent
sys.path.insert(0, str(B / 'verif')); sys.path.insert(0, str(B / 'posts-concept'))
import captures
from animaux import ANIMAUX, COL, sprite
W, H, FPS = 1080, 1920, 30
F = lambda s: ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf', s)
VERT, ORANGE, SOMBRE, CLAIR, GRIS = (120, 230, 160), (255, 190, 70), (14, 28, 22), (255, 255, 255), (150, 175, 160)

COL['S'] = (170, 170, 180)
SOURIS = ["..SS..SS..", ".SPPSSPPS.", ".SSSSSSSS.", "SSKSSSSKSS", "SSSSPPSSSS", "SSSSSSSSSS", ".SSSSSSSS.", "..SSSSSS..", "..S....S..", "........S."]
ABEILLE = [".W......W.", "WWW....WWW", "..YYYYYY..", ".YYKYYKYY.", ".KKKKKKKK.", ".YYYYYYYY.", ".KKKKKKKK.", ".YYYYYYYY.", "..KKKKKK..", "...YYYY..."]
IMAGES = [sprite(r) for r in ANIMAUX + [SOURIS, ABEILLE]]

# (options du jeu actives, phase, titre, sous-titre, phrase tapee) ; la version 0 est le vrai Tetris
ETAPES = [
    ([], None, 'LE VRAI TETRIS', ('Tu le connais par cœur.', 'Rien à toi là-dedans.'), None),
    (['skin'], 'APPARENCE', 'Des animaux', ('Les briques deviennent mes animaux.', 'Même jeu, mais c’est le mien.'), 'Remplace les briques par mes animaux préférés.'),
    (['skin', 'espace'], 'APPARENCE', 'Un décor', ('Je joue dans l’espace.', 'Toujours les mêmes règles.'), 'Je veux jouer dans l’espace, avec des étoiles et une planète.'),
    (['skin', 'espace', 'rot'], 'GAMEPLAY', 'Une règle', ('Une seule rotation par pièce.', 'Il faut réfléchir avant de tourner.'), 'On ne peut tourner chaque pièce qu’une seule fois.'),
    (['skin', 'espace', 'rot', 'pieces'], 'GAMEPLAY', 'De nouvelles pièces', ('Un point et un petit coin.', 'Pour boucher les trous.'), 'Ajoute une toute petite pièce et un petit coin pour boucher les trous.'),
    (['skin', 'espace', 'rot', 'pieces', 'bande'], 'GAMEPLAY', 'Le fond joue', ('La bande dorée vaut triple.', 'Le décor sert au jeu.'), 'Les lignes faites dans la bande dorée du fond valent triple.'),
    (['skin', 'espace', 'rot', 'pieces', 'bande', 'bombes'], 'GAMEPLAY', 'Des bonus', ('Des bombes cachées dans les pièces.', 'Boum : elles nettoient autour.'), 'Une pièce sur trois cache une bombe qui explose quand elle se pose.'),
]
DUREE_JEU = [90] + [120] * 6        # images video par version (30 i/s)
DUREE_PHRASE = 70

def source(opts):
    rnd = random.Random(7); etoiles = []
    for _ in range(45):
        x, y = rnd.randint(2, 316), rnd.randint(2, 236)
        if 92 < x < 212 and y < 232: continue          # pas dans le puits
        etoiles += [x, y, rnd.randint(0, 1)]
    out = []
    for l in (ICI / 'tetris-demo.be').read_text(encoding='utf-8').splitlines():
        if l.startswith('@'):
            tag, _, reste = l[1:].partition(' ')
            if (tag[1:] in opts) if tag.startswith('!') else (tag not in opts): continue
            if tag.startswith('!') and tag[1:] in opts: continue
            l = reste
        out.append(l)
    return '\n'.join(out).replace('__ETOILES__', str(etoiles))

def jouer(opts, n_video):
    """rejoue le jeu (aucun bouton : le pilote est dans le jeu) ; rend n_video images 320x240 (30 i/s)"""
    with tempfile.NamedTemporaryFile(delete=False) as f: pass
    try:
        out = subprocess.run([str(B / 'verif/capture-pilote.exe')] + [str(i * 2) for i in range(n_video)], input=source(opts).encode('utf-8'),
                             capture_output=True, timeout=300, env=dict(os.environ, PILOTE=f.name)).stdout.decode('utf-8', 'replace')
    finally: os.unlink(f.name)
    err = [l for l in out.splitlines() if l.startswith('E ')]
    assert not err, err
    im = captures.rendre(out, IMAGES if 'skin' in opts else []); return [im[k] for k in sorted(im)]

def centre(d, y, t, font, fill):
    w = d.textlength(t, font=font); d.text(((W - w) / 2, y), t, font=font, fill=fill)

def cadre(i):
    """fond commun : bandeau, phase, titre de l'etape, textes du bas, points de progression"""
    _, phase, titre, sous, _ = ETAPES[i]
    im = Image.new('RGB', (W, H), SOMBRE); d = ImageDraw.Draw(im)
    centre(d, 150, 'LA PHRASE QUI CHANGE LE JEU', F(46), VERT); centre(d, 215, 'Épisode 2 · Tetris', F(40), GRIS)
    if phase: centre(d, 320, phase, F(62), (110, 190, 255) if phase == 'APPARENCE' else ORANGE)
    centre(d, 400, titre, F(96) if len(titre) < 14 else F(82), CLAIR)
    centre(d, 1340, sous[0], F(54), CLAIR); centre(d, 1410, sous[1], F(46), GRIS)
    for k in range(len(ETAPES)):
        c = (60, 80, 70) if k > i else (VERT if k == 0 else ((110, 190, 255) if ETAPES[k][1] == 'APPARENCE' else ORANGE))
        x = W / 2 - 3 * 78 + k * 78; d.ellipse([x - 16, 1574, x + 16, 1606], fill=c)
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

def tape(i, n, clignote):
    """carte de la phrase de l'etape i : champ de saisie, n lettres tapees"""
    phrase = ETAPES[i][4]; im = cadre(i); d = ImageDraw.Draw(im); d.rectangle([0, 300, W, 1320], fill=SOMBRE)
    centre(d, 470, 'Tu écris une phrase…', F(70), CLAIR)
    d.rounded_rectangle([60, 640, 1020, 1160], 36, fill=(24, 46, 36), outline=VERT, width=5)
    f = F(62); ls = lignes(d, phrase, f, 860); debut = 0
    for k, l in enumerate(ls):
        d.text((110, 690 + k * 96), phrase[debut:debut + len(l)][:max(0, n - debut)] + ('|' if clignote and debut <= n <= debut + len(l) else ''), font=f, fill=CLAIR)
        debut += len(l) + 1
    return im

def accroche(n):
    im = Image.new('RGB', (W, H), SOMBRE); d = ImageDraw.Draw(im)
    centre(d, 150, 'LA PHRASE QUI CHANGE LE JEU', F(46), VERT); centre(d, 215, 'Épisode 2 · Tetris', F(40), GRIS)
    for k, (t, c) in enumerate([('Tetris,', CLAIR), ('6 phrases,', CLAIR), ('un autre jeu.', VERT)]):
        if n >= k * 22: centre(d, 640 + k * 190, t, F(150 if k < 2 else 120), c)
    centre(d, 1720, 'bricode.fr · lien en bio', F(54), VERT); return im

def outro(n):
    im = Image.new('RGB', (W, H), SOMBRE); d = ImageDraw.Draw(im)
    centre(d, 150, 'LA PHRASE QUI CHANGE LE JEU', F(46), VERT); centre(d, 215, 'Épisode 2 · Tetris', F(40), GRIS)
    centre(d, 520, 'Et toi,', F(130), CLAIR); centre(d, 690, 'tu changerais', F(130), CLAIR); centre(d, 860, 'quoi ?', F(130), VERT)
    if n >= 30:
        centre(d, 1150, 'Pars d’un jeu que tu connais.', F(58), CLAIR); centre(d, 1235, 'Change une chose à la fois.', F(58), CLAIR)
    centre(d, 1720, 'bricode.fr · lien en bio', F(54), VERT); return im

def planche():
    pl = Image.new('RGB', (960, 240 * len(ETAPES)))
    for i, e in enumerate(ETAPES):
        v = jouer(e[0], 100)
        for j, k in enumerate((10, 50, 95)): pl.paste(v[k], (j * 320, i * 240))
        print(i, e[2], 'ok')
    pl.save(ICI / 'planche-tetris.png')

def main():
    jeux = [jouer(e[0], DUREE_JEU[i]) for i, e in enumerate(ETAPES)]
    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', str(ICI / 'episode2-tetris.mp4')], stdin=subprocess.PIPE)
    put = lambda im: ff.stdin.write(im.tobytes())
    for n in range(75): put(accroche(n))
    for i, e in enumerate(ETAPES):
        if e[4]:
            ph = e[4]
            for n in range(DUREE_PHRASE): put(tape(i, min(len(ph), n * len(ph) // 40 + 1) if n > 4 else 0, n % 30 < 15))
        base = cadre(i)
        for n in range(DUREE_JEU[i]): put(ecran(base, jeux[i][min(n, len(jeux[i]) - 1)]))
    for n in range(120): put(outro(n))
    ff.stdin.close(); ff.wait()

if __name__ == '__main__': planche() if sys.argv[1:] == ['planche'] else main()
