# Brief campagne Bricode : « La règle et le niveau forment un seul jeu »

Statut : brouillon de travail (8 décembre 2026). Point de départ : une série de vidéos qui décortiquent des **mécaniques de jeu** (le saut, par exemple), pas des jeux connus.

## 0. Recadrage (décision du 8 décembre, à lire en premier)

Le but n'est **pas** d'expliquer des mécaniques de jeu (c'est déjà fait ailleurs) : c'est de **donner des clés pour construire un jeu sur Bricode, et l'envie de le partager**. Les trois animations de la section 7 restent des démonstrations du principe « règle + niveau » ; ce n'est pas le format final de la campagne.

Format proposé, à valider : **« 1 clé, 1 jeu, 1 code »**
- **1 clé** : un **élément du jeu**, nommé en mots simples (par exemple « ce que sait faire ton héros » : sauter une 2ᵉ fois en l'air), et ce que ça change dans le jeu. Ce n'est pas « un chiffre à modifier ».
- **1 jeu** : un mini-niveau jouable, montré 15 s à l'écran.
- **1 code** : le code de partage (de la forme `K7P2QX`) affiché en fin de vidéo : « Récupère ce jeu, change UNE chose, partage le tien. »

Six clés = six éléments du jeu, en mots simples (liste de travail, reprise des parties de la fiche de jeu, voir `brique/FICHE-JEU.md`) :

| Clé (mots simples) | La question qu'on se pose | Exemples |
|---|---|---|
| **Ton héros** | Qui es-tu, que sais-tu faire ? | sauter, sauter une 2ᵉ fois en l'air, courir vite, s'accrocher aux murs, combien de vies |
| **Ton monde** | Où ça se passe, comment c'est fait ? | sol, trous, murs, hauteur du niveau |
| **Ce qui bouge** | Qu'est-ce qui se déplace ? | scie qui va et vient, plateforme qui voyage, ennemi qui vole |
| **Ce qui fait mal** | Qu'est-ce qui me veut du mal, et que se passe-t-il si on le touche ? | lave, pointes, ennemi (ou on peut l'écraser en lui sautant dessus) |
| **Ton but** | Comment on gagne ? | atteindre le drapeau, ramasser les étoiles, ouvrir la porte avant la fin du temps |
| **Tes règles** | « Quand ça arrive, alors il se passe ça » | quand je ramasse la clé, la porte s'ouvre |

Règle de vocabulaire : pas de « mécanique », « paramètre », « gameplay », « physique », « chiffre ». Test : un parent doit comprendre le titre de la vidéo sans explication. Titres possibles : « Change ce que sait faire ton héros », « Change ton monde », « Change ce qui bouge », « Change comment on gagne ».

Une vidéo = une clé. Le principe « le niveau doit suivre » (section 4) se montre avec deux clés : « Ton héros » (il sait sauter 2 fois) puis « Ton monde » (les îles sont plus loin).

Ce qui donne envie de partager, et existe déjà dans le produit (README de `brique/`) : le code de partage, « Récupérer » un jeu par son code, le classement et la communauté, le jeu commun, les idées des joueurs. Trois défis possibles : « Bats mon niveau » (on joue le code de quelqu'un), « Change une règle » (remix), « Le plus injouable » (classement).

Point à vérifier : côté enfants, tout passe par un pseudo et un code de groupe, avec un animateur. Le partage se fait donc dans le groupe et la communauté Bricode, pas sur un réseau social ouvert. Le message à l'acheteur est « il aura un jeu à montrer », pas « il publiera en ligne ».

## 1. L'idée en une phrase

Changer un élément du jeu (ce que sait faire le héros, par exemple) ne rend pas le héros plus fort : **ça change le jeu**, et le niveau doit changer avec. Bricode invite l'enfant à faire exactement ça : choisir ce qu'il change, tester, corriger.

## 2. Cible et canal

| Point | Décision |
|---|---|
| Qui parle-t-on ? | **L'acheteur** (parent, animateur), pas l'enfant : les enfants de 9 à 14 ans n'ont pas assez accès aux réseaux sociaux pour qu'on compte dessus. |
| Message à l'acheteur | « Voilà ce que votre enfant va être invité à faire. » |
| Canal d'abord | Réseaux sociaux : Instagram Reels et Facebook en priorité (parents et écoles), TikTok en reprise du même fichier. |
| Format | Vertical 9:16, 20 à 30 s, **sans voix ni son** (sous-titres à l'écran), l'image doit dire « changement » dans les 2 premières secondes. |

## 3. Pourquoi cet angle (et ce qu'il faut éviter)

- Partir d'un jeu connu reprend ce qui a déjà été fait. Partir d'une mécanique aussi : Game Maker's Toolkit l'exploite depuis des années. Ce qui nous différencie : **le spectateur peut régler la mécanique lui-même** (la fiche de Bricode a un champ `saut` avec `hauteur` et `en_l_air`, 0, 1 ou 2 sauts de plus).
- Sauter plus haut pour franchir un obstacle ne passionne personne. Le vrai sujet : **oui ou non au double saut, et dans quelle situation ça donne deux jeux différents.**
- La mécanique sert de **preuve**, pas de promesse. Un parent n'achète pas un saut, il achète ce que son enfant fait pendant deux heures. Risque : « il apprend à coder » sonne devoir ; la promesse doit rester une action ludique.

## 4. Le principe (le cœur du brief)

Le double saut déplace **la question que pose le niveau** :

| | 1 saut | 2 sauts |
|---|---|---|
| Niveau A, la grotte (pensé pour 1 saut) | **Précision** : chaque saut est un pari, on attend la scie, on s'engage au décollage. | **Trop facile** : on passe sans attendre, on se rattrape en l'air, plus aucun risque. |
| Niveau B, les îles (pensé pour 2 sauts) | **Impossible** : les îles sont hors de portée. | **Liberté** : on rebondit sur les chauves-souris, on enchaîne. |

Conclusion à faire passer : une règle change, **le niveau doit suivre**. Concevoir un jeu, c'est régler les deux ensemble.

## 5. Trois scénarios de vidéo (même principe)

1. **La tour : route imposée contre course libre.** Niveau en marches de 3 cases. 1 saut = parcours de précision (zigzag) ; 2 sauts = on enjambe une marche sur deux, niveau survolé. Image-choc : les deux traces de trajectoire (zigzag contre droite). L'enfant retire les marches et le niveau redevient un défi.
2. **La scie : décider avant, ou décider pendant.** Un trou et une scie. 1 saut = le choix se fait au décollage (engagement et timing) ; 2 sauts = le choix continue en l'air (rattrapage), la scie devient trop facile. L'enfant ajoute une deuxième scie.
3. **L'ennemi volant : éviter ou chasser.** Ennemis qu'on écrase en sautant dessus (`dessus: ecrase` de la fiche). 1 saut = on les évite (survivre) ; 2 sauts = on les atteint et on les enchaîne (chasser, combo). Le **but du jeu** change.

## 6. Accroches (pour l'acheteur)

- « Votre enfant n'a jamais choisi la hauteur d'un saut. »
- « Il joue depuis des années. Il ne sait pas pourquoi le saut saute comme ça. »
- « Le jeu qu'il joue ce soir, c'est lui qui l'a fait. »
- Signature : **« Il ne joue plus au jeu. Il le fait. »** Variante : « Une règle change. Le niveau doit suivre. »

Structure d'une vidéo : (1) accroche visuelle de changement, (2) preuve : une mécanique, un chiffre, un jeu qui change, (3) invitation : « voilà ce que votre enfant fera ».

## 7. Ce qui existe déjà (dans `brique/`)

| Fichier | Contenu |
|---|---|
| `bricode-saut-temoin.html` / `.mp4` | 1ʳᵉ animation témoin (19 s) : saut de 3 puis 5 cases. **Jugée trop simple** : abandonnée comme modèle. |
| `bricode-double-saut.html` / `.mp4` | 2ᵉ animation (24 s) : la tour, 1 saut contre 2 sauts. **Jugée encore simpliste** : un seul niveau. |
| `bricode-double-saut-2niveaux.html` / `.mp4` | 3ᵉ animation (29 s), version retenue : style cartoon, **deux niveaux différents** (grotte, îles) × deux règles, avec tableau récapitulatif des 4 jeux. |
| `bricode-process*.mp4`, `bricode-animation.html` | Vidéos et animation existantes du processus de fabrication (non revues pour cette campagne). |

Les `.html` se lisent dans un navigateur ; `?capture` + `setT(t)` permet l'export image par image. Sauvegardes de version dans `brique/versions/`.

## 8. Limites et risques connus

- Les animations montrent un jeu **générique**, pas la console Bricode : un parent ne voit pas encore ce que son enfant tient en main. À compléter par 3 s de vraie console qui joue un des niveaux.
- Les trajectoires, temps et hauteurs sont **écrits à la main pour la démonstration**, pas mesurés sur la console. À valider avec le moteur de la fiche (`moteur-fiche.be`) avant de prétendre « voilà exactement ce qui se passe ».
- Aucune mesure d'audience : le choix des accroches reste une hypothèse à tester (deux accroches en test A/B sur le même visuel).
- Outils IA : le « Shorts Studio » de Higgsfield produit un présentateur IA qui parle face caméra ; il ne convient pas à ce type de démonstration (et consomme des crédits). Les animations restent donc codées. Les « skills » nommés « short animes » et « cartoon short » n'existent pas dans l'environnement utilisé.

## 9. Prochaines étapes proposées

1. Valider la vidéo des 2 niveaux (ou la retoucher : durée, ordre, titres).
2. Produire les scénarios 2 (la scie) et 3 (l'ennemi volant) dans le même format cartoon.
3. Filmer 3 s de la vraie console pour chaque vidéo.
4. Tester deux accroches sur Instagram/Facebook auprès de parents, puis garder la meilleure.

## 10. Questions ouvertes

- Quelle cible prioritaire exactement : parents, animateurs, écoles ?
- Faut-il une version courte (15 s) pour les pubs et une longue (30 s) pour le site ?
- Voix off ou musique, ou on reste muet et sous-titré ?
