# Réacteur abandonné : astéroïdes et câbles pendants découpés ; cuve, hublots, flaques et coulure en zones. Les trois ingrédients
# n'existent pas dans cette peinture : ils sont découpés dans celle de l'explosion du synthétiseur (même série, même grain).
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('chaudronAbandonne'); b = Atelier('explosionChaudron')
champignon = [(483, 477), (495, 450), (532, 463), (540, 482), (527, 490), (551, 515), (547, 532), (530, 538), (513, 522), (506, 502), (483, 510)]
topaze = [(1003, 712), (1008, 665), (1038, 638), (1070, 613), (1094, 655), (1087, 682), (1061, 712), (1019, 727)]
fleur = [(256, 385), (273, 363), (278, 343), (300, 343), (320, 353), (342, 360), (352, 396), (337, 402), (350, 425), (355, 398), (367, 403), (362, 438), (397, 458), (414, 490), (412, 505), (442, 540), (431, 547), (395, 512), (370, 522), (343, 507), (348, 482), (323, 472), (303, 456), (308, 438), (330, 448), (336, 440), (318, 428), (300, 434), (278, 430), (273, 400)]
im = b.im.astype(np.int32); olive = np.where((im[..., 0] > im[..., 1] * 0.84) | (im.sum(2) < 78), 255, 0).astype(np.uint8)
mf = cv2.morphologyEx(_poly(fleur) & olive, cv2.MORPH_CLOSE, np.ones((4, 4), np.uint8)) | b.detoure(fleur, marge=3, coeur=40, plein=False)
nb, lab, st, _ = cv2.connectedComponentsWithStats(mf); mf = np.where(np.isin(lab, [i for i in range(1, nb) if st[i, 4] > 60]), 255, 0).astype(np.uint8)

roches = [a.detoure(ellipse(*e), marge=5, coeur=9) for e in [(1285, 588, 62, 57), (285, 473, 29, 26), (1134, 446, 21, 20), (1249, 311, 16, 14), (1313, 470, 16, 15), (854, 46, 19, 17)]]
# câbles sombres devant la trouée de lumière, et mât suspendu à droite
g = a.im.max(2); sombre = np.where(g < 92, 255, 0).astype(np.uint8)
cables = cv2.morphologyEx(_poly([(221, 212), (262, 212), (266, 342), (236, 342), (218, 320)]) & sombre, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
mat = a.detoure([(1022, -5), (1052, -5), (1052, 150), (1047, 208), (1028, 208), (1022, 158)], marge=3, coeur=6)
ruines = _poly([(0, 0), (560, 0), (400, 60), (200, 170), (80, 300), (60, 480), (0, 480)]) | _poly([(1100, 0), (1440, 0), (1440, 260), (1380, 250), (1290, 90)]) | _poly([(380, 720), (380, 260), (480, 230), (540, 120), (640, 70), (800, 70), (950, 150), (1060, 290), (1060, 720)]) | _poly([(0, 440), (180, 440), (240, 560), (240, 690), (400, 690), (1100, 660), (1440, 590), (1440, 1080), (0, 1080)])
galaxie = ellipse(1282, 190, 170, 120, -15)
a.ciel((np.bitwise_or.reduce(roches) | mat) & ~_poly([(1230, 655), (1440, 640), (1440, 700), (1230, 700)]), interdit=ruines | galaxie, marge=4, flou=30, graine=4)
a.boucher(cables, source=_poly([(190, 190), (330, 170), (380, 360), (170, 360)]), sauf=dilate(cables, 5), marge=4, graine=2, echelles=(4, 2))
for i, m in enumerate(roches): a.calque(f'roche{i}', m)
a.calque('cables', cables); a.calque('mat', mat)
froid = np.clip(b.im.astype(np.float32) * np.array([0.8, 0.84, 0.95]), 0, 255).astype(np.uint8)     # les ingrédients prennent la lumière froide du lieu
a.calque('fleur', mf, source=froid); a.calque('topaze', b.detoure(topaze, marge=3, coeur=6), source=froid); a.calque('champignon', b.detoure(champignon, marge=3, coeur=6), source=froid)

cuve = _poly([(622, 318), (765, 318), (782, 350), (782, 610), (745, 628), (640, 628), (612, 600), (612, 350)])
a.zone(1, cuve, flou=14); a.zone(2, np.bitwise_or.reduce([ellipse(*e) for e in [(537, 410, 16, 40), (549, 578, 18, 38), (870, 582, 16, 36), (911, 415, 15, 38)]]), flou=7)
a.zone(3, _poly([(60, 600), (145, 600), (160, 700), (230, 740), (100, 760), (50, 720)]), flou=14)
vert = ((a.im[..., 1].astype(int) - a.im[..., 0]) > 46) & (a.im[..., 1] > 84); flaques = dilate(np.where(vert, 255, 0).astype(np.uint8) & _poly([(250, 720), (1340, 720), (1340, 915), (960, 920), (960, 1080), (840, 1080), (840, 925), (680, 930), (250, 850)]) & ~_poly([(620, 690), (790, 690), (790, 820), (620, 820)]), 7)
a.zone(4, flaques, flou=6); a.zone(5, _poly([(110, 260), (230, 150), (330, 150), (470, 330), (480, 620), (280, 560)]), flou=34); a.zone(6, _poly([(985, 420), (1110, 260), (1230, 230), (1260, 420), (1210, 660), (1060, 660)]), flou=30)
a.coule(_poly([(866, 935), (950, 935), (950, 1080), (866, 1080)]), (0, 40), flou=5); a.coule(_poly([(640, 350), (750, 350), (758, 600), (632, 600)]), (0, -38), flou=12)
a.tourne(ellipse(1284, 190, 120, 78, -15), flou=14)
a.sauver()
if len(sys.argv) > 1: a.planche(sys.argv[1])
