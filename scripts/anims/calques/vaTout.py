# Va-tout stellaire : la silhouette encapuchonnée, son bras (qui se lève du bouton), l'ombre de la main, les astéroïdes du saut. Le bouton rouge est refait sous la main.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('vaTout')
yy, xx = np.mgrid[0:HT, 0:L]
B = lambda c: np.where(c, 255, 0).astype(np.uint8)
moi = _poly([(0, 1080), (0, 745), (30, 715), (78, 690), (88, 650), (135, 640), (170, 632), (182, 628), (172, 605), (190, 585), (203, 560), (206, 525), (218, 490), (230, 465), (255, 447), (285, 430), (310, 425), (335, 427), (365, 435), (395, 455), (425, 487), (445, 508), (453, 525), (452, 555), (445, 595), (435, 640), (424, 672), (419, 690), (430, 703), (445, 714), (470, 722), (476, 735), (500, 748), (515, 758), (523, 772), (523, 788), (513, 768), (502, 760), (485, 762), (465, 776), (445, 798), (425, 826), (408, 853), (400, 880), (405, 920), (430, 945), (442, 965), (432, 990), (437, 1020), (432, 1055), (405, 1080)])
bras = _poly([(385, 890), (400, 850), (430, 805), (460, 772), (485, 758), (505, 765), (522, 782), (536, 800), (546, 818), (560, 816), (576, 828), (600, 830), (612, 824), (640, 810), (656, 797), (653, 770), (655, 752), (671, 748), (674, 732), (684, 720), (702, 720), (708, 733), (720, 727), (734, 733), (739, 746), (750, 743), (758, 752), (760, 768), (769, 772), (770, 790), (765, 802), (750, 808), (746, 822), (726, 836), (724, 850), (719, 866), (706, 893), (696, 920), (682, 937), (665, 953), (640, 971), (610, 986), (585, 987), (550, 973), (500, 963), (450, 948), (415, 935), (390, 915)])
A = bras & ~moi | bras & B(xx > 400) & dilate(bras & ~moi, 60)
rochers = dict(roc0=[(1180, 178, 66, 58)], roc1=[(892, 206, 27, 32)], roc2=[(136, 280, 24, 27)], roc3=[(203, 398, 25, 22)], roc4=[(1181, 483, 31, 25)])
M = {n: a.detoure(ellipse(*e[0]), marge=5, coeur=min(e[0][2], e[0][3]) // 2) for n, e in rochers.items()}
V = np.bitwise_or.reduce(list(M.values()))

vitre = _poly([(252, 0), (128, 128), (118, 205), (100, 300), (82, 415), (82, 455), (128, 535), (165, 570), (200, 590), (430, 700), (560, 690), (590, 655), (875, 655), (900, 690), (1010, 690), (1190, 680), (1285, 590), (1290, 545), (1366, 455), (1345, 260), (1310, 128), (1205, 0)])
planete = ellipse(365, 352, 163, 150); petite = ellipse(1218, 575, 66, 62)
coins = ellipse(518, 660, 42, 34) | ellipse(1010, 642, 45, 34) | ellipse(1158, 668, 46, 42) | ellipse(937, 665, 36, 26) | _poly([(640, 655), (700, 618), (765, 618), (830, 655)])
a.ciel((dilate(moi, 14) & vitre) | V, interdit=~vitre | dilate(moi, 30) | planete | coins | dilate(V, 8) | ellipse(724, 468, 200, 170) | petite, marge=7, flou=30, graine=7)

# — le bouton et son pupitre, refaits sous le bras : la moitié droite d'abord, puis son reflet à gauche —
d = a.im.copy(); couvre = dilate(A & B(xx > 560), 7) | _poly([(715, 800), (760, 800), (752, 850), (752, 965), (690, 965)])
bord = 758 + 50 * np.sqrt(np.clip(1 - ((xx - 720) / 78) ** 2, 0, 1))                         # arête basse du dessus du bouton
rnd = np.random.default_rng(2); g = cv2.resize(rnd.random((HT // 2 + 1, L // 2 + 1)).astype(np.float32), None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST)[:HT, :L]
for y, x in zip(*np.nonzero(B((xx >= 716) & (xx < 775) & (yy > 700)) & couvre)):
    yb = bord[y, x]
    if y <= yb:                                                                              # dessus : rouge vif, plus sombre vers le bas
        k = (y - 708) / 100 + 0.10 * (g[y, x] - 0.5); k = round(k * 9) / 9; d[y, x] = np.array([250, 44, 48]) * (1 - k) + np.array([188, 12, 22]) * k
    else:
        xs = 764 + int(g[y, x] * 8); ys = int(y - yb + bord[y, xs]); ysol = y if y > yb + 78 else ys
        d[y, x] = a.im[min(ysol, HT - 1), xs if y <= yb + 78 else 765 + (x % 30)]
gauche = d[:, np.clip(1440 - np.arange(L), 0, L - 1)]
m = cv2.GaussianBlur(B((xx >= 718)) & couvre & B(yy > 700), (0, 0), 1).astype(np.float32)[..., None] / 255; a.decor = (a.decor * (1 - m) + d * m).astype(np.uint8)
m = cv2.GaussianBlur((dilate(A, 12) | dilate(moi, 22) & B(xx > 425) & B(yy > 695)) & B(xx < 720) & B(yy > 690), (0, 0), 1.5).astype(np.float32)[..., None] / 255; a.decor = (a.decor * (1 - m) + gauche * m).astype(np.uint8)

noir = np.zeros_like(a.im); noir[:] = (6, 2, 8)
main = A & _poly([(600, 700), (790, 700), (790, 850), (725, 950), (600, 900)])
a.calque('ombre', main, doux=9, source=noir); a.calque('bras', A); a.calque('moi', moi)
for n, k in M.items(): a.calque(n, k)

# — le saut : la matière peinte fuit depuis le point de fuite —
dx, dy = xx - 724.0, yy - 468.0; r = np.hypot(dx, dy) + 1e-3; fuite = vitre & ~dilate(planete, 4) & ~dilate(petite, 6) & ~dilate(coins, 6) & ~ellipse(724, 468, 34, 34)
fuite[0] = 255
f = cv2.GaussianBlur(np.minimum(np.clip(r / 330, 0.12, 1) * 62, cv2.distanceTransform(fuite, cv2.DIST_L2, 5) * 0.6), (0, 0), 4)          # de moins en moins près du cadre et des planètes : rien ne déborde
a.flux = np.dstack([dx / r * f, dy / r * f]).astype(np.float32)

a.zone(1, ellipse(720, 785, 100, 84), flou=6); a.zone(2, _poly([(560, 660), (880, 660), (895, 940), (720, 955), (545, 940)]) & ~ellipse(720, 785, 108, 92), flou=12)
a.zone(3, ellipse(724, 468, 90, 90), flou=34); a.zone(4, planete & vitre, flou=6)
a.zone(5, _poly([(40, 240), (85, 240), (70, 390), (35, 390)]) | ellipse(82, 625, 62, 50), flou=8); a.zone(6, _poly([(1355, 240), (1400, 240), (1400, 385), (1360, 385)]) | ellipse(1350, 622, 62, 52), flou=8)
a.zone(7, _poly([(915, 720), (1010, 720), (1020, 960), (915, 960)]), flou=6); a.zone(8, _poly([(1060, 760), (1215, 760), (1215, 840), (1080, 840)]), flou=6); a.zone(9, _poly([(1110, 920), (1290, 920), (1300, 1060), (1120, 1060)]), flou=6)
a.zone(10, _poly([(1260, 870), (1400, 870), (1400, 1000), (1300, 980)]) | _poly([(1120, 850), (1240, 850), (1240, 870), (1120, 870)]), flou=6); a.zone(11, _poly([(620, 1030), (820, 1030), (820, 1080), (620, 1080)]), flou=8)
a.zone(12, _poly([(790, 200), (860, 0), (1010, 0), (900, 240), (780, 340)]), flou=24); a.zone(13, _poly([(900, 480), (870, 420), (1100, 240), (1300, 90), (1250, 230), (1060, 400)]), flou=24)
a.sauver(80)
if len(sys.argv) > 1: a.planche(sys.argv[1])
