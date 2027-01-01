# Pari orbital : six convives, piles de jetons, vaisseau, astéroïdes ; les deux dés peints sont dépliés en faces (ils tournent en vraie 3D).
# Le tapis de la roulette tourne d'un bloc dans le décor ; plafonnier, colonne d'or, bars et voyants sont des zones lumineuses.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('pari')
# — les dés : une face peinte redressée, vidée de ses points, puis poinçonnée à chaque valeur —
N = 84; yy, xx = np.mgrid[0:N, 0:N]; bord = np.minimum(np.minimum(xx, yy), np.minimum(N - 1 - xx, N - 1 - yy)); rng = np.random.default_rng(4)
def vide(quad, points):
    f = cv2.warpPerspective(a.im, cv2.getPerspectiveTransform(np.float32(quad), np.float32([(0, 0), (N, 0), (N, N), (0, N)])), (N, N), flags=cv2.INTER_LINEAR)
    m = np.zeros((N, N), np.uint8); M = cv2.getPerspectiveTransform(np.float32(quad), np.float32([(0, 0), (N, 0), (N, N), (0, N)]))
    for p in cv2.perspectiveTransform(np.float32([points]), M)[0]: cv2.circle(m, (int(p[0]), int(p[1])), 12, 255, -1)
    f = cv2.inpaint(f, m | np.where(bord < 5, 255, 0).astype(np.uint8), 4, cv2.INPAINT_TELEA).astype(np.float32)
    return f * (1 + 0.12 * cv2.resize(rng.normal(size=(28, 28)).astype(np.float32), (N, N), interpolation=cv2.INTER_NEAREST))[..., None]
def face(f, valeur, arete):
    f = f * 1.15 + np.clip(1 - bord / 7, 0, 1)[..., None] ** 1.5 * np.array(arete) * 0.5; f[bord < 2.5] = np.array(arete) * 0.55 + 255 * 0.45
    g, m, d = 0.25, 0.5, 0.75
    for u, v in {1: [(m, m)], 2: [(g, g), (d, d)], 3: [(g, g), (m, m), (d, d)], 4: [(g, g), (d, g), (g, d), (d, d)], 5: [(g, g), (d, g), (m, m), (g, d), (d, d)], 6: [(g, g), (d, g), (g, m), (d, m), (g, d), (d, d)]}[valeur]:
        q = np.sqrt((xx / N - u) ** 2 + (yy / N - v) ** 2) * N; f = np.where((q < 11.5)[..., None], f * 0.45 + np.array(arete) * 0.35, f); f = np.where((q < 8.6)[..., None], np.array([244, 246, 255]), f)
    return np.clip(f, 0, 255).astype(np.uint8)
bleu = vide([(620, 500), (674, 467), (692, 521), (642, 562)], [(634, 511), (654, 513), (675, 516)]); violet = vide([(735, 417), (779, 459), (765, 523), (714, 480)], [(739, 444), (765, 469), (727, 476), (753, 501), (746, 473)])
# — convives : coupés au ras de la table ou de la rambarde, ils pivoteront sur ce bord —
GENS = dict(
    capuche=[(320, 541), (332, 542), (348, 549), (363, 562), (361, 590), (352, 614), (358, 637), (362, 651), (378, 652), (391, 654), (408, 666), (414, 674), (416, 692), (403, 701), (378, 713), (360, 712), (352, 722), (250, 722), (249, 700), (246, 683), (241, 670), (249, 657), (252, 637),
             (259, 617), (276, 602), (280, 592), (289, 582), (297, 567), (302, 550)],
    robot=[(430, 501), (450, 502), (464, 512), (470, 527), (469, 543), (464, 550), (476, 558), (483, 577), (484, 593), (498, 602), (506, 613), (504, 628), (493, 628), (480, 631), (478, 636), (463, 638), (460, 644), (417, 644), (373, 650), (371, 637), (376, 617), (381, 583), (379, 570), (386, 556), (412, 547), (420, 541),
           (414, 533), (412, 520), (417, 508)],
    poulpe=[(550, 486), (563, 487), (581, 496), (589, 510), (593, 525), (588, 537), (601, 550), (604, 570), (619, 581), (628, 597), (624, 613), (622, 628), (605, 628), (600, 612), (586, 600), (572, 612), (568, 620), (547, 621), (506, 618), (499, 603), (500, 587), (501, 570), (506, 552), (522, 541), (536, 530), (534, 517), (524, 505), (532, 493)],
    casque=[(867, 501), (880, 502), (893, 512), (896, 522), (904, 524), (911, 536), (928, 542), (938, 553), (941, 567), (948, 580), (954, 593), (958, 607), (954, 614), (940, 621), (917, 624), (908, 612), (884, 612), (828, 613), (823, 621), (803, 624), (799, 610), (801, 590), (812, 579), (829, 563), (826, 559), (839, 543), (842, 533), (844, 519), (852, 507)],
    lezard=[(1068, 529), (1089, 532), (1084, 546), (1101, 552), (1118, 566), (1134, 583), (1141, 600), (1146, 620), (1153, 650), (1158, 702), (1147, 718), (1107, 718), (1101, 690), (1097, 684), (1073, 674), (1062, 682), (1052, 668), (1050, 660), (1026, 660), (1022, 668), (1010, 664), (1007, 652), (1016, 643), (1032, 640), (1023, 634), (997, 638),
            (988, 653), (973, 656), (961, 647), (966, 633), (986, 619), (1019, 606), (1017, 592), (1009, 590), (1008, 573), (1021, 563), (1022, 550), (1040, 542), (1047, 532)],
    guetteur=[(1148, 517), (1163, 517), (1174, 530), (1183, 548), (1198, 567), (1203, 583), (1211, 600), (1206, 620), (1201, 634), (1199, 656), (1156, 656), (1148, 622), (1142, 598), (1137, 585), (1122, 572), (1134, 553), (1134, 533)])
JETONS = [[(410, 657), (440, 657), (441, 676), (454, 679), (455, 699), (436, 702), (415, 701), (411, 680)], [(495, 626), (521, 626), (522, 646), (510, 651), (495, 646)], [(536, 620), (560, 620), (561, 637), (549, 642), (537, 638)], [(573, 603), (600, 603), (600, 632), (587, 637), (574, 632)],
          [(884, 614), (911, 615), (912, 640), (898, 646), (884, 640)], [(979, 660), (1008, 660), (1008, 684), (994, 688), (980, 683)], [(1008, 680), (1024, 680), (1025, 661), (1052, 661), (1053, 682), (1067, 682), (1068, 700), (1046, 704), (1022, 701), (1008, 698)]]
navire = [(1267, 891), (1282, 889), (1301, 898), (1323, 909), (1331, 908), (1353, 921), (1359, 928), (1358, 939), (1368, 950), (1376, 962), (1372, 976), (1361, 982), (1350, 982), (1348, 993), (1342, 1002), (1331, 1004), (1317, 998), (1315, 1010), (1303, 1020), (1293, 1024), (1265, 1025), (1222, 1027), (1214, 1032), (1197, 1029), (1188, 1019),
          (1173, 1012), (1157, 999), (1157, 983), (1183, 963), (1185, 953), (1211, 944), (1213, 929), (1230, 921), (1242, 921), (1246, 913), (1263, 912)]
M = {n: a.detoure(p, marge=2, coeur=5) for n, p in GENS.items()}; J = [_poly(p) for p in JETONS]; V = a.detoure(navire, marge=3, coeur=7)
ROCHES = [(130, 302, 20), (390, 1003, 35), (1351, 298, 23), (1147, 290, 15), (60, 710, 20), (275, 1041, 15)]; C = [a.detoure(ellipse(x, y, r, r), marge=3, coeur=max(4, r // 3)) for x, y, r in ROCHES]
des = ellipse(672, 521, 68, 68) | ellipse(773, 463, 74, 74); feu = _poly([(1285, 985), (1335, 955), (1395, 945), (1440, 990), (1440, 1080), (1370, 1080), (1290, 1030)])
struct = _poly([(90, 20), (1290, 0), (1290, 250), (1420, 430), (1420, 560), (1330, 640), (1340, 760), (1190, 900), (1000, 1080), (400, 940), (230, 960), (200, 1080), (0, 1080), (0, 420), (100, 360), (250, 200), (90, 180)])
a.ciel(V | feu | C[0] | C[1] | C[2] | C[3] | C[4] | C[5], interdit=struct | ellipse(1140, 385, 50, 50), graine=2, marge=6)
a.lumiere('feu', feu & ~V, flou=6)
gens = np.bitwise_or.reduce(list(M.values())); jet = np.bitwise_or.reduce(J)
a.boucher(gens | jet, source=_poly([(230, 480), (1230, 480), (1230, 730), (230, 730)]) & ~dilate(gens | jet | des, 4) & ~_poly([(470, 640), (970, 640), (970, 740), (470, 740)]), marge=2, graine=2, echelles=(8, 4, 2))
# sous les dés : poussière d'or et de lumière reprise de part et d'autre, colonne comprise
md = dilate(des, 3); fond = a.decor.astype(np.float32).copy(); lis = cv2.GaussianBlur(fond, (0, 0), 4); grain_ = fond - cv2.GaussianBlur(fond, (0, 0), 7); xs = np.nonzero(md.any(0))[0]
for x in range(xs.min(), xs.max() + 1):                         # colonne par colonne : de l'or du plafonnier au bleu de l'émetteur
    l = np.nonzero(md[:, x])[0]; y0, y1 = l.min(), l.max() + 1; k = np.linspace(0, 1, y1 - y0)[:, None]; k = k * k * (3 - 2 * k); iy = np.arange(y0, y1)
    a.decor[y0:y1, x] = np.clip(lis[max(y0 - 9, 346), x] * (1 - k) + lis[min(y1 + 9, 606), x] * k + grain_[346 + (iy - y0) % 42, x] * (1 - k) * 0.9, 0, 255).astype(np.uint8)
a.decor[md > 0] = cv2.GaussianBlur(a.decor, (0, 0), 1.0)[md > 0]
# le tapis derrière le rayon bleu : pris à l'opposé du centre de la roulette
RX, RY = 720, 679; sym = cv2.warpAffine(a.im, np.float32([[-1, 0, 2 * RX], [0, -1, 2 * RY]]), (L, HT), flags=cv2.INTER_NEAREST)
f = cv2.GaussianBlur(_poly([(676, 600), (774, 600), (770, 660), (680, 660)]) & ellipse(RX, RY, 192, 42), (0, 0), 3).astype(np.float32)[..., None] / 255
a.decor = np.clip(a.decor * (1 - f) + sym * f, 0, 255).astype(np.uint8); a.lumiere('rayon', _poly([(684, 600), (768, 600), (766, 664), (686, 664)]), flou=4)
for n, m in M.items(): a.calque(n, m)
for i, m in enumerate(J): a.calque(f'jetons{i}', m)
a.calque('navire', V)
for i, m in enumerate(C): a.calque(f'roche{i}', m)
for k, (f, arete) in enumerate(((bleu, (90, 200, 255)), (violet, (200, 130, 255)))):
    for v in range(1, 7): a.calques.append((f'{"bv"[k]}{v}', np.dstack([face(f, v, arete), np.full((N, N), 255, np.uint8)]), 20 + (v - 1) * 90, 20 + k * 90, False))
# — lumières —
r, v, b = [a.im[..., i].astype(np.int32) for i in range(3)]; bas = _poly([(0, 560), (1440, 560), (1440, 1080), (0, 1080)]) & ~ellipse(RX, RY, 235, 54)
ambre = np.where((r > 150) & (v > 80) & (b < v * 0.75), 255, 0).astype(np.uint8); mauve = np.where((r > 110) & (b > 140) & (v < r * 0.85), 255, 0).astype(np.uint8)
a.zone(8, ellipse(722, 672, 88, 27), flou=6)
a.zone(1, ellipse(725, 304, 130, 36), flou=12); a.zone(2, _poly([(640, 342), (815, 342), (800, 480), (660, 480)]), flou=12)
a.zone(5, _poly([(322, 425), (482, 425), (482, 520), (322, 520)]) | _poly([(950, 455), (1068, 455), (1068, 560), (950, 560)]), flou=12)
a.zone(6, _poly([(215, 440), (310, 440), (310, 540), (215, 540)]) | _poly([(486, 440), (595, 440), (595, 500), (486, 500)]), flou=12)
a.zone(7, ellipse(738, 148, 30, 16) | ellipse(812, 153, 28, 16) | ellipse(1080, 66, 30, 24) | ellipse(412, 413, 26, 12) | ellipse(192, 438, 22, 16) | ellipse(1262, 463, 66, 14), flou=6)
a.zone(3, dilate(mauve, 4) & bas & ~dilate(gens | jet, 6), flou=4); a.zone(4, dilate(ambre, 3) & bas & ~dilate(gens | jet, 6), flou=3)
a.coule(_poly([(650, 345), (805, 345), (790, 470), (670, 470)]), (0, 34), flou=10)
a.tourne(ellipse(RX, RY, 190, 41) & ~ellipse(722, 673, 90, 27), flou=3)
a.sauver(80)
if len(sys.argv) > 1: a.planche(sys.argv[1])
