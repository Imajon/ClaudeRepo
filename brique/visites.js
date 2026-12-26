// Compteur de visites maison, sans cookie : que des totaux par jour (90 jours), aucune IP ni navigateur enregistrés. Test : node test-visites.js
// jours = { 'AAAA-MM-JJ': { v: pages ouvertes, u: visites (une personne, une fois par jour), p: { page: n }, s: { provenance: n } } }
const crypto = require('crypto');
const ROBOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|monitor|uptime|headless|lighthouse|curl|wget|python|axios|node|go-http|java\/|render\/|^$/i;
const RESEAUX = [[/instagram/i, 'Instagram'], [/tiktok|bytedance|musical_ly/i, 'TikTok'], [/facebook|fb\.|FBA[NV]/i, 'Facebook'], [/youtu/i, 'YouTube'], [/google\./i, 'Google'], [/bing\./i, 'Bing'], [/linkedin|lnkd/i, 'LinkedIn']];
const reseau = t => RESEAUX.find(([r]) => r.test(t))?.[1];
// ponytail: vus en mémoire, un redémarrage du serveur recompte les visiteurs du jour ; une classe (même IP, mêmes postes) compte pour un
let jourVu = '', sel, vus = new Set();

function provenance({ ref, ua, utm, hote }) {
  if (utm) return reseau(utm) || utm.toLowerCase().replace(/[^\w.-]/g, '').slice(0, 30) || 'Direct';
  let h = ''; try { h = new URL(ref).hostname.replace(/^www\./, ''); } catch {}
  if (h && h !== String(hote || '').replace(/:\d+$/, '').replace(/^www\./, '')) return reseau(h) || h.slice(0, 40);
  return reseau(ua) || 'Direct';   // les applis Instagram et TikTok ne disent pas toujours d'où on vient, leur navigateur si
}
const plus = (o, k, max) => { if (!Object.hasOwn(o, k) && Object.keys(o).length >= max) k = 'autres'; o[k] = (o[k] || 0) + 1; };   // plafond : le référent est écrit par le visiteur

function compter(jours, { jour, page, ip, ua = '', ref, utm, hote }) {   // -> true si compté
  if (ROBOT.test(ua)) return false;
  if (jour !== jourVu) { jourVu = jour; sel = crypto.randomBytes(16); vus = new Set(); }   // sel neuf chaque jour : personne n'est suivi d'un jour à l'autre
  const j = jours[jour] ||= { v: 0, u: 0, p: {}, s: {} };
  j.v++; plus(j.p, page, 60);
  const qui = crypto.createHmac('sha256', sel).update(ip + '|' + ua).digest('base64');
  if (!vus.has(qui)) { vus.add(qui); j.u++; plus(j.s, provenance({ ref, ua, utm, hote }), 50); }
  const cles = Object.keys(jours).sort(); while (cles.length > 90) delete jours[cles.shift()];
  return true;
}
function resume(jours, auj) {                            // ce que l'admin affiche : 30 jours, les vides compris
  const liste = [...Array(30)].map((_, i) => { const d = new Date(Date.parse(auj) - i * 864e5).toISOString().slice(0, 10), j = jours[d]; return { d, u: j?.u || 0, v: j?.v || 0 }; });
  const top = c => { const t = {}; for (const { d } of liste) for (const [k, n] of Object.entries(jours[d]?.[c] || {})) t[k] = (t[k] || 0) + n; return Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 12); };
  return { jours: liste, pages: top('p'), sources: top('s') };
}
module.exports = { compter, resume, provenance };
