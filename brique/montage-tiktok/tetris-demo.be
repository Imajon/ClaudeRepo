# Tetris pour la video (episode 2) : derive de systemes/jeu-tetris.be, joue par un pilote automatique.
# Les lignes commencant par @nom ne sont gardees que si la personnalisation "nom" est active (@!nom : seulement si inactive), voir episode2-tetris.py
var W = 10 var H = 20 var S = 11 var BX = 100 var BY = 10
var BASE = [[0, 1, 1, 1, 2, 1, 3, 1], [0, 0, 1, 0, 0, 1, 1, 1], [1, 0, 0, 1, 1, 1, 2, 1], [1, 0, 2, 0, 0, 1, 1, 1], [0, 0, 1, 0, 1, 1, 2, 1], [0, 0, 0, 1, 1, 1, 2, 1], [2, 0, 0, 1, 1, 1, 2, 1]]
var NB = [4, 2, 3, 3, 3, 3, 3]
var NP = 7
@pieces BASE.push([0, 0, 0, 0, 0, 0, 0, 0]) BASE.push([0, 0, 0, 1, 1, 1, 1, 1]) NB.push(1) NB.push(2) NP = 9
var PTSL = [0, 100, 300, 500, 800]
var SH = []
var GRI = []
var pc = 0 var pr = 0 var qx = 3 var qy = 0 var nx = 0 var tg = 0.0
var pts = 0 var lignes = 0 var fin = false var tm = 0.0 var ldir = 0 var rep = 0.0 var ph = 0.0
var PAL = [] var FOND = 0 var BL = 0 var GR = 0 var BORD = 0 var NOIR = 0
var NR = 4 var ROTMAX = 99 var rc = 0 var bk = -1 var ex = 0 var ey = 0 var et = 0.0 var bn = 0.0
var ia_dir = 0 var ia_rot = false var ia_drop = false var ia_new = true var ia_k = 0 var ia_r = 0 var ia_x = 3 var ia_best = -99999.0 var ia_ok = false var ia_t = 0.0
var HT = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
var ST = []
@rot NR = 2 ROTMAX = 1
@espace ST = __ETOILES__

def libre(p, r, x, y)
  var c = SH[p * 4 + r] var k = 0
  while k < 4
    var cx = x + c[2 * k] var cy = y + c[2 * k + 1]
    if cx < 0 || cx >= W || cy >= H return false end
    if cy >= 0 && GRI[cy * W + cx] != 0 return false end
    k += 1
  end
  return true
end

def nouveau()
  pc = nx nx = hasard(0, NP - 1) pr = 0 qx = 3 qy = 0 tg = 0.0 rc = 0 bk = -1 ia_new = true
@bombes  if hasard(0, 2) == 0 bk = hasard(0, 3) end
  if !libre(pc, pr, qx, qy) fin = true tm = 0.0 son(150, 300) end
end

def boum(cx, cy)                                     # la bombe efface le carre de 3 x 3 autour d'elle, le reste retombe
  ex = cx ey = cy et = 0.35
  var y = cy - 1
  while y <= cy + 1
    var x = cx - 1
    while x <= cx + 1
      if x >= 0 && x < W && y >= 0 && y < H
        if GRI[y * W + x] != 0 pts += 20 GRI[y * W + x] = 0 end
      end
      x += 1
    end
    y += 1
  end
  var x2 = 0
  while x2 < W
    var w = H - 1 var r = H - 1
    while r >= 0
      var v = GRI[r * W + x2]
      if v != 0
        GRI[w * W + x2] = v
        if w != r GRI[r * W + x2] = 0 end
        w -= 1
      end
      r -= 1
    end
    x2 += 1
  end
  son(100, 200)
end

def fige()
  var c = SH[pc * 4 + pr] var k = 0
  while k < 4
    var yy = qy + c[2 * k + 1]
    if yy >= 0 GRI[yy * W + qx + c[2 * k]] = pc + 1 end
    k += 1
  end
@bombes  if bk >= 0 boum(qx + c[2 * bk], qy + c[2 * bk + 1]) end
  var n = 0 var nb = 0 var y = H - 1
  while y >= 0
    var plein = true var x = 0
    while x < W
      if GRI[y * W + x] == 0 plein = false break end
      x += 1
    end
    if plein
      n += 1
@bande      if y >= 17 && y <= 18 nb += 1 end
      var r = y
      while r > 0
        var x2 = 0
        while x2 < W GRI[r * W + x2] = GRI[(r - 1) * W + x2] x2 += 1 end
        r -= 1
      end
      var x3 = 0
      while x3 < W GRI[x3] = 0 x3 += 1 end
    else y -= 1 end
  end
  if n > 0
    pts += PTSL[n] lignes += n
@bande    if nb > 0 pts += nb * 200 bn = 1.5 end
    score(pts) son(n == 4 ? 1320 : 880, 120)
  else son(220, 30) end
end

def reset()                                          # une partie deja commencee : des colonnes de hauteurs variees, un creux au milieu
  var i = 0
  while i < W * H GRI[i] = 0 i += 1 end
  pts = 0 lignes = 0 fin = false ldir = 0 rep = 0.0 ph = 0.0
  var x = 0
  while x < W
    var h = hasard(2, 5)
    if x == 4 || x == 5 h = hasard(0, 1) end
    var y = H - h
    while y < H GRI[y * W + x] = hasard(1, 7) y += 1 end
    x += 1
  end
  nx = hasard(0, NP - 1)
  nouveau()
  score(0)
end

def debut()
  var p = 0
  while p < NP
    var c = BASE[p] var r = 0
    while r < 4
      SH.push(c)
      var d = [0, 0, 0, 0, 0, 0, 0, 0] var k = 0
      while k < 4 d[2 * k] = NB[p] - 1 - c[2 * k + 1] d[2 * k + 1] = c[2 * k] k += 1 end
      c = d r += 1
    end
    p += 1
  end
  var i = 0
  while i < W * H GRI.push(0) i += 1 end
  PAL = [rgb(60, 210, 230), rgb(250, 220, 60), rgb(180, 90, 220), rgb(80, 200, 90), rgb(230, 70, 70), rgb(70, 110, 230), rgb(250, 150, 50), rgb(200, 200, 200), rgb(240, 160, 200)]
  FOND = rgb(18, 20, 36) BL = rgb(240, 244, 255) GR = rgb(120, 130, 160) BORD = rgb(70, 80, 120) NOIR = rgb(8, 10, 20)
@espace  FOND = rgb(10, 6, 38) BORD = rgb(140, 80, 210) NOIR = rgb(4, 3, 20)
  reset()
end

def bouger(d)
  if libre(pc, pr, qx + d, qy) qx += d son(330, 10) end
end

def tourner()
  if rc >= ROTMAX return end
  var r = (pr + 1) % 4
  var dx = [0, -1, 1, -2, 2] var k = 0
  while k < 5
    if libre(pc, r, qx + dx[k], qy) pr = r qx += dx[k] rc += 1 son(520, 15) return end
    k += 1
  end
end

def ia_eval(r, x)                                    # note d'une pose (rotation r, colonne x) : bas, plein, sans trou, plat
  if !libre(pc, r, x, 0) return -99999.0 end
  var y = 0
  while libre(pc, r, x, y + 1) y += 1 end
  var c = SH[pc * 4 + r] var k = 0
  while k < 4 GRI[(y + c[2 * k + 1]) * W + x + c[2 * k]] = 99 k += 1 end
  var lg = 0 var ho = 0 var ah = 0 var bu = 0
  var yy = 0
  while yy < H
    var n = 0 var xx = 0
    while xx < W
      if GRI[yy * W + xx] != 0 n += 1 end
      xx += 1
    end
    if n == W lg += 1 end
    yy += 1
  end
  var x2 = 0
  while x2 < W
    var top = H var y2 = 0
    while y2 < H
      if GRI[y2 * W + x2] != 0
        if top == H top = y2 end
      elif top < H ho += 1 end
      y2 += 1
    end
    HT[x2] = H - top ah += H - top
    if x2 > 0
      var d = HT[x2] - HT[x2 - 1]
      if d < 0 d = -d end
      bu += d
    end
    x2 += 1
  end
  k = 0
  while k < 4 GRI[(y + c[2 * k + 1]) * W + x + c[2 * k]] = 0 k += 1 end
  return -0.51 * ah + 0.76 * lg - 0.36 * ho - 0.18 * bu
end

def ia(dt)                                           # le pilote : choisit la meilleure pose puis appuie sur les boutons un par un
  ia_dir = 0 ia_rot = false
  if ia_new
    ia_new = false ia_k = 0 ia_best = -99999.0 ia_r = 0 ia_x = qx ia_ok = false ia_drop = false ia_t = 0.0
  end
  if !ia_ok
    var n = 0 var tot = NR * (W + 4)
    while n < 8 && ia_k < tot
      var s = ia_eval(ia_k / (W + 4), ia_k % (W + 4) - 3)
      if s > ia_best ia_best = s ia_r = ia_k / (W + 4) ia_x = ia_k % (W + 4) - 3 end
      ia_k += 1 n += 1
    end
    if ia_k >= tot ia_ok = true end
    return
  end
  ia_t += dt
  if ia_t < 0.05 return end
  ia_t = 0.0
  if pr != ia_r ia_rot = true
  elif qx < ia_x ia_dir = 1
  elif qx > ia_x ia_dir = -1
  else ia_drop = true end
end

def maj(dt)
  if et > 0 et -= dt end
  if bn > 0 bn -= dt end
  if fin
    tm += dt
    if tm > 0.7 reset() end
    return
  end
  ia(dt)
  var dir = ia_dir
  if dir != 0
    if dir != ldir bouger(dir) rep = 0.22
    else
      rep -= dt
      if rep <= 0 bouger(dir) rep = 0.07 end
    end
  end
  ldir = dir
  if ia_rot tourner() end
  if ia_drop ph = 1.0 else ph = 0.0 end
  var iv = 0.22
  if ph > 0.2 iv = 0.012 end
  tg += dt
  if tg >= iv
    tg = 0.0
    if libre(pc, pr, qx, qy + 1) qy += 1 else fige() nouveau() end
  end
end

def bombe(x, y)
  disque(x + 5, y + 6, 4, rgb(10, 10, 14)) disque(x + 4, y + 5, 1, rgb(200, 200, 210))
  rect(x + 5, y, 1, 3, rgb(160, 120, 60)) rect(x + 4, y - 1, 3, 2, rgb(255, 190, 40))
end

def dessine()
  fond(FOND)
@espace  var i = 0
@espace  while i < ST.size() rect(ST[i], ST[i + 1], 1, 1, ST[i + 2] == 0 ? GR : BL) i += 3 end
@espace  disque(285, 200, 20, rgb(220, 110, 60)) disque(279, 194, 7, rgb(245, 165, 100)) ligne(262, 208, 308, 192, rgb(255, 220, 160))
  rect(BX - 3, BY - 3, W * S + 5, H * S + 5, BORD) rect(BX, BY, W * S - 1, H * S - 1, NOIR)
@bande  rect(BX, BY + 17 * S, W * S - 1, 2 * S - 1, rgb(78, 60, 6))
@bande  texte(BX - 28, BY + 17 * S + 6, "x3", rgb(255, 210, 60), 2)
  var y = 0
  while y < H
    var x = 0
    while x < W
      var v = GRI[y * W + x]
@skin      if v > 0 image(v, BX + x * S, BY + y * S, 0, 1) end
@!skin      if v > 0 rect(BX + x * S, BY + y * S, S - 1, S - 1, PAL[v - 1]) end
      x += 1
    end
    y += 1
  end
  var c = SH[pc * 4 + pr] var k = 0
  while k < 4
@skin    image(pc + 1, BX + (qx + c[2 * k]) * S, BY + (qy + c[2 * k + 1]) * S, 0, 1)
@!skin    rect(BX + (qx + c[2 * k]) * S, BY + (qy + c[2 * k + 1]) * S, S - 1, S - 1, PAL[pc])
@bombes    if k == bk bombe(BX + (qx + c[2 * k]) * S, BY + (qy + c[2 * k + 1]) * S) end
    k += 1
  end
@bombes  if et > 0 disque(BX + ex * S + 5, BY + ey * S + 5, int((0.35 - et) * 90) + 6, rgb(255, 170, 40)) disque(BX + ex * S + 5, BY + ey * S + 5, int((0.35 - et) * 50) + 3, rgb(255, 240, 160)) end
  texte(8, 14, "SCORE", GR, 1) texte(8, 26, str(pts), BL, 2)
  texte(8, 56, "LIGNES", GR, 1) texte(8, 68, str(lignes), BL, 2)
@rot  texte(8, 98, "ROTATIONS", GR, 1) texte(8, 110, str(ROTMAX - rc), BL, 2)
@bande  if bn > 0 texte(8, 150, "BONUS", rgb(255, 210, 60), 2) texte(8, 168, "x3 !", rgb(255, 210, 60), 2) end
  texte(226, 14, "SUIVANT", GR, 1)
  var n = SH[nx * 4] k = 0
  while k < 4
@skin    image(nx + 1, 236 + n[2 * k] * S, 34 + n[2 * k + 1] * S, 0, 1)
@!skin    rect(236 + n[2 * k] * S, 34 + n[2 * k + 1] * S, S - 1, S - 1, PAL[nx])
    k += 1
  end
  if fin
    rect(BX, 80, W * S - 1, 70, NOIR)
    texte(BX + 20, 90, "PERDU", rgb(240, 80, 80), 3)
  end
end
