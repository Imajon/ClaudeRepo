# Decor
# exemple: SYSTEME decor riche (ciel degrade, soleil, nuages qui passent, arc-en-ciel, collines et arbres en plusieurs plans, sol d'herbe et de terre, plateformes avec un motif : on peut changer le sol, les plateformes, le fond, le personnage chacun a part) | mots: decor, fond, arriere-plan, ciel, foret, arbre, arbres, sapin, arc-en-ciel, arc en ciel, nuage, nuages, soleil, colline, collines, montagne, sol, herbe, terre, plateforme, plateformes, ambiance, univers, theme, bonbon, jungle, scenery, background, rainbow, forest, tree, trees, cloud, hill, ground, grass, platform, theme
# Un decor = 4 morceaux separes : le FOND (ciel, soleil, arc-en-ciel, collines, arbres), le SOL, les PLATEFORMES, le PERSONNAGE. Chacun a ses couleurs et sa fonction : on change l'un sans toucher aux autres.
# RECOPIE ces fonctions telles quelles (ciel, arc_en_ciel, arbre, fond_decor, bloc_decor) et change seulement leurs couleurs, leurs nombres et leurs formes selon la demande : ne les reecris pas, garde leurs noms de variables (HAUT_RVB, BAS_RVB, ARC...) differents de ceux du jeu (CIEL, BLOC...). L'arc-en-ciel est un ARC (des disques), jamais des bandes de couleur sur tout l'ecran.
# Dans un jeu a niveau de lettres (jeu commun) : appelle fond_decor() au debut de dessine() a la place de fond(...) et des bandes du ciel ; dans la boucle des cases, le dessin de '#' devient bloc_decor(x, y, case_du_dessus_vide). Pas de grand rect pour le sol : le sol et les plateformes sont des blocs. Le fond reste fixe derriere le jeu.
import math
var HAUT_RVB = [120, 200, 245] var BAS_RVB = [205, 238, 250]     # le ciel : trois nombres [rouge, vert, bleu] (pas un rgb()) pour le haut, puis pour l'horizon : 12 bandes de 20 pixels entre les deux
var COLL = 0 var COLL2 = 0 var FEUIL = 0 var FEUIL2 = 0 var TRONC = 0 var HERBE = 0 var TERRE = 0 var BOIS = 0 var NUAGE = 0 var HERO = 0 var OMBRE = 0
var ARC = [0, 0, 0, 0, 0, 0]
var px = 20.0 var py = 194.0 var vx = 0.0 var vy = 0.0 var au = true
var PL = [[40, 160, 80], [170, 122, 64], [100, 84, 48]]          # plateformes : x, y du dessus, largeur
var ARBRES = [14, 64, 150, 214, 280] var HAUT = [34, 26, 40, 30, 36]   # x et hauteur des arbres du plan du fond

def ciel(b) return rgb(HAUT_RVB[0] + (BAS_RVB[0] - HAUT_RVB[0]) * b / 11, HAUT_RVB[1] + (BAS_RVB[1] - HAUT_RVB[1]) * b / 11, HAUT_RVB[2] + (BAS_RVB[2] - HAUT_RVB[2]) * b / 11) end

def debut()
  COLL = rgb(70, 150, 110) COLL2 = rgb(48, 120, 88) FEUIL = rgb(36, 120, 64) FEUIL2 = rgb(70, 165, 80) TRONC = rgb(105, 72, 42)
  HERBE = rgb(90, 190, 70) TERRE = rgb(120, 82, 48) BOIS = rgb(150, 105, 60) NUAGE = rgb(255, 255, 255) HERO = rgb(232, 70, 60) OMBRE = rgb(20, 24, 40)
  ARC = [rgb(255, 70, 70), rgb(255, 150, 40), rgb(255, 230, 60), rgb(80, 205, 95), rgb(70, 150, 255), rgb(140, 90, 225)]
end

def arc_en_ciel(cx, cy, r)                                        # des disques de plus en plus petits, puis le ciel rendu dedans (par tranches de 5 pixels, pour que le degrade continue)
  var k = 0
  while k < 6 disque(cx, cy, r - k * 5, ARC[k]) k += 1 end
  var ri = r - 30 var y = cy - ri
  while y < cy
    var d = y + 2 - cy var w = int(math.sqrt(ri * ri - d * d))
    rect(cx - w, y, 2 * w, 5, ciel(y / 20))
    y += 5
  end
end

def arbre(x, h)                                                   # un tronc et trois etages de feuilles
  rect(x - 3, 208 - h / 3, 6, h / 3, TRONC)
  disque(x, 208 - h / 3 - h / 5, h / 3 + 2, FEUIL) disque(x - h / 5, 208 - h / 3, h / 4, FEUIL) disque(x + h / 5, 208 - h / 3, h / 4, FEUIL)
  disque(x - 3, 208 - h / 2 - 4, h / 6, FEUIL2)
end

def fond_decor()
  var b = 0
  while b < 12 rect(0, b * 20, 320, 20, ciel(b)) b += 1 end       # le ciel
  disque(268, 44, 18, rgb(255, 235, 120)) disque(268, 44, 13, rgb(255, 250, 190))   # le soleil
  arc_en_ciel(110, 200, 70)                                       # a mettre avant les collines : elles cachent son pied
  var n = int(temps() * 8)
  for i: 0 .. 2                                                   # trois nuages qui passent (ils sortent a droite et reviennent a gauche)
    var x = (n + i * 120) % 400 - 40 var y = 24 + i * 22
    disque(x, y, 9, NUAGE) disque(x + 10, y + 3, 7, NUAGE) disque(x - 10, y + 3, 7, NUAGE) rect(x - 10, y + 3, 20, 7, NUAGE)
  end
  disque(60, 232, 70, COLL2) disque(230, 238, 86, COLL2) disque(150, 244, 64, COLL)      # collines : du plus loin au plus pres
  for i: 0 .. 4 arbre(ARBRES[i], HAUT[i]) end                    # les arbres, devant les collines
end

def bloc_decor(x, y, dessus)                                      # un bloc de 16 pixels : terre, herbe dessus si rien au-dessus, un caillou, des brins d'herbe
  rect(x, y, 16, 16, TERRE) rect(x + 5, y + 9, 4, 3, BOIS)
  if dessus rect(x, y, 16, 5, HERBE) rect(x + 3, y - 2, 2, 2, HERBE) rect(x + 10, y - 3, 2, 3, HERBE) end
end

def sol_decor()                                                   # le sol : deux rangees de blocs
  for i: 0 .. 19 bloc_decor(i * 16, 208, true) bloc_decor(i * 16, 224, false) end
end

def plateforme_decor(x, y, l)                                     # une plateforme : une rangee de blocs
  var i = 0
  while i < l bloc_decor(x + i, y, true) i += 16 end
end

def maj(dt)
  var but = 0.0
  if bouton(G) but = -110.0 end
  if bouton(D) but = 110.0 end
  px += but * dt
  if px < 0 px = 0.0 end
  if px > 310 px = 310.0 end
  if appui(P3) && au vy = -420.0 au = false son(660, 40) end
  var avant = py
  vy += 1200 * dt
  py += vy * dt
  if py >= 194 py = 194.0 vy = 0.0 au = true end
  for p: PL                                                       # on retombe sur une plateforme seulement en descendant
    if vy > 0 && px + 10 > p[0] && px < p[0] + p[2] && py + 14 >= p[1] && avant + 14 <= p[1] + 2
      py = p[1] - 14.0 vy = 0.0 au = true
    end
  end
end

def dessine()
  fond_decor()
  sol_decor()
  for p: PL plateforme_decor(p[0], p[1], p[2]) end
  var x = int(px) var y = int(py)
  rect(x + 2, y + 2, 10, 14, OMBRE) rect(x, y, 10, 14, HERO) rect(x + (vx < 0 ? 1 : 5), y + 3, 4, 4, rgb(255, 255, 255))
end
