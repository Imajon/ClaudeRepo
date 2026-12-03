// node test-arcade.js : les jeux d'arcade en fiche (pong, flappy, rythme) : la fiche (fiche.js : ARC), puis le moteur Berry joue dans verif avec un pilote automatique (essai-verif.js)
const assert = require('assert'), { execFileSync } = require('child_process'), fs = require('fs'), F = require('./fiche.js'), { assembler } = require('./fiche-berry.js'), { VERIF, essai } = require('./essai-verif.js');
const ok = m => console.log('ok : ' + m);

// ---- la fiche ----
assert.deepStrictEqual(F.ARC, ['pong', 'flappy', 'rythme']);
for (const m of F.ARC) {
  const d = F.DEPARTS_ARC[m], n = F.nettoyer(structuredClone(d)), l = F.lire(d);
  assert.deepStrictEqual(n.fiche, d, m + ' : le depart est deja propre'); assert(!n.refus.length && !l.manques.length && !l.bloquants.length && l.phrases.length >= 6, m + ' : depart lisible, sans manque');
  for (const [g, k] of Object.entries(d).filter(([, v]) => v && typeof v === 'object' && !Array.isArray(v)).flatMap(([g, v]) => Object.keys(v).map(k => [g, k]))) if (k !== 'boutons') assert(F.FORMAT_ARC[m].includes(k), `${m} : le format dit « ${k} »`);
}
const sale = F.nettoyer({ modele: 'pong', heros: { boutons: { G: 'volar', D: 'monter' }, vitesse: 99, zzz: 1 }, adversaire: { taille: 0 }, but: { points: 50 }, regles: [{ quand: { temps: 20 }, alors: { message: 'Salut é"' } }, { quand: 'x', alors: 'gagne' }, { quand: { points: 3 }, alors: { vitesse: 9 } }] });
assert.deepStrictEqual([sale.fiche.heros.vitesse, sale.fiche.adversaire.taille, sale.fiche.but, sale.fiche.heros.boutons.G, sale.fiche.heros.boutons.D, sale.fiche.heros.boutons.P3], [30, 1, { points: 21 }, 'rien', 'monter', 'rien'], 'bornes, mots inconnus, boutons');
assert(sale.fiche.regles[0].alors.message === 'Salut e' && sale.fiche.regles[1].alors.vitesse === 3 && sale.fiche.regles.length === 2 && sale.refus.length === 3, 'regles : message sans accent, vitesse bornee, regle sans sens refusee');
assert(F.lire(F.nettoyer({ modele: 'pong', heros: { boutons: {} } }).fiche).manques.length === 0 && F.lire(F.nettoyer({ modele: 'pong', heros: { boutons: { G: 'rien', D: 'rien', P3: 'rien' } } }).fiche).manques.length === 1, 'pong : raquette immobile signalee');
assert(F.lire(F.nettoyer({ modele: 'flappy', heros: { boutons: { P3: 'rien' } } }).fiche).manques.length === 1 && F.lire(F.nettoyer({ modele: 'rythme', heros: { boutons: { G: 'couloir_1', D: 'couloir_1', P3: 'rien' } } }).fiche).manques.length === 2, 'flappy sans battement, rythme sans couloirs : signales');
assert(F.lire(F.nettoyer({ modele: 'rythme', but: 'regles' }).fiche).manques.some(x => /Aucune r/.test(x)) && F.nettoyer({ modele: 'rythme', but: { points: 12 } }).fiche.but.points === 12 && F.nettoyer({ modele: 'flappy', but: 'duree' }).fiche.but.points === 10, 'but : regles sans gagne signale, points, but inconnu = defaut');
assert(F.nettoyer({ modele: 'plateforme' }).fiche.modele === 'plateforme' && F.nettoyer({ modele: 'casse' }).fiche.modele === 'casse', 'les autres modeles ne changent pas');
ok('fiches pong / flappy / rythme');

// ---- le moteur Berry ----
const jeu = (m, ch = {}) => { const f = structuredClone(F.DEPARTS_ARC[m]); for (const [g, v] of Object.entries(ch)) f[g] = g !== 'but' && v && typeof v === 'object' && !Array.isArray(v) ? { ...f[g], ...v } : v; const r = assembler(f); assert(r.script && !r.refus.length, m + ' : ' + r.refus); return r.script; };
const mes = (m, code, scen, mesure, quand = [9]) => essai(m, code, { scen, mesure, quand, duree: quand[quand.length - 1] + 0.1 });
for (const m of F.ARC) {   // chaque depart, plus l'ecran de fin force : ca tourne et ca tient en memoire de console
  for (const c of [jeu(m), jeu(m).replace('var ETAT = 0', 'var ETAT = 1'), jeu(m).replace(/ETAT = 0 TDEB/, 'ETAT = 2 TDEB')]) { const v = JSON.parse(execFileSync(VERIF, [], { input: c })); assert(v.ok && v.ops <= 600 && v.memoire * 0.6 <= 66000, `${m} : ${v.erreur || v.ops + ' dessins, ' + v.memoire + ' octets'}`); }
  assert(!jeu(m).includes('"rows"') || jeu(m).includes('"rows":[]'), m + ' : pas de grille');
}
ok('moteurs : joues 10 s, ecrans de fin, memoire');

{ // pong : un pilote qui suit la balle gagne contre une console immobile (raquette d'une case) ; une regle fait perdre / gagner / parler / accelerer
  const suit = 'return (k == 0 && by < ry + HR / 2 - 4) || (k == 1 && by > ry + HR / 2 + 4)', facile = { adversaire: { vitesse: 0, taille: 1 }, but: { points: 1 } };
  assert(mes('pong', jeu('pong', facile), suit, 'ETAT')[0] === 1, 'pong : le pilote marque et gagne a 1 point');
  assert(mes('pong', jeu('pong', { ...facile, but: { points: 99 } }), suit, 'lui')[0] === 0 && mes('pong', jeu('pong', { ...facile, but: { points: 99 } }), suit, 'vb')[0] > 144, 'pong : le pilote renvoie toutes les balles (la balle accelere)');
  const regle = (q, a, mesure, t) => mes('pong', jeu('pong', { regles: [{ quand: q, alors: a }], but: 'regles' }), 'return false', mesure, [t])[0];
  assert(regle({ temps: 2 }, 'perd', 'ETAT', 5) === 2 && regle({ temps: 2 }, 'gagne', 'ETAT', 5) === 1 && regle({ temps: 8 }, 'perd', 'ETAT', 5) === 0, 'pong : regles temps = perd / gagne, pas avant l heure');
  assert(regle({ temps: 1 }, { vitesse: 2 }, 'VM', 3) === 2 && regle({ temps: 1 }, { message: 'Coucou' }, 'size(MSG)', 3) === 6, 'pong : regles vitesse et message');
  assert(mes('pong', jeu('pong', { adversaire: { vitesse: 30, taille: 8 }, but: { points: 1 } }), 'return k == 0', 'ETAT')[0] === 2, 'pong : une raquette collee en haut perd contre une grande raquette');
  ok('pong : pilote, regles'); }

{ // flappy : l'oiseau qui ne bat pas des ailes tombe (vies une a une) ; un pilote qui le garde a mi-hauteur passe des tuyaux (trou fixe pour que le test soit sur)
  const plat = c => c.replace('hasard(30, 210 - ECART)', '60'), vole = 'return k == 2 && y > 120 && int(t * 60) % 4 == 0';
  assert(mes('flappy', jeu('flappy'), 'return false', 'ETAT', [2])[0] === 2 && mes('flappy', jeu('flappy', { heros: { vies: 3 } }), 'return false', 'lives', [0.2])[0] === 3 && mes('flappy', jeu('flappy', { heros: { vies: 3 } }), 'return false', 'ETAT', [9])[0] === 2, 'flappy : sans battre, il tombe : une vie, puis 3 vies une a une');
  assert(mes('flappy', plat(jeu('flappy')), vole, 'pts')[0] >= 3 && mes('flappy', plat(jeu('flappy')), vole, 'ETAT')[0] === 0, 'flappy : le pilote passe des tuyaux sans mourir');
  assert(mes('flappy', plat(jeu('flappy', { but: { points: 2 } })), vole, 'ETAT')[0] === 1, 'flappy : but 2 tuyaux = gagne');
  assert(mes('flappy', plat(jeu('flappy', { tuyaux: { vitesse: 12 } })), vole, 'pts')[0] > mes('flappy', plat(jeu('flappy', { tuyaux: { vitesse: 3 } })), vole, 'pts')[0], 'flappy : des tuyaux plus rapides passent plus vite');
  ok('flappy : chute, vies, pilote, but'); }

{ // rythme : un pilote qui appuie quand une note passe sur la ligne marque ; un joueur immobile rate tout ; la musique finie = gagne (but duree) ou perdu
  const note = 'var l = k == 0 ? 0 : (k == 2 ? 1 : 2) var vu = false for i: 0 .. 7 if NA[i] && NL[i] == l var d = NY[i] - 200 if d < 0 d = -d end if d < 10 vu = true end end end return vu && int(t * 60) % 3 == 0';
  assert(mes('rythme', jeu('rythme'), note, 'pts')[0] >= 100 && mes('rythme', jeu('rythme'), note, 'combo')[0] >= 5, 'rythme : le pilote marque et enchaine');
  assert(mes('rythme', jeu('rythme'), 'return false', 'pts')[0] === 0 && mes('rythme', jeu('rythme'), 'return false', 'combo')[0] === 0, 'rythme : immobile = 0 point');
  const court = (ch, scen = 'return false') => mes('rythme', jeu('rythme', ch).replace('"duree":10', '"duree":3'), scen, 'ETAT', [4])[0];   // musique de 3 s
  assert(court({ notes: { duree: 10 } }) === 1 && court({ notes: { duree: 10 }, but: { points: 500 } }) === 2 && court({ notes: { duree: 10 }, but: { points: 20 } }, note) === 1, 'rythme : fin de la musique = gagne (duree) ou perdu (points non atteints), points atteints = gagne');
  assert(mes('rythme', jeu('rythme', { notes: { rythme: 6 } }), 'return false', 'size(NY)', [1])[0] === 8 && mes('rythme', jeu('rythme', { heros: { boutons: { G: 'rien', D: 'rien', P3: 'rien' } } }), note, 'pts')[0] === 0, 'rythme : sans bouton rien ne se joue');
  ok('rythme : pilote, fin de musique, boutons'); }
