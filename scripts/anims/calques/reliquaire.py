# Relique stellaire : la relique éteinte (alvéole du haut vide), sa gemme manquante, ses lumières à part (or, soleil, gemmes, aura),
# le faisceau, six cristaux et six rochers ; le sanctuaire reste dans le décor, ses runes passent par des zones.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('reliquaire')
relique = [(720, 111), (733, 111), (738, 124), (750, 127), (775, 154), (789, 174), (793, 189), (801, 189), (806, 200), (819, 211), (819, 226), (806, 235), (806, 250), (830, 261), (845, 271), (861, 274), (873, 289), (876, 300), (885, 297), (895, 281), (919, 279), (926, 300), (919, 319), (906, 326), (919, 345), (926, 365),
           (950, 365), (964, 344), (976, 349), (986, 354), (996, 369), (1011, 369), (1036, 389), (1061, 404), (1096, 419), (1091, 431), (1076, 451), (1056, 456), (1036, 471), (1011, 493), (996, 493), (986, 506), (971, 521), (957, 521), (944, 509), (931, 509), (926, 521), (916, 546), (906, 560), (916, 574), (923, 579), (923, 601),
           (916, 613), (890, 613), (875, 606), (861, 601), (856, 611), (841, 618), (809, 631), (807, 645), (819, 654), (819, 671), (801, 686), (791, 691), (789, 706), (771, 731), (746, 756), (736, 766), (722, 781), (711, 771), (700, 756), (680, 736), (659, 716), (649, 691), (640, 686), (624, 666), (624, 654), (640, 644), (640, 626), (620, 621),
           (604, 621), (589, 616), (575, 601), (560, 609), (545, 613), (530, 609), (517, 601), (517, 581), (540, 569), (530, 555), (524, 545), (514, 520), (510, 509), (490, 509), (475, 521), (467, 519), (454, 505), (444, 486), (430, 493), (414, 481), (394, 456), (379, 453), (364, 446), (344, 426), (344, 417), (359, 409), (374, 399), (394, 384),
           (414, 371), (440, 361), (454, 349), (470, 344), (479, 349), (488, 361), (515, 364), (515, 349), (535, 330), (519, 310), (516, 291), (524, 279), (549, 279), (566, 294), (580, 299), (570, 289), (590, 264), (600, 261), (625, 249), (631, 238), (624, 230), (622, 214), (640, 199), (649, 189), (654, 174), (664, 164), (690, 129)]
M = a.detoure(relique, marge=3, coeur=8)
G = dict(haut=[(720, 177), (738, 191), (753, 211), (753, 241), (737, 259), (720, 264), (704, 257), (689, 237), (689, 211), (702, 191)], gauche=[(440, 418), (466, 396), (502, 396), (540, 416), (534, 437), (500, 450), (470, 450), (448, 434)],
         droite=[(902, 420), (943, 399), (977, 396), (1004, 420), (977, 447), (943, 450), (902, 441)], bas=[(720, 597), (737, 611), (752, 640), (753, 656), (737, 676), (720, 691), (700, 673), (689, 656), (689, 625), (703, 610)])
cristaux = [[(454, 217), (465, 209), (467, 194), (485, 179), (498, 177), (509, 190), (516, 205), (521, 212), (519, 233), (505, 256), (492, 269), (482, 263), (467, 251), (461, 235)], [(929, 105), (937, 92), (947, 83), (960, 94), (969, 105), (967, 126), (950, 141), (941, 136), (931, 121)],
            [(954, 222), (969, 200), (974, 185), (989, 172), (991, 155), (1005, 139), (1019, 144), (1027, 160), (1026, 175), (1041, 180), (1041, 205), (1048, 220), (1046, 241), (1031, 266), (1015, 281), (1003, 297), (992, 295), (974, 271), (964, 246)], [(356, 578), (364, 560), (385, 532), (396, 545), (411, 570), (415, 579), (414, 616), (406, 636), (393, 650), (384, 646), (367, 621), (358, 600)],
            [(464, 660), (469, 644), (487, 621), (498, 624), (516, 644), (529, 654), (529, 691), (516, 711), (500, 714), (484, 701), (469, 681)], [(920, 664), (934, 644), (949, 619), (959, 599), (985, 579), (994, 605), (996, 630), (986, 671), (971, 696), (951, 716), (933, 726), (924, 701)]]
roches = [[(247, 480), (262, 469), (276, 471), (291, 490), (289, 511), (275, 516), (257, 501)], [(1086, 322), (1100, 304), (1116, 302), (1123, 320), (1113, 339), (1100, 343), (1088, 336)], [(1187, 655), (1205, 631), (1226, 627), (1233, 645), (1226, 671), (1205, 683), (1189, 673)],
          [(1279, 740), (1289, 711), (1310, 694), (1346, 699), (1349, 735), (1336, 766), (1305, 776), (1279, 766)], [(82, 740), (95, 727), (116, 732), (119, 750), (108, 763), (91, 756)], [(284, 715), (300, 694), (326, 701), (343, 735), (339, 753), (310, 753), (289, 739)]]
Mc = [a.detoure(p, marge=3, coeur=5) for p in cristaux]; Mr = [a.detoure(p, marge=3, coeur=5) for p in roches]; volants = np.bitwise_or.reduce(Mc + Mr)
sol = _poly([(0, 560), (150, 560), (240, 620), (270, 740), (440, 700), (480, 740), (545, 750), (560, 800), (620, 800), (645, 842), (790, 842), (800, 765), (850, 760), (870, 790), (960, 780), (1000, 740), (1010, 690), (1090, 630), (1140, 700), (1140, 800), (1200, 770), (1340, 790), (1440, 890), (1440, 1080), (0, 1080)])
fais = _poly([(540, 0), (905, 0), (890, 640), (820, 740), (800, 775), (795, 850), (640, 850), (625, 800), (560, 775), (545, 660)])
trou = cv2.morphologyEx(dilate(M, 46) | fais | dilate(volants, 9), cv2.MORPH_CLOSE, np.ones((31, 31), np.uint8)) & ~sol
a.ciel(trou, interdit=sol | ellipse(1300, 383, 62, 62) | ellipse(215, 260, 190, 200) | ellipse(1183, 567, 90, 90), marge=0, flou=56, graine=7)
yy = np.mgrid[0:HT, 0:L][0]; ombre = np.clip((yy - 835) / 50, 0, 1) * 0.7 + 0.3      # l'émetteur, sans le pied du faisceau
mo = cv2.GaussianBlur(_poly([(640, 842), (800, 842), (790, 888), (655, 888)]), (0, 0), 5).astype(np.float32)[..., None] / 255
a.decor = (a.decor * (1 - mo * (1 - ombre[..., None]))).astype(np.uint8)
a.boucher(volants & dilate(sol, 4), source=255 - dilate(sol | volants, 12), marge=6, echelles=(8, 4, 2))

# la relique éteinte : or terni, soleil et gemmes sans feu, alvéole du haut creuse
im = a.im.astype(np.float32); T = im * 0.66 * np.float32([0.94, 0.97, 1.08])
def zone(T, p, f, g):
    m = cv2.GaussianBlur(p, (0, 0), g).astype(np.float32)[..., None] / 255; return T * (1 - m) + f * m
soleil = ellipse(722, 432, 104, 104); terne = (im / 255) ** 1.5 * 255
T = zone(T, soleil, terne * np.float32([0.44, 0.42, 0.42]), 16)
for n in ('gauche', 'droite', 'bas'): T = zone(T, _poly(G[n]), terne * 0.34 + 8, 2)
T = zone(T, _poly(G['haut']), (im / 255) ** 1.6 * np.float32([14, 26, 44]) + np.float32([5, 7, 14]), 2)
T = T.clip(0, 255).astype(np.uint8)
nu = a.decor; a.decor = np.clip(np.where(M[..., None] > 0, T, nu).astype(np.int16) + 6, 0, 255).astype(np.uint8); reste = M.copy()
for n in ('gauche', 'droite', 'bas'): a.lumiere(n, dilate(_poly(G[n]), 3), flou=2); reste &= ~dilate(_poly(G[n]), 2)
a.lumiere('soleil', soleil, flou=12)
part = cv2.GaussianBlur(soleil, (0, 0), 12).astype(np.float32) / 255
a.lumiere('or', (cv2.GaussianBlur(reste & ~dilate(_poly(G['haut']), 1), (0, 0), 1).astype(np.float32) * (1 - part)).astype(np.uint8), flou=0)
# autour : le faisceau (bleu, vertical) et l'aura (jaune, collée à la relique) se partagent la lumière du ciel
im8 = a.im; jaune = np.minimum(im[..., 0], im[..., 1]); base = a.decor.astype(np.float32); ecart = np.clip(im - base, 0, 255)
coul = np.dstack([ecart[..., 0], np.minimum(ecart[..., 1], ecart[..., 0] * 1.05), np.minimum(ecart[..., 2], ecart[..., 0] * 0.55)])
dehors = trou & ~dilate(M, 1) & ~dilate(volants, 2)
a.im = np.clip(base + coul, 0, 255).astype(np.uint8); a.lumiere('aura', dilate(M, 42) & dehors, flou=5)
# derrière la relique le faisceau n'a jamais été peint : on prolonge ses colonnes de lumière, prises au-dessus et au-dessous
seul = np.clip(im - coul * (cv2.GaussianBlur(dilate(M, 42), (0, 0), 5).astype(np.float32)[..., None] / 255) - base, 0, 255)
haut = seul[0:100].mean(0); bas = seul[792:838].mean(0); ky = np.clip((np.mgrid[0:HT, 0:L][0] - 100) / 690, 0, 1)[..., None]
rng = np.random.default_rng(5); brin = cv2.resize(rng.uniform(0.6, 1.3, (HT // 45, L // 5)).astype(np.float32), (L, HT), interpolation=cv2.INTER_NEAREST)[..., None]
pleine = (haut[None] * (1 - ky) + bas[None] * ky) * brin
mf = cv2.GaussianBlur(dilate(M | volants, 30), (0, 0), 9).astype(np.float32)[..., None] / 255
a.im = np.clip(base + seul * (1 - mf) + pleine * mf, 0, 255).astype(np.uint8)
a.lumiere('faisceau', (fais | _poly([(560, 120), (880, 120), (880, 760), (560, 760)])) & (trou | _poly([(640, 842), (800, 842), (790, 888), (655, 888)])), flou=5)
a.im = im8; a.decor = nu
a.calque('relique', M, source=T); a.calque('gemme', _poly(G['haut']))
for i, m in enumerate(Mc): a.calque(f'cristal{i}', m)
for i, m in enumerate(Mr): a.calque(f'roche{i}', m)
R, V, B = [im[..., i] for i in range(3)]
cyan = np.where((B > 120) & (B > R + 50) & (V > R + 30), 255, 0).astype(np.uint8); dore = np.where((R > 120) & (R > B + 40), 255, 0).astype(np.uint8)
a.zone(1, ellipse(722, 888, 84, 36), flou=6); a.zone(2, dilate(cyan & sol & _poly([(300, 860), (1120, 860), (1120, 1080), (300, 1080)]) & ~ellipse(722, 888, 96, 44), 5), flou=3)
a.zone(3, dilate(dore & sol & ~_poly([(600, 860), (850, 860), (850, 1080), (600, 1080)]), 4), flou=3); a.zone(4, ellipse(1183, 567, 75, 75), flou=14); a.zone(5, ellipse(191, 165, 62, 62), flou=14)
a.zone(6, dilate(cyan & sol & ~_poly([(300, 860), (1120, 860), (1120, 1080), (300, 1080)]), 5), flou=3)
a.sauver(74)
if len(sys.argv) > 1: a.planche(sys.argv[1])
