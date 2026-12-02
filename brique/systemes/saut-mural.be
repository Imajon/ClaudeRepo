# Saut mural
# exemple: SYSTEME saut mural (on glisse le long d'un mur, P3 saute vers le mur d'en face, on monte de mur en mur jusqu'en haut ; des pics sur les murs font perdre une vie) | mots: saut mural, saut sur les murs, sauter de mur en mur, mur, murs, grimper, escalader, monter, puits, wall jump, wall, walls, climb, shaft, cling, slide
# Un puits entre deux murs (XL et XR = leurs faces), 1000 pixels de haut : le monde est vertical, la camera suit le heros.
var XL = 110 var XR = 210 var FY = 1000          # face du mur gauche, du mur droit, sol du bas (y du dessus)
var PIS = [2, 1, 2, 1, 2, 1, 2, 1]               # pics : le mur (1 gauche, 2 droit) et la hauteur du dessus du pic
var PIY = [813, 732, 650, 569, 488, 407, 325, 244]
var EX = [160, 160, 160, 160, 160, 160, 160, 160, 160, 160] var EY = [920, 839, 757, 676, 594, 513, 432, 351, 269, 188] var PRIS = [false, false, false, false, false, false, false, false, false, false]
var PX = 107.0 var PY = 976.0 var VX = 0.0 var VY = 0.0 var ST = 3 var SD = 1   # ST : 0 en l'air, 1 colle au mur gauche, 2 au mur droit, 3 au sol ; SD : le dernier mur touche
var HT = 0.0 var VIES = 3 var PTS = 0 var FIN = 0 var cam = 760

def nouvelle()
  var i = 0
  PX = 107.0 PY = 976.0 VX = 0.0 VY = 0.0 ST = 3 SD = 1 HT = 0.0 VIES = 3 PTS = 0 FIN = 0
  while i < size(PRIS) PRIS[i] = false i += 1 end
  score(0)
end
def debut() nouvelle() end

def maj(dt)
  var i = 0
  if FIN > 0
    if appui(P3) nouvelle() end
    return
  end
  if HT > 0 HT -= dt end
  if ST == 0                                      # en l'air : on vole droit vers l'autre mur
    VY += 700.0 * dt
    if VY > 420 VY = 420.0 end
    PX += VX * dt PY += VY * dt
    if PX <= XL - 3 PX = XL - 3.0 VX = 0.0 ST = 1 SD = 1
    elif PX >= XR - 21 PX = XR - 21.0 VX = 0.0 ST = 2 SD = 2
    end
  elif ST != 3                                    # colle a un mur : on glisse doucement
    VY += 700.0 * dt
    if VY > 50 VY = 50.0 end
    PY += VY * dt
  end
  if PY >= FY - 24 PY = FY - 24.0 VY = 0.0 ST = 3 end
  if ST != 0 && appui(P3)                         # saut : vers le mur d'en face
    VX = SD == 1 ? 150.0 : -150.0
    VY = -350.0 ST = 0 son(660, 40)
  end
  i = 0
  while i < size(PIY)                             # un pic sur un mur : une vie en moins, on est repousse
    if HT <= 0 && PY + 24 > PIY[i] && PY + 4 < PIY[i] + 14 && ((PIS[i] == 1 && PX + 3 < XL + 10) || (PIS[i] == 2 && PX + 21 > XR - 10))
      VIES -= 1 HT = 1.0 son(140, 160) VY = -150.0 ST = 0 VX = PIS[i] == 1 ? 100.0 : -100.0
      if VIES <= 0 FIN = 2 son(100, 400) end
    end
    i += 1
  end
  i = 0
  while i < size(EY)                              # etoiles au milieu du puits
    if !PRIS[i] && EX[i] + 8 > PX + 3 && EX[i] - 8 < PX + 21 && EY[i] + 8 > PY + 4 && EY[i] - 8 < PY + 24
      PRIS[i] = true PTS += 1 score(PTS) son(988, 50)
    end
    i += 1
  end
  if PY < 130 FIN = 1 son(1318, 300) end          # en haut : gagne
  cam = int(PY) - 130
  if cam < 0 cam = 0 elif cam > FY + 32 - 240 cam = FY + 32 - 240 end
end

def dessine()
  var i = 0 var y = 0
  fond(rgb(70, 90, 140))
  camera(0, cam)
  rect(0, 140, XL, FY - 108, rgb(90, 90, 110)) rect(XR, 140, 320 - XR, FY - 108, rgb(90, 90, 110))
  rect(XL - 4, 140, 4, FY - 108, rgb(150, 150, 170)) rect(XR, 140, 4, FY - 108, rgb(150, 150, 170))
  rect(0, FY, 320, 32, rgb(60, 60, 75))
  rect(XL - 14, 136, 3, 32, rgb(255, 255, 255)) tri(XL - 11, 136, XL - 11, 146, XL + 4, 141, rgb(232, 50, 43))
  i = 0
  while i < size(PIY)
    y = PIY[i]
    if PIS[i] == 1 tri(XL, y, XL + 10, y + 7, XL, y + 14, rgb(230, 230, 236)) else tri(XR, y, XR - 10, y + 7, XR, y + 14, rgb(230, 230, 236)) end
    i += 1
  end
  i = 0
  while i < size(EY)
    if !PRIS[i] disque(EX[i], EY[i] + int(temps() * 4) % 2, 5, rgb(255, 212, 0)) end
    i += 1
  end
  if HT <= 0 || int(temps() * 12) % 2 == 0
    rect(int(PX) + 3, int(PY) + 4, 18, 20, rgb(232, 70, 60))
    rect(int(PX) + (SD == 1 ? 14 : 5), int(PY) + 9, 5, 5, rgb(255, 255, 255))
  end
  camera(0, 0)
  texte(8, 8, str(PTS), rgb(255, 255, 255), 3)
  i = 0
  while i < 3
    disque(300 - i * 14, 14, 5, i < VIES ? rgb(235, 60, 80) : rgb(80, 80, 90))
    i += 1
  end
  if FIN > 0
    rect(60, 80, 200, 70, rgb(30, 30, 45)) cadre(60, 80, 200, 70, rgb(255, 255, 255))
    texte(92, 92, FIN == 1 ? "BRAVO !" : "PERDU !", rgb(255, 255, 255), 3)
    texte(88, 124, "P3 : rejouer", rgb(255, 212, 0), 1)
  end
end
