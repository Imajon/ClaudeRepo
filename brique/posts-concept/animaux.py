"""Petits animaux 10x10 (format image() de la console) pour les captures personnalisees."""
import base64
COL = dict(K=(20,20,30), W=(255,255,255), O=(250,150,50), Y=(250,220,60), B=(60,200,230), D=(40,80,200), V=(180,90,220),
           G=(80,200,90), g=(40,140,60), R=(230,70,70), P=(250,160,190), N=(150,100,60), n=(250,220,170), L=(120,200,255))
ANIMAUX = [  # I poisson, O poussin, T hibou, S grenouille, Z coccinelle, J baleine, L renard (ordre des pieces du jeu)
 ["..........","..BBBB..B.",".BBBBBBBBB","BBKBBBBBBB","BBBBBBBBBB","BWWBBBBBBB",".BBBBBBBBB","..BBBBBB.B","..........",".........."],
 ["..........","...YYYY...","..YYYYYY..",".YYKYYKYY.",".YYYOOYYY.",".YYYOOYYY.","..YYYYYY..","...YYYY...","..O....O..",".........."],
 ["V........V","VV......VV","VVVVVVVVVV","VWWVVVVWWV","VWKWVVWKWV","VVWWOOWWVV",".VVVOOVVV.",".VVVVVVVV.","..VVVVVV..","...O..O..."],
 [".WW....WW.","WKWGGGGWKW",".GGGGGGGG.","GGGGGGGGGG","GGGGGGGGGG","GgggggggGG",".GRRRRRRG.",".GGGGGGGG.","..GG..GG..","..........",],
 ["...KKKK...","..RRKKRR..",".RRRKKRRR.","RKKRKKRKKR","RKKRKKRKKR","RRRRKKRRRR","RKKRKKRKKR",".RRRKKRRR.","..RRKKRR..","...KKKK..."],
 ["..........","..........","...L....L.","..D.D..D..","DDDDDDDDDD","DDKDDDDDDD","DWWWWWWDDD",".DDDDDDDD.","..DDDDDD..","..........",],
 ["O........O","OO......OO","OOO....OOO","OOOOOOOOOO","OKOOOOOOKO","OOOOOOOOOO",".OWOOOOWO.","..WWKKWW..","...WWWW...",".........."],
]
def sprite(rows):
    cles = []; 
    for r in rows:
        for c in r:
            if c != '.' and c not in cles: cles.append(c)
    pal = [0] + [(COL[c][0]>>3<<11)|(COL[c][1]>>2<<5)|(COL[c][2]>>3) for c in cles]
    pal += [0] * (16 - len(pal)); idx = {c: i + 1 for i, c in enumerate(cles)}; px = bytearray()
    for r in rows:
        v = [0 if c == '.' else idx[c] for c in r]
        for i in range(0, 10, 2): px.append(v[i] << 4 | v[i + 1])
    return {'l': 10, 'h': 10, 'n': 1, 'px': base64.b64encode(bytes(px)).decode(), 'pal': pal}
