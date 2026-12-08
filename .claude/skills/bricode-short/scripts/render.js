// Render an HTML animation frame by frame to a silent 1080x1920 mp4.
// Usage: node render.js <file.html> <seconds> <out.mp4> [fps=30]
// The page must expose window.setT(t) and support ?capture (see assets/base-2niveaux.html).
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
(async () => {
  const [, , html, secs, out, fpsArg] = process.argv;
  const fps = +fpsArg || 30, n = Math.round(+secs * fps);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bricode-frames-'));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 }); // 540x960 @2x = 1080x1920
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.goto('file://' + path.resolve(html) + '?capture');
  for (let i = 0; i < n; i++) {
    await p.evaluate(v => window.setT(v), i / fps);
    await p.screenshot({ path: path.join(dir, `f${String(i).padStart(4, '0')}.png`) });
  }
  await b.close();
  // -an: no audio track (the brief asks for silent videos)
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(dir, 'f%04d.png'),
    '-an', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  fs.rmSync(dir, { recursive: true });
  console.log('done', n, 'frames ->', out);
})();
