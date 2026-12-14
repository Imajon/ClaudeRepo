# Image de demarrage : le logo Bricode (../brique/images/logo-bricode.png) -> photo.h (320x240, RGB565 deja dans l'ordre des octets de l'ecran)
# Relancer apres avoir change l'image : python gen-photo.py
import os
from PIL import Image

ICI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ICI, "..", "brique", "images", "logo-bricode.png")
logo = Image.open(SRC).convert("RGBA")
w, h = 296, round(296 * logo.height / logo.width)                  # logo 296 px de large, centre sur fond clair
fond = Image.new("RGB", (320, 240), (232, 243, 236))
l = logo.resize((w, h), Image.LANCZOS)
fond.paste(l, ((320 - w) // 2, (240 - h) // 2), l)
px = []
for r, g, b in fond.getdata():
    c = (r >> 3) << 11 | (g >> 2) << 5 | b >> 3
    px.append(((c & 255) << 8) | (c >> 8))       # octets inverses : copie directe dans la bande
with open(os.path.join(ICI, "photo.h"), "w") as f:
    f.write("// genere par gen-photo.py a partir de logo-bricode.png : ne pas modifier a la main\n#pragma once\n")
    f.write("const uint16_t PHOTO[320 * 240] = {\n")
    for i in range(0, len(px), 24):
        f.write(",".join("0x%04X" % v for v in px[i:i + 24]) + ",\n")
    f.write("};\n")
print("photo.h ecrit")
