# Encre cosmique : le stylo découpé, les runes ôtées du parchemin (puis rendues en lumière), l'encre qui coule le long de ses volutes.
# Les pièces n'existent pas dans cette peinture : elles sont découpées dans celle du jackpot (même série, même grain).
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('encreRunique'); j = Atelier('jackpot')
plume = a.detoure([(803, 716), (808, 690), (826, 640), (850, 575), (868, 505), (884, 472), (897, 445), (893, 428), (905, 408), (925, 398), (960, 305), (950, 290), (956, 268), (978, 250), (998, 185), (1030, 160), (1042, 108), (1062, 98), (1128, -4), (1258, -4), (1256, 45), (1240, 80), (1200, 132), (1172, 142), (1168, 190), (1150, 232), (1108, 280), (1078, 335), (1060, 343), (1002, 442), (980, 474), (966, 478), (946, 522), (902, 572), (850, 645), (816, 700)], marge=4, coeur=7)
breloque = a.detoure([(200, 500), (222, 488), (248, 492), (262, 520), (250, 548), (236, 556), (230, 586), (222, 586), (218, 556), (200, 545), (192, 522)], marge=3, coeur=6)
volutes = [[(805, 705), (772, 665), (762, 645), (778, 605), (800, 585), (802, 565), (780, 550), (740, 535), (722, 500), (745, 445), (790, 400), (802, 375), (790, 345), (740, 318), (700, 295), (680, 265), (700, 225), (760, 180), (830, 145), (880, 100), (980, 75)],
           [(778, 605), (750, 570), (700, 555), (678, 520), (700, 470), (745, 445)], [(805, 705), (835, 645), (880, 605), (930, 585), (1000, 560), (1028, 530), (1020, 490), (1045, 455), (1100, 415), (1190, 385), (1260, 355), (1320, 305), (1352, 260), (1340, 215), (1290, 185), (1200, 165)],
           [(1010, 590), (1080, 570), (1130, 540), (1140, 480), (1100, 455), (1150, 410)], [(1190, 385), (1240, 340), (1260, 300), (1220, 260), (1160, 250)], [(1260, 400), (1340, 370), (1395, 320), (1405, 260), (1370, 195), (1300, 160)]]
def trace(lignes, ep):
    m = np.zeros((HT, L), np.uint8)
    for l in lignes: cv2.polylines(m, [np.array(l, np.int32)], False, 255, ep, cv2.LINE_8)
    return m
d = a.im.astype(np.int32); encre = np.where((d[..., 2] > 92) & (d[..., 2] > d[..., 0] + 30), 255, 0).astype(np.uint8) & trace(volutes, 78)

# le parchemin : runes effacées, puis rendues en calque de lumière
parchemin = _poly([(600, 690), (760, 662), (965, 640), (1040, 690), (1130, 780), (1050, 838), (920, 870), (800, 872), (700, 905), (540, 925), (480, 880), (520, 840), (600, 800)])
traits = [[(682, 680), (728, 706), (783, 757), (831, 786), (893, 826), (941, 852)], [(728, 706), (678, 771), (658, 820), (622, 834), (601, 865), (615, 886), (655, 896), (700, 884), (720, 865), (658, 820), (611, 786), (640, 774), (678, 771), (722, 780), (755, 798), (795, 827), (840, 834), (893, 826), (930, 812), (955, 798), (957, 778), (948, 764), (905, 752), (850, 746), (783, 757)],
          [(541, 872), (553, 845), (580, 822), (610, 818), (658, 820), (705, 805), (755, 798), (831, 786), (901, 782), (948, 764), (985, 735), (1021, 702)], [(541, 872), (590, 912)], [(745, 888), (720, 865), (795, 827)],
          [(728, 706), (870, 711), (930, 729), (985, 735), (1030, 750), (1043, 766), (1030, 790), (1001, 813), (955, 798), (901, 782)], [(930, 729), (890, 745), (850, 746)], [(802, 706), (783, 757), (755, 798)]]
vif = cv2.GaussianBlur(a.im.astype(np.float32).sum(2), (0, 0), 1); fond = cv2.GaussianBlur(a.im.astype(np.float32).sum(2), (0, 0), 14)
runes = (np.where(vif > fond + 60, 255, 0).astype(np.uint8) & trace(traits, 30)) | trace(traits, 9); runes = dilate(runes, 4) & dilate(parchemin, 8)
lueurs = cv2.GaussianBlur(a.im[..., 2], (0, 0), 3); runes |= dilate(np.where(lueurs > 104, 255, 0).astype(np.uint8) & erode(parchemin, 10) & trace(traits, 110), 3)     # les halos violets autour des traits
mp = dilate(plume, 5); haut = _poly([(0, 0), (1440, 0), (1440, 655), (985, 655), (960, 638), (850, 645), (760, 655), (0, 655)])
bec = _poly([(800, 700), (770, 640), (820, 560), (850, 470), (900, 440), (980, 470), (960, 540), (905, 590), (850, 655), (830, 700)]) & ~trace([volutes[2][2:]], 34) & ~trace([volutes[0][:8]], 44)
a.ciel((mp | bec | dilate(breloque, 3)) & haut, interdit=dilate(encre, 12) | ~haut | _poly([(0, 300), (640, 300), (640, 655), (0, 655)]) | ellipse(1313, 640, 150, 160) | ellipse(200, 170, 240, 190, 20), marge=5, flou=26, graine=5)
a.boucher((runes | ((mp | bec) & ~haut)) , source=erode(parchemin, 6), sauf=dilate(runes, 4) | dilate(mp | bec, 6), marge=3, graine=3, echelles=(4, 2))
a.lumiere('runes', dilate(parchemin, 4) & ~dilate(mp & _poly([(780, 400), (1000, 400), (1000, 690), (780, 690)]), 8), flou=5)
a.calque('plume', plume); a.calque('breloque', breloque)
# le manche se prolonge hors du cadre (répété le long de son axe) : on n'en voit pas le bout quand la plume descend
ip = [q[0] for q in a.calques].index('plume'); nom, px, xp, yp, _ = a.calques[ip]; pas, dx, k = 84, 45, 3; h, w = px.shape[:2]; long = np.zeros((h + pas * k, w + dx * k, 4), np.uint8)
for i in range(k, -1, -1):
    m = px if i == 0 else px[:pas + 6]; yy0 = pas * (k - i); zone = long[yy0:yy0 + m.shape[0], dx * i:dx * i + w]; al = m[..., 3:].astype(np.float32) / 255
    zone[..., :3] = np.where(al > 0, zone[..., :3] * (1 - al) + m[..., :3] * al, zone[..., :3]); zone[..., 3] = np.maximum(zone[..., 3], m[..., 3])
a.calques[ip] = (nom, long, xp, yp - pas * k, False)
or_ = [((243, 335), [(75, 125), (110, 85), (150, 72), (210, 82), (265, 130), (300, 190), (322, 220), (318, 280), (290, 320), (245, 342), (185, 325), (110, 250), (75, 200)]), ((986, 183), [(120, 215), (135, 165), (190, 105), (240, 83), (305, 88), (340, 140), (335, 200), (300, 265), (245, 325), (170, 337), (120, 290)]),
       ((185, 498), [(105, 145), (130, 110), (185, 105), (245, 145), (285, 205), (297, 255), (275, 305), (235, 312), (170, 265), (105, 190)]), ((1190, 630), [(100, 260), (125, 195), (165, 130), (215, 98), (270, 100), (315, 145), (320, 190), (285, 255), (235, 325), (165, 330), (110, 290)])]
for i, ((ox, oy), p) in enumerate(or_): a.calque(f'or{i}', j.detoure([(ox + x / 2.6, oy + y / 2.6) for x, y in p], marge=3, coeur=6), source=j.im)

# l'encre remonte ses volutes ; elle tourne dans le flacon et dans la boule
pts = []
for c in volutes:
    for (x0, y0), (x1, y1) in zip(c, c[1:]):
        n = np.hypot(x1 - x0, y1 - y0)
        for k in np.arange(0, 1, 12 / n): pts.append((x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, (x1 - x0) / n, (y1 - y0) / n))
yy, xx = np.mgrid[0:HT:8, 0:L:8].astype(np.float32); som = np.zeros((*xx.shape, 2), np.float32); tot = np.zeros(xx.shape, np.float32)
for x, y, tx, ty in pts:
    w = 1 / ((xx - x) ** 2 + (yy - y) ** 2 + 120) ** 1.8; som += w[..., None] * np.array([tx, ty]); tot += w
champ = cv2.resize(som / tot[..., None], (L, HT), interpolation=cv2.INTER_LINEAR); flou = lambda m, s: (cv2.GaussianBlur(m, (0, 0), s).astype(np.float32) / 255)[..., None]
ruban = cv2.morphologyEx(dilate(encre, 7), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)) & ~_poly([(600, 672), (1100, 672), (1100, 800), (600, 800)])
def rond(cx, cy, R, aplat, force):
    Y, X = np.mgrid[0:HT, 0:L].astype(np.float32); dx, dy = (X - cx) / R, (Y - cy) / R / aplat; return np.dstack([-dy, dx * aplat]) / np.maximum(1, np.hypot(dx, dy))[..., None] * force
liqueur = _poly([(308, 590), (520, 590), (532, 735), (480, 752), (325, 750)]); boule = ellipse(1313, 628, 92, 84)
a.flux = champ * 40 * flou(ruban, 6) + rond(430, 665, 90, 0.9, 30) * flou(erode(liqueur, 8), 8) + rond(1352, 648, 70, 1, -26) * flou(erode(boule, 6), 9)
a.tourne(ellipse(197, 160, 120, 74, 18), flou=16)
a.zone(1, ruban, flou=8); a.zone(2, _poly([(285, 510), (560, 510), (545, 765), (480, 790), (300, 785)]) | ellipse(520, 805, 95, 34), flou=12); a.zone(3, parchemin, flou=34)
a.zone(4, ellipse(1313, 628, 112, 108), flou=12); a.zone(5, ellipse(131, 622, 34, 32) | _poly([(195, 790), (228, 752), (265, 790), (262, 880), (198, 880)]), flou=8)
a.sauver()
if len(sys.argv) > 1: a.calques[ip] = (nom, px, xp, yp, False); a.planche(sys.argv[1])
