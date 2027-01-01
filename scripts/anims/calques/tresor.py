# Cache d'astéroïde : le rocher et son trésor d'un bloc, une croûte fabriquée avec sa propre roche et découpée en blocs, lumière de la cavité, pièces et astéroïdes.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('tresor')
roc = [(225, 540), (222, 510), (228, 450), (245, 430), (262, 405), (285, 380), (295, 340), (325, 300), (350, 265), (385, 250), (420, 225), (460, 205), (500, 190), (540, 170), (575, 165), (600, 167), (620, 180), (630, 190), (645, 185),
       (655, 178), (670, 163), (695, 163), (740, 180), (785, 192), (805, 212), (815, 230), (850, 250), (880, 265), (905, 270), (935, 290), (955, 310), (975, 318), (1000, 350), (1020, 380), (1032, 410), (1050, 430), (1065, 450), (1065, 480),
       (1080, 500), (1085, 550), (1100, 580), (1100, 610), (1090, 640), (1080, 680), (1060, 710), (1055, 745), (1040, 775), (1010, 800), (990, 835), (955, 870), (905, 900), (880, 920), (845, 935), (810, 950), (780, 962), (720, 965), (680, 965),
       (650, 945), (600, 940), (560, 915), (530, 890), (480, 870), (450, 855), (440, 830), (410, 800), (365, 780), (340, 750), (320, 720), (310, 680), (285, 655), (260, 630), (240, 590)]
M = a.detoure(roc, marge=8, coeur=26)
gros = [[(105, 262), (100, 210), (105, 150), (150, 128), (180, 100), (222, 75), (245, 75), (260, 88), (300, 90), (318, 108), (345, 135), (350, 160), (325, 190), (322, 210), (290, 240), (262, 262), (235, 270), (210, 285), (165, 292), (130, 280)],
        [(868, 190), (866, 160), (880, 140), (893, 115), (930, 105), (960, 112), (990, 100), (1008, 88), (1030, 85), (1048, 105), (1048, 130), (1040, 148), (1015, 165), (995, 190), (985, 210), (960, 215), (950, 228), (925, 230), (900, 210), (885, 205)],
        [(1005, 1000), (1010, 920), (1040, 880), (1060, 850), (1120, 835), (1145, 795), (1180, 785), (1215, 765), (1245, 765), (1260, 775), (1295, 775), (1320, 785), (1345, 800), (1350, 820), (1380, 840), (1390, 870), (1385, 905), (1365, 920),
         (1335, 960), (1310, 965), (1290, 995), (1255, 1000), (1225, 1030), (1180, 1035), (1140, 1060), (1105, 1065), (1060, 1055), (1030, 1060), (1005, 1045), (985, 1005)],
        [(30, 1000), (28, 965), (45, 950), (45, 905), (70, 893), (105, 893), (130, 868), (150, 868), (180, 885), (195, 905), (220, 925), (245, 955), (275, 960), (305, 990), (308, 1015), (300, 1040), (295, 1079), (270, 1079), (235, 1050),
         (190, 1050), (145, 1065), (110, 1060), (60, 1040)]]
moyens = [(146, 441, 30, 32), (154, 692, 64, 60), (271, 787, 30, 28), (322, 846, 36, 42), (1145, 449, 48, 46), (1326, 590, 66, 62), (1133, 692, 30, 33), (1170, 636, 20, 20), (830, 1022, 28, 26), (108, 64, 26, 24), (415, 178, 19, 19), (475, 150, 19, 17),
          (267, 309, 22, 22), (61, 495, 22, 20), (499, 964, 20, 18), (199, 383, 15, 14), (1358, 1054, 30, 26)]
Mr = [a.detoure(p, marge=6, coeur=12) for p in gros] + [a.detoure(ellipse(x, y, rx, ry), marge=4, coeur=min(rx, ry) // 2) for x, y, rx, ry in moyens]
rocs = np.bitwise_or.reduce(Mr)
nebuleuses = _poly([(1000, 60), (1440, 0), (1440, 300), (1100, 480), (1000, 420)]) | _poly([(0, 560), (260, 480), (420, 760), (200, 900), (0, 940)])
coeur = erode(M, 70); a.ciel(coeur, interdit=M | rocs | nebuleuses, marge=0, graine=5); a.ciel((M & ~coeur) | rocs, marge=9, graine=6)      # au centre, un ciel calme

# fond de la croûte (les gros blocs posés devant sont les astéroïdes peints, placés en jeu) : la cavité rebouchée avec la roche du pourtour, loin des reflets d'or
cav = [(640, 176), (620, 215), (618, 250), (644, 275), (640, 330), (602, 365), (590, 392), (556, 398), (556, 425), (532, 430), (512, 445), (506, 470), (512, 492), (488, 500), (494, 545), (488, 590), (470, 620), (486, 660), (520, 674), (566, 704), (600, 744),
       (630, 764), (655, 778), (700, 788), (740, 804), (772, 818), (776, 885), (806, 885), (816, 822), (838, 802), (872, 778), (904, 760), (908, 722), (934, 702), (948, 672), (968, 652), (970, 600), (968, 560), (978, 520), (968, 488), (944, 476),
       (930, 430), (905, 398), (894, 368), (852, 346), (822, 326), (800, 300), (786, 262), (748, 256), (738, 236), (700, 232), (690, 200), (662, 186)]
G = _poly(cav)
orr = ((a.im[..., 0].astype(int) - a.im[..., 2] > 62) & (a.im[..., 0] > 95)).astype(np.uint8) * 255
source = erode(M, 34) & ~dilate(G, 16) & ~dilate(cv2.morphologyEx(orr, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), 5) & _poly([(300, 250), (700, 170), (1060, 430), (1060, 700), (960, 800), (420, 800), (330, 690)])
ferme = reboucher(a.im, dilate(G, 4) > 0, source > 0, 7, (8, 4, 2))

# blocs : des lignes de casse brisées partent du cœur jusqu'au bord ; tout est aligné sur les gros pixels de la peinture
C0 = (712, 505); rng = np.random.default_rng(12)
bords = [(640, 180), (815, 312), (975, 505), (940, 690), (790, 885), (560, 706), (495, 540), (560, 410)]
lignes = []
for bx, by in bords:
    n = 6; p = [C0]
    for i in range(1, n):
        q = i / n; d = np.array([-(by - C0[1]), bx - C0[0]], float); d /= np.hypot(*d); j = (rng.random() - 0.5) * 62
        p.append((C0[0] + (bx - C0[0]) * q + d[0] * j, C0[1] + (by - C0[1]) * q + d[1] * j))
    p.append((C0[0] + (bx - C0[0]) * 1.25, C0[1] + (by - C0[1]) * 1.25)); lignes.append(p)
petit = (L // 5, HT // 5); g5 = cv2.resize(G, petit, interpolation=cv2.INTER_NEAREST)
mur = np.zeros_like(g5)
for p in lignes: cv2.polylines(mur, [np.round(np.array(p) / 5).astype(np.int32)], False, 255, 1)
# relief des blocs : arête claire du côté de la lumière (en haut à droite), ombre de l'autre
nb, lab = cv2.connectedComponents(((g5 > 0) & (mur == 0)).astype(np.uint8), connectivity=4)
blocs = []
for i in range(1, nb):
    m = (lab == i).astype(np.uint8) * 255
    if (m > 0).sum() < 60: continue
    m = cv2.dilate(m, np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], np.uint8)) & g5
    for b in blocs: m &= ~b
    blocs.append(m)
f5 = np.ones((petit[1], petit[0]), np.float32)
for m in blocs:
    haut = (m > 0) & (np.roll(np.roll(m, 1, 0), -1, 1) == 0); bas = (m > 0) & (np.roll(np.roll(m, -1, 0), 1, 1) == 0)
    bas2 = (m > 0) & (np.roll(np.roll(m, -3, 0), 2, 1) == 0)
    f5[bas2] = 0.72; f5[bas] = 0.35; f5[haut & ~bas] = 1.75
bord5 = (g5 > 0) & (cv2.erode(g5, np.ones((3, 3), np.uint8)) == 0); f5[bord5] = 1                  # invisible là où la croûte touche la vraie roche
f = cv2.resize(f5, (L, HT), interpolation=cv2.INTER_NEAREST)[..., None]
ferme = np.clip((ferme.astype(np.float32) * f + (f > 1.5) * 16) * 0.62, 0, 255).astype(np.uint8)

a.calque('roc', M)
for i, m in enumerate(blocs): a.calque(f'bloc{i}', cv2.resize(m, (L, HT), interpolation=cv2.INTER_NEAREST) & M, doux=0, source=ferme)
# la lumière de la cavité, qu'on fait battre par-dessus
v = a.im.astype(np.float32); force = cv2.GaussianBlur(erode(G, 2), (0, 0), 4).astype(np.float32)[..., None] / 255 * np.clip((v[..., :1] - 70) / 150, 0, 1)
d = (v * force * 0.8).astype(np.uint8); ys, xs = np.nonzero(d.max(2) > 3); a.calques.append(('coeur', d[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(), xs.min(), ys.min(), True))
# les pièces en vol : celles du tas sont trop petites pour montrer leur étoile, on prend leurs sœurs de la peinture du jackpot, de la même main
b = Atelier('jackpot')
for i, p in enumerate([[(300, 361), (320, 361), (340, 377), (356, 400), (365, 420), (363, 440), (350, 453), (338, 463), (322, 464), (300, 451), (280, 433), (271, 415), (269, 392), (278, 374)], [(922, 39), (940, 39), (956, 54), (963, 75), (962, 95), (951, 113), (935, 123), (915, 123), (897, 113), (890, 95), (891, 75), (900, 54)],
                       [(1065, 213), (1090, 213), (1103, 228), (1107, 245), (1105, 265), (1092, 286), (1072, 301), (1052, 310), (1036, 305), (1025, 290), (1025, 265), (1037, 240), (1050, 224)]]): a.calque(f'piece{i}', b.detoure(p, marge=2, coeur=5), source=b.im)
for i, m in enumerate(Mr): a.calque(f'roche{i}', m)
a.zone(1, _poly([(1100, 90), (1330, 60), (1400, 200), (1200, 340), (1080, 420), (1020, 380), (1120, 250)]), flou=26); a.zone(2, _poly([(0, 700), (110, 560), (260, 560), (330, 740), (300, 800), (60, 900), (0, 900)]), flou=26)
a.sauver()
if len(sys.argv) > 1:
    a.planche(sys.argv[1]); z = np.where(G[..., None] > 0, ferme, a.im)[130:980, 200:1120]
    cv2.imwrite(sys.argv[1].replace('.png', '_f.png'), cv2.cvtColor(z, cv2.COLOR_RGB2BGR))
