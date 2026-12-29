// Taille maximale d'un programme (SCRIPT_MAX) : node test-limite.js (lance son propre serveur, fausse IA qui ajoute 2000 caracteres, données jetables)
const fs = require('fs'), os = require('os'), path = require('path');
if (require.main !== module) {                          // préchargé dans le serveur : fausse IA
  global.fetch = async (u, o) => {
    if (!String(u).includes('api.mistral.ai')) throw new Error('réseau interdit dans ce test : ' + u);
    const t = '<<<<<<< AVANT\n# Gros\n=======\n# Gros\n# ' + 'y'.repeat(1998) + '\n>>>>>>> APRES\nVoila.';
    if (!JSON.parse(o.body).stream) return Response.json({ choices: [{ message: { content: t } }] });
    return new Response('data: ' + JSON.stringify({ choices: [{ delta: { content: t } }] }) + '\ndata: [DONE]\n');
  };
  return;
}
const assert = require('assert'), PORT = 8096, B = 'http://127.0.0.1:' + PORT;
const env = { ...process.env, PORT, DATA: path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'limite-')), 'data.json'), MISTRAL_API_KEY: 'faux', METHODE_SCRIPT: '', DB_HOST: '', PUBLIC_URL: '' };
const srv = require('child_process').spawn(process.execPath, ['-r', __filename, path.join(__dirname, 'server.js')], { env, stdio: 'ignore' });
const jeu = n => { const s = '# Gros\nvar x = 0\ndef maj(dt) x += 1 end\ndef dessine() fond(0) end\n# '; return s + 'x'.repeat(n - s.length); };
const demande = async (n, flux, tete = {}) => { const r = await fetch(B + '/api/script', { method: 'POST', headers: { 'Content-Type': 'application/json', ...tete }, body: JSON.stringify({ texte: 'ajoute', script: jeu(n), flux }) }); const t = await r.text(); return JSON.parse(t.slice(t.indexOf('\0') + 1)); };
(async () => {
  for (let i = 0; i < 50; i++) try { await fetch(B + '/api/exemples'); break; } catch { await new Promise(r => setTimeout(r, 200)); }
  for (const flux of [true, false]) {
    const ok = await demande(32000, flux); assert.ok(ok.script?.length > 33900, 'plus de 30 000 accepté : ' + ok.erreur);
    assert.match((await demande(34000, flux)).erreur, /^Avec ce changement, ton jeu serait trop long/);
  }
  assert.match((await demande(34000, true, { 'X-Lang': 'en' })).erreur, /^With this change/);
  assert.match((await demande(35001)).erreur, /^Ton programme est trop long/);
  assert.match(fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'), /c > 35000 \?/, 'même limite dans la page');
  console.log('limite : OK');
})().catch(e => { console.error(e); process.exitCode = 1; }).finally(() => srv.kill());
