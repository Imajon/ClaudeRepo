// Vignette automatique d'un jeu : verif/capture (même Berry que la console) joue le programme et sort ses appels de dessin,
// dessinés ici en 320x240 comme sur l'écran. Test : node test-vignette.js
const fs = require('fs'), path = require('path');
const CAPTURE = path.join(__dirname, 'verif', process.platform === 'win32' ? 'capture.exe' : 'capture');
const INSTANTS = [90, 150, 240, 360, 540], L = 320, H = 240;   // images de la partie (60 par seconde)
const POLICE = Buffer.from('AAAAAAAAAF8AAAAHAAcAFH8UfxQkKn8qEiMTCGRiNklWIFAACAcDAAAcIkEAAEEiHAAqHH8cKggIPggIAIBwMAAICAgICAAAYGAAIBAIBAI+UUlFPgBCf0AAcklJSUYhQUlNMxgUEn8QJ0VFRTk8SklJMUEhEQkHNklJSTZGSUkpHgAAFAAAAEA0AAAACBQiQRQUFBQUAEEiFAgCAVkJBj5BXVlOfBIREnx/SUlJNj5BQUEif0FBQT5/SUlJQX8JCQkBPkFBUXN/CAgIfwBBf0EAIEBBPwF/CBQiQX9AQEBAfwIcAn9/BAgQfz5BQUE+fwkJCQY+QVEhXn8JGSlGJklJSTIDAX8BAz9AQEA/HyBAIB8/QDhAP2MUCBRjAwR4BANhWUlNQwB/QUFBAgQIECAAQUFBfwQCAQIEQEBAQEAAAwcIACBUVHhAfyhERDg4REREKDhERCh/OFRUVBgACH4JAhikpJx4fwgEBHgARH1AACBAQD0AfxAoRAAAQX9AAHwEeAR4fAgEBHg4REREOPwYJCQYGCQkGPx8CAQECEhUVFQkBAQ/RCQ8QEAgfBwgQCAcPEAwQDxEKBAoREyQkJB8RGRUTEQACDZBAAAAdwAAAEE2CAACAQIEAg==', 'base64');   // Adafruit GFX 5x7 (licence BSD), caractères 32 à 126
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function png(w, h, rgb) {                                // rgb : Buffer w*h*3 -> fichier PNG (zlib suffit, pas de bibliotheque)
  const crc = b => { let c = ~0; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (~c) >>> 0; };
  const bloc = (t, d) => { const l = Buffer.alloc(4), c = Buffer.alloc(4), td = Buffer.concat([Buffer.from(t), d]); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const brut = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) rgb.copy(brut, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloc('IHDR', ihdr), bloc('IDAT', require('zlib').deflateSync(brut)), bloc('IEND', Buffer.alloc(0))]);
}

function dessiner(ops, fond, images) {                   // lignes « lettre arguments » de capture.c -> pixels RVB
  const im = Buffer.alloc(L * H * 3);
  const rect = (x, y, w, h, c) => {
    const x1 = Math.min(L, x + w), y1 = Math.min(H, y + h), r = c >> 11 & 31, v = c >> 5 & 63, b = c & 31;
    for (let j = Math.max(0, y); j < y1; j++) for (let i = Math.max(0, x); i < x1; i++) { const p = (j * L + i) * 3; im[p] = r << 3 | r >> 2; im[p + 1] = v << 2 | v >> 4; im[p + 2] = b << 3 | b >> 2; }
  };
  const cadre = (x, y, w, h, c) => { rect(x, y, w, 1, c); rect(x, y + h - 1, w, 1, c); rect(x, y, 1, h, c); rect(x + w - 1, y, 1, h, c); };
  const dansEcran = f => { for (let y = 0; y < H; y++) f(y); };   // ligne par ligne : des coordonnées énormes ne coûtent rien
  const demi = (r, dy) => Math.abs(dy) > r ? -1 : Math.round(Math.sqrt(r * r + r - dy * dy));
  const disque = (x, y, r, c) => dansEcran(j => { const k = demi(r, j - y); if (k >= 0) rect(x - k, j, 2 * k + 1, 1, c); });
  const cercle = (x, y, r, c) => dansEcran(j => {
    const k = demi(r, j - y); if (k < 0) return;
    const d = Math.min(demi(r, j - y - 1), demi(r, j - y + 1)), e = Math.max(1, k - d);
    rect(x - k, j, e, 1, c); rect(x + k - e + 1, j, e, 1, c); if (d < 0) rect(x - k, j, 2 * k + 1, 1, c);
  });
  const ligne = (x0, y0, x1, y1, c) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); if (n > 5000) return;
    for (let i = 0; i <= n; i++) rect(Math.round(x0 + (x1 - x0) * i / (n || 1)), Math.round(y0 + (y1 - y0) * i / (n || 1)), 1, 1, c);
  };
  const tri = (a, b, d, e, f, g, c) => dansEcran(y => {
    const xs = []; for (const [x0, y0, x1, y1] of [[a, b, d, e], [d, e, f, g], [f, g, a, b]]) if (y >= Math.min(y0, y1) && y <= Math.max(y0, y1)) y0 === y1 ? xs.push(x0, x1) : xs.push(Math.round(x0 + (x1 - x0) * (y - y0) / (y1 - y0)));
    if (xs.length) { const g0 = Math.min(...xs); rect(g0, y, Math.max(...xs) - g0 + 1, 1, c); }
  });
  const texte = (x, y, c, t, s) => [...s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')].forEach((ch, k) => {
    const o = ch.charCodeAt(0) - 32, g = o >= 0 && o < 95 ? o : 31;   // 31 = « ? »
    for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) if (POLICE[g * 5 + i] >> j & 1) rect(x + (k * 6 + i) * t, y + j * t, t, t, c);
  });
  const image = (k, x, y, anim, z, miroir) => {
    const m = images[k - 1]; if (!m) return;
    const px = Buffer.from(m.px, 'base64'), l = m.l + 1 >> 1, a = (anim % m.n + m.n) % m.n; z = Math.max(1, Math.min(8, z));
    for (let j = 0; j < m.h; j++) for (let i = 0; i < m.l; i++) {
      const o = px[(a * m.h + j) * l + (i >> 1)], c = i & 1 ? o & 15 : o >> 4;   // 0 = transparent
      if (c) rect(x + (miroir ? m.l - 1 - i : i) * z, y + j * z, z, z, m.pal[c]);
    }
  };
  const F = { R: rect, C: cadre, D: disque, O: cercle, L: ligne, V: tri, I: image };
  rect(0, 0, L, H, fond);
  for (const o of ops) {
    const t = o[0] === 'T' && /^T (-?\d+) (-?\d+) (-?\d+) (\d+) (.*)$/.exec(o);
    if (t) texte(+t[1], +t[2], +t[3], +t[4], t[5]); else F[o[0]]?.(...o.slice(2).split(' ').map(Number));
  }
  return im;
}

function vignette(script, images) {                      // data URL PNG, ou '' (pas de capture sur ce serveur, jeu qui plante ou écran vide)
  if (!fs.existsSync(CAPTURE)) return Promise.resolve('');
  return new Promise(ok => {
    const p = require('child_process').execFile(CAPTURE, INSTANTS.map(String), { timeout: 5000, maxBuffer: 8e6 }, (e, sortie) => {
      try {
        const vues = [...String(sortie).replace(/\r/g, '').matchAll(/^F \d+\n([\s\S]*?)^B (-?\d+)$/gm)].filter(m => m[1])
          .map(m => png(L, H, dessiner(m[1].trimEnd().split('\n'), +m[2], images || [])));
        // ponytail: la vue la plus détaillée = le PNG le plus lourd ; au-delà de 60 Ko on prend une vue plus légère (la liste des jeux les porte toutes)
        const v = vues.filter(b => b.length < 60000).sort((a, b) => b.length - a.length)[0];
        ok(v ? 'data:image/png;base64,' + v.toString('base64') : '');
      } catch (err) { console.error('vignette :', err.message); ok(''); }
    });
    p.stdin.on('error', () => {}); p.stdin.end(script);
  });
}
module.exports = { png, vignette };
