# Jeu declare : les donnees (fiche) puis le moteur (moteur-fiche.be)
var FICHE = {"modele":"rythme","rows":[],"heros":{"boutons":{"G":"couloir_1","D":"couloir_3","P3":"couloir_2"}},"notes":{"vitesse":9.4,"rythme":2.2,"marge":1.5,"duree":40},"regles":[],"but":"duree","butv":0}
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
var HE = FICHE["heros"] var NO = FICHE["notes"]
var ACT = [HE["boutons"]["G"], HE["boutons"]["D"], HE["boutons"]["P3"]] var BTN = [G, D, P3] var LN = [-1, -1, -1]
var VN = NO["vitesse"] * 16.0 var INTERVALLE = 1.0 / NO["rythme"] var MARGE = NO["marge"] * 16.0 var DUREE = NO["duree"] + 0.0
var pts = 0 var combo = 0 var prochain = 0.5 var texto = "" var ttexto = 0.0
var NY = [] var NL = [] var NA = [] var CL = []
def recommence()
arc_init()
pts = 0 combo = 0 prochain = 0.5 texto = "" ttexto = 0.0
for i: 0 .. 7 NA[i] = false end
end
def debut()
for k: 0 .. 2
if ACT[k] == "couloir_1" LN[k] = 0 elif ACT[k] == "couloir_2" LN[k] = 1 elif ACT[k] == "couloir_3" LN[k] = 2 end
end
CL = [rgb(240, 90, 90), rgb(90, 200, 120), rgb(90, 150, 255)]
for i: 0 .. 7 NY.push(0.0) NL.push(0) NA.push(false) end
recommence()
FICHE = nil HE = nil NO = nil
gc.collect()
end
def maj(dt)
arc_gc()
if ETAT > 0
if appui(P3) recommence() end
return
end
if dt > 0.05 dt = 0.05 end
CHR = temps() - TDEB
if CHR >= DUREE
if BUT == "duree" termine(1) else termine(2) end
return
end
prochain -= dt
if prochain <= 0
prochain = INTERVALLE
for i: 0 .. 7 if !NA[i] NA[i] = true NY[i] = -10.0 NL[i] = hasard(0, 2) break end end
end
for i: 0 .. 7
if NA[i]
NY[i] += VN * VM * dt
if NY[i] > 236 NA[i] = false combo = 0 texto = "Rate" ttexto = temps() + 0.5 end
end
end
for k: 0 .. 2
if LN[k] >= 0 && appui(BTN[k])
var meilleur = -1 var ecart = MARGE
for i: 0 .. 7
if NA[i] && NL[i] == LN[k]
var d = NY[i] - 200 if d < 0 d = -d end
if d < ecart ecart = d meilleur = i end
end
end
if meilleur >= 0
NA[meilleur] = false combo += 1 pts += 10 + combo * 2 score(pts) texto = ecart < MARGE / 3 ? "Parfait !" : "Bien" ttexto = temps() + 0.5 son(500 + LN[k] * 250, 40)
else combo = 0 texto = "Trop tot" ttexto = temps() + 0.5 son(150, 60) end
end
end
arc_regles(pts)
end
def dessine()
fond(FOND)
for l: 0 .. 3 rect(40 + l * 80 - 1, 0, 2, 240, rgb(70, 70, 100)) end
for l: 0 .. 2 rect(40 + l * 80 + 4, 192, 62, 16, CL[l]) end
rect(40, 199, 240, 2, BLANC)
for i: 0 .. 7
if NA[i] disque(75 + NL[i] * 80, int(NY[i]), 8, CL[NL[i]]) disque(75 + NL[i] * 80, int(NY[i]), 4, BLANC) end
end
texte(4, 4, str(pts), BLANC, 2) texte(4, 24, "x" + str(combo), JAUNE, 2)
texte(280, 4, str(int(DUREE - CHR)), BLANC, 2)
if temps() < ttexto texte(100, 100, texto, JAUNE, 2) end
arc_fin_dessin()
end