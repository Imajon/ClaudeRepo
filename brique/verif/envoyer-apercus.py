"""Images d'apercu des jeux de la communaute : prend les captures de captures.py (PNG 320x240), les reduit en JPEG 160x120
et les envoie a /api/animateur/apercu. Sans --envoyer : seulement les JPEG dans brique/captures/ et un rapport (rien n'est envoye).
Usage : python envoyer-apercus.py [--envoyer] [--site https://bricode.fr]
Envoi : variable BRICODE_SESSION = le jeton de session admin (X-Session), lu dans le navigateur connecte a l'espace animateur."""
import sys, io, os, re, json, base64, urllib.request, pathlib
from PIL import Image
CAPT = pathlib.Path(__file__).parent.parent / 'captures'
IMAGE = {'pong': 90, 'SpaceV1': 240, 'fnaf2_0': 90, 'NeoCity': 90}          # sinon 540 (le plus de choses a l'ecran) ; a regler jeu par jeu
site = sys.argv[sys.argv.index('--site') + 1] if '--site' in sys.argv else 'https://bricode.fr'
envoyer = '--envoyer' in sys.argv
data = json.load(urllib.request.urlopen(site + '/api/communaute'))
for n in data['niveaux']:
    nom = re.sub(r'[^A-Za-z0-9_-]+', '_', n['titre']).strip('_'); png = CAPT / f'{nom}-{IMAGE.get(nom, 540)}.png'
    if not png.exists(): print('pas de capture :', n['titre']); continue
    b = io.BytesIO(); Image.open(png).convert('RGB').resize((160, 120), Image.LANCZOS).save(b, 'JPEG', quality=80); (CAPT / f'apercu-{nom}.jpg').write_bytes(b.getvalue())
    url = 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
    ok = len(url) <= 40000 and not n.get('apercu')
    print(f"{n['titre']:18} {len(url):6} car.  {'a deja un apercu : ignore' if n.get('apercu') else 'trop lourd' if len(url) > 40000 else 'pret'}")
    if envoyer and ok:
        r = urllib.request.Request(site + '/api/animateur/apercu', json.dumps({'id': n['id'], 'apercu': url}).encode(), {'Content-Type': 'application/json', 'X-Session': os.environ['BRICODE_SESSION'], 'User-Agent': 'apercus'})
        print('   envoye :', urllib.request.urlopen(r).status)
