# Liane
# exemple: SYSTEME liane (on se balance accroche a une liane, G raccourcit la corde et D l'allonge, P3 lache : on vole avec l'elan et on rattrape la liane qu'on croise ; tomber en bas fait perdre une vie) | mots: liane, lianes, se balancer, balancer, balancement, balancoire, pendule, corde, tarzan, jungle, accrocher, rattraper, lacher, swing, vine, vines, rope, swing from
# Les lianes pendent du haut de l'ecran (y = 0) ; AX = leur x. Le balancement est impose : angle = 0,85 rad x sin(PH) ; plus la corde est courte, plus il va vite et moins loin il porte.
import math
var AX = [60, 150, 245, 340, 440, 545]            # x des lianes
var GX = 60.0 var GY = 80.0 var GVX = 0.0 var GVY = 0.0   # les mains du heros ; GVX, GVY : sa vitesse en l'air
var AT = 0 var LAST = 0 var LR = 80.0 var PH = 0.0 var CD = 0.0   # AT : la liane tenue (-1 en l'air), LAST : la derniere tenue, LR : longueur de la corde, PH : phase du balancement, CD : delai avant de rattraper
var VIES = 3 var cam = 0

def nouvelle()
  GX = 60.0 GY = 80.0 GVX = 0.0 GVY = 0.0 AT = 0 LAST = 0 LR = 80.0 PH = 0.0 CD = 0.0 VIES = 3
  score(0)
end
def debut() nouvelle() end

def maj(dt)
  var i = 0 var th = 0.0 var w = 0.0 var v = 0.0 var om = 0.0 var dx = 0.0 var s = 0.0
  if VIES <= 0
    if appui(P3) nouvelle() end
    return
  end
  if CD > 0 CD -= dt end
  if AT >= 0                                       # accroche : on se balance
    if bouton(G) LR -= 60.0 * dt end
    if bouton(D) LR += 60.0 * dt end
    if LR < 40 LR = 40.0 elif LR > 130 LR = 130.0 end
    om = 3.3 * math.sqrt(80.0 / LR)
    PH += om * dt
    th = 0.85 * math.sin(PH)
    GX = AX[AT] + LR * math.sin(th)
    GY = LR * math.cos(th)
    if appui(P3)                                   # on lache : on garde la vitesse du balancier
      v = LR * 0.85 * om * math.cos(PH)
      GVX = v * math.cos(th) GVY = -v * math.sin(th)
      AT = -1 CD = 0.3 son(660, 40)
    end
  else                                             # en l'air : gravite, et on rattrape toute liane qu'on croise
    GVY += 900.0 * dt
    GX += GVX * dt GY += GVY * dt
    if CD <= 0 && GY > 24 && GY < 140
      i = 0
      while i < size(AX)
        if GX > AX[i] - 12 && GX < AX[i] + 12
          LR = GY
          if LR < 40 LR = 40.0 elif LR > 130 LR = 130.0 end
          dx = GX - AX[i]
          th = math.atan2(dx, LR)
          w = (GVX * math.cos(th) - GVY * math.sin(th)) / LR
          s = th / 0.85
          if s > 1 s = 1.0 elif s < -1 s = -1.0 end
          PH = math.asin(s)
          if w < 0 PH = 3.1416 - PH end
          AT = i LAST = i son(880, 40) score(i)
          i = size(AX)
        end
        i += 1
      end
    end
    if GY >= 188                                   # tombe en bas : une vie, on repart de la derniere liane
      VIES -= 1 son(140, 160)
      AT = LAST LR = 80.0 PH = 0.0 GVX = 0.0 GVY = 0.0
    end
  end
  cam = int(GX) - 140
  if cam < 0 cam = 0 elif cam > 600 - 320 cam = 600 - 320 end
end

def dessine()
  var i = 0 var x = 0
  fond(rgb(40, 110, 70))
  camera(cam, 0)
  rect(cam, 214, 320, 26, rgb(30, 30, 45))
  i = cam / 20
  while i < cam / 20 + 17
    tri(i * 20, 240, i * 20 + 20, 240, i * 20 + 10, 204 + i % 2 * 6, rgb(210, 60, 50))
    i += 1
  end
  i = 0
  while i < size(AX)
    x = AX[i]
    if i != AT rect(x - 1, 0, 3, 140, rgb(110, 170, 70)) end
    i += 1
  end
  if AT >= 0 ligne(AX[AT], 0, int(GX), int(GY), rgb(110, 170, 70)) end
  rect(int(GX) - 5, int(GY) - 2, 10, 14, rgb(232, 70, 60))
  camera(0, 0)
  texte(8, 8, "liane " + str(LAST), rgb(255, 255, 255), 2)
  i = 0
  while i < 3
    disque(300 - i * 14, 14, 5, i < VIES ? rgb(235, 60, 80) : rgb(80, 80, 90))
    i += 1
  end
  if VIES <= 0
    rect(60, 80, 200, 60, rgb(30, 30, 45)) cadre(60, 80, 200, 60, rgb(255, 255, 255))
    texte(92, 92, "PERDU !", rgb(255, 255, 255), 3) texte(88, 122, "P3 : rejouer", rgb(255, 212, 0), 1)
  end
end
