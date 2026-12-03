# Jeu declare : les donnees (fiche) puis le moteur (moteur-fiche.be)
var FICHE = {"modele":"flappy","rows":[],"heros":{"boutons":{"G":"rien","D":"rien","P3":"battre"},"saut":13,"gravite":44,"vies":1},"tuyaux":{"ecart":6,"vitesse":5.6,"acceleration":0.12},"regles":[],"but":"points","butv":10}
import math
import gc
var RG = FICHE["regles"] var BUT = FICHE["but"] var BUTV = FICHE["butv"]
var RFAIT = [] var MSG = "" var MSGT = 0.0 var VM = 1.0 var CHR = 0.0 var TDEB = 0.0 var ETAT = 0 var GCN = 0
var FOND = 0 var BLANC = 0 var JAUNE = 0 var ROUGE = 0
def arc_init()
FOND = rgb(20, 20, 40) BLANC = rgb(255, 255, 255) JAUNE = rgb(255, 220, 60) ROUGE = rgb(240, 70, 80)
RFAIT = [] for i: 0 .. size(RG) - 1 RFAIT.push(false) end
MSG = "" MSGT = 0.0 VM = 1.0 CHR = 0.0 ETAT = 0 TDEB = temps()
end
def termine(e)
if ETAT == 0
ETAT = e
if e == 1 son(1320, 300) else son(150, 300) end
end
end
def arc_gc()
GCN += 1 if GCN >= 12 GCN = 0 gc.collect() end
end
def arc_regles(pts)
CHR = temps() - TDEB
for i: 0 .. size(RG) - 1
if !RFAIT[i]
var r = RG[i] var q = r["q"]
if (q == "temps" && CHR >= r["qv"]) || (q == "points" && pts >= r["qv"])
RFAIT[i] = true
var a = r["a"]
if a == "gagne" termine(1)
elif a == "perd" termine(2)
elif a == "message" MSG = r["av"] MSGT = temps() + 2.5
elif a == "vitesse" VM = r["av"] + 0.0
end
end
end
end
if BUT == "points" && pts >= BUTV termine(1) end
end
def arc_fin_dessin()
if MSG != "" && temps() < MSGT texte(21, 121, MSG, FOND, 2) texte(20, 120, MSG, BLANC, 2) end
if ETAT == 1 texte(81, 101, "BRAVO !", FOND, 4) texte(80, 100, "BRAVO !", JAUNE, 4) end
if ETAT == 2 texte(81, 101, "PERDU", FOND, 4) texte(80, 100, "PERDU", ROUGE, 4) end
if ETAT > 0 texte(91, 161, "P3 : rejouer", BLANC, 2) end
end
var HE = FICHE["heros"] var TU = FICHE["tuyaux"]
var ACT = [HE["boutons"]["G"], HE["boutons"]["D"], HE["boutons"]["P3"]] var BTN = [G, D, P3]
var SAUT = HE["saut"] * 16.0 var GRAV = HE["gravite"] * 16.0 var VIES = HE["vies"] var ECART = int(TU["ecart"] * 16) var V0 = TU["vitesse"] * 16.0 var ACC = TU["acceleration"] * 16.0
var y = 110.0 var vy = 0.0 var pts = 0 var lives = 1 var inv = 0.0
var PX = [] var PG = [] var PS = []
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
def touche()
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