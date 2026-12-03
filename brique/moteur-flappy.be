# Moteur de fiche FLAPPY (Berry) : joue la fiche FICHE (modele "flappy", voir fiche.js : ARC). Partie commune : moteur-arcade.be (ajoutee avant).
# Ecran 320 x 240 : l'oiseau est en x = 68, trois tuyaux de 30 pixels tournent a 120 pixels les uns des autres, le sol est a y = 226. 1 case = 16 pixels.
var HE = FICHE["heros"] var TU = FICHE["tuyaux"]
var ACT = [HE["boutons"]["G"], HE["boutons"]["D"], HE["boutons"]["P3"]] var BTN = [G, D, P3]
var SAUT = HE["saut"] * 16.0 var GRAV = HE["gravite"] * 16.0 var VIES = HE["vies"] var ECART = int(TU["ecart"] * 16) var V0 = TU["vitesse"] * 16.0 var ACC = TU["acceleration"] * 16.0
var y = 110.0 var vy = 0.0 var pts = 0 var lives = 1 var inv = 0.0
var PX = [] var PG = [] var PS = []                # trois tuyaux : x, haut du trou, deja compte

def trou() return hasard(30, 210 - ECART) end
def recommence()
  arc_init()
  y = 110.0 vy = 0.0 pts = 0 lives = VIES inv = 0.0
  for i: 0 .. 2 PX[i] = 320.0 + i * 120 PG[i] = trou() PS[i] = false end
end
def debut()
  for i: 0 .. 2 PX.push(0.0) PG.push(0) PS.push(false) end
  recommence()
  FICHE = nil HE = nil TU = nil
  gc.collect()
end
def touche()                                      # un tuyau ou le sol : une vie de moins, l'oiseau revient au milieu un instant protege
  if temps() < inv return end
  lives -= 1 son(150, 300)
  if lives <= 0 termine(2) else y = 110.0 vy = 0.0 inv = temps() + 1.5 end
end

def maj(dt)
  arc_gc()
  if ETAT > 0
    if appui(P3) recommence() end
    return
  end
  if dt > 0.05 dt = 0.05 end
  for k: 0 .. 2
    if ACT[k] == "battre" && appui(BTN[k]) vy = -SAUT son(700, 20) end
  end
  vy += GRAV * dt y += vy * dt
  if y < 12 y = 12.0 vy = 0.0 end
  if y > 214 touche() if y > 214 y = 214.0 vy = 0.0 end end
  var v = V0 + pts * ACC
  if v > V0 * 2.2 v = V0 * 2.2 end
  v = v * VM
  for i: 0 .. 2
    PX[i] -= v * dt
    if PX[i] < -40 PX[i] += 360 PG[i] = trou() PS[i] = false end
    if !PS[i] && PX[i] + 30 < 68 PS[i] = true pts += 1 score(pts) son(988, 40) end
    if PX[i] < 92 && PX[i] + 30 > 68 && (y - 10 < PG[i] || y + 10 > PG[i] + ECART) touche() end
  end
  arc_regles(pts)
end

def dessine()
  fond(FOND)
  rect(0, 226, 320, 14, rgb(90, 70, 50))
  for i: 0 .. 2
    var x = int(PX[i]) var g = PG[i] var b = g + ECART
    rect(x, 0, 30, g, rgb(60, 170, 80)) rect(x - 3, g - 8, 36, 8, rgb(90, 210, 110))
    rect(x, b, 30, 226 - b, rgb(60, 170, 80)) rect(x - 3, b, 36, 8, rgb(90, 210, 110))
  end
  if temps() >= inv || int(temps() * 10) % 2 == 0 disque(68, int(y), 10, JAUNE) disque(72, int(y) - 3, 2, FOND) end
  texte(150, 8, str(pts), BLANC, 4)
  for j: 1 .. lives disque(8 + j * 12, 12, 4, ROUGE) end
  arc_fin_dessin()
end
