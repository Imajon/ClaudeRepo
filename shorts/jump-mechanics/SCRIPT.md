# Short 15 s, v3: "Quel saut choisirait votre enfant ?" (1 saut, 2 sauts, saut mural)
Source: campagne-mecaniques/BRIEF.md (branche origin/claude/quirky-maxwell-xmnw53). Remplace v2 (grotte/îles).

## Contraintes du brief (inchangées)
- Cible: l'acheteur (parent, animateur). 9:16, SANS voix ni son, sous-titres FR. Changement visible dès 2 s.
- Format "1 clé, 1 jeu, 1 code": la clé = le type de saut; le jeu = le niveau; le code en fin.
- Pas de promesse "il apprend à coder".

## Plan (15 s)
| Temps | Image | Sous-titre |
|---|---|---|
| 0-2 s | 3 héros côte à côte, chacun fait son saut | Quel saut choisirait votre enfant ? |
| 2-5 s | Niveau à scies, 1 saut : il attend, il s'engage | 1 saut : chaque saut est un pari. |
| 5-8 s | Même niveau, 2 sauts : il se corrige en l'air | 2 sauts : on se rattrape. |
| 8-12 s | Puits entre deux murs, saut mural : il remonte de mur en mur | Saut mural : les murs deviennent des escaliers. |
| 12-15 s | Carte de fin (remplace 3 s de vraie console) + code K7P2QX | Il choisit la règle. Le niveau suit. |

## Faits (brique/FICHE-JEU.md)
- `saut.hauteur` (cases), `saut.en_l_air` = 0, 1 ou 2; `mur.saut_mural` = oui/non, `mur.glisse` = oui/non.
- Le puits à sauts muraux existe déjà comme parcours du jeu de côté (`params.forme`, README).
- Trajectoires écrites à la main: à valider avec `moteur-fiche.be` avant de dire "voilà exactement ce qui se passe".

## À construire
- Hook 3 héros et scène murale: nouvelles. Scènes 1 et 2 sauts: réutilisent la grotte de `base-2niveaux.html`.
