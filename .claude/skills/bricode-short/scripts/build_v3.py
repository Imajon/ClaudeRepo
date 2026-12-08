# Cut v3 (15 s): hook with 3 heroes, 1 jump, 2 jumps (cave from base), wall-jump shaft (new world), end card.
# Usage: build_v3.py base-2niveaux.html out.html
import sys
BASE, OUT = sys.argv[1], sys.argv[2]
s = open(BASE, encoding='utf-8').read()

def sub1(old, new):
    # Replace exactly one occurrence, fail loudly otherwise.
    global s
    assert s.count(old) == 1, (old, s.count(old))
    s = s.replace(old, new)

sub1('const T=29,', 'const T=15,')
sub1('max="29"', 'max="15"')
sub1('function render(t){', 'function renderBase(t){')                       # original renderer kept for the cave scenes
sub1('<g transform="translate(20 120)">', '<g id="gw" transform="translate(0 150) scale(1.08)">')
sub1('<g id="chip"><rect x="12"', '<g id="chip"><rect id="chipr" x="12"')
sub1('</style>', '#titles,#matrix,#end,#sig{display:none}\n</style>')
# New world C (wall-jump shaft), under the wipe so cuts still flash.
sub1('<rect id="wipe"', '<g id="wC"><rect width="500" height="440" fill="url(#gA)"/><g id="bgC"></g><g id="fgC"></g></g>\n        <rect id="wipe"')

sub1('  </svg>', '''
    <g id="hook" font-family="Space Grotesk,sans-serif" text-anchor="middle" font-weight="700"></g>
    <g id="sub" opacity="0" font-family="Space Grotesk,sans-serif" text-anchor="middle" font-weight="700">
      <text id="s1" x="270" y="770" font-size="46" fill="#e8f3ec"></text>
      <text id="s2" x="270" y="826" font-size="36" fill="#c99a3c"></text>
      <text id="s3" x="270" y="870" font-size="36" fill="#c99a3c"></text>
    </g>
    <g id="end2" opacity="0" font-family="Space Grotesk,sans-serif" text-anchor="middle" font-weight="700">
      <rect width="540" height="960" fill="#0d1511"/>
      <text x="270" y="190" font-family="JetBrains Mono,monospace" font-size="18" font-weight="800" fill="#c99a3c" letter-spacing="5">BRICODE</text>
      <text id="e2a" x="270" y="320" font-size="44" fill="#e8f3ec">Il choisit la r&#232;gle.</text>
      <text id="e2b" x="270" y="388" font-size="44" fill="#c99a3c">Le niveau suit.</text>
      <g id="e2d"><rect x="90" y="500" width="360" height="110" rx="20" fill="#101a14" stroke="#c99a3c" stroke-width="4"/>
        <text x="270" y="575" font-family="JetBrains Mono,monospace" font-size="62" font-weight="800" fill="#7dffb0" letter-spacing="6">K7P2QX</text></g>
      <text id="e2e" x="270" y="690" font-size="24" font-weight="500" fill="#e8f3ec">R&#233;cup&#232;re ce jeu, change UNE chose,</text>
      <text id="e2f" x="270" y="724" font-size="24" font-weight="500" fill="#e8f3ec">partage le tien.</text>
    </g>
  </svg>''')

js = r'''/* ---------- Monde C : puits à sauts muraux ---------- */
const WC_H=880, FLOORY=800, LX=190, RX=310, TOPY=230;
let bgC='', fgC='';
for(let i=0;i<26;i++){const x=(i*97)%500,y=(i*173)%880,r=8+(i*13)%22;bgC+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#1f1542" opacity=".55"/>`}
fgC+=`<path d="M-60 ${FLOORY} H560 V920 H-60Z" fill="#4b3f80" stroke="${OL}" stroke-width="3.5"/><rect x="-60" y="${FLOORY}" width="620" height="9" fill="#8b7bd0"/>`;
fgC+=`<path d="M-60 120 H${LX} V${FLOORY} H-60Z" fill="#4b3f80" stroke="${OL}" stroke-width="3.5"/><rect x="${LX-8}" y="120" width="8" height="${FLOORY-120}" fill="#8b7bd0"/>`;
fgC+=`<path d="M${RX} ${TOPY} H560 V${FLOORY} H${RX}Z" fill="#4b3f80" stroke="${OL}" stroke-width="3.5"/><rect x="${RX}" y="${TOPY}" width="250" height="9" fill="#8b7bd0"/><rect x="${RX}" y="${TOPY}" width="8" height="${FLOORY-TOPY}" fill="#8b7bd0"/>`;
for(let y=190;y<FLOORY;y+=70){fgC+=`<line x1="-60" y1="${y}" x2="${LX-10}" y2="${y}" stroke="#3b3166" stroke-width="3" opacity=".7"/><line x1="${RX+12}" y1="${Math.max(y,TOPY+40)}" x2="560" y2="${Math.max(y,TOPY+40)}" stroke="#3b3166" stroke-width="3" opacity=".7"/>`}
fgC+=`<line x1="445" y1="${TOPY}" x2="445" y2="${TOPY-60}" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><path class="flag" d="M445 ${TOPY-60} l34 12 l-34 12Z" fill="#ff6b4a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`;
const CT=[.95,1.45,1.95,2.45];                                  // étoiles au sommet de chaque saut d'un mur à l'autre
fgC+=CT.map(()=>`<g class="st">${star(1.3)}</g>`).join('');
fgC+=HERO+RINGS+PARTS;
$('bgC').innerHTML=bgC; $('fgC').innerHTML=fgC;
const CL=207, CR=293;                                           // centre du héros collé au mur gauche / droit
const CLING=(a,b,x,y)=>WALK(a,b,x,y,x,y+10);
const C={start:{x:250,y:FLOORY},end:3.35,segs:[
  JUMP(.2,.65,250,FLOORY,CL,700,70), CLING(.65,.75,CL,700),
  JUMP(.75,1.15,CL,710,CR,600,60), CLING(1.15,1.25,CR,600),
  JUMP(1.25,1.65,CR,610,CL,500,60), CLING(1.65,1.75,CL,500),
  JUMP(1.75,2.15,CL,510,CR,400,60), CLING(2.15,2.25,CR,400),
  JUMP(2.25,2.65,CR,410,CL,300,60), CLING(2.65,2.75,CL,300),
  JUMP(2.75,3.35,CL,310,420,TOPY,110), WALK(3.35,3.65,420,TOPY,445,TOPY)]};
const STARSC=CT.map(t=>Object.assign({t},pos(C,t)));
const WCE={g:$('wC'),bg:$('bgC'),fg:$('fgC')};
{const q=x=>WCE.fg.querySelector(x), qa=x=>[...WCE.fg.querySelectorAll(x)];
 Object.assign(WCE,{hero:q('.hero'),hs:q('.hs'),pl:q('.pl'),pr:q('.pr'),rings:qa('.ring'),parts:qa('.pt'),stars:qa('.st'),flag:q('.flag')})}
function renderWall(tl){
  const p=heroDraw(WCE,C,tl,0), camY=clamp(p.y-250,0,WC_H-440);
  WCE.fg.setAttribute('transform',`translate(0 ${(-camY).toFixed(1)})`);
  WCE.bg.setAttribute('transform',`translate(0 ${(-camY*.4).toFixed(1)})`);
  WCE.stars.forEach((g,i)=>{const st=STARSC[i];
    g.setAttribute('transform',`translate(${st.x} ${(st.y-30+3*Math.sin(tl*4+i)).toFixed(1)}) rotate(${(tl*60+i*40)%360})`);
    g.setAttribute('opacity',tl>=st.t?0:1)});
  WCE.flag.setAttribute('fill',tl>=C.end?'#7dffb0':'#ff6b4a');
  fx(WCE,C,tl,445,TOPY-30);
}

/* ---------- Accroche : 3 héros, 3 sauts ---------- */
const HC=[95,270,445], HY=520, HS=1.3;
{let h=`<rect x="0" y="150" width="540" height="475" fill="#150e2b"/>`;
 HC.forEach((cx,i)=>{
   h+=`<rect x="${cx-62}" y="${HY}" width="124" height="26" rx="9" fill="#6d5fa8" stroke="${OL}" stroke-width="3.5"/>`;
   if(i===2) h+=`<rect x="${cx-67}" y="330" width="14" height="${HY-330}" rx="4" fill="#4b3f80" stroke="${OL}" stroke-width="3"/><rect x="${cx+53}" y="330" width="14" height="${HY-330}" rx="4" fill="#4b3f80" stroke="${OL}" stroke-width="3"/>`;
   h+=`<g id="hk${i}">${HERO}</g>`;
   h+=`<text x="${cx}" y="590" font-family="JetBrains Mono,monospace" font-size="15" font-weight="800" fill="#c99a3c" letter-spacing="1.5">${['1 SAUT','2 SAUTS','SAUT MURAL'][i]}</text>`});
 $('hook').innerHTML=h}
function hookPose(u){                                           // hauteur (px, vers le haut) de chaque héros, boucle de 1,4 s
  const s=(u%1.4)/1.4, out=[];
  out.push([HC[0], s<.7?95*Math.sin(Math.PI*s/.7):0]);                                                   // 1 saut
  const u2=(s-.3)/.5; out.push([HC[1], s<.3?70*Math.sin(Math.PI/2*s/.3):s<.8?70*(1-u2*u2)+60*Math.sin(Math.PI*u2):0]);   // 2 sauts
  const u3=s/.8, v=(s-.8)/.2; out.push(s<.8?[HC[2]-31*Math.cos(3*Math.PI*u3),130*u3]:[HC[2]+31,130*(1-v)*(1-v)]);        // saut mural
  return out;
}

/* ---------- Cut 15 s ---------- */
const CUTS=[2,5,8];
const SUBS=[[0,2,['Quel saut choisirait','votre enfant ?']],[2,5,['1 saut :','chaque saut est un pari.']],
            [5,8,['2 sauts :','on se rattrape.']],[8,12,['Saut mural :','les murs deviennent','des escaliers.']]];
function render(u){
  const hk=u<2, wall=u>=8&&u<12, end=u>=12, f=(a,b)=>ease(seg(u,a,b));
  $('gw').setAttribute('display',(hk||end)?'none':'');
  $('hook').setAttribute('display',hk?'':'none');
  WCE.g.setAttribute('display',wall?'':'none');
  if(hk){ hookPose(u).forEach(([x,y],i)=>$('hk'+i).setAttribute('transform',`translate(${x.toFixed(1)} ${(HY-y).toFixed(1)}) scale(${HS})`)) }
  else if(wall){ WA.g.setAttribute('display','none'); WB.g.setAttribute('display','none'); renderWall(u-8) }
  else renderBase(u<5?.5+(u-2):7.1+(u-5));
  // fondu-éclair aux coupures + pastille de règle
  let wp=0; CUTS.forEach(c=>{wp=Math.max(wp,clamp(1-Math.abs(u-c)/.12))}); $('wipe').setAttribute('opacity',wp);
  if(wall){$('chipt').textContent='SAUT MURAL'; $('chipr').setAttribute('width',140); $('chipt').setAttribute('x',82)}
  else {$('chipr').setAttribute('width',104); $('chipt').setAttribute('x',64)}
  // sous-titres
  let so=0, L=['','','']; SUBS.forEach(x=>{if(u>=x[0]&&u<x[1]){so=Math.min(f(x[0]+.1,x[0]+.4),1-f(x[1]-.3,x[1]-.05));L=[x[2][0]||'',x[2][1]||'',x[2][2]||'']}});
  ['s1','s2','s3'].forEach((id,i)=>$(id).textContent=L[i]); $('sub').setAttribute('opacity',so);
  // carte de fin (remplace 3 s de vraie console)
  $('end2').setAttribute('opacity',end?1:0);
  [['e2a',12.2],['e2b',12.7],['e2d',13.3],['e2e',13.9],['e2f',13.9]].forEach(([id,a])=>{
    const q=f(a,a+.35); $(id).setAttribute('opacity',q); $(id).setAttribute('transform',`translate(0 ${((1-q)*14).toFixed(1)})`)});
}

/* ---------- Lecture ---------- */'''
sub1('/* ---------- Lecture ---------- */', js)
open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s))
