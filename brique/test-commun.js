// Test des numéros du jeu commun : node test-commun.js (lance son propre serveur, données jetables)
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto'), assert = require('assert');
const PORT = 8096, B = 'http://127.0.0.1:' + PORT, exp = Date.now() + 1e8, h = s => crypto.createHash('sha256').update(s).digest('hex');
const DATA = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'commun-')), 'data.json'), script = 'var NIV = ["S..G"]\n';
const niv = (id, cree, plus) => ({ id, code: id, pseudo: 'lea', groupe: '', titre: 'Niveau 10', commun: true, cree, niv: { format: 'berry', script }, ...plus });
fs.writeFileSync(DATA, JSON.stringify({ animateurs: [{ email: 'admin@test.fr', cree: 1 }], sessions: { [h('sa')]: { email: 'admin@test.fr', exp } },
  niveaux: [niv('b', 200, { valide: 210 }), niv('a', 100, { valide: 110 }), niv('c', 50, { attente: 'admin' }), { ...niv('jeu', 10), commun: false, titre: 'Mon jeu' }] }));
const srv = require('child_process').spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT, DATA, ADMIN_EMAILS: 'admin@test.fr', MISTRAL_API_KEY: '', DB_HOST: '', PUBLIC_URL: '' }, stdio: ['ignore', 'ignore', 'inherit'] });
const lire = async () => Object.fromEntries((await (await fetch(B + '/api/communaute')).json()).niveaux.map(n => [n.id, n.titre]));
const admin = async (u, corps) => assert.equal((await fetch(B + '/api/animateur/' + u, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Session': 'sa' }, body: JSON.stringify(corps) })).status, 200);
(async () => {
  for (let i = 0; i < 50; i++) try { await lire(); break; } catch { await new Promise(r => setTimeout(r, 200)); }
  assert.deepEqual(await lire(), { a: 'Niveau 11', b: 'Niveau 12', jeu: 'Mon jeu' }, 'les doublons déjà en ligne sont renumérotés');
  await admin('valider', { id: 'c' }); assert.equal((await lire()).c, 'Niveau 13', 'validé en dernier : à la suite, même créé avant');
  await admin('renommer', { id: 'c', titre: 'Niveau 10' }); assert.equal((await lire()).c, 'Niveau 13', 'pas de nom choisi');
  await admin('masquer', { id: 'a', masque: true }); assert.deepEqual(await lire(), { b: 'Niveau 11', c: 'Niveau 12', jeu: 'Mon jeu' }, 'pas de trou');
  console.log('OK');
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => srv.kill());
