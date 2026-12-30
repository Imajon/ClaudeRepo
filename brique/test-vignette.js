// Vignettes automatiques : node test-vignette.js (lance son propre serveur, données jetables ; il faut verif/capture)
const fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib'), assert = require('assert');
const { vignette } = require('./vignette.js'), PORT = 8099, B = 'http://127.0.0.1:' + PORT;
const jeu = '# Essai\ndef maj(dt) end\ndef dessine() fond(0x001F) rect(10, 20, 30, 40, 0xF800) image(1, 100, 100, 0, 2) texte(200, 10, "É", 0xFFFF, 1) disque(1000000000, 0, 5, 0) end\n';
const img = { nom: 'x', l: 2, h: 1, n: 1, pal: [0, 0x07E0, ...Array(14).fill(0)], px: Buffer.from([0x10]).toString('base64') };
const pixel = (v, x, y) => { const b = Buffer.from(v.split(',')[1], 'base64'), n = b.readUInt32BE(33), z = zlib.inflateSync(b.subarray(41, 41 + n)); return [...z.subarray(y * 961 + 1 + x * 3, y * 961 + 4 + x * 3)]; };
let srv;
(async () => {
  const v = await vignette(jeu, [img]);
  assert.match(v, /^data:image\/png;base64,/);
  assert.deepEqual(pixel(v, 0, 0), [0, 0, 255], 'fond'); assert.deepEqual(pixel(v, 10, 20), [255, 0, 0], 'rect'); assert.deepEqual(pixel(v, 40, 20), [0, 0, 255], 'bord du rect');
  assert.deepEqual(pixel(v, 101, 101), [0, 255, 0], 'image'); assert.deepEqual(pixel(v, 102, 100), [0, 0, 255], 'transparent');
  assert.deepEqual(pixel(v, 200, 10), [255, 255, 255], 'texte');
  assert.equal(await vignette('def maj(dt) truc_inconnu() end', []), '', 'jeu qui plante');

  const niv = (id, plus) => ({ id, code: id, titre: id, pseudo: 'Zoe', cree: 1, niv: { format: 'berry', script: jeu, images: [img] }, ...plus });
  const DATA = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'vignette-')), 'data.json');
  fs.writeFileSync(DATA, JSON.stringify({ joueurs: [{ pseudo: 'Zoe', groupe: '' }], sessions: { [require('crypto').createHash('sha256').update('jeton').digest('hex')]: { pseudo: 'Zoe', exp: Date.now() + 1e8 } }, niveaux: [niv('ancien'), niv('choisi', { apercu: 'data:image/jpeg;base64,/9j/' })] }));
  srv = require('child_process').spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT, DATA, MISTRAL_API_KEY: '', DB_HOST: '', PUBLIC_URL: '' }, stdio: 'ignore' });
  let L; for (let i = 0; i < 50; i++) { try { L = (await (await fetch(B + '/api/communaute')).json()).niveaux; if (L.find(n => n.id === 'ancien').apercu) break; } catch {} await new Promise(r => setTimeout(r, 200)); }
  assert.equal(L.find(n => n.id === 'ancien').apercu, v, 'jeu déjà publié : vignette au démarrage');
  assert.equal(L.find(n => n.id === 'choisi').apercu, 'data:image/jpeg;base64,/9j/', 'image choisie gardée');
  const publier = async plus => { const r = await (await fetch(B + '/api/niveaux', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pseudo: 'Zoe', jeton: 'jeton', titre: 'Neuf', script: jeu, images: [img], ...plus }) })).json(); assert.ok(r.id, r.erreur); return [r.id, JSON.parse(fs.readFileSync(DATA)).niveaux.find(n => n.id === r.id).apercu]; };
  const [id, a] = await publier({}); assert.equal(a, v, 'jeu publié : vignette');
  const [id2, a2] = await publier({ maj: id, script: jeu.replace('0x001F', '0x07E0') }); assert.equal(id2, id); assert.deepEqual(pixel(a2, 0, 0), [0, 255, 0], 'mise à jour : vignette refaite');
  console.log('vignettes : OK');
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => srv?.kill());
