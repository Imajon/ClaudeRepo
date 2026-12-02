// node test-exemples.js : chaque exemple tourne 10 s dans verif (meme Berry que la console) sans erreur, et le choix par mots-cles tombe juste
const assert = require('assert'), { execFileSync } = require('child_process'), path = require('path'), fs = require('fs');
const { EXEMPLES, choisir } = require('./exemples.js');
const VERIF = path.join(__dirname, 'verif', process.platform === 'win32' ? 'verif.exe' : 'verif');

if (fs.existsSync(VERIF)) for (const e of [...EXEMPLES, ...require('./exemples.js').systemes.EXEMPLES]) {
  const v = JSON.parse(execFileSync(VERIF, [], { input: e.code }));
  assert(v.ok, `${e.f} : ${v.erreur}`);
  if (e.f !== '1-drift.be') assert(v.ops <= 1200 && v.memoire <= 70000,   // 1-drift.be : pic 65 a 75 Ko selon le circuit (48 a 58 Ko vivants), l'ancienne version (versions/1-drift-avant-reduction.be) tournait sur la console avec 68 Ko vivants
    `${e.f} : trop lourd (${v.ops} dessins, ${v.memoire} octets)`);
} else console.log('verif non compile : exemples non joues');

const premier = (...t) => (choisir(...t)[0] || {}).f;
assert.strictEqual(premier('un jeu de bagarre entre deux ninjas'), '9-combat.be');
assert.strictEqual(premier('une course de voitures qui dérape'), '1-drift.be');
assert.strictEqual(premier('du ski dans la neige avec des figures'), '8-glisse.be');
assert.strictEqual(premier('un serpent à deux consoles'), '7-serpent.be');
assert.strictEqual(premier('ajoute un deuxième robot', [], '# Combat de robots'), '9-combat.be');   // la suite d'un jeu : son nom suffit
assert.deepStrictEqual(choisir('bonjour'), []);
const sys = t => require('./exemples.js').systemes.choisir(t).map(e => e.f);
assert(['piste.be', 'derapage.be'].every(f => sys('un drift dans des épingles au chrono').includes(f)), 'drift + epingles : piste et derapage');
assert(sys('une course en spirale').includes('piste.be'), 'spirale : piste');
assert(sys('les ennemis doivent disparaitre la ou le tir les touche, mes soldats forment une foule').includes('foule.be'), 'foule : foule');
assert(sys('je me balance de liane en liane comme tarzan dans la jungle').includes('liane.be'), 'liane : liane');
assert(sys('on grimpe en sautant de mur en mur dans un puits').includes('saut-mural.be'), 'saut mural : saut-mural');
assert(choisir('un jeu de saut avec des plateformes et un labyrinthe et du ski').length === 2, '2 exemples au plus');
console.log(`ok : ${EXEMPLES.length} exemples, ${require('./exemples.js').systemes.EXEMPLES.length} systemes`);
