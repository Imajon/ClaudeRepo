// Rend vues-personnage-v2.html en vues-personnage-v2.mp4 (1080x1920 TikTok, 30 i/s) : Chromium (Playwright) image par image + ffmpeg.
// Usage : node rendre-vues-v2.js [images_max]   (images_max : pour un essai court)
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const FPS=30, dir=fs.mkdtempSync(path.join(os.tmpdir(),'vues-'));
(async()=>{
  const b=await chromium.launch(), pg=await b.newPage({viewport:{width:1080,height:1920}});
  await pg.goto('file://'+path.join(__dirname,'vues-personnage-v2.html'));
  const dur=await pg.evaluate(()=>window.DUR), N=Math.min(Math.round(dur*FPS),+process.argv[2]||1e9);
  for(let i=0;i<N;i++){                       // une image PNG par instant t
    await pg.evaluate(t=>window.draw(t),i/FPS);
    await pg.screenshot({path:path.join(dir,'f'+String(i).padStart(4,'0')+'.png')});
    if(i%90==0)console.log(i+'/'+N);
  }
  await b.close();
  const out=path.join(__dirname,'vues-personnage-v2.mp4');
  execFileSync('ffmpeg',['-y','-framerate',String(FPS),'-i',path.join(dir,'f%04d.png'),'-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','medium','-movflags','+faststart',out],{stdio:'inherit'});
  fs.copyFileSync(path.join(dir,'f'+String(Math.min(N-1,Math.round(8.5*FPS))).padStart(4,'0')+'.png'),path.join(__dirname,'vues-personnage-v2-apercu.png'));
  fs.rmSync(dir,{recursive:true,force:true}); console.log('ok '+out);
})();
