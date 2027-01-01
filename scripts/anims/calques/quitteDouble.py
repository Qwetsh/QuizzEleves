# Orbite ou chute : le dé peint est déplié en six faces (il roule en vraie 3D), lunes, comète, soucoupe et rochers découpés.
# Les deux voies, leurs flèches (quatre temps chacune), l'orbe, le dôme et le trou noir sont des lumières du décor.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('quitteDouble')
de = [(718, 294), (804, 340), (805, 443), (718, 491), (634, 443), (634, 341)]
# — les six faces : une face peinte redressée, vidée de ses points, puis poinçonnée à chaque valeur
N = 120
def face(quad):
    return cv2.warpPerspective(a.im, cv2.getPerspectiveTransform(np.float32(quad), np.float32([(0, 0), (N, 0), (N, N), (0, N)])), (N, N), flags=cv2.INTER_LINEAR)
gau = face([(637, 342), (718, 387), (718, 487), (637, 441)])
lum = gau.max(2).astype(np.float32); pts = [(0.24, 0.26), (0.75, 0.24), (0.49, 0.5), (0.24, 0.76), (0.75, 0.75)]
trous = np.zeros((N, N), np.uint8)
for u, v in pts: cv2.circle(trous, (int(u * N), int(v * N)), 17, 255, -1)
vide = cv2.inpaint(gau, trous, 4, cv2.INPAINT_TELEA)
rng = np.random.default_rng(4); vide = np.clip(vide.astype(np.float32) * (1 + 0.10 * cv2.resize(rng.normal(size=(40, 40)).astype(np.float32), (N, N), interpolation=cv2.INTER_NEAREST)[..., None]), 0, 255)
yy, xx = np.mgrid[0:N, 0:N]; bord = np.minimum(np.minimum(xx, yy), np.minimum(N - 1 - xx, N - 1 - yy))
vide = vide * 1.12 + np.clip(1 - bord / 9, 0, 1)[..., None] ** 1.5 * np.array([70, 190, 150]); vide[bord < 3] = vide[bord < 3] * 0.4 + np.array([170, 255, 226]) * 0.6
def points(valeur):
    f = vide.copy(); g, m, d = 0.25, 0.5, 0.75
    for u, v in {1: [(m, m)], 2: [(g, g), (d, d)], 3: [(g, g), (m, m), (d, d)], 4: [(g, g), (d, g), (g, d), (d, d)], 5: [(g, g), (d, g), (m, m), (g, d), (d, d)], 6: [(g, g), (d, g), (g, m), (d, m), (g, d), (d, d)]}[valeur]:
        q = np.sqrt((xx / N - u) ** 2 + (yy / N - v) ** 2) * N; r = 12.5
        f = np.where((q < r + 3.5)[..., None], np.array([3, 30, 26]), f); k = np.clip((r - q) / 4, 0, 1)[..., None]
        f = np.where((q < r)[..., None], np.array([40, 205, 160]) * (1 - k) + np.array([190, 255, 236]) * k, f); f = np.where((np.hypot(xx / N - u + 0.03, yy / N - v + 0.03) * N < 4.5)[..., None], 255, f)
    return np.clip(f, 0, 255).astype(np.uint8)
# — objets du ciel —
LUNES = [(165, 113, 15), (466, 131, 15)]
ROCHES = [(860, 1027, 41), (1030, 1050, 26), (1335, 795, 33), (1376, 713, 30), (1401, 624, 20), (1327, 565, 21), (1285, 687, 18), (1358, 490, 24)]
Ml = [a.detoure(ellipse(x, y, r, r), marge=3, coeur=6) for x, y, r in LUNES]; Mr = [a.detoure(ellipse(x, y, r, r), marge=4, coeur=max(4, r // 3)) for x, y, r in ROCHES]
soucoupe = a.detoure([(1297, 212), (1304, 212), (1306, 250), (1318, 275), (1345, 288), (1390, 300), (1392, 310), (1350, 328), (1330, 345), (1310, 360), (1303, 392), (1296, 392), (1290, 360), (1268, 345), (1235, 328), (1190, 310), (1192, 300), (1245, 288), (1280, 275), (1292, 250)], marge=3, coeur=7) | a.fin([(1290, 212), (1312, 212), (1312, 262), (1290, 262)], 70)
comete = _poly([(826, 192), (826, 172), (985, 0), (1060, 0), (1010, 60), (850, 196)])
station = _poly([(170, 280), (480, 260), (500, 420), (570, 260), (720, 225), (870, 260), (960, 330), (1000, 270), (1200, 340), (1240, 560), (1180, 780), (1020, 880), (1010, 1000), (560, 1080), (240, 1080), (230, 820), (170, 560)])
trou = ellipse(1185, 930, 250, 225); astres = ellipse(1265, 60, 165, 135) | ellipse(318, 110, 225, 80) | ellipse(155, 230, 46, 46) | ellipse(130, 655, 110, 130) | _poly([(270, 150), (370, 150), (380, 360), (260, 360)])
petites = np.bitwise_or.reduce([ellipse(x, y, 26, 26) for x, y in [(57, 67), (415, 234), (91, 377), (105, 786), (988, 266), (1190, 77)]])
a.ciel(np.bitwise_or.reduce([soucoupe, comete, *Mr[3:]]), interdit=petites | station | trou | astres | np.bitwise_or.reduce(Mr), graine=3, marge=6)
for i in (0, 1, 2): x, y, r = ROCHES[i]; a.boucher(Mr[i], source=ellipse(x, y, r * 3, r * 3) & ~dilate(np.bitwise_or.reduce(Mr), 6) & ~station, marge=6, graine=3, echelles=(4, 2, 1))
for m, (x, y, r) in zip(Ml, LUNES): a.boucher(m, source=ellipse(318, 108, 200, 62) & ~ellipse(318, 105, 72, 62) & ~dilate(Ml[0] | Ml[1], 8), marge=5, graine=2, echelles=(4, 2, 1))
# derrière le dé : l'intérieur du dôme, interpolé d'un flanc à l'autre, avec le grain du flanc gauche
md = dilate(_poly(de), 5); ys, xs = np.nonzero(md); fond = a.decor.astype(np.float32).copy(); lis = cv2.GaussianBlur(fond, (0, 0), 5)
for y in range(ys.min(), ys.max() + 1):
    l = np.nonzero(md[y])[0]; x0, x1 = max(600, l.min() - 1), min(836, l.max() + 1); k = np.linspace(0, 1, x1 - x0 + 1)[:, None]; k = k * k * (3 - 2 * k)
    ix = np.arange(x0, x1 + 1); g = 600 + np.abs((ix - x0) % 60 - 30); grain_ = fond[y, g] - lis[y, g]
    a.decor[y, x0:x1 + 1] = np.clip(lis[y, x0 - 6] * (1 - k) + lis[y, x1 + 6] * k + grain_ * 0.5, 0, 255).astype(np.uint8)
a.lumiere('comete', comete, flou=6)
for i, m in enumerate(Ml): a.calque(f'lune{i}', m)
a.calque('soucoupe', soucoupe)
for i, m in enumerate(Mr): a.calque(f'roche{i}', m)
for v in range(1, 7): a.calques.append((f'face{v}', np.dstack([points(v), np.full((N, N), 255, np.uint8)]), 20 + (v - 1) % 6 * 130, 500, False))
# — lumières —
VERTES = [(402, 812), (445, 742), (457, 680), (435, 617), (388, 562), (343, 508), (313, 452), (318, 402)]; ROUGES = [(1040, 385), (1078, 410), (1105, 450), (1094, 500), (1053, 555), (996, 612), (974, 667), (993, 738)]
for i, (x, y) in enumerate(VERTES): a.zone(6 + i % 4, ellipse(x, y, 36, 34), flou=7)
for i, (x, y) in enumerate(ROUGES): a.zone(10 + i % 4, ellipse(x, y, 32, 28), flou=7)
libre = a.zones[..., 1] < 0.3; libre = np.where(libre, 255, 0).astype(np.uint8)
a.zone(1, _poly([(255, 365), (320, 350), (390, 360), (440, 375), (395, 430), (390, 470), (440, 500), (560, 545), (570, 600), (640, 650), (560, 690), (540, 740), (490, 830), (420, 870), (330, 840), (270, 810), (330, 760), (375, 690), (340, 620), (300, 570), (220, 500), (190, 400)]) & libre, flou=7)
a.zone(2, _poly([(1010, 375), (1080, 365), (1150, 395), (1185, 430), (1170, 480), (1100, 570), (1060, 620), (1060, 680), (1110, 760), (1150, 790), (1060, 860), (1010, 880), (960, 800), (900, 720), (870, 660), (900, 590), (930, 540), (1010, 500), (1050, 450), (1010, 400)]) & libre, flou=7)
a.zone(3, ellipse(318, 108, 200, 68) | _poly([(280, 150), (358, 150), (366, 350), (270, 350)]), flou=10)
a.zone(4, ellipse(1190, 925, 215, 170), flou=24); a.zone(5, ellipse(718, 500, 120, 48), flou=10)
a.zone(14, np.bitwise_or.reduce([ellipse(x, y, 18, 27) for x, y in [(219, 312), (441, 300), (212, 425), (259, 493), (351, 612), (320, 712), (549, 715), (410, 405), (537, 408)]]), flou=6)
a.zone(15, np.bitwise_or.reduce([ellipse(x, y, 18, 27) for x, y in [(1000, 310), (1094, 320), (1166, 365), (1019, 432), (1188, 522), (1082, 617), (905, 412), (959, 850)]]), flou=6)
a.coule(_poly([(285, 165), (352, 165), (360, 345), (278, 345)]), (0, -46), flou=6)
a.tourne(trou & ~_poly([(800, 700), (1100, 740), (1172, 782), (1125, 806), (1045, 868), (1015, 884), (1010, 990), (900, 1080), (800, 1080)]), flou=10)
a.sauver(80)
if len(sys.argv) > 1: a.planche(sys.argv[1])
