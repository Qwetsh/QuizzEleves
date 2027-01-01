# Tournoi photonique : quatre bolides, l'arbitre, la capsule, les lauriers et les éclairs découpés ; la piste rebouchée le long de ses anneaux.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('tournoi'); brut = a.im.astype(np.int32)
bleu = a.detoure([(178, 700), (200, 692), (229, 696), (234, 716), (222, 724), (228, 742), (242, 732), (264, 729), (280, 736), (276, 712), (258, 702), (258, 688), (266, 681), (280, 682), (294, 677), (312, 670), (337, 669), (357, 679), (374, 694), (383, 715), (382, 737), (372, 753), (360, 762), (384, 754), (400, 770), (414, 781), (426, 797), (428, 816), (442, 834), (472, 870), (490, 905), (498, 925), (500, 938), (480, 944), (450, 943), (400, 938), (350, 924), (300, 907), (270, 892), (245, 880), (220, 884), (200, 882), (165, 864), (147, 846), (139, 820), (141, 799), (155, 788), (170, 787), (167, 770), (170, 755), (195, 753), (216, 757), (206, 738), (205, 728), (188, 729), (177, 715)], marge=3, coeur=7)
violet = a.detoure([(1071, 715), (1079, 699), (1099, 685), (1120, 680), (1141, 681), (1159, 693), (1173, 693), (1182, 705), (1179, 718), (1169, 720), (1171, 737), (1177, 727), (1195, 716), (1216, 718), (1232, 727), (1232, 743), (1216, 752), (1207, 750), (1205, 767), (1237, 769), (1242, 780), (1240, 795), (1260, 804), (1268, 825), (1264, 847), (1250, 857), (1210, 882), (1190, 882), (1172, 873), (1152, 897), (1130, 907), (1080, 927), (1030, 934), (990, 934), (954, 928), (951, 912), (964, 884), (984, 849), (1009, 824), (1024, 814), (1022, 805), (1029, 789), (1050, 779), (1060, 776), (1056, 759), (1068, 760), (1080, 759), (1071, 740)], marge=3, coeur=7)
vert = a.detoure([(206, 520), (214, 513), (225, 511), (245, 505), (263, 511), (273, 528), (272, 546), (266, 551), (286, 551), (298, 565), (307, 577), (324, 591), (326, 603), (311, 610), (290, 618), (260, 620), (226, 618), (222, 626), (205, 627), (189, 624), (174, 613), (164, 601), (165, 589), (175, 571), (181, 564), (196, 558), (190, 548), (193, 539), (206, 535)], marge=3, coeur=6)
jaune = a.detoure([(1020, 475), (1029, 463), (1045, 458), (1059, 464), (1069, 467), (1075, 474), (1071, 482), (1062, 485), (1060, 493), (1071, 495), (1079, 490), (1079, 481), (1090, 477), (1100, 484), (1096, 492), (1108, 503), (1108, 514), (1122, 517), (1125, 535), (1119, 547), (1100, 550), (1075, 556), (1040, 557), (1000, 557), (974, 552), (969, 540), (979, 527), (999, 515), (1004, 502), (1017, 498), (1020, 490)], marge=3, coeur=6)
drone = a.detoure([(343, 375), (353, 369), (361, 356), (375, 343), (395, 337), (421, 338), (442, 349), (454, 367), (457, 385), (462, 390), (461, 406), (453, 413), (446, 426), (432, 438), (436, 450), (436, 461), (420, 468), (412, 463), (408, 445), (391, 443), (389, 454), (378, 464), (364, 472), (362, 460), (369, 448), (371, 441), (360, 433), (354, 439), (340, 448), (327, 442), (324, 428), (331, 420), (350, 418), (356, 420), (351, 404), (351, 398), (342, 390)], marge=3, coeur=6)
capsule = a.detoure([(701, 334), (715, 331), (735, 334), (735, 325), (750, 323), (771, 331), (776, 345), (797, 359), (805, 375), (801, 401), (790, 406), (792, 416), (754, 510), (757, 520), (750, 539), (722, 542), (704, 539), (701, 547), (680, 547), (664, 531), (643, 511), (638, 495), (645, 474), (654, 464), (688, 380), (685, 365), (688, 349)], marge=3, coeur=7)
orf = np.where((brut[..., 0] > brut[..., 2] * 1.3) & (brut[..., 0] > 84), 255, 0).astype(np.uint8)
def laurier(p):
    m = cv2.morphologyEx(_poly(p) & orf, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    return dilate(np.where(np.isin(lab, [i for i in range(1, n) if st[i, 4] > 70]), 255, 0).astype(np.uint8), 1)
lauriers = [laurier([(510, 278), (584, 272), (590, 380), (600, 430), (640, 500), (652, 538), (600, 524), (540, 515), (500, 440), (505, 350)]), laurier([(926, 278), (852, 272), (846, 380), (836, 430), (800, 500), (784, 534), (840, 524), (890, 515), (932, 440), (928, 350)])]
# éclairs peints : ils crépiteront en calques de lumière
clair = np.where((brut[..., 0] > 122) & (brut[..., 2] > 150), 255, 0).astype(np.uint8)
foudres = [dilate(clair & _poly(p), 5) & ~dilate(violet, 2) for p in [[(925, 695), (945, 695), (948, 745), (985, 790), (996, 832), (970, 842), (950, 835), (945, 870), (955, 905), (912, 905), (905, 880), (928, 860), (925, 830), (955, 812), (972, 826), (980, 800), (970, 778), (925, 752)], [(740, 908), (800, 915), (950, 905), (960, 925), (930, 955), (880, 1002), (790, 985), (740, 970)], [(1218, 660), (1260, 680), (1258, 712), (1246, 745), (1252, 765), (1232, 765), (1232, 725), (1244, 700), (1225, 688)], [(1236, 860), (1290, 860), (1310, 880), (1322, 850), (1332, 852), (1322, 890), (1345, 880), (1350, 892), (1300, 902), (1270, 880), (1236, 872)]]]
eclairs = np.bitwise_or.reduce(foudres)

# repère des anneaux de la piste (rayon ro, angle phi), pour prolonger les filets de lumière derrière les bolides
Y, X = np.mgrid[0:HT, 0:L].astype(np.float32); cy = lambda r: 668 + (r - 295) * 0.16; ry = lambda r: 92 + (r - 295) * 0.36
bas, hautr = np.full((HT, L), 40, np.float32), np.full((HT, L), 1400, np.float32)
for _ in range(16):
    m = (bas + hautr) / 2; dehors = ((X - 719) / m) ** 2 + ((Y - cy(m)) / ry(m)) ** 2 > 1; bas = np.where(dehors, m, bas); hautr = np.where(dehors, hautr, m)
ro = (bas + hautr) / 2; phi = np.arctan2((Y - cy(ro)) / ry(ro), (X - 719) / ro) % (2 * np.pi)
NP, R0, NR = 3600, 300, 440; pr, pp = np.mgrid[0:NR, 0:NP].astype(np.float32); pr += R0; pp *= 2 * np.pi / NP; mx, my = 719 + pr * np.cos(pp), cy(pr) + ry(pr) * np.sin(pp)
piste = np.where((ro > 302) & (ro < 715), 255, 0).astype(np.uint8); plateau = _poly([(480, 600), (505, 560), (620, 540), (820, 540), (940, 560), (975, 600), (1000, 700), (900, 770), (540, 770), (440, 700)])
gros = dilate(bleu | violet, 11); petits = dilate(vert | jaune, 5); trou = (gros | petits | eclairs) & piste & ~plateau
pol = cv2.remap(a.im, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32); tp = cv2.remap(trou, mx, my, cv2.INTER_NEAREST) > 0
inval = (mx < 0) | (mx >= L) | (my < 0) | (my >= HT) | (cv2.remap(dilate(plateau, 3), mx, my, cv2.INTER_NEAREST) > 0); ok = ~tp & ~inval; res = pol.copy()
for i in range(NR):
    lig = pol[i]; bon = np.nonzero(ok[i])[0]
    if len(bon) < 60: continue
    idx = np.nonzero(tp[i])[0]; rang = np.searchsorted(bon, idx); dg = idx - bon[(rang - 1) % len(bon)]; dd = bon[rang % len(bon)] - idx; dg = np.where(dg < 0, dg + NP, dg); dd = np.where(dd < 0, dd + NP, dd)
    g = lig[bon[(rang - 1 - dg % 170) % len(bon)]]; d = lig[bon[(rang + dd % 170) % len(bon)]]; w = (dd / np.maximum(1, dg + dd))[:, None]; w = w * w * (3 - 2 * w)
    v = g * w + d * (1 - w); proche = lig[bon[np.clip(np.r_[0:len(bon)], 0, len(bon) - 1)]]; plafond = np.percentile(proche, 54, axis=0) * 1.1 + 5; res[i, idx] = np.minimum(v, plafond)
plein = cv2.remap(res, (phi * NP / (2 * np.pi)).astype(np.float32), (ro - R0).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
plein = cv2.resize(cv2.resize(plein, (L // 4, HT // 4), interpolation=cv2.INTER_AREA), (L, HT), interpolation=cv2.INTER_NEAREST); k = cv2.GaussianBlur(trou, (0, 0), 3).astype(np.float32)[..., None] / 255
a.decor = np.clip(a.decor * (1 - k) + plein * k, 0, 255).astype(np.uint8)

# le reste : arbitre et lauriers devant le ciel, capsule devant les faisceaux, haut des petits bolides devant la tribune
objets = np.bitwise_or.reduce([bleu, violet, vert, jaune, drone, capsule, *lauriers])
aura = _poly([(366, 318), (446, 312), (462, 345), (452, 356), (356, 356)]) | _poly([(308, 368), (350, 368), (350, 390), (308, 385)]) | _poly([(455, 385), (484, 392), (484, 410), (455, 405)])
# derrière la capsule et les lauriers, les faisceaux se prolongent en éventail (et l'air bleu, d'un bord à l'autre)
fan = dilate(capsule, 9) | dilate(lauriers[0] | lauriers[1], 8); tc = fan > 0; py, px = np.nonzero(tc); doux = cv2.GaussianBlur(a.decor, (0, 0), 7); som = np.zeros((len(px), 3), np.float32); tot = np.zeros((len(px), 1), np.float32)
ux, uy = (px - 719).astype(np.float32), (py - 1000).astype(np.float32); nu = np.hypot(ux, uy); ux, uy = ux / nu, uy / nu; un = np.ones_like(ux)
for dx, dy, src, f in [(ux, uy, a.decor, 1.0), (-ux, -uy, a.decor, 0.35), (un, 0 * un, doux, 0.8), (-un, 0 * un, doux, 0.8)]:
    x, y = px.astype(np.float32), py.astype(np.float32); dist = np.ones(len(px), np.float32); vif = np.ones(len(px), bool)
    for n in range(260):
        vif &= tc[np.clip(y, 0, HT - 1).astype(int), np.clip(x, 0, L - 1).astype(int)]
        if not vif.any(): break
        x = np.where(vif, x + dx, x); y = np.where(vif, y + dy, y); dist += vif
    w = (f / dist ** 1.1)[:, None]; som += w * src[np.clip(y + dy * 2, 0, HT - 1).astype(int), np.clip(x + dx * 2, 0, L - 1).astype(int)]; tot += w
plein = a.decor.astype(np.float32); plein[py, px] = som / tot; plein = cv2.resize(cv2.resize(plein, (L // 4, HT // 4), interpolation=cv2.INTER_AREA), (L, HT), interpolation=cv2.INTER_NEAREST)
k = cv2.GaussianBlur(erode(fan, 2), (0, 0), 2).astype(np.float32)[..., None] / 255; a.decor = np.clip(a.decor * (1 - k) + plein * k, 0, 255).astype(np.uint8)
a.boucher((drone | aura) & _poly([(0, 0), (760, 0), (760, 445), (0, 445)]), source=_poly([(330, 230), (640, 230), (590, 440), (470, 440), (340, 330)]), sauf=dilate(objets | aura, 6), marge=6, graine=5)
a.boucher(drone & _poly([(300, 440), (500, 440), (500, 480), (300, 480)]), source=_poly([(330, 440), (560, 440), (560, 492), (330, 492)]), sauf=dilate(objets, 4), marge=5, graine=6, echelles=(4, 2))
a.boucher(vert & ~trou, source=_poly([(120, 490), (420, 490), (420, 570), (120, 570)]), sauf=dilate(objets, 5), marge=5, graine=9, echelles=(4, 2)); a.boucher(jaune & ~trou, source=_poly([(960, 440), (1240, 440), (1240, 540), (960, 540)]), sauf=dilate(objets, 5), marge=5, graine=10, echelles=(4, 2))

for i, m in enumerate(foudres): a.lumiere(f'foudre{i}', dilate(m, 2), flou=2, gain=1.1)
for nom, m in [('drone', drone), ('laurierG', lauriers[0]), ('laurierD', lauriers[1]), ('capsule', capsule), ('vert', vert), ('jaune', jaune), ('bleu', bleu), ('violet', violet)]: a.calque(nom, m)

# la piste défile sous les bolides : chaque moitié file vers le bout de l'anneau d'où ils sont partis
s2 = -np.sin(2 * phi); vit = np.sign(s2) * np.abs(s2) ** 0.45; tx, ty = -np.sin(phi) * ro, np.cos(phi) * ry(ro); n = np.hypot(tx, ty)
bande = np.where((ro > 318) & (ro < 690), 255, 0).astype(np.uint8) & ~dilate(plateau, 8) & _poly([(0, 560), (150, 560), (330, 535), (560, 520), (880, 520), (1150, 560), (1300, 625), (1440, 690), (1440, 800), (1290, 880), (1180, 925), (950, 975), (718, 985), (500, 970), (330, 935), (200, 915), (0, 850)])
lent = np.clip((Y - 470) / 300, 0.35, 1)
a.flux = np.dstack([tx / n, ty / n]) * (vit * lent)[..., None] * 48 * (cv2.GaussianBlur(bande, (0, 0), 8).astype(np.float32) / 255)[..., None]
a.coule(_poly([(1130, 505), (1250, 462), (1440, 448), (1440, 486), (1260, 512), (1135, 540)]), (30, -6), flou=5); a.coule(_poly([(612, 300), (830, 300), (842, 540), (606, 540)]), (0, -40), flou=9)
a.tourne(ellipse(575, 150, 104, 60, -32), flou=14)
a.zone(1, _poly([(0, 600), (180, 585), (200, 640), (90, 690), (70, 740), (160, 800), (150, 880), (60, 850), (0, 760)]), flou=16); a.zone(2, _poly([(1255, 760), (1390, 680), (1400, 790), (1300, 860), (1255, 860)]), flou=14)
a.zone(3, _poly([(1118, 480), (1440, 440), (1440, 500), (1160, 550), (1440, 640), (1440, 760), (1400, 700), (1250, 610), (1110, 560)]), flou=10); a.zone(4, _poly([(290, 540), (560, 520), (560, 560), (330, 600)]), flou=12)
a.zone(5, _poly([(600, 250), (840, 250), (850, 560), (835, 605), (600, 605), (592, 560)]), flou=14); a.zone(6, _poly([(170, 940), (290, 960), (290, 1000), (170, 980)]) | ellipse(420, 1030, 64, 26) | _poly([(1235, 960), (1350, 925), (1352, 960), (1245, 1000)]) | ellipse(719, 682, 34, 34), flou=7)
a.zone(7, _poly([(1000, 350), (1440, 300), (1440, 430), (990, 430)]) | _poly([(0, 325), (95, 330), (100, 430), (0, 430)]) | _poly([(190, 450), (540, 462), (540, 496), (190, 496)]), flou=8); a.zone(8, np.bitwise_or.reduce([ellipse(*e) for e in [(62, 118, 34, 56), (283, 235, 30, 48), (1016, 108, 34, 58), (1323, 58, 36, 62)]]), flou=10)
a.zone(9, _poly([(1085, 222), (1262, 195), (1262, 318), (1085, 346)]) | _poly([(138, 365), (252, 372), (262, 438), (150, 436)]), flou=7); a.zone(10, np.where((ro > 284) & (ro < 335), 255, 0).astype(np.uint8) & ~plateau, flou=5)
a.sauver()
if len(sys.argv) > 1: a.planche(sys.argv[1])
