# Banque stellaire : la station entière est un calque, peint « éteint » ; ses fenêtres, sa verrière et ses médaillons sont des lumières qu'on rallume. Porte à deux battants, bannières, pièces et astéroïdes découpés.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('banquier')
def rond(l): return np.bitwise_or.reduce([ellipse(*e) for e in l])
def miroir(l): return [(*e, 0) if len(e) == 4 else e for e in l] + [(1442 - e[0], *e[1:4], 0) for e in l]
ST = [(721, 28), (714, 62), (704, 66), (714, 80), (690, 95), (645, 112), (640, 126), (600, 140), (550, 170), (520, 200), (505, 235), (492, 250), (487, 222), (478, 212), (470, 240), (460, 232), (452, 250), (445, 272), (430, 280), (428, 306), (412, 316), (408, 300), (403, 320), (385, 330), (378, 318), (374, 298), (362, 283), (353, 262), (348, 230), (342, 262), (330, 283), (318, 298), (310, 320), (312, 348), (270, 355), (245, 385), (240, 420), (232, 440), (222, 445), (205, 425), (195, 418), (189, 426), (170, 436), (158, 455), (120, 470), (102, 490), (100, 520), (106, 540), (103, 600), (98, 640), (100, 678), (120, 690), (145, 712), (190, 714), (190, 738), (120, 752), (112, 770), (115, 790), (130, 810), (124, 820), (130, 836), (190, 847), (230, 852), (245, 864), (265, 872), (290, 892), (345, 895), (345, 930), (365, 957), (380, 971), (412, 971), (425, 937), (440, 932), (445, 897), (510, 897), (530, 914), (555, 927), (600, 932), (625, 960), (640, 987), (665, 1007), (670, 1030), (700, 1047), (745, 1047), (770, 1026), (780, 1002), (800, 987), (805, 967), (830, 960), (850, 932), (895, 922), (915, 907), (940, 892), (1000, 897), (1000, 932), (1020, 957), (1030, 970), (1065, 970), (1085, 937), (1095, 907), (1145, 892), (1175, 882), (1205, 862), (1210, 847), (1260, 842), (1312, 832), (1317, 800), (1330, 790), (1330, 755), (1300, 743), (1250, 738), (1250, 717), (1290, 714), (1310, 697), (1342, 672), (1347, 620), (1337, 600), (1337, 540), (1344, 500), (1320, 478), (1280, 460), (1265, 443), (1250, 433), (1245, 420), (1239, 435), (1215, 448), (1205, 438), (1197, 400), (1197, 385), (1182, 360), (1174, 343), (1168, 350), (1130, 350), (1130, 320), (1118, 296), (1105, 283), (1098, 258), (1092, 229), (1086, 258), (1078, 283), (1066, 298), (1060, 333), (1030, 317), (1026, 299), (1022, 313), (1010, 298), (1005, 278), (990, 268), (988, 240), (982, 230), (972, 243), (966, 213), (958, 238), (950, 252), (935, 232), (915, 198), (880, 163), (830, 138), (802, 128), (802, 110), (760, 90), (735, 80), (742, 64), (729, 60)]
station = a.detoure(ST, marge=5, coeur=7) | erode(_poly(ST), 5)
for x0, y0, x1, y1 in ((712, 26, 730, 62), (341, 226, 356, 268), (1085, 224, 1100, 268), (190, 412, 200, 430), (1239, 412, 1250, 430), (400, 292, 412, 322), (1020, 292, 1032, 322), (472, 208, 486, 236), (960, 208, 974, 236)): station |= a.fin([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], 70)   # flèches
pieces = {'piece0': ellipse(142, 952, 50, 48), 'piece1': ellipse(441, 167, 20, 20), 'piece2': ellipse(216, 318, 13, 13), 'piece3': ellipse(61, 595, 19, 19), 'piece4': ellipse(1242, 326, 13, 13), 'piece5': ellipse(1363, 450, 23, 23), 'piece6': ellipse(1145, 983, 27, 26)}
pieces = {n: a.detoure(m, marge=4, coeur=6) for n, m in pieces.items()}
roches = {'roche0': [(1310, 875), (1330, 864), (1355, 872), (1370, 895), (1392, 915), (1390, 960), (1370, 1000), (1330, 1025), (1290, 1035), (1274, 1020), (1280, 975), (1292, 945), (1305, 910)], 'roche1': [(918, 1060), (935, 1030), (950, 1012), (985, 1020), (980, 1040), (950, 1065), (925, 1073)], 'roche2': [(1384, 1010), (1400, 975), (1440, 955), (1440, 1066), (1395, 1060)],
          'roche3': [(1208, 985), (1222, 967), (1246, 966), (1235, 990), (1215, 998)], 'roche4': [(1345, 700), (1355, 685), (1376, 690), (1372, 706), (1352, 714)], 'roche5': [(455, 990), (470, 980), (488, 1000), (485, 1018), (465, 1012)], 'roche6': [(0, 955), (25, 965), (48, 1000), (35, 1015), (0, 1000)], 'roche7': [(1388, 570), (1395, 545), (1420, 528), (1440, 520), (1440, 545), (1400, 578)]}
roches = {n: a.detoure(p, marge=5, coeur=5) for n, p in roches.items()}
# la planète : cercle ajusté sur son bord, pour combler derrière la station en tournant autour de son centre
pts = np.float32([(0, 762), (100, 806), (200, 868), (300, 950), (385, 1040)]); A = np.c_[2 * pts, np.ones(len(pts))]; s0 = np.linalg.lstsq(A, (pts ** 2).sum(1), rcond=None)[0]; PX, PY = s0[:2]; R = np.sqrt(s0[2] + PX ** 2 + PY ** 2)
yy, xx = np.mgrid[0:HT, 0:L].astype(np.float32); rayon = np.hypot(xx - PX, yy - PY); globe = np.where(rayon < R + 14, 255, 0).astype(np.uint8); halo = np.where(rayon < R + 95, 255, 0).astype(np.uint8)
trainees = {'0': [(95, 955), (150, 1005), (70, 1080), (0, 1080), (0, 1020)], '1': [(425, 160), (452, 185), (335, 262), (308, 240)], '2': [(203, 322), (226, 332), (150, 425), (122, 412)], '3': [(46, 600), (78, 612), (16, 705), (0, 705), (0, 655)], '4': [(1228, 332), (1256, 338), (1205, 412), (1188, 398)], '5': [(1342, 455), (1375, 478), (1334, 520), (1316, 492)], '6': [(1120, 980), (1152, 1010), (1020, 1080), (945, 1080)]}
tr = np.bitwise_or.reduce([_poly(p) for p in trainees.values()]); tout_p = np.bitwise_or.reduce(list(pieces.values())); tout_r = np.bitwise_or.reduce(list(roches.values()))
petits = tr | dilate(tout_p | tout_r, 3)
def glisse(trou, mal, cx, cy, angles):                         # tourne la matière voisine autour de (cx, cy)
    reste = trou > 0; pris = a.decor.astype(np.float32).copy(); bon = np.where(mal > 0, 0, 255).astype(np.uint8)
    for d in angles:
        t = np.radians(d); X, Y = xx - cx, yy - cy; u = (cx + X * np.cos(t) - Y * np.sin(t)).astype(np.float32); w = (cy + X * np.sin(t) + Y * np.cos(t)).astype(np.float32)
        ok = reste & (cv2.remap(bon, u, w, cv2.INTER_NEAREST, borderValue=0) > 0); pris[ok] = cv2.remap(a.decor, u, w, cv2.INTER_LINEAR)[ok]; reste &= ~ok
    m = cv2.GaussianBlur(trou & np.where(reste, 0, 255).astype(np.uint8), (0, 0), 1.5).astype(np.float32)[..., None] / 255; a.decor = np.clip(a.decor * (1 - m) + pris * m, 0, 255).astype(np.uint8); return np.where(reste, 255, 0).astype(np.uint8)
st4 = dilate(station, 7); deg = [q * s for q in np.arange(1.5, 40, 1.5) for s in (1, -1)]
glisse((petits | st4) & halo, petits | st4 | ellipse(95, 745, 32, 32), PX, PY, deg)
etoile = ellipse(262, 108, 40, 40) | ellipse(1348, 257, 110, 90) | ellipse(1250, 72, 50, 25) | ellipse(1372, 832, 45, 45) | ellipse(92, 745, 20, 25)
a.ciel(petits & ~halo, interdit=st4 | halo | etoile, marge=3, graine=3, flou=30)
a.ciel(st4 & ~dilate(halo, 3), interdit=halo | etoile, marge=0, graine=6, flou=50)

# la station éteinte : mêmes pierres, lumières baissées
ARCHE = [(606, 590), (606, 500), (622, 455), (655, 422), (690, 410), (752, 410), (790, 424), (822, 458), (838, 500), (840, 590)]; PORTE = [(680, 738), (680, 681), (696, 665), (744, 665), (760, 681), (760, 738)]
L0 = rond(miroir([(597, 323, 34, 14), (640, 225, 20, 14), (560, 352, 12, 10), (510, 328, 16, 14), (487, 330, 14, 14), (580, 640, 28, 10)]) + [(721, 619, 24, 26), (721, 1020, 28, 20)])
L1 = rond(miroir([(402, 382, 32, 14), (400, 452, 32, 16), (398, 478, 20, 10), (335, 328, 20, 14), (355, 663, 28, 12), (362, 718, 14, 20), (396, 895, 20, 12), (395, 948, 22, 14), (370, 836, 24, 8)]))
L2 = rond(miroir([(275, 448, 12, 10), (318, 445, 18, 10), (255, 677, 24, 14), (285, 675, 10, 16), (250, 723, 24, 10), (160, 698, 14, 9), (165, 510, 18, 11), (200, 533, 14, 10), (275, 398, 14, 10)]))
CY = rond(miroir([(190, 793, 18, 10), (248, 802, 18, 10), (327, 796, 20, 11), (398, 792, 22, 11), (125, 570, 22, 50), (452, 791, 18, 7)]) + [(720, 857, 30, 20), (722, 943, 44, 26), (721, 212, 9, 12), (721, 342, 9, 12)])
RO = rond([(271, 549, 30, 42), (404, 556, 26, 33), (1042, 556, 26, 33), (1172, 547, 32, 42)]); ME = ellipse(721, 278, 58, 62); VE = dilate(_poly(ARCHE), 22) & ~_poly([(560, 592), (880, 592), (880, 700), (560, 700)]); PO = dilate(_poly(PORTE), 18) | _poly([(655, 745), (680, 738), (760, 738), (785, 745), (775, 770), (665, 770)])
fond = a.im.astype(np.float32); ombre = np.ones((HT, L), np.float32) * 0.93
for m, k in ((L0, 0.22), (L1, 0.22), (L2, 0.22), (CY, 0.25), (RO, 0.34), (ME, 0.55), (VE, 0.2), (PO, 0.3)): g = cv2.GaussianBlur(m, (0, 0), 4).astype(np.float32) / 255; ombre = np.minimum(ombre, 1 - g * (1 - k))
eteinte = np.clip(fond * ombre[..., None], 0, 255).astype(np.uint8)
bans = {'banG': [(447, 377), (508, 372), (512, 577), (474, 632), (440, 577)], 'banD': [(996, 372), (935, 377), (940, 577), (972, 632), (1006, 577)]}
bans = {n: dilate(_poly(p), 2) for n, p in bans.items()}; rng = np.random.default_rng(2); br = cv2.resize(rng.normal(0, 1, (HT // 4, L // 4)).astype(np.float32), (L, HT), interpolation=cv2.INTER_NEAREST)[..., None]
for m in bans.values(): g = cv2.GaussianBlur(dilate(m, 1), (0, 0), 1).astype(np.float32)[..., None] / 255; eteinte = np.clip(eteinte * (1 - g) + (np.float32([17, 18, 33]) + 4 * br) * g, 0, 255).astype(np.uint8)
a.calque('station', station, source=eteinte)
garde, a.decor = a.decor, eteinte
for n, m in (('feux0', L0), ('feux1', L1), ('feux2', L2), ('cyan', CY), ('rondes', RO), ('medaille', ME), ('verriere', VE)): a.lumiere(n, dilate(m, 6) & station & ~np.bitwise_or.reduce(list(bans.values())), flou=3)
a.lumiere('seuil', dilate(PO, 6) & ~_poly(PORTE), flou=1); a.decor = garde
for i, (nom, px, x, y, add) in enumerate(a.calques):          # lumières allégées : intensités par paliers
    if add: q0 = px.astype(np.float32); m = q0.max(2); q = np.where(m < 20, 0, np.round(m / 12) * 12); a.calques[i] = (nom, np.clip(q0 / np.maximum(m, 1)[..., None] * q[..., None], 0, 255).astype(np.uint8), x, y, add)
for n, m in bans.items(): a.calque(n, m)
a.calque('porteG', _poly(PORTE) & _poly([(660, 600), (720, 600), (720, 760), (660, 760)]), doux=0); a.calque('porteD', _poly(PORTE) & _poly([(721, 600), (790, 600), (790, 760), (721, 760)]), doux=0); a.calque('volant', ellipse(721, 702, 27, 27))
for n, m in {**pieces, **roches}.items(): a.calque(n, m)
# un jeton posé à plat, tiré de la pièce peinte : sa face couchée, sa tranche cannelée
f = a.im[904:1000, 92:192]; fm = pieces['piece0'][904:1000, 92:192]; l, h, ep = 25, 9, 4; face = cv2.resize(f, (l, h), interpolation=cv2.INTER_AREA).astype(np.float32); jm = np.zeros((h + ep, l), np.uint8); jet = np.zeros((h + ep, l, 3), np.float32)
e0 = np.zeros((h, l), np.uint8); cv2.ellipse(e0, (l // 2, h // 2), (l // 2, h // 2), 0, 0, 360, 255, -1); xs = np.arange(l); tr2 = np.float32([196, 118, 24]) * (1.15 - 1.5 * np.abs(xs / l - 0.36))[:, None] * np.where(xs % 3 == 0, 0.62, 1.0)[:, None]
for d in range(ep, 0, -1): z = e0 > 0; jet[d:d + h][z] = np.broadcast_to(tr2, (h, l, 3))[z] * (0.45 if d == ep else 1); jm[d:d + h] |= e0
jet[:h][e0 > 0] = np.clip(face * 1.12, 0, 255)[e0 > 0]; jm[:h] |= e0; bord = (e0 > 0) & (cv2.erode(e0, np.ones((3, 3), np.uint8)) == 0); jet[:h][bord] = (255, 222, 110)
gr = lambda q: cv2.resize(q, None, fx=2.5, fy=2.5, interpolation=cv2.INTER_NEAREST)
a.calques.append(('jeton', np.dstack([gr(np.clip(jet, 0, 255).astype(np.uint8)), gr(jm)]), 690, 790, False))
a.tourne(ellipse(1348, 257, 110, 80, -20), flou=18)
a.coule(np.where(rayon < R - 42, 255, 0).astype(np.uint8), (34, 24), flou=14)
a.zone(1, np.where((rayon < R + 60) & (rayon > R - 40), 255, 0).astype(np.uint8), flou=16); a.zone(2, ellipse(1372, 832, 46, 46) | ellipse(262, 108, 40, 40) | ellipse(24, 240, 40, 40), flou=14)
a.sauver(80)
if len(sys.argv) > 1: a.planche(sys.argv[1])
