# Partie commune des jeux d'arcade en fiche (pong, flappy, rythme) : regles, but, message, ecrans de fin. Les donnees FICHE sont ajoutees AVANT ce texte, le moteur du jeu (moteur-pong.be...) APRES (fiche-berry.js).
# ETAT : 0 en cours, 1 gagne, 2 perdu. Le moteur appelle arc_init() a chaque partie, arc_regles(points) a chaque image, arc_fin_dessin() en dernier, termine(1 ou 2) pour finir.
import math
import gc
var RG = FICHE["regles"] var BUT = FICHE["but"] var BUTV = FICHE["butv"]
var RFAIT = [] var MSG = "" var MSGT = 0.0 var VM = 1.0 var CHR = 0.0 var TDEB = 0.0 var ETAT = 0 var GCN = 0
var FOND = 0 var BLANC = 0 var JAUNE = 0 var ROUGE = 0

def arc_init()                                    # nouvelle partie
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
def arc_gc()                                      # Berry ne nettoie que quand sa memoire a double : on le fait toutes les 12 images
  GCN += 1 if GCN >= 12 GCN = 0 gc.collect() end
end
def arc_regles(pts)                               # les regles de la fiche, puis le but "points"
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
def arc_fin_dessin()                              # message, BRAVO / PERDU, rejouer
  if MSG != "" && temps() < MSGT texte(21, 121, MSG, FOND, 2) texte(20, 120, MSG, BLANC, 2) end
  if ETAT == 1 texte(81, 101, "BRAVO !", FOND, 4) texte(80, 100, "BRAVO !", JAUNE, 4) end
  if ETAT == 2 texte(81, 101, "PERDU", FOND, 4) texte(80, 100, "PERDU", ROUGE, 4) end
  if ETAT > 0 texte(91, 161, "P3 : rejouer", BLANC, 2) end
end
