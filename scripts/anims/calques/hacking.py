# Intrusion système : pirate (cape, bras, veines rouges), trois drones, et l'hologramme en calques de lumière — crâne, mâchoire, chaînes, alerte.
# Sous l'hologramme, le décor garde le plus sombre de la peinture et du rebouchage : crâne posé = peinture exacte ; crâne éteint = parasites.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('hacking')
MAIN = [(545, 536), (562, 543), (582, 549), (600, 538), (615, 520), (640, 513), (660, 508), (668, 498), (690, 488), (715, 478), (735, 468), (746, 463), (759, 467), (749, 479), (736, 484), (727, 491), (746, 491), (759, 499), (762, 512), (737, 507), (742, 522), (744, 541), (736, 551), (727, 533), (714, 532), (700, 537), (671, 542),
        (667, 560), (642, 587), (612, 622), (577, 652), (555, 655), (520, 650), (498, 641)]
CORPS = [(340, 378), (345, 364), (370, 344), (395, 314), (420, 297), (445, 288), (475, 290), (505, 304), (535, 329), (557, 350), (556, 366), (551, 380), (547, 410), (542, 440), (531, 461), (513, 479), (504, 484), (520, 507), (531, 524), (546, 530), (543, 541), (520, 555), (500, 580), (488, 610), (492, 640), (497, 664), (512, 664), (531, 674), (546, 689),
         (560, 679), (580, 667), (601, 674), (616, 689), (621, 704), (605, 702), (590, 707), (560, 710), (540, 714), (515, 710), (500, 704), (491, 735), (499, 760), (502, 790), (521, 830), (546, 870), (576, 905), (601, 945), (616, 985), (619, 1020), (611, 1080), (0, 1080), (0, 850), (58, 847), (53, 835), (58, 800), (83, 774), (105, 753), (130, 743),
         (165, 723), (199, 689), (211, 660), (204, 625), (192, 592), (215, 578), (225, 563), (240, 543), (249, 500), (264, 479), (289, 454), (305, 444), (314, 440), (312, 415), (325, 407), (345, 404), (352, 395)]
bas = _poly([(0, 640), (700, 640), (700, 1080), (0, 1080)])
corps = (a.detoure(CORPS, marge=3, coeur=6) & ~bas) | (_poly(CORPS) & bas); bras = a.detoure(MAIN, marge=3, coeur=5)
bras_large = (bras | _poly([(470, 590), (500, 560), (548, 538), (560, 600), (540, 652), (498, 641), (475, 620)])) & ~_poly([(0, 0), (470, 0), (470, 1080), (0, 1080)]); corps &= ~(bras & ~_poly([(0, 0), (500, 0), (500, 1080), (0, 1080)]))
D1 = a.detoure(ellipse(538, 155, 74, 74) | _poly([(466, 130), (612, 130), (612, 182), (466, 182)]), marge=3, coeur=10); D2 = a.detoure(ellipse(1361, 331, 72, 72) | _poly([(1286, 308), (1310, 308), (1310, 356), (1286, 356)]), marge=3, coeur=10)
D3 = a.detoure(ellipse(172, 535, 37, 48), marge=3, coeur=8)
crane = _poly([(766, 240), (800, 212), (850, 198), (925, 198), (958, 230), (958, 365), (932, 402), (902, 413), (795, 413), (766, 396)]); dents = _poly([(798, 413), (902, 413), (900, 468), (802, 468)])
cg = _poly([(648, 362), (700, 358), (748, 398), (802, 478), (832, 548), (802, 560), (735, 514), (688, 452), (640, 392)]) & ~dilate(bras, 2); cd = _poly([(1160, 200), (1166, 262), (1088, 362), (1062, 424), (992, 442), (934, 500), (934, 542), (884, 572), (848, 545), (880, 480), (958, 420), (958, 370), (1008, 325), (1058, 320), (1068, 262)])
al = dilate(_poly([(1015, 255), (1060, 140), (1108, 242)]), 12); holo = crane | dents | cg | cd | al
cadre = _poly([(655, 210), (1128, 118), (1128, 365), (1095, 380), (1078, 520), (1042, 528), (1015, 620), (910, 620), (880, 560), (790, 560), (760, 620), (670, 620)])
a.boucher(holo, source=cadre & ~dilate(holo, 8) & ~dilate(bras, 6), marge=1, graine=3, echelles=(8, 4, 2))
f = cv2.GaussianBlur(holo, (0, 0), 3).astype(np.float32)[..., None] / 255
a.decor = np.clip(np.minimum(a.decor, a.im) * f + a.decor * (1 - f), 0, 255).astype(np.uint8)
a.lumiere('crane', crane, flou=1.2); a.lumiere('dents', dents, flou=1.2); a.lumiere('chaineG', cg, flou=2); a.lumiere('chaineD', cd, flou=2); a.lumiere('alerte', al, flou=3)
# deux fantômes du crâne, rouge et cyan, pour l'aberration des parasites
d = np.clip(a.im.astype(np.float32) - a.decor, 0, 255) * (cv2.GaussianBlur(crane | dents, (0, 0), 1.2).astype(np.float32) / 255)[..., None]; g = d.max(2)[196:472, 762:962]
for nom, coul in (('rouge', (1, 0.12, 0.25)), ('cyan', (0.1, 0.75, 1))): a.calques.append((nom, (g[..., None] * np.array(coul)).astype(np.uint8), 762, 196, True))
ciel = _poly([(0, 110), (330, 160), (375, 260), (375, 600), (0, 610)]) & ~dilate(corps, 6)
a.ciel(D3, interdit=~ciel | ellipse(75, 300, 90, 90) | ellipse(262, 300, 70, 130), graine=3, marge=4)
tout = corps | bras_large                                   # seul le pourtour est rebouché : le cœur reste caché par le calque
a.boucher(tout & ~erode(tout, 34), sauf=dilate(corps | bras_large | D1 | D2, 6), marge=2, graine=2, echelles=(8, 4, 2))
a.boucher(D1 | D2, sauf=dilate(D1 | D2 | corps | bras_large, 4), marge=2, graine=4, echelles=(8, 4, 2))
a.calque('drone0', D1); a.calque('drone1', D2); a.calque('drone2', D3); a.calque('bras', bras_large); a.calque('corps', corps)
r, v, b = [a.im[..., i].astype(np.float32) for i in range(3)]
rouge = np.where((r > 105) & (r > v * 1.55) & (r > b * 1.25), 255, 0).astype(np.uint8)
w = cv2.GaussianBlur(rouge & erode(corps, 2), (0, 0), 1.6).astype(np.float32)[..., None] / 255; px = (a.im * w * np.array([1, 0.45, 0.45])).astype(np.uint8); ys, xs = np.nonzero(px.max(2) > 6)
a.calques.append(('veines', px[ys.min():ys.max() + 1, xs.min():xs.max() + 1], xs.min(), ys.min(), True))
# — lumières —
sc = [[(512, 655), (700, 655), (640, 715), (625, 690), (560, 665)], [(715, 672), (930, 700), (850, 775), (655, 735)], [(965, 712), (1180, 745), (1095, 830), (885, 785)], [(1122, 805), (1215, 800), (1180, 855), (1105, 850)]]
ecrans = np.bitwise_or.reduce([_poly(p) for p in sc]) & ~dilate(corps, 4)
G = [[(606, 290), (678, 280), (668, 372), (598, 372)], [(568, 458), (650, 462), (635, 520), (590, 535), (553, 545)]]; HD = [(1195, 175), (1410, 140), (1412, 250), (1300, 290), (1290, 305), (1198, 315)]; MD = [(1105, 388), (1302, 370), (1288, 555), (1082, 525)]; GL = [(1048, 528), (1258, 535), (1222, 716), (1004, 686)]
a.zone(1, _poly([(800, 535), (865, 535), (870, 600), (905, 662), (745, 655), (795, 600)]), flou=5)
a.zone(13, ellipse(718, 245, 34, 44), flou=3); a.zone(3, np.bitwise_or.reduce([_poly(p) for p in G]), flou=3); a.zone(4, _poly(HD) & ~dilate(D2, 3), flou=3); a.zone(6, _poly(GL), flou=3); a.zone(5, _poly(MD), flou=3)
a.zone(7, ecrans, flou=5); a.zone(9, _poly([(1290, 640), (1440, 620), (1440, 800), (1290, 800)]) | ellipse(1310, 860, 50, 50), flou=14)
a.zone(10, _poly([(770, 120), (950, 78), (960, 100), (780, 145)]) | _poly([(1100, 42), (1205, 25), (1205, 50), (1105, 62)]), flou=6); a.zone(11, _poly([(350, 72), (492, 100), (485, 122), (352, 95)]) & ~dilate(D1, 3), flou=6)
a.zone(12, ciel & ~ellipse(75, 300, 85, 85), flou=12); a.zone(15, _poly([(0, 636), (200, 622), (200, 690), (0, 700)]) & ~dilate(corps, 4), flou=5)
front = _poly([(500, 740), (1040, 860), (1250, 870), (1250, 1080), (620, 1080), (500, 800)]) & ~dilate(corps, 4); a.zone(14, dilate(np.where(a.im.max(2) > 130, 255, 0).astype(np.uint8), 4) & front, flou=3); a.zone(2, cadre, flou=10)
# — les données défilent sur la console et le listing ; le globe tourne —
a.coule(erode(ecrans, 8), (-46, -10), flou=5); a.coule(_poly([(1256, 190), (1322, 180), (1322, 285), (1256, 292)]) | _poly([(1337, 172), (1394, 162), (1394, 245), (1337, 255)]), (0, -30), flou=3)
a.coule(cadre & ~dilate(holo, 2), (0, 30), flou=10)
a.tourne(ellipse(1133, 623, 86, 86), flou=2)
a.sauver(80)
if len(sys.argv) > 1: a.planche(sys.argv[1])
