// node test-visites.js
const assert = require('assert'), { compter, resume, provenance } = require('./visites.js');
const J = {}, ua = 'Mozilla/5.0 (Windows NT 10.0) Chrome/140', v = o => compter(J, { jour: '2026-12-26', page: '/', ip: '1.1.1.1', ua, hote: 'bricode.fr', ...o });
v({ ref: 'https://l.instagram.com/' }); v({ page: '/boutique', ref: 'https://bricode.fr/' }); v({ ip: '2.2.2.2' });
assert.equal(v({ ua: 'Googlebot/2.1' }), false); assert.equal(v({ ua: '' }), false);
assert.deepEqual(J['2026-12-26'], { v: 3, u: 2, p: { '/': 2, '/boutique': 1 }, s: { Instagram: 1, Direct: 1 } });
v({ jour: '2026-12-27' });
const r = resume(J, '2026-12-27');
assert.equal(r.jours.length, 30); assert.deepEqual(r.jours[1], { d: '2026-12-26', u: 2, v: 3 }); assert.deepEqual(r.pages[0], ['/', 3]);
assert.equal(provenance({ ua: ua + ' BytedanceWebview' }), 'TikTok');
assert.equal(provenance({ ua, utm: 'flyer<b>' }), 'flyerb');
assert.equal(provenance({ ua, ref: 'https://www.exemple.fr/x?mail=a@b.c' }), 'exemple.fr');
for (let i = 0; i < 80; i++) v({ jour: '2026-12-28', ip: 'x' + i, ref: `https://s${i}.fr/` });
assert.equal(Object.keys(J['2026-12-28'].s).length, 51, 'provenances plafonnées');
for (let i = 0; i < 120; i++) v({ jour: new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10) });
assert.equal(Object.keys(J).length, 90, '90 jours gardés');
assert.ok(!/1\.1\.1\.1|Mozilla/.test(JSON.stringify(J)), 'ni IP ni navigateur enregistrés');
console.log('visites : OK');
