# Relance orbitale : le dé (entier, et ses faces redressées pour le faire culbuter en vrai 3D), ses jets d'or, l'éclat du limbe, astéroïdes, comète.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('rejouer')
de = [(735, 352), (750, 310), (765, 270), (775, 230), (782, 205), (790, 193), (800, 184), (812, 177), (830, 170), (850, 163), (900, 148), (935, 136), (960, 134), (975, 138), (990, 150), (1020, 176), (1060, 210),
      (1090, 238), (1105, 253), (1113, 273), (1115, 295), (1108, 312), (1085, 347), (1066, 387), (1047, 420), (1032, 438), (1010, 450), (960, 474), (925, 494), (905, 511), (890, 515), (875, 513), (850, 492), (800, 451), (750, 401), (738, 386), (733, 367)]
M = a.detoure(de, marge=3, coeur=10)
limbe = [(0, 640), (60, 590), (130, 552), (200, 530), (300, 520), (400, 544), (500, 586), (570, 630), (640, 692), (690, 752), (728, 830), (750, 920), (756, 1000), (752, 1080), (0, 1080)]
planete = _poly(limbe)

roches = [[(1306, 530), (1315, 507), (1335, 498), (1356, 508), (1364, 532), (1352, 556), (1330, 562), (1312, 555)], [(1342, 640), (1352, 612), (1375, 603), (1396, 615), (1400, 645), (1388, 668), (1365, 674), (1348, 662)],
          [(1131, 750), (1140, 726), (1160, 717), (1180, 728), (1184, 752), (1172, 770), (1150, 774), (1134, 768)], [(1085, 832), (1095, 808), (1118, 800), (1140, 812), (1145, 835), (1130, 854), (1105, 855), (1090, 846)],
          [(1246, 868), (1254, 835), (1268, 806), (1300, 790), (1330, 795), (1346, 822), (1344, 860), (1322, 886), (1285, 894), (1258, 884)], [(1148, 975), (1155, 940), (1178, 908), (1210, 900), (1238, 914), (1250, 950), (1236, 988), (1200, 1004), (1165, 1000)],
          [(1005, 1028), (1014, 1002), (1040, 993), (1064, 1004), (1071, 1024), (1055, 1045), (1028, 1050), (1010, 1042)], [(1091, 1050), (1102, 1026), (1124, 1020), (1142, 1034), (1144, 1055), (1126, 1070), (1104, 1070)],
          [(1338, 765), (1346, 745), (1364, 740), (1380, 752), (1380, 772), (1364, 784), (1346, 780)], [(1366, 900), (1376, 882), (1394, 878), (1400, 896), (1392, 918), (1374, 922)],
          [(1250, 432), (1258, 416), (1274, 412), (1284, 426), (1278, 442), (1262, 446)], [(1324, 376), (1332, 364), (1348, 364), (1352, 380), (1340, 392), (1328, 388)]]
Mr = [_poly(p) for p in roches]

jets = _poly([(742, 385), (890, 510), (975, 480), (985, 510), (905, 610), (730, 770), (690, 755), (600, 655), (600, 620), (690, 460)])
eclat = _poly([(395, 300), (470, 300), (600, 330), (720, 400), (760, 400), (900, 520), (990, 490), (1000, 540), (900, 640), (790, 760), (745, 850), (740, 850), (690, 850), (560, 850), (500, 700), (430, 600), (400, 560), (330, 530), (380, 500), (430, 480), (395, 350)])
comete = _poly([(292, 138), (306, 112), (420, 70), (560, 18), (566, 34), (430, 92), (336, 142)])
anneaux = np.zeros((HT, L), np.uint8)
cv2.polylines(anneaux, [np.array([(125, 620), (150, 540), (200, 470), (300, 390), (450, 325), (600, 292), (760, 290), (925, 328), (1060, 400), (1185, 480), (1235, 570), (1252, 660), (1225, 760), (1150, 850), (1000, 950), (850, 1000), (700, 1033)], np.int32)], False, 255, 110)

ciel_trou = (dilate(M, 34) & ~(_poly([(1085, 0), (1440, 0), (1440, 330), (1120, 330), (1085, 230)]) & ~dilate(M, 5)) | (jets | eclat) | comete | np.bitwise_or.reduce(Mr)) & ~dilate(planete, 10)
a.ciel(ciel_trou, interdit=dilate(planete, 30) | anneaux | dilate(jets | eclat | M, 20) | np.bitwise_or.reduce([dilate(m, 8) for m in Mr]), marge=7, graine=3)

gauche = np.zeros((HT, L), np.uint8)                                  # l'arc d'orbite que croisent les longs rais : on garde l'original
cv2.polylines(gauche, [np.array([(330, 372), (450, 325), (600, 295), (690, 290)], np.int32)], False, 255, 46)
g = cv2.GaussianBlur(gauche, (0, 0), 6).astype(np.float32)[..., None] / 255; a.decor = (a.decor * (1 - g) + a.im * g).astype(np.uint8)

# le limbe sans sa lueur d'or : l'or n'ajoute presque rien au bleu, c'est donc le bleu qui donne la roche éclairée en sarcelle
b = a.im[..., 2].astype(np.float32)
sarc = np.dstack([b * 0.26, b * 0.8, b * 0.88])
ys, xs = np.nonzero(np.ones((HT, L), bool)); dist = cv2.distanceTransform(planete, cv2.DIST_L2, 5)
fort = np.interp(dist, [0, 7, 13, 40, 110], [1.35, 1.25, 0.7, 0.5, 0.62])[..., None]
w = cv2.GaussianBlur((eclat | jets) & dilate(planete, 10), (0, 0), 14).astype(np.float32)[..., None] / 255
pl = cv2.GaussianBlur(dilate(planete, 7), (0, 0), 2).astype(np.float32)[..., None] / 255
w = np.clip(w * 1.6, 0, 1) * pl
a.decor = np.clip(a.decor * (1 - w) + np.minimum(sarc * fort, (190, 232, 228)) * w, 0, 255).astype(np.uint8)

# l'orbite passait derrière le dé : on la prolonge, au même grain
rng = np.random.default_rng(5); P0, P1, P2, P3 = [np.array(p, np.float32) for p in [(700, 290), (850, 288), (985, 340), (1112, 428)]]
for d, clair in ((0, 1.0), (26, 0.45)):
    for q in np.linspace(0, 1, 420):
        p = (1 - q) ** 3 * P0 + 3 * (1 - q) ** 2 * q * P1 + 3 * (1 - q) * q * q * P2 + q ** 3 * P3
        x, y = int(p[0] // 5 * 5), int((p[1] + d) // 5 * 5); n = hash((x, y)) % 97 / 97
        if d and n < 0.45: continue
        a.decor[y:y + 5, x:x + 5] = np.maximum(a.decor[y:y + 5, x:x + 5], (np.array([44, 128, 138]) * clair * (0.65 + 0.5 * n)).astype(np.uint8))

# le ciel refait derrière les jets a un creux noir : on y remonte un fond de nuit, au grain du reste
fond_ = cv2.GaussianBlur(a.decor.astype(np.float32), (0, 0), 46) * (0.8 + 0.3 * cv2.resize(np.random.default_rng(8).random((HT // 4, L // 4)).astype(np.float32), (L, HT), interpolation=cv2.INTER_NEAREST))[..., None]
k = cv2.GaussianBlur(dilate(jets | eclat | M, 30) & ~dilate(planete, 14), (0, 0), 12).astype(np.float32)[..., None] / 255; a.decor = np.clip(a.decor * (1 - k) + np.maximum(a.decor, np.minimum(fond_, (16, 34, 42))) * k, 0, 255).astype(np.uint8)
# les jets se prolongent jusque sous le centre du dé : quand il s'écarte, la lumière le touche toujours
brut = np.clip(a.im.astype(np.float32) - a.decor, 0, 255); d = a.im * (brut[..., :1] / np.maximum(a.im[..., :1], 24.0))          # sa couleur peinte, dosée par le rouge : la nébuleuse n'en a pas, elle ne suit donc pas les jets
ax = np.array([286.0, -378.0]) / 474; sous = dilate(M, 5) > 0; net = (jets > 0) & ~sous; d[sous] = 0
for r in range(6, 190, 4):                                             # on recopie, de proche en proche, la lumière prise plus bas dans l'axe
    g = cv2.warpAffine(np.where(net[..., None], d, 0), np.float32([[1, 0, ax[0] * r], [0, 1, ax[1] * r]]), (L, HT), flags=cv2.INTER_NEAREST)
    k = (g.max(2) > 8) & sous & (d.max(2) < 8); d[k] = g[k]
# des bords fondus, sur les côtés comme aux deux bouts
yy, xx = np.mgrid[0:HT, 0:L]; long = (xx - 639) * ax[0] + (yy - 700) * ax[1]
large_ = dilate(jets, 30) > 0; forme = ((large_ & ~sous) | (sous & (d[..., 0] > 12))).astype(np.uint8) * 255; forme = cv2.morphologyEx(forme, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); cote = cv2.GaussianBlur(np.clip(cv2.distanceTransform(cv2.copyMakeBorder(forme, 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5)[1:-1, 1:-1] / 30, 0, 1), (0, 0), 4)
pied = np.clip((long + 6) / 84, 0, 1); pied = pied * pied * (3 - 2 * pied); tete = np.clip((478 - long) / 110, 0, 1)
part = cote * pied * tete; jo = (d * part[..., None]).astype(np.uint8)
ys, xs = np.nonzero(jo.max(2) > 3); a.calques.append(('jets', jo[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(), xs.min(), ys.min(), True))
# l'éclat du limbe : le reste de la lumière, y compris le pied des jets
m = cv2.GaussianBlur(eclat & ~M, (0, 0), 5).astype(np.float32)[..., None] / 255; voile = 1 - cv2.GaussianBlur(dilate(jets, 50), (0, 0), 24).astype(np.float32) / 255 * np.clip((long - 50) / 90, 0, 1)      # rien ne reste en creux de part et d'autre quand ils s'affinent
reste = (brut * m * (1 - part * np.clip(long / 40, 0, 1))[..., None] * voile[..., None]).astype(np.uint8)
ys, xs = np.nonzero(reste.max(2) > 3); a.calques.append(('eclat', reste[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(), xs.min(), ys.min(), True))
a.lumiere('aura', dilate(M, 34) & ~dilate(M, 1) & ~dilate(jets | eclat, 4), flou=3)
a.lumiere('comete', comete, flou=3)
a.calque('de', M)

# les faces, redressées en carrés : le dé peint est un cube presque parfait vu sans perspective
C = 236; A_, B_, C_, N_, D_, E_, F_ = (795, 190), (960, 130), (1114, 275), (943, 335), (735, 380), (890, 508), (1040, 434)
plein = cv2.inpaint(cv2.cvtColor(a.im, cv2.COLOR_RGB2BGR)[100:540, 700:1140], 255 - erode(M, 6)[100:540, 700:1140], 5, cv2.INPAINT_TELEA)
base = a.im.copy(); base[100:540, 700:1140] = cv2.cvtColor(plein, cv2.COLOR_BGR2RGB)
carre = np.float32([(0, 0), (C, 0), (C, C), (0, C)])
def face(q): return cv2.warpPerspective(base, cv2.getPerspectiveTransform(np.float32(q), carre), (C, C), flags=cv2.INTER_LINEAR)
quatre = face([A_, N_, E_, D_]); etoile = face([A_, B_, C_, N_]); cinq = face([N_, C_, F_, E_])
coins = np.zeros((C, C), np.uint8); cv2.rectangle(coins, (16, 0), (C - 17, C), 255, -1); cv2.rectangle(coins, (0, 16), (C, C - 17), 255, -1)
for p in ((16, 16), (C - 17, 16), (16, C - 17), (C - 17, C - 17)): cv2.circle(coins, p, 16, 255, -1)
for i, (nom, f) in enumerate((('face4', quatre), ('face1', etoile), ('face5', cinq))):
    im = np.zeros_like(a.im); m = np.zeros((HT, L), np.uint8); im[100:100 + C, 100 + i * 300:100 + i * 300 + C] = np.clip(f.astype(np.float32) * (1.1 if i < 2 else 1.5), 0, 255); m[100:100 + C, 100 + i * 300:100 + i * 300 + C] = coins
    a.calque(nom, m, doux=0, source=im)
for i, m in enumerate(Mr): a.calque(f'roche{i}', m, doux=1)

a.zone(1, _poly([(140, 250), (20, 400), (40, 250), (200, 110), (330, 150)]), flou=20); a.zone(2, _poly([(1090, 300), (1200, 60), (1330, 40), (1330, 130), (1200, 290)]), flou=18)
a.zone(3, planete & ~_poly([(300, 480), (760, 480), (760, 1080), (620, 1080), (560, 760), (420, 600)]), flou=16)
a.coule(erode(planete, 34), (-16, 12), flou=14)
a.sauver()
if len(sys.argv) > 1:
    a.planche(sys.argv[1]); cv2.imwrite(sys.argv[1].replace('.png', '_f.png'), cv2.cvtColor(np.hstack([quatre, etoile, cinq]), cv2.COLOR_RGB2BGR))
