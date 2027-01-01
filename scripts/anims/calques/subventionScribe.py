# Bourse de l'Archiviste : bras mécanique, archiviste, auréole (complétée derrière la capuche), bureau, cité et planètes en calques ; chaque pièce du flot est découpée à part.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly, reboucher

a = Atelier('subventionScribe')
def rond(l): return np.bitwise_or.reduce([ellipse(*e) for e in l])
yy, xx = np.mgrid[0:HT, 0:L].astype(np.float32)
pieces = {'p0': ellipse(476, 447, 27, 28), 'p1': ellipse(535, 501, 27, 28), 'p2': ellipse(580, 559, 23, 21), 'p3': ellipse(491, 585, 22, 23), 'p4': ellipse(401, 455, 20, 20), 'p5': ellipse(508, 400, 21, 21), 'p6': ellipse(465, 524, 25, 18, 42), 'p7': ellipse(610, 614, 22, 17), 'p8': ellipse(645, 645, 21, 18), 'p9': ellipse(421, 398, 16, 18), 'p10': ellipse(547, 449, 15, 15),
          'd0': _poly([(458, 360), (476, 367), (476, 392), (458, 399), (440, 392), (440, 368)]), 'd1': _poly([(553, 590), (573, 597), (572, 620), (553, 629), (535, 620), (535, 598)]), 'd2': _poly([(531, 629), (549, 637), (549, 659), (531, 667), (513, 659), (513, 638)])}
pieces = {n: dilate(m, 1) for n, m in pieces.items()}; flot = np.bitwise_or.reduce(list(pieces.values()))
# ── bras mécanique : on rebouche l'or de sa bouche là où un dé le cachait
BRAS = [(0, 42), (30, 36), (52, 45), (62, 36), (85, 24), (106, 24), (152, 50), (154, 72), (162, 75), (180, 65), (200, 59), (300, 103), (302, 110), (325, 128), (345, 155), (390, 174), (410, 200), (413, 222), (432, 234), (436, 262), (442, 284), (467, 297), (476, 330), (474, 362), (458, 396), (430, 402), (392, 404), (372, 402), (350, 390), (338, 390), (315, 380), (282, 386), (245, 396), (205, 386), (193, 366), (160, 346), (152, 326), (130, 330), (80, 302), (62, 276), (40, 284), (0, 264)]
bouche = _poly([(388, 325), (420, 302), (464, 304), (472, 330), (470, 365), (452, 394), (395, 398), (384, 380)]); bras = (a.detoure(BRAS, marge=4, coeur=8) | erode(_poly(BRAS), 6) | bouche) & ~_poly([(474, 350), (500, 350), (500, 420), (470, 420)])
imB = reboucher(a.im, (dilate(pieces['d0'] | pieces['p9'] | ellipse(478, 360, 14, 16), 5) & dilate(bouche, 6)) > 0, (bouche & ~dilate(pieces['d0'] | pieces['p9'], 8)) > 0, 3, (4, 2))
# ── bureau et tout ce qui est posé dessus
globe = a.detoure(rond([(229, 630, 126, 112)]) | _poly([(220, 508), (240, 508), (242, 530), (218, 530)]) | _poly([(86, 634), (120, 634), (120, 652), (86, 652)]) | _poly([(340, 650), (368, 650), (368, 668), (340, 668)]), marge=4, coeur=10)
GAUCHE = [(0, 700), (10, 690), (17, 612), (14, 606), (35, 590), (43, 574), (31, 560), (34, 545), (55, 539), (77, 546), (79, 562), (70, 576), (86, 592), (97, 606), (94, 668), (101, 682), (101, 722), (112, 738), (135, 715), (330, 715), (312, 738), (366, 733), (372, 765), (385, 758), (396, 775), (412, 779), (418, 800)]
TAS = [(398, 812), (410, 800), (452, 790), (460, 782), (476, 778), (497, 786), (500, 785), (522, 782), (527, 775), (545, 770), (566, 776), (566, 756), (580, 748), (600, 748), (614, 760), (616, 776), (650, 782), (662, 786), (664, 778), (682, 772), (703, 780), (704, 804), (740, 806), (768, 816), (772, 830)]
DROITE = [(905, 824), (934, 822), (932, 772), (956, 756), (953, 748), (985, 724), (1022, 724), (1034, 736), (1034, 702), (1050, 693), (1166, 691), (1182, 699), (1247, 699), (1247, 735), (1266, 742), (1264, 790), (1272, 775), (1272, 618), (1290, 610), (1306, 606), (1310, 588), (1318, 574), (1326, 570), (1327, 547), (1333, 547), (1335, 572), (1345, 588), (1352, 606), (1366, 608), (1364, 548), (1386, 524), (1396, 514), (1398, 497), (1403, 497), (1406, 514), (1430, 546), (1430, 606), (1440, 612), (1440, 1080), (0, 1080)]
bureau = _poly(GAUCHE + TAS + DROITE) | globe; bureau = (a.detoure(bureau, marge=3, coeur=5, plein=False) | erode(bureau, 4) | _poly(TAS + [(905, 826), (905, 900), (398, 900)])) & dilate(bureau, 3)
# ── l'archiviste, mains comprises ; un peu de robe ajoutée sous le bord du bureau
ARCH = [(593, 520), (600, 504), (635, 470), (660, 449), (700, 436), (706, 418), (725, 394), (740, 360), (748, 330), (754, 290), (758, 262), (775, 240), (810, 221), (850, 213), (890, 218), (925, 244), (951, 276), (936, 300), (946, 350), (962, 370), (982, 395), (987, 412), (1040, 439), (1085, 454), (1112, 475), (1126, 520), (1141, 560), (1151, 592), (1146, 620), (1157, 660), (1172, 700), (1172, 870), (410, 870), (418, 790), (427, 740), (438, 700), (440, 682), (428, 676), (408, 662), (394, 650), (379, 632), (375, 608), (386, 602), (400, 605), (416, 607), (438, 612), (433, 600), (418, 590), (404, 573), (401, 558), (412, 551), (430, 557), (442, 572), (456, 583), (482, 588), (515, 602), (535, 618), (562, 598), (580, 570), (604, 535)]
arch = a.detoure(ARCH, marge=4, coeur=8) | erode(_poly(ARCH), 6)
cache = dilate(flot, 5) & arch; imA = reboucher(a.im, cache > 0, (arch & ~dilate(flot, 8) & ~bureau & _poly([(375, 540), (760, 540), (760, 720), (375, 720)])) > 0, 5, (4, 2))
imA = reboucher(imA, (bureau & arch & dilate(arch & ~bureau, 22)) > 0, (arch & ~dilate(bureau, 3) & ~dilate(flot, 6) & _poly([(420, 680), (1172, 560), (1172, 860), (420, 860)])) > 0, 6, (4, 2)); arch &= ~bureau | dilate(arch & ~bureau, 20)
YEUX = rond([(778, 370, 14, 15), (830, 369, 16, 15)]); g = cv2.GaussianBlur(YEUX, (0, 0), 3).astype(np.float32)[..., None] / 255; imN = np.clip(imA * (1 - 0.9 * g), 0, 255).astype(np.uint8)
CITE = [(1139, 375), (1160, 364), (1166, 350), (1171, 345), (1171, 317), (1178, 317), (1179, 345), (1195, 341), (1202, 330), (1202, 269), (1214, 269), (1216, 330), (1228, 322), (1229, 227), (1237, 227), (1239, 245), (1243, 245), (1244, 221), (1264, 223), (1266, 300), (1275, 305), (1277, 266), (1285, 260), (1286, 180), (1297, 175), (1299, 144), (1329, 146), (1331, 180), (1339, 170), (1346, 167), (1346, 265), (1358, 262), (1361, 239), (1368, 239), (1371, 265), (1389, 274), (1389, 325), (1413, 345), (1415, 312), (1422, 312), (1424, 345), (1438, 352), (1438, 386), (1425, 402), (1405, 411), (1402, 456), (1395, 490), (1390, 456), (1375, 446), (1361, 456), (1357, 516), (1350, 470), (1346, 522), (1325, 522), (1320, 537), (1308, 522), (1300, 542), (1293, 582), (1287, 562), (1282, 532), (1268, 557), (1262, 532), (1239, 532), (1239, 519), (1260, 515), (1250, 502), (1240, 496), (1230, 472), (1215, 472), (1212, 522), (1202, 492), (1192, 446), (1185, 432), (1159, 432), (1157, 411), (1147, 410), (1139, 402)]
cite = a.detoure(CITE, marge=3, coeur=4) | erode(_poly(CITE), 3)
planetes = {'planete0': ellipse(45, 460, 53, 56), 'planete1': ellipse(1126, 70, 42, 42), 'planete2': ellipse(1249, 91, 21, 21), 'planete3': ellipse(552, 247, 25, 25)}; planetes = {n: a.detoure(m, marge=3, coeur=6) for n, m in planetes.items()}; pl = np.bitwise_or.reduce(list(planetes.values()))
# ── le ciel, vide
AX, AY = 865, 367; rayon = np.hypot(xx - AX, yy - AY); disque = np.where(rayon < 252, 255, 0).astype(np.uint8); coulee = _poly([(365, 405), (395, 395), (480, 335), (560, 345), (590, 380), (600, 450), (640, 450), (600, 520), (620, 600), (560, 690), (440, 690), (395, 560), (395, 500), (372, 480)])
gal = ellipse(470, 150, 190, 130, -32); mats = _poly([(120, 380), (155, 380), (155, 600), (120, 600)]) | _poly([(1180, 540), (1250, 540), (1250, 710), (1160, 710)])
a.ciel(pl | cite, interdit=bras | arch | bureau | disque | coulee | gal | mats, marge=4, graine=2, flou=34)
plein = dilate(bras | arch | bureau, 5) | disque | coulee; a.ciel(plein & ~_poly([(0, 900), (L, 900), (L, HT), (0, HT)]), interdit=gal | mats | bureau | _poly([(0, 840), (L, 840), (L, HT), (0, HT)]), marge=0, graine=8, flou=46)
a.decor[900:] = (a.decor[899:900] * np.linspace(1, 0.2, HT - 900)[:, None, None]).astype(np.uint8)
a.symetrie(dilate(bras, 6) & ellipse(447, 172, 170, 105, -32) & ~ellipse(342, 97, 40, 40), (447, 172), flou=8)
# ── l'auréole : lumière ajoutée au ciel ; la part cachée par la capuche est prise à l'opposé, ou un quart de tour plus loin
vu = np.where((rayon > 120) & (rayon < 250), 255, 0).astype(np.uint8) & ~dilate(arch, 5); d = np.clip(a.im.astype(np.float32) - a.decor.astype(np.float32), 0, 255); coul = d.max(2); d *= np.clip((coul - 16) / 26, 0, 1)[..., None] * np.clip((d[..., 0] - d[..., 2] + 26) / 30, 0, 1)[..., None]
d[vu == 0] = 0; reste = (rayon > 120) & (rayon < 250) & (vu == 0)
for ang in (180, 90, 270, 45, 135, 225, 315):
    M = cv2.getRotationMatrix2D((AX, AY), ang, 1); r = cv2.warpAffine(d * (vu > 0)[..., None], M, (L, HT)); v = cv2.warpAffine(vu, M, (L, HT), flags=cv2.INTER_NEAREST) > 0; ok = reste & v; d[ok] = r[ok]; reste &= ~ok
m = d.max(2); q = np.where(m < 18, 0, np.round(m / 12) * 12); d = np.clip(d / np.maximum(m, 1)[..., None] * q[..., None], 0, 255).astype(np.uint8); a.calques.append(('aureole', d[AY - 252:AY + 252, AX - 252:AX + 252], AX - 252, AY - 252, True))
for n, m in planetes.items(): a.calque(n, m)
a.calque('cite', cite); a.calque('archiviste', arch, source=imN); a.calque('bureau', bureau); a.calque('bras', bras, source=imB)
# ── lumières : elles s'ajoutent à la peinture
garde, a.decor = a.decor, imN; a.lumiere('yeux', YEUX, flou=3, gain=1.1)
f = a.im.astype(np.float32); or_ = np.where((f[..., 0] > 105) & (f[..., 0] - f[..., 2] > 38), 255, 0).astype(np.uint8); a.decor = np.zeros_like(garde)
a.lumiere('tapis', dilate(or_ & _poly([(290, 862), (790, 862), (790, 1080), (290, 1080)]), 1), flou=1, gain=0.85); a.lumiere('oeil', ellipse(322, 230, 36, 42), flou=3, gain=0.8)
a.lumiere('cristalD', _poly([(1308, 672), (1350, 672), (1358, 685), (1358, 770), (1348, 780), (1310, 780), (1300, 770), (1300, 685)]) | ellipse(1326, 803, 12, 16), flou=3, gain=0.8); a.lumiere('cristalG', ellipse(47, 695, 13, 38), flou=3, gain=0.8); a.lumiere('bijoux', rond([(793, 615, 16, 32), (695, 500, 14, 14), (917, 511, 17, 17), (945, 480, 13, 13), (794, 503, 10, 22)]), flou=4, gain=0.8); a.decor = garde
for i, (nom, px, x, y, add) in enumerate(a.calques):          # lumières allégées : intensités par paliers
    if add and nom != 'aureole': q0 = px.astype(np.float32); m = q0.max(2); q = np.where(m < 20, 0, np.round(m / 12) * 12); a.calques[i] = (nom, np.clip(q0 / np.maximum(m, 1)[..., None] * q[..., None], 0, 255).astype(np.uint8), x, y, add)
for n, m in pieces.items(): a.calque(n, m)
a.tourne(ellipse(447, 172, 175, 108, -32), flou=22)
a.coule(ellipse(1250, 480, 260, 190), (22, -14), flou=50)
a.zone(1, ellipse(447, 172, 60, 36, -32), flou=22); a.zone(2, ellipse(1240, 520, 200, 110, -25), flou=50)
a.sauver(80)
if len(sys.argv) > 1: a.planche(sys.argv[1])
