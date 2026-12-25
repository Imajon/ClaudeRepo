# Compile c3-berry et le depose dans ../brique/firmware-berry/ : la page Brique (mode script) le propose en "Installer" (esp-web-tools).
# Memes 4 morceaux et adresses que le firmware principal (publier_firmware_brique.py) : la partition des fichiers (jeux gardes) n'est pas effacee.
# "python publier.py wroom" : le meme moteur pour le depannage ESP32-WROOM -> ../brique/firmware-wroom/ (page bricode.fr/wroom).
# Ensuite : git add brique/firmware-berry + commit + push -> Render le sert.
import glob, json, os, re, shutil, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
CLI = r"C:\Program Files\Arduino IDE\resources\app\lib\backend\resources\arduino-cli.exe"
WROOM = "wroom" in sys.argv[1:]
FQBN = "esp32:esp32:esp32:PartitionScheme=huge_app" if WROOM else "esp32:esp32:esp32c3:CDCOnBoot=cdc,PartitionScheme=huge_app"
BUILD = os.path.join(os.environ.get("TEMP", ICI), "c3-berry-wroom-build" if WROOM else "c3-berry-build")   # hors Dropbox : il verrouille build/ pendant la synchro
DEST = os.path.join(ICI, "..", "brique", "firmware-wroom" if WROOM else "firmware-berry")
version = re.search(r'#define BERRY_VERSION "([^"]+)"', open(os.path.join(ICI, "c3-berry.ino"), encoding="utf-8").read()).group(1)
be = open(os.path.join(ICI, "..", "brique", "jeu-commun.be"), encoding="utf-8").read()   # le jeu commun, de base dans la console
console = re.search(r'#define FW_VERSION "([^"]+)"', open(os.path.join(ICI, "..", "c3-tft-meatboy", "c3-tft-meatboy.ino"), encoding="utf-8").read()).group(1)   # version de la console : affichee a cote de celle du moteur
if WROOM:   # meme version affichee que le moteur C3 deja publie
    console = re.search(r'CONSOLE_VERSION "([^"]+)"', open(os.path.join(ICI, "jeu_commun.h"), encoding="utf-8").read()).group(1)
else:
    open(os.path.join(ICI, "jeu_commun.h"), "w", encoding="utf-8", newline="\n").write('// genere par publier.py depuis ../brique/jeu-commun.be : ne pas modifier ici\n#define CONSOLE_VERSION "' + console + '"\nconst char JEU_COMMUN[] = R"BE(' + be + ')BE";\n')
env = dict(os.environ, ARDUINO_DIRECTORIES_USER=os.path.join(ICI, "..", "c3-tft-meatboy", "libs"))
subprocess.run([CLI, "compile", "--fqbn", FQBN, "--build-path", BUILD, "c3-berry.ino"], cwd=ICI, env=env, check=True)
boot_app0 = sorted(glob.glob(os.path.join(os.environ["LOCALAPPDATA"], "Arduino15", "packages", "esp32", "hardware", "esp32", "*", "tools", "partitions", "boot_app0.bin")))[-1]
parts = [("bootloader.bin", os.path.join(BUILD, "c3-berry.ino.bootloader.bin"), 0x1000 if WROOM else 0x0),
         ("partitions.bin", os.path.join(BUILD, "c3-berry.ino.partitions.bin"), 0x8000),
         ("boot_app0.bin", boot_app0, 0xE000),
         ("console.bin", os.path.join(BUILD, "c3-berry.ino.bin"), 0x10000)]
os.makedirs(DEST, exist_ok=True)
for nom, src, _ in parts:
    shutil.copyfile(src, os.path.join(DEST, nom))
json.dump({"name": f"Console Bricode {console} / moteur {version}", "version": version, "console": console, "new_install_prompt_erase": False,
           "builds": [{"chipFamily": "ESP32" if WROOM else "ESP32-C3", "parts": [{"path": nom, "offset": off} for nom, _, off in parts]}]},
          open(os.path.join(DEST, "manifest.json"), "w"), indent=1)
print(f"c3-berry {version} pret dans {os.path.basename(DEST)}/ : commit + push pour le publier.")
