# Version 1.0 - Recupere les jeux gardes dans la console (lecture seule : rien n'est ecrit dessus).
# Installer : py -m pip install esptool littlefs-python
# Lancer    : py recuperer-jeux.py            (tous les jeux, port trouve tout seul)
#             py recuperer-jeux.py --port COM5
#             py recuperer-jeux.py --image copie.bin   (relire une copie deja faite)
import argparse, datetime, pathlib, re, subprocess, sys
from littlefs import LittleFS

DEBUT, TAILLE, BLOC = 0x310000, 0xE0000, 4096   # partition "spiffs" (schema huge_app)


def copier(port, image):
    """Copie la partition des jeux dans un fichier du PC."""
    cmd = [sys.executable, "-m", "esptool", "--chip", "esp32c3", "--baud", "460800"]
    if port:
        cmd += ["--port", port]
    subprocess.run(cmd + ["read_flash", hex(DEBUT), hex(TAILLE), str(image)], check=True)


def extraire(image, dossier):
    """Ecrit chaque jeu de /j dans un fichier .be ; renvoie la liste des noms."""
    data = image.read_bytes()
    if len(data) != TAILLE:
        sys.exit(f"Copie incomplete : {len(data)} octets au lieu de {TAILLE}.")
    fs = LittleFS(block_size=BLOC, block_count=TAILLE // BLOC, mount=False)
    fs.context.buffer = bytearray(data)          # on travaille sur la copie, jamais sur la console
    fs.mount()
    noms = []
    for f in sorted(fs.listdir("/j"), reverse=True):   # les plus recents d'abord
        with fs.open("/j/" + f, "rb") as h:
            entete, _, code = h.read().partition(b"\n")   # 1re ligne : nom<TAB>date<TAB>version
        nom, _, info = entete.decode("utf-8", "replace").partition("\t")
        propre = re.sub(r"[^\w-]+", "-", nom).strip("-") or "jeu"   # "spider /night" -> "spider-night"
        (dossier / f"{propre}_{f.split('_')[0]}.be").write_bytes(code)
        noms.append(nom)
        print(f"- {nom}  {info.replace(chr(9), ' ')}  ({len(code)} octets) -> {propre}_{f.split('_')[0]}.be")
    return noms


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--port")
    a.add_argument("--image", type=pathlib.Path)
    o = a.parse_args()
    dossier = pathlib.Path(f"jeux-recuperes-{datetime.datetime.now():%Y%m%d-%H%M%S}")   # un dossier neuf a chaque fois
    dossier.mkdir()
    image = o.image or dossier / "memoire-console.bin"
    if not o.image:
        copier(o.port, image)
    print(f"{len(extraire(image, dossier))} jeu(x) dans {dossier.resolve()}")
