# Piratage de crédits : robot pirate (visage, bouche et feux en calques de lumière), onze pièces, astéroïdes ; les flux de données coulent dans le décor.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('volArgent')
pieces = [
    [(150, 221), (190, 227), (235, 260), (267, 305), (275, 345), (274, 385), (256, 420), (225, 440), (190, 442), (150, 427), (98, 385), (68, 340), (61, 295), (74, 253), (105, 228)],
    [(405, 300), (430, 306), (458, 328), (479, 362), (479, 395), (464, 415), (435, 416), (405, 400), (380, 370), (373, 335), (384, 308)],
    [(520, 195), (545, 203), (567, 225), (576, 250), (571, 274), (550, 281), (525, 270), (503, 245), (498, 218), (507, 200)],
    [(640, 282), (660, 285), (680, 305), (688, 328), (683, 352), (662, 355), (642, 342), (627, 318), (625, 296)],
    [(595, 383), (615, 388), (637, 408), (648, 435), (644, 462), (625, 469), (600, 457), (578, 430), (573, 405), (581, 388)],
    [(325, 472), (350, 478), (380, 500), (399, 530), (402, 560), (386, 580), (358, 585), (325, 569), (300, 540), (295, 505), (305, 482)],
    [(520, 496), (545, 500), (572, 523), (588, 553), (590, 580), (576, 602), (550, 605), (520, 590), (498, 562), (493, 525), (502, 503)],
    [(150, 602), (185, 605), (225, 625), (272, 675), (300, 730), (311, 785), (307, 830), (286, 864), (250, 887), (200, 898), (150, 895), (100, 872), (58, 835), (26, 785), (14, 735), (18, 690), (38, 655), (75, 630), (105, 608)],
    [(415, 722), (440, 726), (464, 748), (476, 775), (474, 800), (455, 810), (430, 805), (406, 785), (395, 758), (398, 733)],
    [(600, 680), (628, 682), (654, 702), (670, 732), (670, 760), (653, 776), (625, 775), (600, 759), (582, 725), (583, 693)],
    [(475, 856), (500, 857), (532, 880), (550, 912), (550, 945), (533, 966), (505, 966), (475, 950), (453, 920), (448, 885), (457, 863)]]
robot = [(985, 24), (1010, 28), (1036, 74), (1090, 50), (1130, 36), (1185, 38), (1203, 62), (1202, 115), (1187, 147), (1152, 187), (1132, 205), (1157, 215), (1162, 260), (1160, 288), (1184, 276), (1194, 215), (1196, 179), (1214, 179), (1213, 205), (1206, 275),
         (1218, 284), (1220, 261), (1238, 261), (1237, 320), (1262, 335), (1282, 365), (1287, 390), (1287, 440), (1277, 490), (1264, 560), (1242, 608), (1236, 632), (1256, 626), (1440, 683), (1440, 972), (1183, 864), (1184, 832), (1150, 832), (1130, 880), (1100, 892),
         (1072, 902), (1062, 940), (1040, 967), (980, 987), (960, 1002), (932, 1007), (916, 1037), (880, 1047), (845, 1022), (836, 992), (843, 940), (818, 902), (818, 848), (836, 830), (798, 800), (793, 760), (803, 712), (842, 700), (836, 672), (842, 630), (866, 592),
         (858, 560), (853, 540), (858, 460), (846, 450), (843, 440), (846, 395), (856, 363), (875, 353), (883, 330), (904, 301), (955, 298), (964, 268), (985, 262), (960, 257), (905, 247), (878, 227), (878, 200), (898, 168), (950, 128), (1000, 98), (998, 60), (978, 45)]
M = [a.detoure(p, marge=2, coeur=5) for p in pieces]
Mr = a.detoure(robot, marge=3, coeur=7) | erode(_poly(robot), 4)
roches = [a.detoure(ellipse(*e), marge=5, coeur=9) for e in [(438, 67, 53, 42, 10), (140, 1013, 26, 22, 0), (1262, 1035, 72, 62, 0)]]
caps = np.bitwise_or.reduce(M)
# derrière le robot et les astéroïdes : le ciel ; derrière les pièces : le flot de données
planete = _poly([(0, 0), (180, 0), (300, 80), (380, 190), (415, 320), (420, 560), (0, 560)])
flot = _poly([(0, 160), (250, 180), (560, 180), (740, 330), (850, 480), (850, 760), (700, 900), (560, 1080), (0, 1080)])
a.ciel(Mr | np.bitwise_or.reduce(roches), interdit=planete | flot | dilate(Mr, 20) | _poly([(1250, 260), (1440, 260), (1440, 640), (1250, 640)]), marge=3, graine=6)
# sens du courant en tout point (tangentes des courants peints, interpolées)
courants = [[(0, 130), (240, 205), (540, 330), (720, 420), (820, 510), (890, 600)], [(0, 345), (340, 408), (490, 460), (650, 530), (800, 600), (910, 655)], [(0, 605), (300, 600), (600, 590), (800, 625), (915, 665)],
            [(0, 800), (300, 708), (450, 665), (600, 640), (760, 632), (915, 668)], [(0, 920), (100, 870), (300, 780), (500, 720)], [(150, 1080), (330, 930), (540, 790), (700, 710), (820, 680), (915, 672)], [(300, 1080), (540, 850), (700, 760), (800, 710), (915, 675)], [(500, 1080), (610, 900), (720, 790), (830, 720)]]
pts = []
for c in courants:
    for (x0, y0), (x1, y1) in zip(c, c[1:]):
        L0 = np.hypot(x1 - x0, y1 - y0)
        for k in np.arange(0, 1, 20 / L0): pts.append((x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, (x1 - x0) / L0, (y1 - y0) / L0))
pts = np.array(pts, np.float32); yy, xx = np.mgrid[0:HT:8, 0:L:8].astype(np.float32); som = np.zeros((*xx.shape, 2), np.float32); tot = np.zeros(xx.shape, np.float32)
for x, y, tx, ty in pts:
    w = 1 / ((xx - x) ** 2 + (yy - y) ** 2 + 200) ** 1.6; som += w[..., None] * np.array([tx, ty]); tot += w
champ = cv2.resize(som / tot[..., None], (L, HT), interpolation=cv2.INTER_LINEAR)
# derrière les pièces, on prolonge chaque filet de lumière dans le sens du courant, depuis l'amont et depuis l'aval
trou = dilate(caps, 20) > 0; py, px = np.nonzero(trou); res = []
for sens in (1, -1):
    X, Y = px.astype(np.float32), py.astype(np.float32); dist = np.full(len(X), 1e4, np.float32); vif = np.ones(len(X), bool)
    for n in range(1, 160):
        u = champ[np.clip(Y, 0, HT - 1).astype(int), np.clip(X, 0, L - 1).astype(int)]
        X = np.where(vif, X + sens * 3 * u[:, 0], X); Y = np.where(vif, Y + sens * 3 * u[:, 1], Y)
        dans = (X >= 0) & (X < L) & (Y >= 0) & (Y < HT); sorti = vif & dans & ~trou[np.clip(Y, 0, HT - 1).astype(int), np.clip(X, 0, L - 1).astype(int)]
        dist[sorti] = n; vif &= dans & ~sorti
    q = sens * 3 * 3; X, Y = np.clip(X + np.sign(q) * 4, 0, L - 1).astype(int), np.clip(Y, 0, HT - 1).astype(int); res.append((a.decor[Y, X].astype(np.float32), 1 / dist ** 1.3))
coul = (res[0][0] * res[0][1][:, None] + res[1][0] * res[1][1][:, None]) / (res[0][1] + res[1][1])[:, None]
coul[coul[:, 2] > coul[:, 1] * 1.25] *= 0.3                  # le limbe bleu de la planète ne se prolonge pas
plein = a.decor.astype(np.float32); plein[py, px] = np.clip(coul * 0.95 - 6, 0, 255)
b = cv2.resize(cv2.resize(plein, (L // 4, HT // 4), interpolation=cv2.INTER_AREA), (L, HT), interpolation=cv2.INTER_NEAREST)     # au grain de la peinture
k = cv2.GaussianBlur(dilate(caps, 17), (0, 0), 3).astype(np.float32)[..., None] / 255; a.decor = np.clip(a.decor * (1 - k) + b * k, 0, 255).astype(np.uint8)

# le robot éteint, et ce que ses lumières y ajoutent
vrai = a.decor; eteint = a.im.astype(np.float32)
def assombrit(masque, force, flou):
    global eteint
    k = cv2.GaussianBlur(masque, (0, 0), flou).astype(np.float32)[..., None] / 255 * force; eteint = eteint * (1 - k)
ecran = _poly([(897, 338), (1115, 338), (1136, 352), (1120, 552), (1098, 562), (893, 548), (873, 530), (884, 372), (890, 345)]); bouche = ellipse(918, 672, 72, 84)
feux = np.bitwise_or.reduce([ellipse(*e) for e in [(1167, 430, 24, 32), (1172, 385, 16, 18), (1172, 510, 22, 36), (1224, 517, 20, 28), (1137, 686, 30, 46), (885, 945, 34, 58), (918, 962, 26, 50), (997, 40, 32, 32), (1380, 782, 30, 30)]])
assombrit(ecran, 0.9, 2); assombrit(bouche, 0.75, 7); assombrit(feux, 0.55, 5)
eteint = np.clip(eteint, 0, 255).astype(np.uint8); a.decor = eteint
a.lumiere('visage', ecran, flou=3); a.lumiere('bouche', dilate(bouche, 14), flou=5); a.lumiere('feux', dilate(feux, 8), flou=3); a.decor = vrai
a.calque('robot', Mr, source=eteint)
for i, m in enumerate(M): a.calque(f'piece{i}', m)
for i, m in enumerate(roches): a.calque(f'roche{i}', m)

# la matière cyan : zone 1 (on l'éteint au début) et coulée le long des courants peints, vers la bouche
d = a.decor.astype(np.int32); cyan = (((d[..., 1] - d[..., 0]) > 34) & (d[..., 1] > 60) & (d[..., 1] > d[..., 2] * 0.72)).astype(np.uint8) * 255
cyan = cv2.morphologyEx(cyan, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) & flot; nappe = dilate(cyan, 9); nappe = cv2.morphologyEx(nappe, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)) & flot
a.flux = champ * 46 * (cv2.GaussianBlur(nappe & ~dilate(Mr, 2), (0, 0), 7).astype(np.float32) / 255)[..., None]
a.zone(1, nappe & ~dilate(Mr, 1), flou=7)
a.zone(2, _poly([(1268, 262), (1440, 262), (1440, 640), (1262, 612), (1290, 480)]), flou=12); a.zone(3, _poly([(700, 800), (815, 820), (830, 1000), (760, 1000), (700, 920)]) | _poly([(1010, 980), (1080, 905), (1200, 860), (1210, 1000), (1060, 1080), (1000, 1080)]), flou=12)
a.sauver()
if len(sys.argv) > 1: a.planche(sys.argv[1])
