// Rend bricode-animation.html (SVG seul, fond blanc, 1920x1080, 30 i/s, 34,6 s) en bricode-process-blanc-sans-texte[-en].mp4
// puis les copie en images/accueil-process[-en].mp4. Chrome headless image par image + ffmpeg.
// Usage : node rendre-process.js [fr|en|fr en]   (défaut : les deux)
const {execFile,execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const CHROME='C:/Program Files/Google/Chrome/Application/chrome.exe',FPS=30,N=Math.round(34.6*FPS),W=8;
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'process-'));
const css=`<style>body{margin:0;padding:0;background:#fff}main{max-width:none;margin:0;display:block}main>*:not(.stage){display:none}
.stage{border:0;border-radius:0;background:#fff;overflow:hidden;width:1920px;height:1080px}svg{width:1920px;min-width:0;height:1080px;display:block}#glow{display:none}#win>rect:first-child{stroke:#c3cfc8;stroke-width:1.2}</style>`;
let h=fs.readFileSync(path.join(__dirname,'bricode-animation.html'),'utf8').replace('<main>',css+'<main>').replace('viewBox="0 0 800 450"','viewBox="-5 -4.6 800 450"');
if(h.split('requestAnimationFrame(tick);').length!==2)throw new Error('requestAnimationFrame(tick) introuvable');
h=h.replace('requestAnimationFrame(tick);',"{play=false;t=+new URLSearchParams(location.search).get('t');sync();}");   // l'image à rendre vient de ?t=
const page=path.join(tmp,'rend.html');fs.writeFileSync(page,h);
const url='file:///'+page.split(path.sep).join('/');
const langs=process.argv.slice(2).length?process.argv.slice(2):['fr','en'];
function frames(lang){const dir=path.join(tmp,lang);fs.mkdirSync(dir);let next=0,done=0;
  const worker=w=>new Promise(res=>{(function go(){const i=next++;if(i>=N)return res();
    execFile(CHROME,['--headless=new','--disable-gpu','--hide-scrollbars','--window-size=1920,1080','--virtual-time-budget=2000','--user-data-dir='+path.join(tmp,'p'+w),
      '--screenshot='+path.join(dir,'f'+String(i).padStart(4,'0')+'.png'),url+'?lang='+lang+'&t='+(i/FPS).toFixed(4)],{timeout:60000},()=>{if(++done%100==0)console.log(lang+' '+done+'/'+N);go();});})();});
  return Promise.all(Array.from({length:W},(_,w)=>worker(w))).then(()=>dir);}
(async()=>{for(const lang of langs){const dir=await frames(lang),sfx=lang=='en'?'-en':'',out=path.join(__dirname,'bricode-process-blanc-sans-texte'+sfx+'.mp4');
  execFileSync('ffmpeg',['-y','-framerate',String(FPS),'-i',path.join(dir,'f%04d.png'),'-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-preset','slow','-movflags','+faststart',out],{stdio:'inherit'});
  fs.copyFileSync(out,path.join(__dirname,'images','accueil-process'+sfx+'.mp4'));console.log('ok '+out);}
 fs.rmSync(tmp,{recursive:true,force:true});})();
