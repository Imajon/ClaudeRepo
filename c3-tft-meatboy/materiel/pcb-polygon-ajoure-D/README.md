# PCB polygon ajouré D

Carte du cadre détachable (`../pcb-polygon-ajoure-D-cadre`) : l'ajouré B sans languette, angles du contour arrondis R2,5, plus
- une pastille GND à côté de chacune des 4 pastilles de fil (IO21, IO20, IO0, IO8), comme le C ;
- un lecteur d'identifiant de figurine au dos : plage IO0 (gauche) + plage GND (droite), 4 × 5 mm, entraxe 8 mm, cuivre nu ;
  pull-up 10k 1206 (RID) de +3V3 vers IO0. Lecture : `analogRead(0)` → bonhomme 1k ≈ 0,3 V, champignon 4k7 ≈ 1,05 V, fantôme 22k ≈ 2,27 V, rien = 3,3 V.
  IO0 reste aussi sur sa pastille de fil (ne rien y brancher quand on lit les figurines).

- pastilles de l'ESP32-C3 allongées de 2 mm vers l'extérieur (4,4 × 1,3 mm, bord intérieur et pas inchangés) pour souder à la main ;
  y compris la rangée du bas (5V / GPIO5) : le contour est élargi en dessous (±11,9 mm autour du module, sur les 6 mm au-dessus de la coupe USB-C) pour lui laisser 1,2 mm de marge.

3 ajours seulement (les pastilles GND et le lecteur prennent la place). DRC : 0 non connecté, seule remarque = starved_thermal connu sur J3.
Régénérer : `python make_kicad_polygon_c3.py D`.

Versions : `versions/…-v1-angles-vifs` (contour à angles vifs), `versions/…-v2-pastilles-esp-courtes` (pastilles ESP 2,4 mm), `versions/…-v3-qr-studioeya` (QR vers studioeya.com), `versions/…-v4-qr-avant-brique-kids` (QR vers brique.tierslieulecercle.fr). `versions/…-v5-qr-brique-kids` (QR vers https://brique.kids). `versions/…-v6-texte-brique-kids` (texte « brique.kids », sans décor). Actuel : texte « bricode.fr » (Arial gras, 40 mm) en cuivre nu au dos, lisible de derrière, entouré de chiffres 0/1 de `matrice-binaire.svg` (Consolas gras, chiffres entiers seulement, couloirs libres pour le plan GND) en cuivre nu au dos (~90 chiffres) et quelques-uns devant (~17, GND, vernis ouvert).

Variante carte au trésor au dos (au lieu du texte) : `carte-tresor/`.

## Commander la carte soi-même

Tout est libre : pas besoin d'acheter le kit.
1. Télécharger `c3-tft-meatboy-polygon-ajoure-D-gerbers.zip`.
2. L'envoyer tel quel à un fabricant de PCB en ligne (JLCPCB, PCBWay, Aisler…) : 2 couches, 1,6 mm, réglages par défaut.
3. Composants : ESP32-C3 SuperMini, écran IPS ST7789 320×240 SPI (broche soudée sur son côté droit), 3 boutons poussoirs CMS, R 10k 1206 (optionnelle, lecteur de figurine).
4. Le programme de la console est dans `../../` (firmware), les jeux sur https://bricode.fr.

Le projet KiCad (`.kicad_pcb`, `.kicad_pro`) s'ouvre et se modifie avec KiCad 8 : changez la forme, le dos, les ajours, et partagez votre version.

## Licence

Carte sous licence CERN-OHL-S-2.0 (voir `LICENSE` et `LICENSE-CERN-OHL-S-2.0.txt` à la racine du dépôt) : libre de la fabriquer, la modifier et la vendre, à condition de partager vos modifications sous la même licence.
