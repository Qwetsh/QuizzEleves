# Trois capsules : chaque capsule (allumée + version éteinte), son « ? » et son jet porteur ; astéroïdes ; socles et voyants en zones.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('troisCoffres')
forme = [(325, 249), (375, 249), (405, 262), (411, 277), (440, 283), (462, 302), (485, 317), (493, 340), (498, 349), (498, 402), (492, 425), (492, 568), (498, 583), (498, 650), (492, 675), (477, 700), (463, 713), (447, 718), (441, 735), (418, 745), (395, 748),
         (305, 748), (275, 738), (262, 718), (240, 712), (225, 695), (212, 675), (204, 650), (204, 583), (211, 568), (211, 425), (204, 402), (204, 349), (212, 332), (227, 315), (241, 300), (262, 285), (293, 272), (298, 262)]
DX = [0, 368.5, 737]
plateforme = _poly([(60, 935), (78, 890), (110, 878), (250, 838), (330, 820), (480, 804), (960, 804), (1110, 820), (1230, 843), (1345, 878), (1375, 910), (1375, 1080), (60, 1080)])
planete = ellipse(1290, 190, 138, 142); galaxie = ellipse(190, 143, 175, 95, -30)
nuages = _poly([(800, 290), (790, 230), (900, 90), (1000, 0), (1440, 0), (1440, 400), (1200, 330), (900, 290)]) | _poly([(0, 290), (120, 400), (230, 560), (230, 900), (0, 900)]) | _poly([(1440, 400), (1290, 520), (1230, 620), (1230, 900), (1440, 900)])  # volutes : copiées, elles se répéteraient
M, Q = [], []
im0 = a.im.copy(); sansQ = a.im.copy()
for d in DX:
    M.append(a.detoure([(x + d, y) for x, y in forme], marge=5, coeur=10))
    z = _poly([(300 + d, 432), (402 + d, 432), (402 + d, 580), (300 + d, 580)]); g = im0.max(2)
    q = z & np.where(g > 135, 255, 0).astype(np.uint8); q = cv2.morphologyEx(cv2.morphologyEx(q, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); Q.append(q)
    vitre = _poly([(282 + d, 400), (418 + d, 400), (424 + d, 420), (424 + d, 590), (400 + d, 608), (300 + d, 608), (280 + d, 590), (276 + d, 420)])
    sansQ = reboucher(sansQ, dilate(q, 13) > 0, vitre > 0, 3, (4, 2))
jets = [_poly([(280 + d, 740), (425 + d, 740), (440 + d, 800), (420 + d, 850), (290 + d, 850), (262 + d, 800)]) for d in DX]
roches = [a.detoure(ellipse(x, y, rx, ry), marge=5, coeur=9) for x, y, rx, ry in [(66, 549, 38, 39), (46, 699, 43, 43), (135, 627, 23, 22), (47, 827, 27, 24), (168, 714, 20, 17), (1355, 403, 29, 28), (1307, 490, 25, 23), (1403, 517, 52, 62), (1380, 668, 33, 32), (1310, 702, 28, 26), (1258, 780, 31, 27), (1332, 826, 23, 20)]]
caps = np.bitwise_or.reduce(M); R = np.bitwise_or.reduce(roches)
trou = (dilate(caps, 24) & ~planete) | caps | np.bitwise_or.reduce([j & ~plateforme for j in jets]) | R
a.ciel(trou, interdit=plateforme | planete | galaxie | dilate(caps, 40) | nuages, marge=6, graine=3)
# la plate-forme n'a pas bougé : on remet la sienne, nette
m = cv2.GaussianBlur(plateforme, (0, 0), 1.2).astype(np.float32)[..., None] / 255
a.decor = (a.decor * (1 - m) + a.im * m).astype(np.uint8)
for i, j in enumerate(jets): a.lumiere(f'jet{i}', j & ~dilate(caps, 1) & ~plateforme, flou=2)
eteinte = np.clip(sansQ.astype(np.float32) * 0.30, 0, 62); gr = eteinte.mean(2, keepdims=True); eteinte = np.clip(eteinte * 0.55 + gr * 0.45 * np.array([0.9, 0.95, 1.2]), 0, 255).astype(np.uint8)
vrai = a.decor; a.decor = sansQ
for i in range(3): a.lumiere(f'q{i}', dilate(Q[i], 12), flou=4)
a.decor = vrai
for i in range(3): a.calque(f'caps{i}', M[i], source=sansQ); a.calque(f'nuit{i}', M[i], source=eteinte)
for i, r in enumerate(roches): a.calque(f'roche{i}', r)
for i, x in enumerate([351, 719, 1088], 1): a.zone(i, ellipse(x, 850, 108, 38) | _poly([(x - 50, 800), (x + 50, 800), (x + 60, 960), (x - 60, 960)]), flou=14)
a.zone(4, ellipse(266, 991, 26, 16) | ellipse(1095, 1010, 16, 10) | ellipse(1311, 951, 16, 10) | ellipse(110, 945, 10, 10), flou=5)
a.zone(5, ellipse(495, 1008, 28, 12) | ellipse(1168, 990, 20, 14), flou=5); a.zone(6, ellipse(941, 1008, 28, 12), flou=5); a.zone(7, ellipse(719, 1032, 48, 16), flou=6)
a.zone(8, _poly([(0, 320), (90, 400), (200, 540), (200, 800), (100, 860), (0, 830)]), flou=30); a.zone(9, _poly([(1440, 440), (1340, 540), (1240, 600), (1260, 760), (1350, 840), (1440, 800)]), flou=30)
a.tourne(ellipse(190, 143, 165, 82, -30), flou=12)
a.sauver()
if len(sys.argv) > 1: a.planche(sys.argv[1])
