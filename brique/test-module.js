// Test du module voix relié au compte admin : node test-module.js (lance son propre serveur, fausse IA, données jetables)
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
if (require.main !== module) {                          // préchargé dans le serveur : fausse IA
  const jeu = "# Chat\nvar x = 0\ndef maj() x += 1 end\ndef dessine() fond(0) end\n";
  global.fetch = async (u, o) => {
    if (String(u).includes('transcriptions')) return Response.json({ text: ' un chat qui saute ', usage: { total_tokens: 5 } });
    if (!String(u).includes('api.mistral.ai')) throw new Error('réseau interdit dans ce test : ' + u);
    const c = JSON.parse(o.body), t = c.response_format ? '{}' : '```\n' + jeu + '```\n{"explication":"Le chat saute."}';
    if (!c.stream) return Response.json({ choices: [{ message: { content: t } }], usage: { total_tokens: 10 } });
    return new Response('data: ' + JSON.stringify({ choices: [{ delta: { content: t } }], usage: { total_tokens: 10 } }) + '\ndata: [DONE]\n');
  };
  return;
}
const assert = require('assert'), PORT = 8097, B = 'http://127.0.0.1:' + PORT, h = s => crypto.createHash('sha256').update(s).digest('hex');
const DATA = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'module-')), 'data.json'), exp = Date.now() + 1e8;
fs.writeFileSync(DATA, JSON.stringify({ animateurs: [{ email: 'admin@test.fr', cree: 1 }, { email: 'prof@test.fr', cree: 1 }], sessions: { [h('sa')]: { email: 'admin@test.fr', exp }, [h('sp')]: { email: 'prof@test.fr', exp } } }));
const env = { ...process.env, PORT, DATA, ADMIN_EMAILS: 'admin@test.fr', MISTRAL_API_KEY: 'faux', DB_HOST: '', PUBLIC_URL: '' };
const srv = require('child_process').spawn(process.execPath, ['-r', __filename, path.join(__dirname, 'server.js')], { env, stdio: ['ignore', 'ignore', 'inherit'] });
const appel = async (u, corps, tete = {}) => { const r = await fetch(B + u, { method: corps ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...tete }, body: corps && JSON.stringify(corps) }); const t = await r.text(); return { st: r.status, ...JSON.parse(t.slice(t.lastIndexOf('\0') + 1)) }; };
(async () => {
  for (let i = 0; i < 50; i++) try { await fetch(B + '/api/animateur'); break; } catch { await new Promise(r => setTimeout(r, 200)); }
  const A = { 'X-Session': 'sa' }, P = { 'X-Session': 'sp' }, voir = async () => (await appel('/api/animateur', null, A)).voix;
  assert.ok(!(await appel('/api/animateur/module', { action: 'creer' }, P)).cle, 'réservé à l\'admin');
  assert.equal((await appel('/api/animateur', null, P)).voix, undefined);
  const { cle } = await appel('/api/animateur/module', { action: 'creer' }, A), M = { 'X-Module': cle };
  assert.match(cle, /^[0-9a-f]{32}$/); assert.ok(!fs.readFileSync(DATA, 'utf8').includes(cle), 'seule l\'empreinte est gardée');
  assert.equal((await appel('/api/animateur', null, M)).st, 401, 'la clé n\'ouvre pas le compte');
  assert.equal((await appel('/api/animateur/module', { action: 'creer' }, M)).st, 401);
  assert.equal((await appel('/api/voix', { audio: 'AAAA' }, { 'X-Module': 'faux' })).st, 401);
  assert.equal((await appel('/api/module/resultat', { resultat: 'ok' }, M)).st, 400, 'rien à noter');
  const son = { audio: 'AAAA', type: 'audio/wav' };
  assert.equal((await appel('/api/voix', son)).st, 200); assert.equal((await voir()).liste.length, 0, 'visiteur : rien dans l\'historique');
  await appel('/api/voix', son, M); await appel('/api/voix', son, M);   // dite, puis redite
  let l = (await voir()).liste; assert.equal(l.length, 2); assert.equal(l[0].dit, 'un chat qui saute'); assert.ok(!l[0].debut);
  const r = await appel('/api/script', { texte: 'un chat qui saute', script: '', flux: true }, M); assert.ok(r.script, JSON.stringify(r));
  l = (await voir()).liste; assert.equal(l.length, 2, 'même demande'); assert.ok(l[0].lignes && l[0].debut && !l[0].modif); assert.equal(l[0].explication, 'Le chat saute.'); assert.equal(l[0].script, undefined);
  assert.equal((await appel('/api/script', { texte: 'Corrige', script: r.script, erreur: 'ligne 3', auto: true, flux: true }, M)).st, 200);
  assert.equal((await appel('/api/module/resultat', { resultat: 'ok' }, M)).st, 200);
  l = (await voir()).liste; assert.equal(l.length, 2); assert.equal(l[0].corrections, 1); assert.equal(l[0].erreur, 'ligne 3'); assert.equal(l[0].resultat, 'ok');
  await appel('/api/script', { texte: 'un chat qui saute', script: r.script, flux: true }, M);
  l = (await voir()).liste; assert.equal(l.length, 3, 'même phrase redemandée : nouvelle ligne'); assert.equal(l[0].modif, true);
  assert.equal((await appel('/api/animateur/module', { action: 'jeu', id: l[0].id }, A)).niv.script, r.script);
  assert.ok((await appel('/api/animateur', null, A)).quotas.lignes.find(x => x.email === 'admin@test.fr').perso.j > 0, 'tokens comptés sur l\'admin');
  assert.equal((await voir()).jeux.length, 0, 'sans nom : rien dans les jeux');
  const avantNom = (await voir()).liste.length; await appel('/api/voix', { ...son, nom: true }, M); assert.equal((await voir()).liste.length, avantNom, 'dire le nom ne note pas de demande');
  const jeu = (nom, num, script) => appel('/api/script', { texte: 'un chat', nom, jeu: num, script, flux: true }, M);
  await jeu('Chat volant', 4, ''); await jeu('Chat volant', 4, r.script); await jeu('Chat volant', 5, '');
  let g = (await voir()).jeux; assert.equal(g.length, 2, 'modifier = même jeu, nouveau jeu = un de plus même avec le même nom'); assert.deepEqual(g.map(x => x.v).sort(), [1, 2]); assert.equal(g[0].script, undefined);
  const o = await appel('/api/animateur/module', { action: 'ouvrir', id: g[0].id }, A); assert.equal(o.titre, 'Chat volant'); assert.equal(o.niv.script, r.script);
  assert.equal((await appel('/api/animateur/module', { action: 'ouvrir', id: g[0].id }, P)).niv, undefined, 'réservé à l\'admin');
  const lm = await appel('/api/module/jeux', {}, M); assert.deepEqual(lm.jeux.map(x => x.nom), ['Chat volant', 'Chat volant']); assert.equal(lm.jeux[0].script, undefined);
  assert.equal((await appel('/api/module/jeux', { id: g[1].id }, M)).script, r.script); assert.equal((await appel('/api/module/jeux', { id: 'zz' }, M)).st, 404);
  assert.equal((await appel('/api/module/jeux', {})).st, 401, 'sans clé'); assert.equal((await appel('/api/module/jeux', {}, A)).st, 401, 'réservé au module');
  const v0 = g[1].v, rep = await appel('/api/script', { texte: 'plus vite', nom: 'Chat volant', jeu: 99, id: g[1].id, script: r.script, flux: true }, M);
  assert.equal(rep.jeuId, g[1].id, 'jeu repris puis modifié : le même'); g = (await voir()).jeux; assert.equal(g.length, 2); assert.equal(g[0].id, rep.jeuId); assert.equal(g[0].v, v0 + 1);
  assert.equal((await appel('/api/animateur/module', { action: 'oublier', id: g[0].id }, A)).voix.jeux.length, 1);
  for (let i = 0; i < 6; i++) await Promise.all(Array.from({ length: 10 }, () => appel('/api/voix', son, M)));
  assert.ok((await voir()).liste.length <= 60);
  const vide = (await appel('/api/animateur/module', { action: 'vider' }, A)).voix; assert.equal(vide.liste.length, 0); assert.equal(vide.jeux.length, 1, 'les jeux restent');
  assert.equal((await appel('/api/animateur/module', { action: 'couper', id: h(cle).slice(0, 8) }, A)).voix.modules.length, 0);
  assert.equal((await appel('/api/voix', son, M)).st, 401, 'clé coupée');
  console.log('module voix : tout passe');
})().catch(e => { console.error('ÉCHEC', e.message); process.exitCode = 1; }).finally(() => { srv.kill(); });
