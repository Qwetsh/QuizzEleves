# Recharge de noyau : la salle est peinte ÉTEINTE (lumières vertes retirées) ; chaque lumière (émetteur, cristal, arcs, canons, câbles, jauge, halo) est un calque additif.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('recharge')
miroir = lambda p: [(1440 - x, y) for x, y in p]                  # la machine est symétrique autour de x = 720
canon_h = [(222, 300), (275, 245), (305, 240), (315, 262), (345, 255), (365, 270), (365, 290), (385, 300), (450, 360), (468, 390), (465, 425), (430, 470), (403, 483), (380, 472), (352, 452), (285, 408), (275, 395), (245, 385), (225, 360), (210, 335), (212, 305)]
canon_b = [(222, 840), (245, 815), (248, 795), (275, 772), (290, 780), (300, 770), (385, 715), (400, 708), (425, 712), (445, 740), (465, 780), (468, 805), (460, 820), (440, 845), (360, 900), (330, 922), (295, 925), (270, 920), (240, 880), (228, 850)]
Mk = [a.detoure(p, marge=4, coeur=9) for p in (canon_h, miroir(canon_h), canon_b, miroir(canon_b))]

# — la salle éteinte —
f = a.im.astype(np.float32); R, G, B = f[..., 0], f[..., 1], f[..., 2]
vert = np.clip((G - 0.82 * B - 4) / 22, 0, 1); V = f.max(2); rouge = R > np.maximum(G, B) * 1.15
bleu = np.clip((B - G * 1.06) / 14, 0, 1)                          # planète, galaxie, étoiles : elles ne dépendent pas du noyau
G2 = np.minimum(G, 0.84 * B + 4); e = np.dstack([np.minimum(R, 0.5 * np.maximum(G2, B)) * (1 - bleu) + R * bleu, G2, B]); V2 = e.max(2); cap = np.where(V2 > 46, 46 + (V2 - 46) * 0.2, V2)
k = (cap / np.maximum(V2, 1)) * (1 - 0.64 * vert); k = k * (1 - bleu) + bleu; gr = e.mean(2, keepdims=True)
eteint = np.where(rouge[..., None], f, (e * 0.8 + gr * 0.2 * (1 - bleu[..., None]) + e * 0.2 * bleu[..., None]) * k[..., None])
eteint = np.clip(eteint, 0, 255).astype(np.uint8)

# — les lumières, morceau par morceau —
arc_h = [(452, 430), (500, 470), (545, 462), (566, 480), (600, 515), (652, 562), (652, 592), (560, 562), (500, 512), (448, 470)]
arc_b = [(452, 742), (485, 700), (565, 668), (572, 698), (505, 740), (455, 768)]
haut = [(648, 498), (680, 455), (762, 455), (794, 498), (794, 598), (648, 598)]; bas = [(648, 662), (794, 662), (794, 702), (755, 752), (690, 752), (648, 702)]
groupes = [('arc0', _poly(arc_h)), ('arc1', _poly(miroir(arc_h))), ('arc2', _poly(arc_b)), ('arc3', _poly(miroir(arc_b))), ('cristal', _poly(haut) | _poly(bas)),
           ('canon0', dilate(Mk[0], 4)), ('canon1', dilate(Mk[1], 4)), ('canon2', dilate(Mk[2], 4)), ('canon3', dilate(Mk[3], 4)),
           ('foudre', _poly([(694, 232), (746, 232), (775, 300), (770, 378), (670, 378), (665, 300)])), ('emetteur', _poly([(440, 90), (1000, 90), (1000, 190), (900, 250), (540, 250), (440, 190)])),
           ('cage', _poly([(590, 380), (850, 380), (920, 560), (920, 680), (850, 800), (590, 800), (520, 680), (520, 560)])), ('jauge', _poly([(655, 1040), (785, 1040), (785, 1078), (655, 1078)])),
           ('socle', _poly([(480, 800), (960, 800), (990, 960), (450, 960)])),
           ('cable0', _poly([(40, 0), (330, 0), (215, 75), (110, 230), (222, 290), (222, 345), (120, 320), (50, 200)])), ('cable1', _poly(miroir([(40, 0), (330, 0), (215, 75), (110, 230), (222, 290), (222, 345), (120, 320), (50, 200)]))),
           ('cable2', _poly([(20, 1080), (30, 950), (110, 870), (230, 835), (240, 905), (130, 940), (90, 1000), (150, 1080)])), ('cable3', _poly(miroir([(20, 1080), (30, 950), (110, 870), (230, 835), (240, 905), (130, 940), (90, 1000), (150, 1080)])))]
# éteints, le cristal et sa cage restent lisibles : verre terne, métal froid
gris = cv2.cvtColor(a.im, cv2.COLOR_RGB2GRAY).astype(np.float32); terne = np.clip(gris, 0, 190)[..., None] * np.array([0.22, 0.34, 0.36], np.float32)
q = np.maximum(cv2.GaussianBlur(_poly(haut) | _poly(bas), (0, 0), 1.2).astype(np.float32) / 255, 0.62 * cv2.GaussianBlur(ellipse(720, 592, 138, 222) | _poly([(530, 600), (620, 575), (820, 575), (910, 600), (905, 635), (800, 665), (640, 665), (535, 635)]), (0, 0), 4).astype(np.float32) / 255)[..., None]
eteint = np.clip(eteint * (1 - q) + np.maximum(eteint, terne) * q, 0, 255).astype(np.uint8)
# les éclairs peints disparaissent tout à fait de la salle éteinte
fil = np.bitwise_or.reduce([_poly(arc_h), _poly(miroir(arc_h)), _poly(arc_b), _poly(miroir(arc_b)), _poly([(694, 232), (746, 232), (775, 300), (770, 372), (670, 372), (665, 300)])]) & np.where(V > 92, 255, 0).astype(np.uint8)
eteint = cv2.inpaint(eteint, dilate(fil, 3), 4, cv2.INPAINT_TELEA)
ecart = np.abs(f - eteint).max(2, keepdims=True); doux = np.clip((ecart - 5) / 10, 0, 1)                       # les différences infimes ne valent pas leur poids
a.decor = np.clip(f + (eteint - f) * doux, 0, 255).astype(np.uint8); reste = np.full((HT, L), 1.0, np.float32); flous = {'arc0': 5, 'arc1': 5, 'arc2': 5, 'arc3': 5, 'cristal': 1, 'cage': 12, 'foudre': 7}
for nom, m in groupes:
    w = np.minimum(cv2.GaussianBlur(m, (0, 0), flous.get(nom, 3)).astype(np.float32) / 255, reste); reste -= w
    a.lumiere(nom, (w * 255).astype(np.uint8), flou=0)
a.lumiere('halo', (reste * 255).astype(np.uint8), flou=0)

a.decor = eteint.copy()
# — derrière les canons, qui reculent un peu en tirant —
a.boucher(np.bitwise_or.reduce(Mk), source=255 - dilate(np.bitwise_or.reduce(Mk), 6), marge=4, graine=4, echelles=(8, 4))
for i, m in enumerate(Mk): a.calque(f'fut{i}', m, source=eteint)
a.tourne(ellipse(278, 545, 150, 62, 28), flou=18)
a.zone(1, np.bitwise_or.reduce([_poly([(x - 26, y - 16), (x + 26, y - 16), (x + 26, y + 16), (x - 26, y + 16)]) for x, y in [(405, 20), (1035, 20), (565, 64), (875, 64), (345, 1020), (545, 1046), (893, 1046), (1095, 1020), (655, 986)]]), flou=5)
a.zone(2, _poly([(1180, 380), (1365, 330), (1365, 700), (1060, 700)]) | _poly([(110, 590), (240, 590), (240, 720), (110, 720)]), flou=5)
a.sauver(72)
if len(sys.argv) > 1: a.planche(sys.argv[1])
