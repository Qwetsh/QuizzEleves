# Atelier orbital : plateau vide, bras articulés, pièce d'armure (froide et chauffée à blanc), deux fioles, faisceaux additifs ; le fond est rebouché en tournant autour de la planète et du plateau.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('forge')
vue = lambda x0, y0, e, pts: [(x0 + x / e, y0 + y / e) for x, y in pts]   # contours relevés sur des agrandissements
bras_g = vue(240, 220, 2.5, [(285, 200), (288, 150), (320, 112), (322, 70), (395, 15), (470, 10), (525, 45), (548, 95), (545, 130), (525, 152), (600, 148), (622, 185), (700, 182), (748, 205), (778, 250), (788, 315), (782, 380), (835, 385), (848, 425), (905, 450), (938, 490), (935, 560), (915, 620), (930, 705), (905, 725), (870, 712), (815, 680), (795, 655), (745, 655), (700, 640), (670, 605), (672, 570), (648, 530), (645, 492), (580, 492), (540, 465), (515, 415), (490, 420), (455, 455), (385, 462), (330, 455), (240, 420), (212, 350), (220, 290), (250, 250)])
bras_d = vue(840, 390, 3.833, [(520, 130), (550, 110), (600, 70), (655, 70), (690, 35), (750, 35), (760, 48), (855, 45), (872, 68), (900, 100), (907, 190), (880, 255), (840, 305), (760, 314), (735, 302), (700, 338), (650, 342), (635, 382), (600, 385), (607, 440), (578, 500), (540, 552), (490, 552), (470, 612), (420, 648), (360, 662), (310, 627), (300, 565), (328, 520), (360, 470), (362, 410), (400, 398), (430, 345), (473, 320), (475, 265), (520, 210)])
armure = vue(620, 440, 3.967, [(45, 720), (62, 640), (105, 612), (150, 495), (215, 375), (270, 285), (330, 240), (425, 203), (492, 200), (537, 255), (542, 285), (600, 288), (592, 190), (620, 138), (680, 113), (770, 112), (860, 64), (912, 68), (962, 140), (968, 172), (1042, 232), (1062, 268), (1092, 283), (1088, 382), (990, 442), (955, 455), (1002, 520), (985, 580), (1008, 640), (992, 742), (902, 892), (865, 902), (702, 980), (690, 990), (660, 965), (620, 1012), (565, 1034), (512, 1012), (490, 1074), (450, 1078), (370, 1042), (300, 1034), (200, 1004), (150, 1014), (108, 982), (72, 900), (88, 870), (58, 830)])
fiole_1 = vue(0, 680, 2.876, [(678, 500), (700, 478), (750, 453), (832, 453), (898, 505), (892, 560), (892, 700), (908, 720), (903, 767), (832, 802), (758, 794), (690, 762), (670, 716), (690, 700), (690, 575), (678, 545)])
fiole_2 = vue(0, 680, 2.876, [(843, 390), (868, 352), (918, 332), (1002, 332), (1074, 373), (1074, 430), (1062, 457), (1067, 588), (1083, 598), (1081, 642), (1000, 692), (930, 692), (903, 668), (893, 610), (895, 500), (848, 440)])
M1, M2 = a.detoure(fiole_1, marge=3, coeur=6), None; M2 = a.detoure(fiole_2, marge=3, coeur=6) & ~M1
Mg, Md = a.detoure(bras_g, marge=4, coeur=6), a.detoure(bras_d, marge=3, coeur=5); Ma = a.detoure(armure, marge=3, coeur=6)
Mn = [a.detoure(p, marge=4, coeur=3) for p in ([(608, 300), (640, 285), (680, 262), (700, 248), (762, 262), (760, 276), (700, 308), (640, 318)], [(746, 196), (758, 176), (785, 172), (800, 160), (842, 182), (835, 192), (800, 205), (760, 208)])]
f = a.im.astype(np.float32); R, G, B = f[..., 0], f[..., 1], f[..., 2]; V = f.max(2)
chaud = (((R > B * 1.12) & (V > 62)) * 255).astype(np.uint8); froid = (((G > 95) & (B > 105)) * 255).astype(np.uint8)
zone_g = _poly([(545, 470), (600, 470), (660, 410), (770, 430), (775, 520), (700, 520), (668, 560), (640, 640), (540, 640)]); zone_d = _poly([(905, 470), (955, 540), (1010, 590), (950, 615), (880, 680), (842, 668), (868, 600)])
etin = dilate(chaud & zone_g & ~dilate(Mg, 2), 4) | _poly([(604, 500), (622, 500), (652, 600), (628, 610)]); rayon_d = dilate(_poly([(925, 543), (952, 560), (945, 590), (905, 622), (872, 660), (852, 658), (868, 610), (890, 590)]), 3)

# — rebouchage en tournant : la matière manquante est prise sur la même orbite, autour d'un centre —
yy, xx = np.mgrid[0:HT, 0:L].astype(np.float32)
def orbite(trou, centre, aplat, permis, angles):
    cx, cy = centre; u, v = xx - cx, (yy - cy) / aplat; reste = trou > 0; pris = a.decor.copy().astype(np.float32); ok = permis.copy(); ok[trou > 0] = 0; ok = erode(ok, 3)
    for d in angles:
        X = (cx + u * np.cos(d) - v * np.sin(d)).astype(np.float32); Y = (cy + (u * np.sin(d) + v * np.cos(d)) * aplat).astype(np.float32)
        m = reste & (cv2.remap(ok, X, Y, cv2.INTER_NEAREST, borderValue=0) > 0)
        if m.any(): pris[m] = cv2.remap(a.decor, X, Y, cv2.INTER_NEAREST)[m]; reste &= ~m
    a.decor = np.where((trou > 0)[..., None], pris, a.decor).astype(np.uint8); return (reste * 255).astype(np.uint8)
ciel = _poly([(310, 130), (440, 30), (620, 10), (960, 10), (1150, 120), (1190, 260), (1180, 400), (1060, 395), (1010, 470), (1010, 600), (700, 606), (480, 600), (470, 560), (380, 480), (400, 400), (330, 420), (300, 250)])
plateau = ellipse(748, 698, 298, 88)
PL = (372, 412)                                                          # centre de la planète
MaH = dilate(Ma, 5); haut = MaH & ~plateau | (etin | rayon_d) & ~plateau | dilate(Mn[0] | Mn[1], 6); noyau = ellipse(352, 352, 30, 30)
trou = haut | (dilate(Mg, 5) & ~noyau) | (dilate(Md, 5) & ~ellipse(1062, 442, 22, 22))
fixes = dilate(_poly([(300, 395), (400, 395), (385, 480), (480, 560), (490, 640), (230, 640), (240, 470)]), 2) | _poly([(1000, 380), (1180, 380), (1180, 640), (1000, 640)]) | _poly([(860, 115), (1165, 115), (1165, 400), (860, 400)])
globe = ellipse(PL[0], PL[1], 366, 366); nefs = dilate(a.fin(_poly([(560, 85), (600, 85), (600, 115), (560, 115)]), 50) | _poly([(730, 385), (805, 385), (805, 430), (730, 430)]), 3)
a.ciel(trou & ~globe, interdit=~ciel | fixes | dilate(globe, 14) | dilate(Mg | Md | Ma | etin | rayon_d, 6) | nefs, marge=1, flou=30, graine=3)
r = orbite(trou & globe, PL, 1, ciel & ~nefs & ~dilate(Mg | Md | Ma | etin | rayon_d, 6) & ~fixes, [s * k for k in (.12, .2, .3, .42, .55, .7, .9, 1.15, 1.4, 1.7, 2.0) for s in (-1, 1)])
if r.any(): a.boucher(r, source=ciel & ~trou, marge=1, graine=2, echelles=(8, 4, 2))
r = orbite((MaH | rayon_d | etin) & plateau, (748, 698), .295, plateau & ~MaH, [s * k for k in (.25, .4, .6, .8, 1.0, 1.3, 1.6, 2.0, 2.5, 3.0) for s in (1, -1)])
if r.any(): a.boucher(r, source=plateau & ~MaH, marge=1, graine=3, echelles=(4, 2, 1))

# — les deux fioles quittent la caisse —
caisse_int = _poly(vue(0, 680, 2.876, [(540, 560), (700, 480), (690, 370), (850, 420), (1080, 500), (1215, 555), (1240, 570), (1235, 720), (900, 920), (760, 860), (600, 720)]))
a.boucher(M1 | M2, source=caisse_int & ~dilate(M1 | M2, 4), marge=4, graine=6, echelles=(4, 2, 1))

# l'intérieur de la caisse : paroi sombre et rebord du fond, que les fioles cachaient
ombre = cv2.GaussianBlur((M1 | M2) & _poly([(240, 818), (372, 866), (372, 905), (262, 955), (236, 930)]), (0, 0), 3).astype(np.float32)[..., None] / 255; fond_c = np.array([17, 12, 17], np.float32) * (1 + .5 * np.sin(xx * .9 + yy * .31) * np.sin(yy * .47))[..., None]
a.decor = (a.decor * (1 - .8 * ombre) + fond_c * .8 * ombre).astype(np.uint8)
for (c0, e0, d0) in (((70, 36, 30), 5, 0), ((34, 18, 20), 3, 5)): cv2.line(a.decor, (292, 826 + d0), (376, 857 + d0), c0, e0)
vide = a.decor.copy()

# — premier plan : caisse de minerais, établi —
caisse = a.detoure(vue(0, 680, 2.876, [(0, 470), (55, 420), (50, 345), (70, 268), (165, 300), (165, 185), (270, 52), (352, 170), (398, 250), (452, 158), (528, 255), (528, 335), (572, 295), (642, 252), (667, 285), (662, 350), (688, 405), (690, 370), (790, 400), (1075, 498), (1218, 553), (1248, 563), (1248, 760), (1335, 800), (1330, 1060), (1270, 1150), (0, 1150)]), marge=5, coeur=12)
etabli = a.detoure([(786, 940), (800, 925), (1150, 832), (1180, 830), (1440, 895), (1440, 1080), (795, 1080), (786, 1000)], marge=1, coeur=10)
bande = lambda m: m & ~erode(m, 26)
for m, s, g in ((caisse, _poly([(240, 690), (560, 880), (760, 960), (760, 1080), (480, 1080), (470, 960), (440, 880), (250, 810)]), 7), (etabli, _poly([(500, 890), (880, 890), (1100, 800), (1250, 850), (1150, 825), (780, 930), (770, 1080), (500, 1080)]), 8)): a.boucher(bande(m), source=s & ~dilate(caisse | etabli, 8), marge=3, graine=g, echelles=(8, 4, 2))

# — calques —
gris = np.clip(V / 255, 0, 1) ** .8; pal = np.array([[18, 2, 2], [120, 18, 2], [235, 78, 8], [255, 168, 48], [255, 246, 200]], np.float32); q = np.clip(gris * 1.05 + .12, 0, 1) * 4; i0 = np.clip(q.astype(int), 0, 3); w = (q - i0)[..., None]
braise = (pal[i0] * (1 - w) + pal[i0 + 1] * w).astype(np.uint8)
for i, m in enumerate(Mn): a.calque(f'nef{i}', m)
a.calque('brasG', Mg); a.calque('brasD', Md); a.calque('armure', Ma); a.calque('braise', Ma, source=braise); a.calque('fiole1', M1); a.calque('fiole2', M2)
a.calque('caisse', caisse, source=vide); a.calque('etabli', etabli)
a.lumiere('feuG', (etin | _poly([(600, 495), (625, 495), (690, 560), (655, 620), (600, 620)])) & ~Ma & ~plateau & ~Mg, flou=1.5); a.lumiere('feuD', rayon_d & ~Ma & ~Md, flou=3)

# — lumières et matières —
a.zone(1, _poly([(430, 615), (700, 612), (720, 790), (470, 800), (400, 740)]), flou=22); a.zone(2, _poly([(850, 610), (1000, 610), (1060, 700), (1000, 790), (850, 760)]), flou=18)
a.zone(3, _poly([(35, 500), (125, 500), (130, 625), (30, 625)]), flou=8); a.zone(4, _poly([(1395, 300), (1440, 300), (1440, 395), (1395, 395)]) | _poly([(178, 555), (212, 555), (212, 635), (178, 635)]), flou=6)
a.zone(7, _poly([(1160, 625), (1320, 645), (1275, 715), (1130, 690)]), flou=6); a.zone(8, _poly([(1265, 745), (1380, 745), (1380, 840), (1265, 840)]), flou=8)
a.zone(9, (((R > 120) & (R > B * 1.3) | (B > 130) & (G > 110)) * 255).astype(np.uint8) & _poly([(870, 120), (1160, 120), (1160, 390), (870, 390)]), flou=2.5)
a.coule(erode(ellipse(PL[0], PL[1], 322, 334) & _poly([(310, 90), (760, 60), (760, 560), (310, 560)]), 22), (22, 12), flou=10)
a.sauver(78)
if len(sys.argv) > 1: a.planche(sys.argv[1])
