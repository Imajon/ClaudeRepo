# Essai du moteur : 60 erreurs rattrapees par image, le compteur doit monter sans que la console redemarre (b13 : redemarre en moins de 20 s).
var n = 0
def g() raise 'oups', 'v' end
def maj(dt)
  for i: 1..60 try g() except .. n += 1 end end
end
def dessine() fond(0) texte(9, 9, str(n), 65535, 3) end
