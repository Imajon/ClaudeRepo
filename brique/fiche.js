// Brique : la fiche de jeu (FICHE-JEU.md). Un seul code pour la page (lecture en français, aperçu, envoi) et server.js (vérification).
// Mêmes mots et mêmes bornes que bqFicheParse() du firmware (c3-tft-meatboy.ino).
(function (F) {
const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const ACTIONS = { rien: 'rien ne se passe', aller_gauche: 'il va à gauche', aller_droite: 'il va à droite', sauter: 'il saute', aller_haut: 'il monte', aller_bas: 'il descend',
  tourner_gauche: 'il tourne à gauche', tourner_droite: 'il tourne à droite', avancer_case: 'il saute sur la case devant lui', tirer: 'il tire' };
const FORMES = { pic: 'un pic', scie: 'une scie', bloc: 'un bloc', ennemi: 'un ennemi', projectile: 'un projectile' };
const MOUVEMENTS = ['fixe', 'aller_retour', 'patrouille', 'boucle', 'tomber', 'suivre'];
const CONTACTS = { perd: 'Le toucher fait perdre.', rebond: 'Le toucher fait rebondir.', rien: 'On peut le toucher sans risque.', ramasse: 'On le ramasse en le touchant.', vie_moins: 'Le toucher enlève une vie.' };
const DECL = ['toujours', 'proche', 'touche'];
const QUAND = ['touche', 'ramasse_tout', 'ecrase_tout', 'temps', 'points'], QUAND_ARG = ['touche', 'temps', 'points'];
const ALORS = ['gagne', 'perd', 'ouvre', 'ferme', 'vie_plus', 'message', 'vitesse'], ALORS_ARG = ['ouvre', 'ferme', 'message', 'vitesse'];
const BUTS = ['arriver', 'ramasser_tout', 'ecraser_tout', 'survivre', 'regles'];
const BORDS = ['mur', 'vide', 'boucle'], MODELES = ['plateforme', 'cote', 'iso'];
const PROPS = { solide: 1, mortel: 1, glisse: 1, rebond: 20, disparait: 10, ramasse: 1, arrivee: 1 };   // propriété d'une brique -> valeur maximale
const TAILLES = { plateforme: [3, 80, 1, 20], cote: [15, 30, 20, 96], iso: [3, 12, 3, 12] };            // lignes min, max ; largeur min, max
const LETTRE = /^[!#-[\]-~]$/;                         // un caractère imprimable, sans espace, guillemet ni \ (le firmware lit le JSON sans échappement)
const definissable = l => LETTRE.test(l) && l !== '.' && l !== 'S';
const ascii = t => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^ -~]/g, '').replace(/["\\]/g, '').trim();   // police de la console
const num = (v, a, b) => { v = typeof v === 'boolean' ? +v : v; return typeof v === 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : undefined; };
const motArg = (v, mots) => {                          // "mot" ou {"mot": valeur} -> [mot, valeur]
  if (typeof v === 'string') return mots.includes(v) ? [v] : null;
  const k = v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v) : [];
  return k.length === 1 && mots.includes(k[0]) ? [k[0], v[k[0]]] : null;
};
const s = n => n > 1 ? 's' : '';

// ---------- nettoyer : ne garde que ce que le firmware sait lire, dans ses bornes ; refus = ce qui a été enlevé (dit à l'enfant) ----------
F.nettoyer = function (f) {
  const refus = [], o = {};
  const sait = (obj, cles, ou) => { if (obj && typeof obj === 'object') for (const k of Object.keys(obj)) if (!cles.includes(k)) refus.push(`${ou} : je ne connais pas « ${k} »`); };
  if (!f || typeof f !== 'object') f = {};
  sait(f, ['modele', 'rows', 'haut', 'monde', 'heros', 'briques', 'objets', 'regles', 'but'], 'fiche');
  o.modele = MODELES.includes(f.modele) ? f.modele : 'plateforme';
  const T = TAILLES[o.modele];
  o.rows = (Array.isArray(f.rows) ? f.rows : []).filter(r => typeof r === 'string').slice(0, T[1]).map(r => [...r].slice(0, T[3]).map(c => LETTRE.test(c) || c === '.' ? c : '.').join(''));
  if (o.modele === 'iso' && Array.isArray(f.haut)) o.haut = f.haut.slice(0, 12).map(l => String(l).replace(/[^0-4]/g, '0').slice(0, 12));
  const m = f.monde || {}; sait(m, ['gravite', 'bord', 'camera'], 'monde');
  o.monde = { gravite: num(m.gravite, 0, 200) ?? 0 };
  if (BORDS.includes(m.bord)) o.monde.bord = m.bord;
  if (m.camera === 'suit' || m.camera === 'fixe') o.monde.camera = m.camera;
  const h = f.heros || {}; sait(h, ['boutons', 'vitesse', 'elan', 'saut', 'mur', 'vies'], 'héros');
  const b = h.boutons || {}; sait(b, ['G', 'D', 'P3'], 'boutons (seulement G, D et P3)');
  o.heros = { boutons: {} };
  for (const k of ['G', 'D', 'P3']) { o.heros.boutons[k] = has(ACTIONS, b[k]) ? b[k] : 'rien'; if (b[k] !== undefined && !has(ACTIONS, b[k])) refus.push(`bouton ${k} : je ne connais pas « ${b[k]} »`); }
  for (const [k, a, z] of [['vitesse', 0, 20], ['elan', 0, 1], ['vies', 0, 9]]) { const n = num(h[k], a, z); if (n !== undefined) o.heros[k] = k === 'vies' ? Math.round(n) : n; }
  if (h.saut && typeof h.saut === 'object') { sait(h.saut, ['hauteur', 'en_l_air'], 'saut'); o.heros.saut = { hauteur: num(h.saut.hauteur, 0, 20) ?? 0, en_l_air: Math.round(num(h.saut.en_l_air, 0, 2) ?? 0) }; }
  if (h.mur && typeof h.mur === 'object') { sait(h.mur, ['glisse', 'saut_mural'], 'mur'); o.heros.mur = { glisse: h.mur.glisse ? 1 : 0, saut_mural: h.mur.saut_mural ? 1 : 0 }; }
  o.briques = {};
  for (const [l, v] of Object.entries(f.briques && typeof f.briques === 'object' ? f.briques : {})) {
    if (!definissable(l)) { refus.push(`brique « ${l} » : une seule lettre (pas S ni .)`); continue; }
    if (Object.keys(o.briques).length >= 16) { refus.push('16 sortes de briques au plus'); break; }
    const p = {};
    for (const [k, x] of Object.entries(v && typeof v === 'object' ? v : {})) {
      if (!has(PROPS, k)) { refus.push(`brique ${l} : je ne connais pas « ${k} »`); continue; }
      const n = num(typeof x === 'string' ? +x : x, 0, PROPS[k]); if (n) p[k] = n;
    }
    o.briques[l] = p;
  }
  o.objets = {};
  for (let [l, v] of Object.entries(f.objets && typeof f.objets === 'object' ? f.objets : {})) {
    if (!definissable(l) || has(o.briques, l)) { refus.push(`objet « ${l} » : une seule lettre, qui n'est pas déjà une brique`); continue; }
    if (Object.keys(o.objets).length >= 16) { refus.push('16 sortes d\'objets au plus'); break; }
    const x = {}; if (!v || typeof v !== 'object') v = {};
    sait(v, ['forme', 'mouvement', 'points', 'duree', 'pause', 'declencheur', 'distance', 'cache', 'contact', 'dessus', 'vitesse'], `objet ${l}`);
    x.forme = has(FORMES, v.forme) ? v.forme : 'bloc';
    x.mouvement = MOUVEMENTS.includes(v.mouvement) ? v.mouvement : 'fixe';
    if (Array.isArray(v.points)) x.points = v.points.filter(Array.isArray).slice(0, 4).map(([a, c]) => [Math.round(num(+a, -20, 20) || 0), Math.round(num(+c, -40, 40) || 0)]);
    for (const [k, a, z] of [['duree', .1, 30], ['pause', 0, 30], ['distance', 1, 20], ['vitesse', .5, 30]]) { const n = num(v[k], a, z); if (n !== undefined) x[k] = n; }
    if (DECL.includes(v.declencheur)) x.declencheur = v.declencheur;
    if (v.cache) x.cache = 1;
    x.contact = has(CONTACTS, v.contact) ? v.contact : 'perd';
    if (v.dessus === 'ecrase') x.dessus = 'ecrase';
    o.objets[l] = x;
  }
  o.regles = [];
  const rg = Array.isArray(f.regles) ? f.regles : [];
  if (rg.length > 8) refus.push('8 règles au plus');
  for (const r of rg.slice(0, 8)) {
    const q = motArg(r?.quand, QUAND), a = motArg(r?.alors, ALORS);
    if (!q || !a) { refus.push('une règle dit « quand » et « alors », avec des mots que je connais'); continue; }
    let [qm, qv] = q, [am, av] = a;
    if (!QUAND_ARG.includes(qm)) qv = undefined;
    if (!ALORS_ARG.includes(am)) av = undefined;
    if (qm === 'touche' && !LETTRE.test(qv)) { refus.push('règle « touche » : quelle lettre ?'); continue; }
    if (qm === 'temps' || qm === 'points') qv = Math.round(num(+qv, 1, 600) ?? 10);
    if ((am === 'ouvre' || am === 'ferme') && !LETTRE.test(av)) { refus.push(`règle « ${am} » : quelle lettre ?`); continue; }
    if (am === 'message') { av = ascii(av).slice(0, 20); if (!av) { refus.push('règle « message » : quel texte ?'); continue; } }
    if (am === 'vitesse') av = num(+av, .1, 3) ?? 1;
    o.regles.push({ quand: qv === undefined ? qm : { [qm]: qv }, alors: av === undefined ? am : { [am]: av } });
  }
  const bt = motArg(f.but, BUTS) || ['arriver'];
  if (f.but !== undefined && !motArg(f.but, BUTS)) refus.push(`but : je ne connais pas « ${JSON.stringify(f.but)} »`);
  o.but = bt[0] === 'survivre' ? { survivre: Math.round(num(+bt[1], 1, 600) ?? 30) } : bt[0];
  return { fiche: o, refus };
};

// ---------- traduire : lettre de l'enfant -> brique du moteur (mêmes choix que le firmware) ----------
F.traduire = function (f) {
  const t = { '.': '.', S: 'S' }, m = f.modele;
  for (const [l, p] of Object.entries(f.briques)) {
    let o = p.arrivee ? 'G' : p.ramasse ? '*' : p.mortel ? '^' : p.solide ? (p.rebond ? 'R' : p.disparait ? 'C' : p.glisse >= .5 ? 'I' : '#') : '.';
    if (m === 'cote') o = o === 'C' ? 'T' : 'RI'.includes(o) ? '#' : o;
    if (m === 'iso') o = 'CRI'.includes(o) ? '#' : o;
    t[l] = o;
  }
  for (const [l, x] of Object.entries(f.objets)) {
    const pic = x.forme === 'pic', fixe = x.mouvement === 'fixe', proche = x.declencheur === 'proche' || x.declencheur === 'touche';
    if (m === 'plateforme') t[l] = x.forme === 'projectile' ? '.' : x.mouvement === 'patrouille' || x.forme === 'ennemi' ? 'E' : pic && proche && fixe ? 'H' : pic && fixe && !x.cache ? '^'
      : x.forme === 'scie' ? 'W' : pic ? 'H' : x.contact === 'ramasse' ? '*' : '#';   // aperçu : l'objet à sa place de départ
    else t[l] = pic && proche ? 'H' : pic && fixe ? '^' : pic ? (m === 'iso' ? 'P' : '^') : x.mouvement === 'patrouille' && m === 'cote' ? 'E' : x.forme === 'bloc' && fixe ? '#' : m === 'iso' ? '#' : '.';
  }
  return t;
};

// ---------- lire : la fiche en français, ce qui manque, ce qui empêche l'envoi ----------
const phraseObjet = (l, x) => {
  const F0 = FORMES[x.forme], Fm = F0[0].toUpperCase() + F0.slice(1), pts = x.points?.length ? x.points : [[0, 0]], d = x.duree ?? 1;
  const vers = (dx, dy) => [dx && `de ${Math.abs(dx)} case${s(Math.abs(dx))} vers la ${dx > 0 ? 'droite' : 'gauche'}`, dy && `de ${Math.abs(dy)} case${s(Math.abs(dy))} vers le ${dy > 0 ? 'bas' : 'haut'}`].filter(Boolean).join(' et ') || 'sur place';
  if (x.forme === 'projectile') return `⚡ ${l} : le projectile du bouton « tirer » (${x.vitesse ?? 10} cases par seconde). Il casse les ennemis.`;
  let t = `${Fm}`;
  if (x.mouvement === 'fixe') t += x.declencheur && x.declencheur !== 'toujours' ? '' : ' ne bouge pas.';
  else if (x.mouvement === 'aller_retour' || x.mouvement === 'boucle') {
    if (pts.length < 2) t += ' devrait bouger, mais il n\'a qu\'un point : donne-lui un trajet.';
    else if (pts.length === 2 && x.mouvement === 'aller_retour') t += ` va ${vers(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1])} en ${d} s${x.pause ? `, attend ${x.pause} s` : ''} et revient.`;
    else t += ` ${x.mouvement === 'boucle' ? 'fait le tour de' : 'va et vient entre'} ses ${pts.length} points (${d} s par trajet${x.pause ? `, ${x.pause} s d'arrêt` : ''}).`;
  }
  else t += { patrouille: ' marche d\'un bout à l\'autre de sa plateforme.', tomber: ' tombe jusqu\'au sol.', suivre: ` te suit (${x.vitesse ?? 3} cases par seconde).` }[x.mouvement];
  const quand = x.declencheur === 'proche' ? `quand tu arrives à ${x.distance ?? 3} case${s(x.distance ?? 3)}.` : x.declencheur === 'touche' ? 'quand tu arrives dessus.' : '';
  if (quand) t += x.mouvement === 'fixe' ? (x.cache ? ' sort ' : ' s\'active ') + quand : ' Il démarre ' + quand;
  if (x.cache) t += ' Il est caché jusque-là.';
  t += ' ' + CONTACTS[x.contact];
  if (x.dessus === 'ecrase') t += ' On l\'écrase en lui sautant dessus.';
  return `⚙️ ${l} : ${t}`;
};
const phraseBrique = (l, p) => {
  const t = [p.solide && 'on marche dessus', p.glisse && 'ça glisse', p.rebond && `fait rebondir de ${p.rebond} case${s(p.rebond)}`, p.disparait && `disparaît ${p.disparait} s après qu'on a marché dessus`,
    p.mortel && 'la toucher fait perdre', p.ramasse && 'se ramasse', p.arrivee && 'c\'est l\'arrivée'].filter(Boolean);
  return `🧱 ${l} : ${t.join(', ') || 'du décor, on passe à travers'}.`;
};
const phraseRegle = r => {
  const [q, qv] = motArg(r.quand, QUAND), [a, av] = motArg(r.alors, ALORS);
  const Q = { touche: `Quand on touche ${qv}`, ramasse_tout: 'Quand tout est ramassé', ecrase_tout: 'Quand tous les ennemis sont écrasés', temps: `Au bout de ${qv} s`, points: `À ${qv} point${s(qv)}` }[q];
  const A = { gagne: 'on gagne', perd: 'on perd', ouvre: `${av} disparaît (ça s'ouvre)`, ferme: `${av} devient un mur`, vie_plus: 'une vie en plus', message: `le message « ${av} » s'affiche`, vitesse: `le héros va ${av} fois plus vite` }[a];
  return `📜 ${Q}, ${A}.`;
};
F.lire = function (f) {
  const phrases = [], manques = [], bloquants = [], H = f.heros, B = H.boutons, act = Object.values(B), g = f.monde.gravite, m = f.modele;
  const utilise = new Set(f.rows.join('')), t = F.traduire(f);
  phrases.push({ plateforme: '🎮 Un jeu de plateforme (écran de 20 cases de large).', cote: '🎮 Un jeu vu de côté (le monde défile).', iso: '🎮 Un jeu isométrique (case par case).' }[m]);
  for (const k of ['G', 'D', 'P3']) if (B[k] !== 'rien') phrases.push(`🔘 Quand j'appuie sur ${k} : ${ACTIONS[B[k]]}.`);
  if (act.every(a => a === 'rien')) manques.push('Quand j\'appuie sur G, D ou P3 : rien ne se passe. Explique ce que font les boutons !');
  if (m === 'iso') { if (!act.includes('avancer_case')) manques.push('Dans le jeu isométrique, il faut un bouton « avancer_case » pour avancer.'); }
  else {
    if (act.some(a => a.startsWith('aller_'))) H.vitesse > 0 ? phrases.push(`🏃 Il avance de ${H.vitesse} cases par seconde${H.elan >= .6 ? ', et glisse longtemps' : H.elan <= .05 ? ' et s\'arrête net' : ''}.`) : manques.push('Ton héros veut bouger, mais sa vitesse est 0 : dis à quelle vitesse il avance.');
    phrases.push(g ? `⬇️ La gravité tire vers le bas (${g} cases/s²).` : '🪶 Rien ne tombe : c\'est comme une vue de dessus.');
    if (act.includes('sauter')) {
      if (!g) manques.push('Sans gravité, sauter ne sert à rien : ajoute de la gravité, ou des boutons aller_haut / aller_bas.');
      else if (!(H.saut?.hauteur > 0)) manques.push('Le bouton « sauter » ne fera rien : dis de combien de cases il saute.');
      else phrases.push(`🦘 Il saute de ${H.saut.hauteur} case${s(H.saut.hauteur)}${H.saut.en_l_air ? `, et encore ${H.saut.en_l_air} fois en l'air` : ''}.`);
    }
    if (H.mur?.glisse || H.mur?.saut_mural) phrases.push(`🧗 Contre un mur : ${[H.mur.glisse && 'il glisse', H.mur.saut_mural && 'il peut sauter d\'un mur à l\'autre'].filter(Boolean).join(', ')}.`);
    if (f.monde.bord === 'mur') phrases.push('🧱 Le bas du niveau est un sol : on ne tombe pas dans le vide.');
    if (f.monde.bord === 'boucle') phrases.push('🔁 Le monde boucle : on ressort de l\'autre côté.');
    if (f.monde.camera === 'fixe') phrases.push('📷 La caméra ne bouge pas.');
  }
  phrases.push(H.vies ? `❤️ ${H.vies} vie${s(H.vies)}.` : '❤️ On recommence au départ à chaque fois.');
  for (const l of utilise) if (l !== '.' && l !== 'S' && !has(f.briques, l) && !has(f.objets, l)) bloquants.push(`Je ne sais pas ce qu'est la lettre ${l} : décris-la dans les briques ou les objets.`);
  for (const [l, p] of Object.entries(f.briques)) if (utilise.has(l)) phrases.push(phraseBrique(l, p));
  for (const [l, x] of Object.entries(f.objets)) if (utilise.has(l) || x.forme === 'projectile') phrases.push(phraseObjet(l, x));
  for (const r of f.regles) phrases.push(phraseRegle(r));
  // le but
  const cellules = l => [...f.rows.join('')].filter(c => c === l).length, nb = c => [...f.rows.join('')].filter(l => t[l] === c).length;
  const ram = [...f.rows.join('')].filter(l => f.briques[l]?.ramasse || f.objets[l]?.contact === 'ramasse').length;
  const ecr = [...f.rows.join('')].filter(l => f.objets[l] && (f.objets[l].forme === 'ennemi' || f.objets[l].dessus)).length;
  const [but, bv] = motArg(f.but, BUTS);
  phrases.push('🏁 Pour gagner : ' + { arriver: 'toucher l\'arrivée.', ramasser_tout: 'tout ramasser.', ecraser_tout: 'écraser tous les ennemis.', survivre: `tenir ${bv} s sans perdre.`, regles: 'ce que disent les règles.' }[but]);
  if (but === 'arriver' && !nb('G')) manques.push('Il n\'y a pas d\'arrivée : comment on gagne ?');
  if (but === 'ramasser_tout' && !ram) manques.push('Le but est de tout ramasser, mais il n\'y a rien à ramasser.');
  if (but === 'ecraser_tout' && !ecr) manques.push('Le but est d\'écraser tous les ennemis, mais il n\'y en a aucun.');
  if (but === 'regles' && !f.regles.some(r => r.alors === 'gagne')) manques.push('Aucune règle ne fait gagner.');
  for (const r of f.regles) { const [q, qv] = motArg(r.quand, QUAND), [a, av] = motArg(r.alors, ALORS);
    if (q === 'touche' && !cellules(qv)) manques.push(`La règle « quand on touche ${qv} » ne marchera pas : il n'y a pas de ${qv} dans la grille.`);
    if ((a === 'ouvre' || a === 'ferme') && !cellules(av)) manques.push(`La règle « ${a} ${av} » ne fait rien : il n'y a pas de ${av} dans la grille.`); }
  // la grille
  const T = TAILLES[m], w = Math.max(0, ...f.rows.map(r => r.length));
  if (f.rows.length < T[0] || f.rows.length > T[1] || w < T[2] || w > T[3]) bloquants.push(`La grille doit faire ${T[0]} à ${T[1]} lignes de ${T[2]} à ${T[3]} cases (elle fait ${f.rows.length} × ${w}).`);
  if (cellules('S') !== 1) bloquants.push('Il faut un seul départ S dans la grille.');
  if (m !== 'plateforme') {
    if (nb('G') !== 1) bloquants.push(`Dans ce jeu, il faut une seule case d'arrivée (il y en a ${nb('G')}).`);
    const nom = m === 'cote' ? 'le jeu de côté' : 'le jeu isométrique';
    if (f.regles.length || but !== 'arriver') manques.push(`Les règles et les autres buts ne marchent que dans la plateforme : dans ${nom}, on gagne en arrivant.`);
    for (const [l, x] of Object.entries(f.objets)) if (utilise.has(l) && x.mouvement !== 'fixe' && !(m === 'cote' && x.mouvement === 'patrouille') && !(m === 'iso' && x.forme === 'pic'))
      manques.push(`Dans ${nom}, ${l} ne bouge pas (${t[l] === '.' ? 'il est enlevé' : t[l] === '#' ? 'il devient du sol' : 'il devient un pic'}).`);
    if (m === 'cote' && Object.values(f.briques).some(p => p.glisse || p.rebond)) manques.push('Dans le jeu de côté, la glace et les ressorts deviennent du sol normal.');
  }
  return { phrases, manques, bloquants };
};

// ---------- pour l'aperçu de la page : la grille dans l'alphabet du moteur ----------
F.apercu = function (niv) {
  const f = niv.fiche, t = F.traduire(f);
  const rows = niv.rows.map(r => [...r].map(c => t[c] ?? '.').join(''));
  return { ...niv, rows, params: { ...niv.params, jeu: f.modele === 'plateforme' ? 'plateforme' : f.modele, haut: f.haut } };
};
F.ligne = f => { const { rows, ...reste } = f; return reste; };   // ce qui part sur la console avec rows
F.fusion = function fusion(a, b) {                     // changements de l'IA : null efface, les objets se fusionnent, le reste remplace
  if (!b || typeof b !== 'object' || Array.isArray(b)) return b === undefined ? a : b;
  const o = a && typeof a === 'object' && !Array.isArray(a) ? { ...a } : {};
  for (const [k, v] of Object.entries(b)) if (v === null) delete o[k]; else o[k] = fusion(o[k], v);
  return o;
};
F.poser = function (f, l, x, y) {                      // pose une lettre dans la grille (x = colonne depuis la gauche, y = ligne depuis le haut)
  if (typeof l !== 'string' || !LETTRE.test(l) || !Number.isInteger(x) || !Number.isInteger(y) || !f.rows[y] || x < 0 || x >= TAILLES[f.modele][3] || l === 'S') return false;
  const r = f.rows[y].padEnd(x + 1, '.'); f.rows[y] = r.slice(0, x) + l + r.slice(x + 1); return true;
};

// ---------- le casse-briques (modele "casse") : meme esprit, autres cles ; joue par moteur-casse.be (Berry) ----------
// rows = les briques (1 lettre = 1 brique, "." vide), heros = la raquette, balle, briques = ce que fait chaque lettre, regles, but. Pas de gravite, pas de depart S.
const ACTIONS_C = { rien: 'rien ne se passe', aller_gauche: 'la raquette va à gauche', aller_droite: 'la raquette va à droite', lancer: 'il lance la balle' };
const BONUS = { vie: 'une vie en plus', large: 'une raquette plus large pendant 10 s', lent: 'une balle plus lente pendant 8 s', multi: 'une balle de plus' };
const QUAND_C = ['casse_tout', 'temps', 'points'], QUAND_C_ARG = ['temps', 'points'], ALORS_C = ['gagne', 'perd', 'vie_plus', 'message', 'vitesse'], ALORS_C_ARG = ['message', 'vitesse'];
const BUTS_C = ['casser_tout', 'points', 'regles', 'survivre'];
TAILLES.casse = [1, 14, 4, 20];
function nettoyerCasse(f) {
  const refus = [], o = { modele: 'casse' };
  const sait = (obj, cles, ou) => { if (obj && typeof obj === 'object') for (const k of Object.keys(obj)) if (!cles.includes(k)) refus.push(`${ou} : je ne connais pas « ${k} »`); };
  sait(f, ['modele', 'rows', 'heros', 'balle', 'briques', 'regles', 'but'], 'fiche');
  const T = TAILLES.casse;
  o.rows = (Array.isArray(f.rows) ? f.rows : []).filter(r => typeof r === 'string').slice(0, T[1]).map(r => [...r].slice(0, T[3]).map(c => LETTRE.test(c) || c === '.' ? c : '.').join(''));
  const h = f.heros || {}; sait(h, ['boutons', 'vitesse', 'largeur', 'vies'], 'raquette (heros)');
  const b = h.boutons || {}; sait(b, ['G', 'D', 'P3'], 'boutons (seulement G, D et P3)');
  o.heros = { boutons: {} };
  for (const k of ['G', 'D', 'P3']) { o.heros.boutons[k] = has(ACTIONS_C, b[k]) ? b[k] : 'rien'; if (b[k] !== undefined && !has(ACTIONS_C, b[k])) refus.push(`bouton ${k} : je ne connais pas « ${b[k]} »`); }
  o.heros.vitesse = num(h.vitesse, 1, 30) ?? 12; o.heros.largeur = num(h.largeur, 1, 10) ?? 3; o.heros.vies = Math.round(num(h.vies, 1, 9) ?? 3);
  const ba = f.balle || {}; sait(ba, ['vitesse', 'nombre', 'acceleration'], 'balle');
  o.balle = { vitesse: num(ba.vitesse, 2, 25) ?? 10, nombre: Math.round(num(ba.nombre, 1, 3) ?? 1), acceleration: num(ba.acceleration, 0, 1) ?? 0 };
  o.briques = {};
  for (const [l, v] of Object.entries(f.briques && typeof f.briques === 'object' ? f.briques : {})) {
    if (!definissable(l)) { refus.push(`brique « ${l} » : une seule lettre (pas S ni .)`); continue; }
    if (Object.keys(o.briques).length >= 16) { refus.push('16 sortes de briques au plus'); break; }
    const p = {}; sait(v, ['coups', 'indestructible', 'bonus'], `brique ${l}`);
    const n = num(v?.coups, 1, 5); if (n && n > 1) p.coups = Math.round(n);
    if (v?.indestructible) p.indestructible = 1;
    if (v?.bonus !== undefined) { if (has(BONUS, v.bonus)) p.bonus = v.bonus; else refus.push(`brique ${l} : je ne connais pas le bonus « ${v.bonus} »`); }
    o.briques[l] = p;
  }
  o.regles = [];
  const rg = Array.isArray(f.regles) ? f.regles : [];
  if (rg.length > 8) refus.push('8 règles au plus');
  for (const r of rg.slice(0, 8)) {
    const q = motArg(r?.quand, QUAND_C), a = motArg(r?.alors, ALORS_C);
    if (!q || !a) { refus.push('une règle dit « quand » et « alors », avec des mots que je connais'); continue; }
    let [qm, qv] = q, [am, av] = a;
    if (!QUAND_C_ARG.includes(qm)) qv = undefined;
    if (!ALORS_C_ARG.includes(am)) av = undefined;
    if (qm === 'temps' || qm === 'points') qv = Math.round(num(+qv, 1, 600) ?? 10);
    if (am === 'message') { av = ascii(av).slice(0, 20); if (!av) { refus.push('règle « message » : quel texte ?'); continue; } }
    if (am === 'vitesse') av = num(+av, .1, 3) ?? 1;
    o.regles.push({ quand: qv === undefined ? qm : { [qm]: qv }, alors: av === undefined ? am : { [am]: av } });
  }
  const bt = motArg(f.but, BUTS_C) || ['casser_tout'];
  if (f.but !== undefined && !motArg(f.but, BUTS_C)) refus.push(`but : je ne connais pas « ${JSON.stringify(f.but)} »`);
  o.but = bt[0] === 'points' ? { points: Math.round(num(+bt[1], 1, 999) ?? 10) } : bt[0] === 'survivre' ? { survivre: Math.round(num(+bt[1], 1, 600) ?? 30) } : bt[0];
  return { fiche: o, refus };
}
function lireCasse(f) {
  const phrases = ['🎮 Un casse-briques : une raquette, une balle, des briques à casser.'], manques = [], bloquants = [], H = f.heros, B = H.boutons, act = Object.values(B);
  for (const k of ['G', 'D', 'P3']) if (B[k] !== 'rien') phrases.push(`🔘 Quand j'appuie sur ${k} : ${ACTIONS_C[B[k]]}.`);
  if (!act.includes('aller_gauche') && !act.includes('aller_droite')) manques.push('La raquette ne peut pas bouger : mets « aller_gauche » et « aller_droite » sur des boutons.');
  else if (!act.includes('aller_gauche') || !act.includes('aller_droite')) manques.push('La raquette ne va que d\'un côté : il manque un bouton.');
  if (!act.includes('lancer')) phrases.push('⏱️ Aucun bouton ne lance la balle : elle part toute seule au bout de 2 secondes.');
  phrases.push(`🏓 La raquette fait ${H.largeur} case${s(H.largeur)} de large et avance de ${H.vitesse} cases par seconde.`);
  const b = f.balle; phrases.push(`⚪ ${b.nombre > 1 ? b.nombre + ' balles vont' : 'La balle va'} à ${b.vitesse} cases par seconde${b.acceleration >= .1 ? ', et elle accélère à chaque brique cassée' : ''}.`);
  phrases.push(`❤️ ${H.vies} vie${s(H.vies)}.`);
  const utilise = new Set(f.rows.join('')); utilise.delete('.');
  let cassables = 0;
  for (const l of utilise) {
    const p = f.briques[l] || {}, t = [];
    if (p.indestructible) t.push('on ne peut pas la casser'); else { cassables++; t.push(p.coups > 1 ? `il faut ${p.coups} coups pour la casser` : 'un coup suffit'); }
    if (p.bonus) t.push(`en la cassant, ${BONUS[p.bonus]}`);
    phrases.push(`🧱 ${l} : ${t.join(', ')}.`);
  }
  for (const r of f.regles) {
    const [q, qv] = motArg(r.quand, QUAND_C), [a, av] = motArg(r.alors, ALORS_C);
    const Q = { casse_tout: 'Quand tout est cassé', temps: `Au bout de ${qv} s`, points: `À ${qv} brique${s(qv)} cassée${s(qv)}` }[q];
    const A = { gagne: 'on gagne', perd: 'on perd', vie_plus: 'une vie en plus', message: `le message « ${av} » s'affiche`, vitesse: `la balle va ${av} fois plus vite` }[a];
    phrases.push(`📜 ${Q}, ${A}.`);
  }
  const [but, bv] = motArg(f.but, BUTS_C);
  phrases.push('🏁 Pour gagner : ' + { casser_tout: 'casser toutes les briques.', points: `casser ${bv} brique${s(bv)}.`, regles: 'ce que disent les règles.', survivre: `tenir ${bv} s sans perdre.` }[but]);
  const nbCassables = f.rows.join('').split('').filter(l => l !== '.' && !f.briques[l]?.indestructible).length;
  if (!utilise.size) manques.push('Il n\'y a aucune brique : dessine-en dans la grille !');
  else if (!cassables && but === 'casser_tout') manques.push('Toutes les briques sont incassables : on ne peut pas gagner.');
  if (but === 'points' && nbCassables < bv) manques.push(`Le but est de casser ${bv} briques mais il n'y en a que ${nbCassables} de cassables dans la grille.`);
  if (but === 'regles' && !f.regles.some(r => r.alors === 'gagne')) manques.push('Aucune règle ne fait gagner.');
  const w = Math.max(0, ...f.rows.map(r => r.length)), T = TAILLES.casse;
  if (f.rows.length < T[0] || f.rows.length > T[1] || w < T[2] || w > T[3]) bloquants.push(`La grille doit faire ${T[0]} à ${T[1]} lignes de ${T[2]} à ${T[3]} cases (elle fait ${f.rows.length} × ${w}).`);
  return { phrases, manques, bloquants };
}
{ const nettoyerPlat = F.nettoyer, lirePlat = F.lire;
  F.nettoyer = f => f && f.modele === 'casse' ? nettoyerCasse(f) : nettoyerPlat(f);
  F.lire = f => f.modele === 'casse' ? lireCasse(f) : lirePlat(f); }
F.FORMAT_CASSE = 'Unites : cases et secondes. Un CASSE-BRIQUES : la grille "rows" = les briques en haut de l\'ecran, une lettre par brique, "." vide, de 1 a 14 lignes et 4 a 20 colonnes (rows ne change pas, utilise "poser").\nCles de la fiche (rien d\'autre n\'existe) :\n modele : casse (ne change pas).\n heros = la raquette : {boutons {G, D, P3} chacun parmi rien, aller_gauche, aller_droite, lancer ; largeur 1-10 cases ; vitesse 1-30 cases/s ; vies 1-9}\n balle : {vitesse 2-25 cases/s (normal 10), nombre 1-3 balles au depart, acceleration 0-1 (1 = elle accelere beaucoup a chaque brique cassee)}\n briques : {lettre: {coups 1-5 (coups pour la casser), indestructible 0/1, bonus vie|large|lent|multi (tombe quand on la casse, a rattraper avec la raquette)}} ; une lettre de la grille qui n\'est pas decrite = brique normale (1 coup)\n regles (8 au plus) : [{"quand": "casse_tout" | {"temps":s} | {"points":n briques cassees}, "alors": "gagne" | "perd" | "vie_plus" | {"message":"texte court"} | {"vitesse":k (balle k fois plus vite)}}]\n but : casser_tout | regles | {"points": n} | {"survivre": secondes}';
F.DEPARTS_CASSE = { modele: 'casse', rows: ['BBBBBBBBBB', 'BBBBBBBBBB', 'DDDDDDDDDD', '..........'], heros: { boutons: { G: 'aller_gauche', D: 'aller_droite', P3: 'lancer' }, vitesse: 12, largeur: 3, vies: 3 },
  balle: { vitesse: 10, nombre: 1, acceleration: 0 }, briques: { B: {}, D: { coups: 2 } }, regles: [], but: 'casser_tout' };

// ---------- la nuit des peluches (modele "fnaf") : joue par moteur-fnaf.be (Berry) ----------
// rows = la MATRICE : une lettre par salle, "." = mur ; deux salles collees (haut, bas, gauche, droite) sont reliees. salles = nom + porte (gauche/droite = la salle donne sur le bureau).
// peluches = qui se promene, par ou il arrive, a quelle vitesse. Pas de gravite, pas de depart S. Boutons : portes, camera, lampe.
const ACTIONS_F = { rien: 'rien ne se passe', porte_gauche: 'il ferme ou ouvre la porte de gauche', porte_droite: 'il ferme ou ouvre la porte de droite', camera: 'il ouvre la caméra (et passe à la salle suivante)',
  camera_suivante: 'il change de salle sur la caméra', lampe: 'il allume la lampe des couloirs (tenu)' };
const FORMES_F = { ours: 'un ours', lapin: 'un lapin', renard: 'un renard' }, COULEURS_F = ['marron', 'bleu', 'orange', 'jaune', 'violet', 'vert', 'rose', 'gris'], PORTES_F = ['gauche', 'droite'];
const QUAND_F = ['temps', 'pile', 'nuit'], ALORS_F = ['gagne', 'perd', 'message', 'rage', 'energie'], ALORS_F_ARG = ['message', 'rage', 'energie'], BUTS_F = ['aube', 'regles'];
TAILLES.fnaf = [1, 6, 2, 8];
const sallesFnaf = rows => { const m = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') m.push({ l: c, x, y }); })); return m; };
function distFnaf(rows, salles, porte) {                 // pas jusqu'a la salle la plus proche qui donne sur cette porte (Infinity = pas de chemin) ; meme calcul que le moteur
  const m = sallesFnaf(rows), d = {}, file = [];
  for (const s of m) if (salles[s.l]?.porte === porte) { d[s.l] = 0; file.push(s); }
  while (file.length) { const s = file.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = m.find(t => t.x === s.x + dx && t.y === s.y + dy); if (v && d[v.l] === undefined) { d[v.l] = d[s.l] + 1; file.push(v); } } }
  return d;
}
function nettoyerFnaf(f) {
  const refus = [], o = { modele: 'fnaf' };
  const sait = (obj, cles, ou) => { if (obj && typeof obj === 'object') for (const k of Object.keys(obj)) if (!cles.includes(k)) refus.push(`${ou} : je ne connais pas « ${k} »`); };
  sait(f, ['modele', 'rows', 'salles', 'heros', 'energie', 'nuit', 'peluches', 'regles', 'but'], 'fiche');
  const T = TAILLES.fnaf;
  o.rows = (Array.isArray(f.rows) ? f.rows : []).filter(r => typeof r === 'string').slice(0, T[1]).map(r => [...r].slice(0, T[3]).map(c => LETTRE.test(c) || c === '.' ? c : '.').join(''));
  let n = 0; o.rows = o.rows.map(r => [...r].map(c => c === '.' ? c : ++n <= 12 ? c : '.').join('')); if (n > 12) refus.push('12 salles au plus');
  const lettres = new Set(o.rows.join('')); lettres.delete('.');
  o.salles = {};
  for (const [l, v] of Object.entries(f.salles && typeof f.salles === 'object' ? f.salles : {})) {
    if (!lettres.has(l)) { refus.push(`salle « ${l} » : elle n'est pas dans la grille`); continue; }
    const p = {}; sait(v, ['nom', 'porte'], `salle ${l}`);
    const nom = ascii(v?.nom).slice(0, 12); if (nom) p.nom = nom;
    if (v?.porte !== undefined) { if (PORTES_F.includes(v.porte)) p.porte = v.porte; else refus.push(`salle ${l} : la porte est « gauche » ou « droite »`); }
    o.salles[l] = p;
  }
  const h = f.heros || {}; sait(h, ['boutons'], 'heros');
  const b = h.boutons || {}; sait(b, ['G', 'D', 'P3'], 'boutons (seulement G, D et P3)');
  o.heros = { boutons: {} };
  for (const k of ['G', 'D', 'P3']) { o.heros.boutons[k] = has(ACTIONS_F, b[k]) ? b[k] : 'rien'; if (b[k] !== undefined && !has(ACTIONS_F, b[k])) refus.push(`bouton ${k} : je ne connais pas « ${b[k]} »`); }
  const e = f.energie || {}; sait(e, ['base', 'porte', 'camera', 'lampe', 'montee'], 'energie');
  o.energie = { base: num(e.base, 0, 2) ?? .3, porte: num(e.porte, 0, 2) ?? .5, camera: num(e.camera, 0, 2) ?? .4, lampe: num(e.lampe, 0, 2) ?? .4, montee: num(e.montee, 0, 3) ?? 1 };
  const nu = f.nuit || {}; sait(nu, ['duree', 'nuits', 'rage'], 'nuit');
  o.nuit = { duree: Math.round(num(nu.duree, 30, 300) ?? 90), nuits: Math.round(num(nu.nuits, 1, 5) ?? 3), rage: Math.round(num(nu.rage, 0, 5) ?? 2) };
  const hors = l => !PORTES_F.includes(o.salles[l]?.porte), premiere = [...o.rows.join('')].find(c => c !== '.' && hors(c)) ?? [...lettres][0];
  o.peluches = {};
  for (const [k, v] of Object.entries(f.peluches && typeof f.peluches === 'object' ? f.peluches : {})) {
    const nom = ascii(k).slice(0, 10); if (!nom) { refus.push('une peluche a besoin d\'un nom'); continue; }
    if (o.peluches[nom]) continue;
    if (Object.keys(o.peluches).length >= 5) { refus.push('5 peluches au plus'); break; }
    sait(v, ['forme', 'couleur', 'depart', 'porte', 'agressivite', 'delai', 'attente', 'timide'], `peluche ${nom}`);
    const p = { forme: has(FORMES_F, v?.forme) ? v.forme : 'ours', couleur: COULEURS_F.includes(v?.couleur) ? v.couleur : COULEURS_F[Object.keys(o.peluches).length % 8], depart: lettres.has(v?.depart) ? v.depart : premiere,
      porte: PORTES_F.includes(v?.porte) ? v.porte : PORTES_F[Object.keys(o.peluches).length % 2], agressivite: Math.round(num(v?.agressivite, 0, 20) ?? 6), attente: num(v?.attente, 1, 10) ?? 3, timide: v?.timide ? 1 : 0 };
    if (v?.forme !== undefined && !has(FORMES_F, v.forme)) refus.push(`peluche ${nom} : je ne connais pas la forme « ${v.forme} » (ours, lapin, renard)`);
    let d = Array.isArray(v?.delai) ? v.delai.map(x => num(x, 1, 20)) : []; if (d.length !== 2 || d.includes(undefined)) d = [3, 7]; p.delai = d[0] <= d[1] ? d : [d[1], d[0]];
    o.peluches[nom] = p;
  }
  o.regles = [];
  const rg = Array.isArray(f.regles) ? f.regles : [];
  if (rg.length > 8) refus.push('8 règles au plus');
  for (const r of rg.slice(0, 8)) {
    const q = motArg(r?.quand, QUAND_F), a = motArg(r?.alors, ALORS_F);
    if (!q || !a) { refus.push('une règle dit « quand » et « alors », avec des mots que je connais'); continue; }
    let [qm, qv] = q, [am, av] = a;
    if (!ALORS_F_ARG.includes(am)) av = undefined;
    qv = Math.round(num(+qv, qm === 'pile' ? 0 : 1, qm === 'nuit' ? 5 : qm === 'pile' ? 99 : 600) ?? 10);
    if (am === 'message') { av = ascii(av).slice(0, 20); if (!av) { refus.push('règle « message » : quel texte ?'); continue; } }
    if (am === 'rage') av = Math.round(num(+av, 1, 10) ?? 3);
    if (am === 'energie') av = Math.round(num(+av, -100, 100) ?? 20);
    o.regles.push({ quand: { [qm]: qv }, alors: av === undefined ? am : { [am]: av } });
  }
  o.but = BUTS_F.includes(f.but) ? f.but : 'aube';
  if (f.but !== undefined && !BUTS_F.includes(f.but)) refus.push(`but : je ne connais pas « ${JSON.stringify(f.but)} » (aube ou regles)`);
  return { fiche: o, refus };
}
function lireFnaf(f) {
  const phrases = ['🎮 La nuit des peluches : tu es dans le bureau, les peluches arrivent par les portes.'], manques = [], bloquants = [], B = f.heros.boutons, act = Object.values(B), N = f.nuit;
  for (const k of ['G', 'D', 'P3']) if (B[k] !== 'rien') phrases.push(`🔘 Quand j'appuie sur ${k} : ${ACTIONS_F[B[k]]}.`);
  const salles = sallesFnaf(f.rows), noms = l => f.salles[l]?.nom || l;
  phrases.push(`🗺️ La carte a ${salles.length} salle${s(salles.length)} : ${salles.map(x => noms(x.l)).join(', ')}.`);
  for (const [l, p] of Object.entries(f.salles)) if (p.porte) phrases.push(`🚪 ${noms(l)} donne sur la porte de ${p.porte}.`);
  phrases.push(`🌙 ${N.nuits} nuit${s(N.nuits)} de ${N.duree} secondes (de minuit à 6 h). Chaque nuit les peluches sont plus pressées${N.rage ? '' : ' (non : rage 0)'}.`);
  const E = f.energie; phrases.push(`🔋 La pile se vide de ${E.base} % par seconde, et de plus : ${E.porte} par porte fermée, ${E.camera} avec la caméra, ${E.lampe} avec la lampe.`);
  const pel = Object.entries(f.peluches);
  for (const [nom, p] of pel) {
    phrases.push(`🧸 ${nom} (${FORMES_F[p.forme]} ${p.couleur}) part de ${noms(p.depart)}, vient par la porte de ${p.porte}, bouge toutes les ${p.delai[0]} à ${p.delai[1]} s, attend ${p.attente} s devant la porte${p.timide ? ' et ne bouge pas quand on le regarde' : ''}.`);
    const d = distFnaf(f.rows, f.salles, p.porte);
    if (!salles.some(x => f.salles[x.l]?.porte === p.porte)) manques.push(`${nom} vient par la porte de ${p.porte} mais aucune salle ne donne dessus : écris { "porte": "${p.porte}" } dans une salle.`);
    else if (d[p.depart] === undefined) manques.push(`${nom} ne peut pas aller de ${noms(p.depart)} à la porte de ${p.porte} : les salles ne sont pas reliées.`);
    else if (d[p.depart] === 0) manques.push(`${nom} commence déjà devant sa porte : il ne bougera jamais.`);
  }
  for (const r of f.regles) {
    const [q, qv] = motArg(r.quand, QUAND_F), [a, av] = motArg(r.alors, ALORS_F);
    const Q = { temps: `Au bout de ${qv} s`, pile: `Quand la pile tombe à ${qv} %`, nuit: `À la nuit ${qv}` }[q];
    const A = { gagne: 'on gagne la nuit', perd: 'on perd', message: `le message « ${av} » s'affiche`, rage: `toutes les peluches sont plus agressives (+${av})`, energie: `la pile change de ${av} %` }[a];
    phrases.push(`📜 ${Q}, ${A}.`);
  }
  phrases.push('🏁 Pour gagner : ' + (f.but === 'aube' ? `tenir jusqu'à 6 h (${N.duree} s).` : 'ce que disent les règles.'));
  if (!act.includes('porte_gauche') && !act.includes('porte_droite')) manques.push('Aucun bouton ne ferme une porte : tu ne peux pas te défendre.');
  if (!act.includes('camera') && !act.includes('camera_suivante')) phrases.push('📷 Pas de caméra : tu ne vois que le bureau.');
  if (!salles.length) bloquants.push('Il n\'y a aucune salle : dessine la carte dans la grille.');
  if (!pel.length) manques.push('Il n\'y a aucune peluche : la nuit sera calme !');
  if (f.but === 'regles' && !f.regles.some(r => (motArg(r.alors, ALORS_F) || [])[0] === 'gagne')) manques.push('Aucune règle ne fait gagner.');
  const w = Math.max(0, ...f.rows.map(r => r.length));
  if (f.rows.length < TAILLES.fnaf[0] || f.rows.length > TAILLES.fnaf[1] || w < TAILLES.fnaf[2] || w > TAILLES.fnaf[3]) bloquants.push(`La carte doit faire ${TAILLES.fnaf[0]} à ${TAILLES.fnaf[1]} lignes de ${TAILLES.fnaf[2]} à ${TAILLES.fnaf[3]} cases (elle fait ${f.rows.length} × ${w}).`);
  return { phrases, manques, bloquants };
}
const T0 = i => TAILLES.fnaf[i - 1];
{ const net = F.nettoyer, lir = F.lire;
  F.nettoyer = f => f && f.modele === 'fnaf' ? nettoyerFnaf(f) : net(f);
  F.lire = f => f.modele === 'fnaf' ? lireFnaf(f) : lir(f); }
F.FORMAT_FNAF = 'Unites : secondes. Une NUIT DES PELUCHES (type Five Nights at Freddy\'s) : tu es dans un bureau avec deux portes (gauche, droite), des peluches viennent par la carte.\nLa MATRICE "rows" = la carte : une lettre par salle, "." = mur, de 1 a 6 lignes et 2 a 8 colonnes, 12 salles au plus ; deux salles collees (haut, bas, gauche, droite) sont reliees.\nCles de la fiche (rien d\'autre n\'existe) :\n modele : fnaf (ne change pas).\n salles : {lettre: {nom (12 caracteres, sans accents), porte gauche|droite = cette salle est devant la porte du bureau}}\n heros : {boutons {G, D, P3} chacun parmi rien, porte_gauche, porte_droite, camera (ouvre, puis salle suivante, puis ferme), camera_suivante, lampe (tenu : eclaire les couloirs des portes)}\n energie : {base, porte, camera, lampe = % de pile par seconde (0-2), montee 0-3 (la pile se vide de plus en plus vite)}\n nuit : {duree 30-300 s (minuit a 6 h), nuits 1-5 (a chaque nuit les peluches sont plus pressees), rage 0-5}\n peluches (5 au plus) : {nom: {forme ours|lapin|renard, couleur marron|bleu|orange|jaune|violet|vert|rose|gris, depart lettre de salle, porte gauche|droite (par ou elle attaque), agressivite 0-20 (6), delai [min,max] 1-20 s entre deux deplacements, attente 1-10 s devant la porte avant d\'attaquer, timide 0/1 = ne bouge pas quand on la regarde a la camera}}\n regles (8 au plus) : [{"quand": {"temps":s} | {"pile":%} | {"nuit":n}, "alors": "gagne" | "perd" | {"message":"texte court"} | {"rage":n peluches plus agressives} | {"energie":+-%}}]\n but : aube (tenir jusqu\'a 6 h) | regles';
F.DEPARTS_FNAF = { modele: 'fnaf', rows: ['..A..', 'BCDEF'], salles: { A: { nom: 'Scene' }, B: { nom: 'Couloir G', porte: 'gauche' }, C: { nom: 'Cuisine' }, D: { nom: 'Salle jeux' }, E: { nom: 'Reserve' }, F: { nom: 'Couloir D', porte: 'droite' } },
  heros: { boutons: { G: 'porte_gauche', D: 'porte_droite', P3: 'camera' } }, energie: {}, nuit: { duree: 90, nuits: 3, rage: 2 },
  peluches: { Biscotte: { forme: 'ours', couleur: 'marron', depart: 'A', porte: 'droite' }, Pixel: { forme: 'lapin', couleur: 'bleu', depart: 'E', porte: 'gauche' }, Foxie: { forme: 'renard', couleur: 'orange', depart: 'A', porte: 'gauche', agressivite: 4, timide: 1 } },
  regles: [{ quand: { temps: 45 }, alors: { message: 'Il est 3 AM' } }], but: 'aube' };

// ---------- les jeux d'arcade en fiche : pong, flappy, rythme (modeles du meme nom) : une table de reglages, pas de grille ----------
// joues par moteur-arcade.be (regles, but, fin) + moteur-pong.be / moteur-flappy.be / moteur-rythme.be. reglages : [groupe, cle, min, max, defaut, entier, phrase(valeur)] ; l'IA lit le format genere depuis cette table.
const ARC_ALORS = ['gagne', 'perd', 'message', 'vitesse'], ARC_ALORS_ARG = ['message', 'vitesse'], ARC_QUAND = ['temps', 'points'];
const ARC = {
  pong: { descr: 'Un PONG : ta raquette (a gauche) contre celle de la console (a droite), la balle rebondit ; "points" = tes points. Pas de grille (rows ne sert a rien).', titre: '🎮 Un pong : ta raquette contre celle de la console.',
    boutons: { rien: 'rien ne se passe', monter: 'la raquette monte', descendre: 'la raquette descend' }, def: { G: 'monter', D: 'descendre', P3: 'rien' }, vit: 'la balle va', buts: ['points', 'regles'], butDef: { points: 5 }, butMax: 21,
    reglages: [['heros', 'vitesse', 1, 30, 11, 0, v => `🏓 Ta raquette avance de ${v} cases par seconde.`], ['heros', 'taille', 1, 8, 3, 1, v => `🏓 Elle fait ${v} case${s(v)} de haut.`],
      ['balle', 'vitesse', 3, 25, 9, 0, v => `⚪ La balle va à ${v} cases par seconde.`], ['balle', 'acceleration', 0, .5, .05, 0, v => v >= .01 ? `⚪ Elle accélère de ${Math.round(v * 100)} % à chaque renvoi.` : '⚪ Elle ne change pas de vitesse.'],
      ['adversaire', 'vitesse', 0, 30, 7, 0, v => `🤖 La console suit la balle à ${v} cases par seconde.`], ['adversaire', 'taille', 1, 8, 3, 1, v => `🤖 Sa raquette fait ${v} case${s(v)} de haut.`]],
    manque: a => !a.includes('monter') && !a.includes('descendre') ? ['La raquette ne peut pas bouger : mets « monter » et « descendre » sur des boutons.'] : !a.includes('monter') || !a.includes('descendre') ? ['La raquette ne va que dans un sens : il manque un bouton.'] : [],
    but: (b, v) => b === 'points' ? `être le premier à ${v} point${s(v)}.` : 'ce que disent les règles.' },
  flappy: { descr: 'Un FLAPPY : un oiseau qui bat des ailes pour passer entre des tuyaux qui avancent ; "points" = tuyaux passes. Pas de grille (rows ne sert a rien).', titre: '🎮 Un flappy : un oiseau entre des tuyaux.',
    boutons: { rien: 'rien ne se passe', battre: 'il bat des ailes' }, def: { G: 'rien', D: 'rien', P3: 'battre' }, vit: 'les tuyaux vont', buts: ['points', 'regles'], butDef: { points: 10 }, butMax: 99,
    reglages: [['heros', 'saut', 3, 16, 13, 0, v => `🐦 Chaque battement d'ailes le lance vers le haut à ${v} cases par seconde.`], ['heros', 'gravite', 10, 80, 44, 0, v => `🌍 Il retombe avec une gravité de ${v}.`], ['heros', 'vies', 1, 5, 1, 1, v => `❤️ ${v} vie${s(v)}.`],
      ['tuyaux', 'ecart', 3, 9, 6, 0, v => `🚧 Le trou entre les tuyaux fait ${v} cases de haut.`], ['tuyaux', 'vitesse', 3, 15, 5.6, 0, v => `➡️ Les tuyaux avancent de ${v} cases par seconde.`],
      ['tuyaux', 'acceleration', 0, 1, .12, 0, v => v >= .01 ? `⏩ Ils vont plus vite de ${v} case par seconde à chaque tuyau passé.` : '⏩ Ils gardent toujours la même vitesse.']],
    manque: a => a.includes('battre') ? [] : ['Aucun bouton ne fait battre des ailes : l\'oiseau tombe tout de suite.'],
    but: (b, v) => b === 'points' ? `passer ${v} tuyau${v > 1 ? 'x' : ''}.` : 'ce que disent les règles.' },
  rythme: { descr: 'Un jeu de RYTHME (type guitar hero) : des notes tombent dans 3 couloirs, on appuie quand elles passent sur la ligne ; "points" = ton score.', titre: '🎮 Un jeu de rythme : des notes tombent, appuie au bon moment.',
    boutons: { rien: 'rien ne se passe', couloir_1: 'il joue le couloir de gauche', couloir_2: 'il joue le couloir du milieu', couloir_3: 'il joue le couloir de droite' }, def: { G: 'couloir_1', D: 'couloir_3', P3: 'couloir_2' }, vit: 'les notes tombent', buts: ['duree', 'points', 'regles'], butDef: 'duree', butMax: 999,
    reglages: [['notes', 'vitesse', 3, 20, 9.4, 0, v => `🎵 Les notes tombent de ${v} cases par seconde.`], ['notes', 'rythme', .5, 6, 2.2, 0, v => `🎶 Il en arrive ${v} par seconde.`],
      ['notes', 'marge', .5, 3, 1.5, 0, v => `🎯 On peut appuyer à ${v} case${v > 1 ? 's' : ''} de la ligne.`], ['notes', 'duree', 10, 120, 40, 1, v => `⏱️ La musique dure ${v} secondes.`]],
    manque: a => [1, 2, 3].filter(n => !a.includes('couloir_' + n)).map(n => `Aucun bouton ne joue le couloir ${n} : ses notes seront ratées.`),
    but: (b, v) => b === 'duree' ? 'aller jusqu\'au bout de la musique.' : b === 'points' ? `faire ${v} point${s(v)}.` : 'ce que disent les règles.' },
};
const arcGroupes = A => [...new Set(['heros', ...A.reglages.map(r => r[0])])];
function nettoyerArc(f) {
  const A = ARC[f.modele], refus = [], o = { modele: f.modele, rows: [] }, groupes = arcGroupes(A);
  const sait = (obj, cles, ou) => { if (obj && typeof obj === 'object') for (const k of Object.keys(obj)) if (!cles.includes(k)) refus.push(`${ou} : je ne connais pas « ${k} »`); };
  sait(f, ['modele', 'rows', ...groupes, 'regles', 'but'], 'fiche');
  for (const g of groupes) { const v = f[g] && typeof f[g] === 'object' ? f[g] : {}; sait(v, [...(g === 'heros' ? ['boutons'] : []), ...A.reglages.filter(r => r[0] === g).map(r => r[1])], g); o[g] = {}; }
  const b = f.heros?.boutons && typeof f.heros.boutons === 'object' ? f.heros.boutons : {}; sait(b, ['G', 'D', 'P3'], 'boutons (seulement G, D et P3)');
  o.heros.boutons = {};
  for (const k of ['G', 'D', 'P3']) { o.heros.boutons[k] = has(A.boutons, b[k]) ? b[k] : (b[k] === undefined ? A.def[k] : 'rien'); if (b[k] !== undefined && !has(A.boutons, b[k])) refus.push(`bouton ${k} : je ne connais pas « ${b[k]} »`); }
  for (const [g, k, a, z, d, ent] of A.reglages) { const n = num(f[g]?.[k], a, z) ?? d; o[g][k] = ent ? Math.round(n) : Math.round(n * 100) / 100; }
  o.regles = [];
  const rg = Array.isArray(f.regles) ? f.regles : [];
  if (rg.length > 8) refus.push('8 règles au plus');
  for (const r of rg.slice(0, 8)) {
    const q = motArg(r?.quand, ARC_QUAND), a = motArg(r?.alors, ARC_ALORS);
    if (!q || !a) { refus.push('une règle dit « quand » et « alors », avec des mots que je connais'); continue; }
    let [qm, qv] = q, [am, av] = a;
    qv = Math.round(num(+qv, 1, 600) ?? 10);
    if (!ARC_ALORS_ARG.includes(am)) av = undefined;
    if (am === 'message') { av = ascii(av).slice(0, 20); if (!av) { refus.push('règle « message » : quel texte ?'); continue; } }
    if (am === 'vitesse') av = num(+av, .1, 3) ?? 1;
    o.regles.push({ quand: { [qm]: qv }, alors: av === undefined ? am : { [am]: av } });
  }
  const bt = motArg(f.but, A.buts) || motArg(A.butDef, A.buts);
  if (f.but !== undefined && !motArg(f.but, A.buts)) refus.push(`but : je ne connais pas « ${JSON.stringify(f.but)} »`);
  o.but = bt[0] === 'points' ? { points: Math.round(num(+bt[1], 1, A.butMax) ?? A.butDef.points ?? 10) } : bt[0];
  return { fiche: o, refus };
}
function lireArc(f) {
  const A = ARC[f.modele], B = f.heros.boutons, phrases = [A.titre], bloquants = [];
  for (const k of ['G', 'D', 'P3']) if (B[k] !== 'rien') phrases.push(`🔘 Quand j'appuie sur ${k} : ${A.boutons[B[k]]}.`);
  for (const r of A.reglages) phrases.push(r[6](f[r[0]][r[1]]));
  const manques = A.manque(Object.values(B));
  for (const r of f.regles) {
    const [q, qv] = motArg(r.quand, ARC_QUAND), [a, av] = motArg(r.alors, ARC_ALORS);
    phrases.push(`📜 ${q === 'temps' ? `Au bout de ${qv} s` : `À ${qv} point${s(qv)}`}, ${{ gagne: 'on gagne', perd: 'on perd', message: `le message « ${av} » s'affiche`, vitesse: `${A.vit} ${av} fois plus vite` }[a]}.`);
  }
  const [but, bv] = motArg(f.but, A.buts);
  phrases.push('🏁 Pour gagner : ' + A.but(but, bv));
  if (but === 'regles' && !f.regles.some(r => (motArg(r.alors, ARC_ALORS) || [])[0] === 'gagne')) manques.push('Aucune règle ne fait gagner.');
  return { phrases, manques, bloquants };
}
{ const net = F.nettoyer, lir = F.lire;
  F.nettoyer = f => f && has(ARC, f.modele) ? nettoyerArc(f) : net(f);
  F.lire = f => has(ARC, f.modele) ? lireArc(f) : lir(f); }
F.ARC = Object.keys(ARC);
F.FORMAT_ARC = Object.fromEntries(Object.entries(ARC).map(([m, A]) => [m, `Unites : cases (16 pixels) et secondes. ${A.descr}\nCles de la fiche (rien d'autre n'existe) :\n modele : ${m} (ne change pas).\n heros : {boutons {G, D, P3} chacun parmi ${Object.keys(A.boutons).join(', ')}${A.reglages.filter(r => r[0] === 'heros').map(r => `, ${r[1]} ${r[2]}-${r[3]} (${r[4]})`).join('')}}\n`
  + arcGroupes(A).filter(g => g !== 'heros').map(g => ` ${g} : {${A.reglages.filter(r => r[0] === g).map(r => `${r[1]} ${r[2]}-${r[3]} (${r[4]})`).join(', ')}}\n`).join('')
  + ` regles (8 au plus) : [{"quand": {"temps":s} | {"points":n}, "alors": "gagne" | "perd" | {"message":"texte court"} | {"vitesse":0.1-3 : ${A.vit} n fois plus vite}}]\n but : ${A.buts.map(b => b === 'points' ? `{"points":1-${A.butMax}}` : b).join(' | ')} (${typeof A.butDef === 'string' ? A.butDef : 'points ' + A.butDef.points} par defaut)`]));
F.DEPARTS_ARC = Object.fromEntries(Object.entries(ARC).map(([m, A]) => [m, nettoyerArc({ modele: m, heros: { boutons: A.def }, regles: [], but: A.butDef }).fiche]));

// ---------- les points de départ ----------
const STD = { G: 'aller_gauche', D: 'aller_droite', P3: 'sauter' };
F.DEPARTS = {
  vide: { modele: 'plateforme', monde: { gravite: 0 }, heros: { boutons: { G: 'rien', D: 'rien', P3: 'rien' } }, briques: { '#': { solide: 1 } }, objets: {}, regles: [], but: 'arriver',
          rows: [...Array(13).fill('.'.repeat(20)), '..S.................', '#'.repeat(20)] },
  plateforme: { modele: 'plateforme', monde: { gravite: 87.5, bord: 'vide', camera: 'suit' },   // les valeurs du firmware : la plateforme d'aujourd'hui
    heros: { boutons: STD, vitesse: 12.5, elan: 0.2, saut: { hauteur: 4.5, en_l_air: 0 }, mur: { glisse: 1, saut_mural: 1 }, vies: 0 },
    briques: { '#': { solide: 1 }, I: { solide: 1, glisse: 0.9 }, C: { solide: 1, disparait: 0.5 }, R: { solide: 1, rebond: 7 }, '^': { mortel: 1 }, '*': { ramasse: 1 }, G: { arrivee: 1 } },
    objets: { W: { forme: 'scie', mouvement: 'aller_retour', points: [[0, -3], [0, 0]], duree: 1.2, contact: 'perd' },
              E: { forme: 'ennemi', mouvement: 'patrouille', contact: 'perd', dessus: 'ecrase' },
              H: { forme: 'pic', declencheur: 'proche', distance: 2, cache: 1, contact: 'perd' } },
    regles: [], but: 'arriver' },
  cote: { modele: 'cote', monde: { gravite: 87.5 },
    heros: { boutons: STD, vitesse: 7.5, saut: { hauteur: 4.5, en_l_air: 0 }, mur: { glisse: 1, saut_mural: 1 }, vies: 0 },
    briques: { '#': { solide: 1 }, T: { solide: 1, disparait: 1 }, '^': { mortel: 1 }, '*': { ramasse: 1 }, G: { arrivee: 1 } },
    objets: { E: { forme: 'ennemi', mouvement: 'patrouille', contact: 'perd', dessus: 'ecrase' }, H: { forme: 'pic', declencheur: 'proche', distance: 2, cache: 1, contact: 'perd' } },
    regles: [], but: 'arriver' },
  iso: { modele: 'iso', monde: { gravite: 0 }, heros: { boutons: { G: 'tourner_gauche', D: 'tourner_droite', P3: 'avancer_case' }, vies: 0 },
    briques: { '#': { solide: 1 }, '^': { mortel: 1 }, '*': { ramasse: 1 }, G: { arrivee: 1 } },
    objets: { P: { forme: 'pic', mouvement: 'aller_retour', points: [[0, 0], [0, 0]], duree: 1, contact: 'perd' }, H: { forme: 'pic', declencheur: 'proche', distance: 1, cache: 1, contact: 'perd' } },
    regles: [], but: 'arriver' },
};
// le format de la fiche, en clair : lu par l'IA du serveur ET copie dans le prompt « ouvrir avec mon IA » de la page
F.FORMAT = 'Unites : cases (16 pixels) et secondes. La grille "rows" : une lettre par case, ligne 0 en haut, colonne 0 a gauche ;\n"." vide, "S" depart ; chaque autre lettre est decrite dans "briques" ou "objets".\nCles de la fiche (rien d\'autre n\'existe) :\n modele : plateforme | cote | iso (ne change pas).\n monde : {gravite 0-200 cases/s2 (0 = rien ne tombe, 87.5 = normal), bord : mur | vide | boucle, camera : suit | fixe}\n heros : {boutons {G, D, P3} chacun parmi rien, aller_gauche, aller_droite, sauter, aller_haut, aller_bas, tourner_gauche, tourner_droite, avancer_case, tirer ;\n   vitesse 0-20 cases/s ; elan 0-1 (1 = glisse longtemps) ; saut {hauteur cases 0-20, en_l_air 0-2} ; mur {glisse 0/1, saut_mural 0/1} ; vies 0-9 (0 = on recommence)}\n briques : {lettre: {solide, mortel, ramasse, arrivee : 0/1 ; glisse 0-1 ; rebond cases ; disparait secondes}}\n objets (16 au plus) : {lettre: {forme pic|scie|bloc|ennemi|projectile, mouvement fixe|aller_retour|patrouille|boucle|tomber|suivre,\n   points [[dx,dy],...] (4 au plus, decalages en cases depuis la case de l\'objet, dy positif = vers le bas), duree s par trajet, pause s,\n   declencheur toujours|proche|touche, distance cases, cache 0/1, contact perd|rebond|rien|ramasse|vie_moins, dessus "ecrase", vitesse cases/s (suivre, projectile)}}\n   Un bloc avec contact rien qui bouge = une plateforme mobile. "tirer" lance l\'objet de forme projectile.\n regles (8 au plus) : [{"quand": "ramasse_tout" | "ecrase_tout" | {"touche":"K"} | {"temps":s} | {"points":n},\n   "alors": "gagne" | "perd" | "vie_plus" | {"ouvre":"P"} (les P disparaissent) | {"ferme":"P"} (les P deviennent des murs) | {"message":"texte court"} | {"vitesse":k}}]\n but : arriver | ramasser_tout | ecraser_tout | regles | {"survivre": secondes}';
})(typeof module === 'object' ? module.exports : (window.Fiche = {}));
