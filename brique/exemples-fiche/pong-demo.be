# Jeu declare : les donnees (fiche) puis le moteur (moteur-fiche.be)
var FICHE = {"modele":"pong","rows":[],"heros":{"boutons":{"G":"monter","D":"descendre","P3":"rien"},"vitesse":11,"taille":3},"balle":{"vitesse":9,"acceleration":0.05},"adversaire":{"vitesse":7,"taille":3},"regles":[],"but":"points","butv":5}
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
var HE = FICHE["heros"] var BA = FICHE["balle"] var AD = FICHE["adversaire"]
var ACT = [HE["boutons"]["G"], HE["boutons"]["D"], HE["boutons"]["P3"]] var BTN = [G, D, P3]
var VR = HE["vitesse"] * 16.0 var HR = HE["taille"] * 16.0 var VB0 = BA["vitesse"] * 16.0 var ACC = BA["acceleration"] + 0.0 var VA = AD["vitesse"] * 16.0 var HA = AD["taille"] * 16.0
var ry = 0.0 var oy = 0.0 var bx = 160.0 var by = 120.0 var vx = 0.0 var vy = 0.0 var vb = 0.0 var moi = 0 var lui = 0
def serve(sens)
bx = 160.0 by = 120.0
vy = vb * hasard(-60, 60) / 100.0
vx = sens * math.sqrt(vb * vb - vy * vy)
end
def recommence()
arc_init()
ry = 120.0 - HR / 2 oy = 120.0 - HA / 2 moi = 0 lui = 0 vb = VB0
serve(1)
end
def debut()
recommence()
FICHE = nil HE = nil BA = nil AD = nil
gc.collect()
end
def renvoi(py, h, sens)
var q = (by - py - h / 2) / (h / 2)
if q > 1 q = 1.0 elif q < -1 q = -1.0 end
vb = vb * (1.0 + ACC) if vb > 330 vb = 330.0 end
vx = sens * vb * math.cos(q * 0.9) vy = vb * math.sin(q * 0.9) son(900, 20)
end
def maj(dt)
arc_gc()
if ETAT > 0
if appui(P3) recommence() end
return
end
if dt > 0.05 dt = 0.05 end
for k: 0 .. 2
if bouton(BTN[k])
if ACT[k] == "monter" ry -= VR * dt elif ACT[k] == "descendre" ry += VR * dt end
end
end
if ry < 0 ry = 0.0 elif ry > 240 - HR ry = 240.0 - HR end
if by > oy + HA / 2 + 4 oy += VA * dt elif by < oy + HA / 2 - 4 oy -= VA * dt end
if oy < 0 oy = 0.0 elif oy > 240 - HA oy = 240.0 - HA end
var f = VM
bx += vx * f * dt by += vy * f * dt
if by < 6 by = 6.0 vy = -vy elif by > 234 by = 234.0 vy = -vy end
if vx < 0 && bx < 26 && bx > 12 && by > ry - 6 && by < ry + HR + 6 bx = 26.0 renvoi(ry, HR, 1.0) end
if vx > 0 && bx > 294 && bx < 308 && by > oy - 6 && by < oy + HA + 6 bx = 294.0 renvoi(oy, HA, -1.0) end
if bx < -10 lui += 1 son(150, 200) serve(1)
elif bx > 330 moi += 1 score(moi) son(988, 100) serve(-1) end
arc_regles(moi)
if ETAT == 0 && BUT == "points" && lui >= BUTV termine(2) end
end
def dessine()
fond(FOND)
for i: 0 .. 11 rect(158, i * 20 + 4, 4, 10, rgb(70, 70, 100)) end
rect(10, int(ry), 8, int(HR), BLANC) rect(302, int(oy), 8, int(HA), ROUGE)
disque(int(bx), int(by), 4, JAUNE)
texte(120, 8, str(moi), BLANC, 3) texte(184, 8, str(lui), ROUGE, 3)
arc_fin_dessin()
end