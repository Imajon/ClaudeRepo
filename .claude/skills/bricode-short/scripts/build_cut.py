# Cut a long Bricode cartoon animation (base-2niveaux.html) into a 15 s silent subtitled short.
# To make a different cut, edit srcT() (output time -> source time), SUBS (subtitles) and the end card below.
# Build the 15 s cut from the existing 29 s cartoon animation (base-2niveaux.html).
# Strategy: keep the base scenes/trajectories untouched, remap output time -> source time, replace titles/table/end card.
import re, sys
BASE, OUT = sys.argv[1], sys.argv[2]            # usage: build_cut.py base.html out.html
src = open(BASE, encoding='utf-8').read()

def sub1(old, new, s):
    # Replace exactly one occurrence, fail loudly otherwise.
    assert s.count(old) == 1, (old, s.count(old))
    return s.replace(old, new)

s = src
s = sub1('const T=29,', 'const T=15,', s)                         # total duration
s = sub1('max="29"', 'max="15"', s)
s = sub1('function render(t){', 'function renderBase(t){', s)      # original renderer kept as-is
s = sub1('<g transform="translate(20 120)">', '<g id="gw" transform="translate(0 150) scale(1.08)">', s)  # bigger game window (9:16)
s = sub1('</style>', '#titles,#matrix,#end,#sig{display:none}\n</style>', s)  # hide base titles/table/end card

svg_add = '''
    <!-- Cut 15 s : accroche 1 -> 2, sous-titres, carte de fin -->
    <g id="hook" opacity="0" font-family="Space Grotesk,sans-serif" text-anchor="middle" font-weight="700">
      <rect x="0" y="150" width="540" height="475" fill="#0d1511" opacity=".55"/>
      <text id="h1" x="165" y="440" font-size="170" fill="#e8f3ec">1</text>
      <text id="ha" x="270" y="425" font-size="90" fill="#c99a3c">&#8594;</text>
      <text id="h2" x="375" y="440" font-size="170" fill="#7dffb0">2</text>
      <text x="270" y="520" font-size="30" fill="#93ab9b" letter-spacing="6">SAUTS</text>
    </g>
    <g id="sub" opacity="0" font-family="Space Grotesk,sans-serif" text-anchor="middle" font-weight="700">
      <text id="s1" x="270" y="770" font-size="46" fill="#e8f3ec"></text>
      <text id="s2" x="270" y="826" font-size="36" fill="#c99a3c"></text>
    </g>
    <g id="end2" opacity="0" font-family="Space Grotesk,sans-serif" text-anchor="middle" font-weight="700">
      <rect width="540" height="960" fill="#0d1511"/>
      <text x="270" y="190" font-family="JetBrains Mono,monospace" font-size="18" font-weight="800" fill="#c99a3c" letter-spacing="5">BRICODE</text>
      <text id="e2a" x="270" y="300" font-size="52" fill="#e8f3ec">Un r&#233;glage.</text>
      <text id="e2b" x="270" y="372" font-size="52" fill="#e8f3ec">Un jeu.</text>
      <text id="e2c" x="270" y="444" font-size="52" fill="#c99a3c">Un code.</text>
      <g id="e2d"><rect x="90" y="520" width="360" height="110" rx="20" fill="#101a14" stroke="#c99a3c" stroke-width="4"/>
        <text x="270" y="595" font-family="JetBrains Mono,monospace" font-size="62" font-weight="800" fill="#7dffb0" letter-spacing="6">K7P2QX</text></g>
      <text id="e2e" x="270" y="700" font-size="24" font-weight="500" fill="#e8f3ec">R&#233;cup&#232;re ce jeu, change UNE chose,</text>
      <text id="e2f" x="270" y="734" font-size="24" font-weight="500" fill="#e8f3ec">partage le tien.</text>
    </g>
  </svg>'''
s = sub1('  </svg>', svg_add, s)

js_add = r'''/* ---------- Cut 15 s : temps de sortie u -> temps source ---------- */
const CUTS=[2,6,9,12];
const SUBS=[[0,2,'Un seul chiffre','change.'],[2,6,'1 saut :','chaque saut est un pari.'],
            [6,9,'2 sauts :','trop facile.'],[9,12,'Alors le niveau','change aussi.']];
function srcT(u){                                   // source = animation de 29 s
  if(u<2) return .5;                                // accroche : niveau A à l'arrêt
  if(u<6) return .5+(u-2);                          // A, 1 saut : le pari
  if(u<9) return 7.1+(u-6)*3.4/3;                   // A, 2 sauts : trop facile
  if(u<12) return 17.0+(u-9)*1.1;                   // B, 2 sauts : on rebondit
  return 20.3;
}
function render(u){
  renderBase(srcT(u));
  const end=u>=12, f=(a,b)=>ease(seg(u,a,b));
  $('gw').setAttribute('display',end?'none':'');
  // fondu-éclair aux coupures
  let wp=0; CUTS.forEach(c=>{wp=Math.max(wp,clamp(1-Math.abs(u-c)/.12))}); $('wipe').setAttribute('opacity',wp);
  // accroche 1 -> 2
  const hk=u<2?Math.min(f(.1,.35),1-f(1.8,2)):0; $('hook').setAttribute('opacity',hk);
  $('h1').setAttribute('opacity',1-.6*f(.7,.9)); $('ha').setAttribute('opacity',f(.45,.7));
  const pop=1+.35*Math.sin(Math.PI*seg(u,.9,1.2)), p2=f(.9,1.0);
  $('h2').setAttribute('opacity',p2); $('h2').setAttribute('transform',`translate(375 360) scale(${pop}) translate(-375 -360)`);
  // sous-titres
  let so=0, l1='', l2=''; SUBS.forEach(x=>{if(u>=x[0]&&u<x[1]){so=Math.min(f(x[0]+.1,x[0]+.4),1-f(x[1]-.3,x[1]-.05));l1=x[2];l2=x[3]}});
  $('s1').textContent=l1; $('s2').textContent=l2; $('sub').setAttribute('opacity',so);
  // carte de fin (stand-in des 3 s de vraie console)
  $('end2').setAttribute('opacity',end?1:0);
  [['e2a',12.2],['e2b',12.6],['e2c',13.0],['e2d',13.5],['e2e',14.0],['e2f',14.0]].forEach(([id,a])=>{
    const q=f(a,a+.35); $(id).setAttribute('opacity',q); $(id).setAttribute('transform',`translate(0 ${((1-q)*14).toFixed(1)})`)});
}

/* ---------- Lecture ---------- */'''
s = sub1('/* ---------- Lecture ---------- */', js_add, s)
s = sub1('<title>', '<title>', s) if '<title>' in s else s
open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s))
