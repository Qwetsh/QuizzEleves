# Larcin orbital : voleur (corps, casque, avant-bras, main), butin en quatre couleurs, caisse en premier plan, tête du garde, soucoupe.
# Le torse caché par le bras est repeint dans le calque du corps ; les doigts sont effacés du butin, qui peut ainsi quitter la main.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('pickpocket')
CORPS = [(85, 656), (120, 625), (150, 590), (190, 541), (240, 500), (290, 455), (340, 400), (352, 360), (364, 330), (392, 308), (450, 294), (466, 286), (484, 260), (505, 245), (546, 240), (550, 222), (572, 205), (556, 176), (561, 165), (600, 145), (650, 129), (690, 127), (730, 143), (770, 169), (800, 200), (825, 240), (840, 280), (846, 330), (838, 370), (870, 394),
         (892, 440), (930, 474), (970, 514), (1010, 554), (1037, 590), (1050, 640), (1056, 668), (1040, 672), (1010, 660), (965, 648), (945, 651), (915, 664), (890, 669), (880, 662), (845, 670), (665, 701), (440, 746), (388, 748), (187, 766), (190, 740), (175, 705), (150, 680), (110, 660)]
AVANT = [(249, 600), (256, 565), (272, 544), (300, 536), (330, 538), (352, 544), (400, 533), (500, 513), (545, 503), (566, 498), (590, 500), (594, 540), (590, 574), (560, 579), (520, 591), (440, 620), (370, 641), (340, 652), (318, 661), (285, 662), (256, 642)]
MAIN = [(583, 508), (620, 501), (680, 494), (720, 493), (745, 501), (778, 509), (802, 519), (823, 532), (834, 560), (841, 598), (837, 625), (819, 628), (812, 600), (813, 577), (800, 549), (778, 542), (783, 575), (781, 626), (760, 628), (752, 602), (746, 572), (733, 548), (716, 550), (728, 580), (727, 629), (704, 631), (700, 600), (691, 572), (676, 562),
        (681, 600), (680, 633), (662, 631), (655, 600), (641, 556), (602, 569), (583, 567)]
CUBE = [(674, 572), (692, 560), (732, 557), (800, 562), (822, 580), (826, 620), (824, 700), (823, 736), (800, 738), (725, 741), (700, 738), (663, 706), (663, 681), (674, 688)]
corps = a.detoure(CORPS, marge=3, coeur=8); avant = a.detoure(AVANT, marge=3, coeur=6); main = a.detoure(MAIN, marge=2, coeur=4, plein=False); cube = _poly(CUBE)
# — le butin sans les doigts : ligne par ligne, d'un bord à l'autre de chaque doigt —
px = a.im.astype(np.float32).copy(); doigts = dilate(main, 3) & cube
for y in range(556, 640):
    l = np.nonzero(cube[y])[0]
    if not len(l): continue
    ok = [x for x in l if not doigts[y, x]]
    if len(ok) < 4: px[y, l] = px[y + 1 if y < 600 else y - 1, l]; continue
    for k in range(3): px[y, l, k] = np.interp(l, ok, a.im[y, ok, k])
px = np.clip(px, 0, 255).astype(np.uint8); hsv = cv2.cvtColor(px, cv2.COLOR_RGB2HSV); violet = (hsv[..., 0] > 112) & (hsv[..., 0] < 178) & (hsv[..., 1] > 40)
for nom, dec, sat in (('butin0', 0, 1), ('butin1', -45, 1), ('butin2', 62, 1.05), ('butin3', -76, 0.95)):
    h = hsv.copy(); h[..., 0] = np.where(violet, (hsv[..., 0].astype(np.int32) + dec) % 180, hsv[..., 0]); h[..., 1] = np.where(violet, np.clip(hsv[..., 1] * sat, 0, 255), hsv[..., 1])
    a.calque(nom, cube, source=cv2.cvtColor(h, cv2.COLOR_HSV2RGB))
# — derrière le bras : le torse sombre ; le rebord du fond de la caisse se prolonge en ligne droite —
bras = avant | main | cube
a.boucher(bras, source=_poly([(200, 560), (460, 470), (640, 470), (880, 480), (880, 655), (440, 738), (200, 750)]) & ~dilate(bras, 7) & ~ellipse(470, 645, 45, 40), marge=6, graine=3, echelles=(8, 4, 2))
a.copier(_poly([(658, 700), (852, 665), (852, 745), (658, 745)]), (0, 0), flou=1); a.copier(_poly([(655, 699), (852, 664), (852, 704), (655, 739)]), (-178, 32), flou=2, source=a.im)
a.copier(_poly([(655, 737), (852, 702), (852, 742), (655, 748)]), (-120, 8), flou=3, source=a.decor.copy())
# — le casque glisse dans l'ombre de la capuche —
casque = a.detoure([(641, 365), (646, 335), (668, 320), (676, 300), (700, 280), (740, 268), (780, 272), (804, 296), (810, 330), (803, 360), (795, 385), (775, 410), (745, 430), (710, 446), (685, 444), (660, 420), (645, 395)], marge=3, coeur=8)
a.boucher(casque, source=_poly([(590, 340), (640, 300), (640, 420), (700, 455), (620, 440), (585, 400)]) | _poly([(812, 290), (832, 320), (826, 380), (790, 430), (806, 370)]), marge=3, graine=5, echelles=(8, 4, 2))
a.calque('corps', corps, source=a.decor.copy()); a.calque('casque', casque); a.calque('avant', avant | (_poly(AVANT) & ellipse(300, 600, 54, 62))); a.calque('main', main)
# — le fond : ciel derrière le pourtour du corps, la tête du garde et la soucoupe —
tete = a.detoure([(1251, 212), (1256, 190), (1269, 165), (1271, 140), (1290, 112), (1330, 92), (1370, 81), (1440, 83), (1440, 265), (1400, 262), (1280, 262), (1267, 250), (1274, 232)], marge=3, coeur=8)
souc = a.detoure([(957, 420), (985, 404), (1005, 385), (1012, 385), (1020, 400), (1040, 408), (1064, 420), (1040, 432), (1012, 458), (1002, 458), (985, 436)], marge=3, coeur=5)
ciel = _poly([(0, 0), (1440, 0), (1440, 78), (1330, 85), (1262, 130), (1245, 200), (1210, 270), (1100, 400), (1090, 480), (1040, 520), (1040, 590), (840, 400), (700, 120), (460, 280), (90, 650), (0, 640)])
a.ciel(souc, interdit=~ciel | corps | tete | ellipse(1138, 238, 64, 64), graine=2, marge=4)
a.boucher(corps & ~erode(corps, 16) & ~_poly([(190, 690), (880, 640), (1060, 640), (1060, 800), (190, 800)]), source=ciel & ~dilate(corps, 5) & ~dilate(tete, 5) & ~_poly([(0, 60), (300, 60), (300, 560), (0, 560)]), marge=1, graine=4, echelles=(8, 4, 2))
a.boucher(tete & ~erode(tete, 22), source=_poly([(1165, 0), (1440, 0), (1440, 76), (1330, 84), (1262, 128), (1244, 200), (1214, 262), (1200, 200)]) & ~dilate(tete, 4), marge=1, graine=6, echelles=(8, 4, 2))
a.calque('tete', tete); a.calque('soucoupe', souc)
# — devant la main : le chargement et la façade de la caisse —
DEVANT = [(424, 790), (520, 850), (522, 770), (600, 747), (650, 764), (690, 786), (740, 791), (790, 786), (800, 773), (860, 758), (905, 775), (945, 798), (1190, 735), (1190, 800), (945, 870), (600, 950), (424, 850)]
a.calque('devant', _poly(DEVANT), source=a.decor.copy())
# — lumières —
r, v, b = [a.im[..., i].astype(np.int32) for i in range(3)]; clair = np.where(a.im.max(2) > 130, 255, 0).astype(np.uint8); mauve = np.where((b > 120) & (r > 90) & (v < r * 0.8), 255, 0).astype(np.uint8); ambre = np.where((r > 150) & (v < r * 0.8) & (b < v * 0.75), 255, 0).astype(np.uint8)
libre = ~dilate(corps | bras | tete, 3)
a.zone(1, _poly([(525, 745), (700, 745), (800, 760), (945, 795), (700, 880), (600, 885), (525, 850)]), flou=10); a.zone(2, _poly([(868, 700), (940, 685), (1120, 750), (1040, 780), (980, 785), (880, 735)]), flou=8)
a.zone(3, _poly([(440, 895), (500, 925), (500, 1005), (440, 975)]) | _poly([(1200, 865), (1232, 865), (1232, 950), (1200, 950)]), flou=7); a.zone(4, dilate(ambre, 5) & _poly([(885, 890), (1005, 890), (1005, 985), (885, 985)]), flou=4)
a.zone(5, dilate(ambre, 5) & _poly([(1170, 440), (1290, 440), (1290, 515), (1170, 515)]), flou=4); a.zone(6, dilate(clair, 3) & _poly([(10, 210), (285, 210), (285, 520), (10, 520)]) & libre, flou=3)
a.zone(7, ellipse(950, 245, 46, 46) | ellipse(774, 41, 36, 36) | ellipse(63, 530, 34, 34) | ellipse(80, 183, 26, 26) | ellipse(108, 67, 26, 26), flou=8); a.zone(8, ellipse(370, 138, 70, 40, -30), flou=14)
a.zone(9, _poly([(1160, 40), (1210, 0), (1300, 0), (1215, 60), (1180, 190), (1150, 180)]) & ~ellipse(1138, 238, 62, 62), flou=10); a.zone(10, _poly([(810, 190), (900, 60), (980, 0), (1000, 40), (900, 170), (830, 210)]), flou=16)
a.tourne(ellipse(372, 136, 190, 84, -30) & libre & ~_poly([(85, 200), (265, 200), (265, 280), (85, 280)]), flou=12)
a.sauver(78)
if len(sys.argv) > 1: a.planche(sys.argv[1])
