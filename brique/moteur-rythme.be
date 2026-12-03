# Moteur de fiche RYTHME (Berry) : joue la fiche FICHE (modele "rythme", voir fiche.js : ARC). Partie commune : moteur-arcade.be (ajoutee avant).
# Ecran 320 x 240 : 3 couloirs de 80 pixels (x 40 a 280), la ligne a y = 200. Huit notes au plus a l'ecran. 1 case = 16 pixels.
var HE = FICHE["heros"] var NO = FICHE["notes"]
var ACT = [HE["boutons"]["G"], HE["boutons"]["D"], HE["boutons"]["P3"]] var BTN = [G, D, P3] var LN = [-1, -1, -1]   # LN[k] : le couloir (0, 1, 2) que joue le bouton k, -1 = aucun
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
      if NY[i] > 236 NA[i] = false combo = 0 texto = "Rate" ttexto = temps() + 0.5 end   # la note est passee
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
