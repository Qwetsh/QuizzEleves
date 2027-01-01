# Tribut impérial : explorateur (corps, bras, lingot), robot, croiseur, main de l'empereur et cubes d'or en calques ; faisceau du socle en lumière ; bannières, flammes, emblème et regards en zones.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly, reboucher

a = Atelier('impot')
def rond(l): return np.bitwise_or.reduce([ellipse(*e) for e in l])
CUBES = {'cube0': [(640, 612), (660, 603), (682, 610), (681, 631), (662, 640), (640, 633)], 'cube1': [(608, 655), (622, 647), (637, 653), (636, 665), (622, 671), (608, 665)], 'cube2': [(653, 664), (668, 655), (688, 663), (687, 681), (670, 688), (653, 682)], 'cube3': [(579, 714), (593, 705), (610, 713), (609, 730), (594, 737), (579, 732)], 'cube4': [(678, 706), (697, 698), (718, 705), (718, 725), (697, 734), (679, 727)],
         'amas': [(610, 691), (640, 684), (677, 691), (677, 735), (686, 738), (685, 757), (668, 763), (664, 784), (656, 802), (648, 824), (640, 824), (631, 806), (619, 782), (610, 748)]}
cubes = {n: _poly(p) for n, p in CUBES.items()}; tc = np.bitwise_or.reduce(list(cubes.values()))
LINGOT = [(684, 562), (767, 559), (779, 565), (801, 590), (807, 599), (807, 619), (799, 628), (733, 630), (724, 622), (686, 590), (681, 576)]
BRAS = [(781, 601), (790, 595), (806, 597), (800, 587), (818, 589), (836, 604), (846, 628), (856, 629), (880, 639), (905, 651), (926, 659), (938, 668), (920, 690), (909, 715), (903, 738), (893, 730), (870, 706), (850, 692), (830, 674), (815, 656), (790, 651), (763, 641), (761, 632), (799, 629), (794, 616), (784, 611)]
CORPS = [(930, 560), (934, 530), (945, 517), (960, 499), (985, 480), (1020, 473), (1062, 477), (1087, 499), (1101, 519), (1110, 545), (1112, 573), (1134, 579), (1132, 602), (1119, 612), (1122, 630), (1147, 645), (1157, 660), (1177, 669), (1182, 690), (1188, 740), (1187, 800), (1182, 830), (1180, 850), (1182, 880), (1177, 940), (1162, 960), (1152, 1000), (1147, 1040), (1142, 1080), (880, 1080), (868, 1062), (849, 1040), (849, 1010), (863, 990), (866, 960), (868, 930), (880, 900), (878, 870), (893, 845), (896, 800), (908, 790), (903, 760), (899, 740), (910, 700), (924, 670), (944, 655), (934, 650), (928, 640), (943, 625), (930, 612), (938, 602)]
TETE = [(1206, 740), (1211, 700), (1224, 684), (1260, 667), (1320, 660), (1352, 671), (1377, 700), (1382, 740), (1372, 776), (1350, 791), (1300, 797), (1250, 792), (1213, 776)]
ROBOT = [(1288, 790), (1325, 790), (1332, 810), (1392, 808), (1398, 845), (1428, 860), (1422, 962), (1402, 977), (1396, 1080), (1178, 1080), (1183, 1030), (1188, 1000), (1203, 970), (1213, 945), (1223, 900), (1208, 870), (1213, 840), (1238, 814), (1275, 806)]
NEF = [(1071, 343), (1100, 318), (1130, 303), (1154, 299), (1154, 279), (1180, 266), (1200, 267), (1264, 252), (1267, 245), (1259, 225), (1275, 213), (1305, 204), (1325, 194), (1339, 188), (1365, 192), (1380, 199), (1390, 209), (1440, 202), (1440, 421), (1415, 423), (1405, 439), (1360, 447), (1320, 452), (1290, 442), (1260, 442), (1240, 427), (1233, 415), (1194, 409), (1194, 399), (1160, 391), (1130, 386), (1100, 372), (1080, 356)]
MAIN = [(604, 447), (640, 440), (680, 436), (700, 440), (725, 447), (740, 442), (762, 444), (782, 452), (786, 476), (772, 492), (756, 480), (738, 482), (712, 488), (696, 495), (678, 491), (640, 494), (606, 492)]
lingot = _poly(LINGOT); bras = (a.detoure(BRAS, marge=3, coeur=6) | erode(_poly(BRAS), 4)); corps = (a.detoure(CORPS, marge=4, coeur=8) | erode(_poly(CORPS), 6)); tete = a.detoure(TETE, marge=4, coeur=8) | erode(_poly(TETE), 5); robot = (a.detoure(ROBOT, marge=3, coeur=6) | erode(_poly(ROBOT), 5)) & ~erode(tete, 3)
nef = a.detoure(NEF, marge=4, coeur=6) | erode(_poly(NEF), 5) | a.fin([(1302, 148), (1313, 148), (1313, 210), (1302, 210)], 50) | a.fin([(1336, 138), (1348, 138), (1348, 200), (1336, 200)], 50); main = a.detoure(MAIN, marge=3, coeur=5) | erode(_poly(MAIN), 5); lune = a.detoure(ellipse(1026, 265, 55, 55), marge=3, coeur=6)
imL = reboucher(a.im, (dilate(bras, 2) & lingot) > 0, (lingot & ~dilate(bras, 3)) > 0, 2, (2, 1))

# ── le décor sans eux
a.ciel(nef | lune, interdit=_poly([(0, 0), (870, 0), (870, 1080), (0, 1080)]) | dilate(corps | tete | robot, 4) | _poly([(860, 430), (1040, 430), (1040, 700), (860, 700)]) | _poly([(840, 0), (1220, 0), (840, 150)]) | _poly([(0, 640), (L, 640), (L, HT), (0, HT)]) | ellipse(1385, 590, 82, 95), marge=5, graine=5, flou=34)
rayon = _poly([(572, 590), (718, 590), (718, 850), (572, 850)]); haut = (rayon | dilate(tc, 7)) & _poly([(540, 560), (760, 560), (760, 752), (540, 752)])
a.boucher(haut, source=_poly([(545, 520), (700, 535), (680, 600), (720, 750), (560, 752)]) & ~dilate(rayon | tc | lingot, 8) | _poly([(290, 590), (380, 560), (330, 660), (270, 660)]), marge=2, graine=3, echelles=(8, 4, 2))
a.copier(_poly([(566, 752), (724, 752), (724, 838), (566, 838)]), (-152, 2), flou=3); d = a.decor[820:880, 560:740]; d[:] = np.where((ellipse(648, 848, 70, 17)[820:880, 560:740] > 0)[..., None], (d * 0.5).astype(np.uint8), d)
a.boucher(lingot | dilate(bras, 3), source=_poly([(690, 500), (930, 500), (930, 770), (690, 770)]) & ~dilate(lingot | bras | corps, 9), marge=6, graine=4, echelles=(8, 4, 2)); a.copier(_poly([(801, 560), (813, 560), (813, 700), (801, 700)]), (0, -128), flou=1.2)
a.copier(_poly([(716, 566), (798, 566), (792, 655), (722, 655)]), (297, 4), flou=2, source=a.im[:, ::-1])   # le pied droit du trône, d'après le gauche
a.boucher(main, source=_poly([(600, 380), (800, 380), (800, 540), (600, 540)]) & ~dilate(main, 7), marge=3, graine=6, echelles=(4, 2))
tous = corps | tete | robot; pourtour = dilate(tous, 3) & ~erode(tous, 20)
cielD = _poly([(1040, 430), (1440, 430), (1440, 648), (1130, 648), (1085, 480)]); a.ciel(pourtour & cielD, interdit=dilate(tous, 4) | nef | _poly([(0, 0), (1060, 0), (1060, HT), (0, HT)]) | _poly([(0, 636), (L, 636), (L, HT), (0, HT)]), marge=0, graine=9, flou=12)
a.boucher(pourtour & ~cielD & ~dilate(bras, 6) & _poly([(1040, 600), (1440, 600), (1440, 1080), (1040, 1080)]), source=~dilate(tous, 8) & _poly([(1100, 655), (1440, 655), (1440, 1080), (1100, 1080)]), marge=0, graine=7, echelles=(4, 2))
a.boucher(pourtour & ~cielD & ~dilate(bras, 6) & _poly([(0, 430), (1040, 430), (1040, 1080), (0, 1080)]), source=~dilate(tous, 8) & _poly([(780, 440), (1000, 440), (900, 700), (860, 1080), (780, 1080)]), marge=0, graine=7, echelles=(4, 2))

# ── calques
a.calque('nef', nef); a.calque('lune', lune); a.calque('main', main)
garde_im = a.im; a.im = reboucher(a.im, dilate(tc, 4) > 0, (_poly([(576, 640), (714, 640), (714, 840), (576, 840)]) & ~dilate(tc, 9)) > 0, 5, (4, 2)); a.lumiere('faisceau', (rayon & ~dilate(lingot, 9)) | ellipse(648, 848, 76, 20), flou=3, gain=1.05); a.im = garde_im
garde, a.decor = a.decor, np.zeros_like(a.decor)               # lumières propres, posées par-dessus la peinture
a.lumiere('moteur', ellipse(1397, 300, 50, 32, -4), flou=4, gain=0.8); a.lumiere('regardR', ellipse(1262, 729, 15, 20) | ellipse(1222, 722, 10, 20), flou=3, gain=0.8); a.lumiere('visiere', _poly([(932, 560), (938, 530), (955, 540), (962, 560), (952, 595), (940, 600)]), flou=3, gain=0.9); a.decor = garde
for i, (nom, px, x, y, add) in enumerate(a.calques):          # lumières allégées : intensités par paliers
    if add: q0 = px.astype(np.float32); m = q0.max(2); q = np.where(m < 20, 0, np.round(m / 12) * 12); a.calques[i] = (nom, np.clip(q0 / np.maximum(m, 1)[..., None] * q[..., None], 0, 255).astype(np.uint8), x, y, add)
a.calque('lingot', lingot, source=imL); a.calque('bras', bras); a.calque('corps', corps); a.calque('robot', robot); a.calque('tete', tete)
for n, m in cubes.items(): a.calque(n, m)

# ── zones
a.zone(5, ellipse(486, 339, 27, 10), flou=4); a.zone(6, rond([(165, 377, 26, 10), (940, 393, 28, 10)]), flou=4)
a.zone(3, ellipse(25, 262, 20, 52) | ellipse(815, 292, 20, 52), flou=5)
a.zone(1, _poly([(63, 86), (182, 86), (182, 300), (135, 335), (115, 400), (66, 385)]), flou=5); a.zone(2, _poly([(652, 122), (765, 122), (765, 405), (706, 436), (654, 400)]), flou=5)
a.zone(4, ellipse(430, 145, 104, 108), flou=10); a.zone(7, rond([(240, 1058, 48, 36), (805, 1012, 46, 42), (337, 735, 22, 28), (45, 850, 18, 34), (93, 850, 18, 34), (868, 858, 28, 13), (655, 35, 34, 12), (775, 65, 34, 12), (125, 1030, 9, 18)]), flou=6)
a.zone(9, _poly([(40, 725), (120, 715), (130, 750), (180, 745), (185, 690), (290, 690), (308, 830), (370, 830), (440, 880), (430, 900), (150, 915), (135, 820), (40, 800)]), flou=7)
a.zone(10, ellipse(648, 848, 80, 18), flou=5); a.zone(11, _poly([(335, 420), (395, 345), (450, 250), (545, 250), (560, 360), (640, 420), (700, 540), (690, 740), (440, 760), (330, 600)]), flou=20)
a.coule(_poly([(1130, 480), (1300, 440), (1300, 620), (1180, 650), (1130, 640)]), (-20, 12), flou=26)
a.sauver(80)
if len(sys.argv) > 1: a.planche(sys.argv[1])
