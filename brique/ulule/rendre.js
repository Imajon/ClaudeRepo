// Rend plaque-seule.html en PNG (3000x2000, soit 1500x1000 en double definition).
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const nav = await chromium.launch();
  const page = await nav.newPage({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 2 });
  await page.goto('file://' + path.join(__dirname, 'plaque-seule.html'), { waitUntil: 'load' });
  await page.screenshot({ path: path.join(__dirname, 'plaque-seule-v1.png') });
  await nav.close();
})();
