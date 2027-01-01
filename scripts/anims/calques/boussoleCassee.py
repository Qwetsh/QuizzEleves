# Navigation brouillée : flèches holographiques, orbites et parasites peints deviennent des calques de lumière ; le plateau de la table tourne d'un bloc ; lune, station et astéroïdes découpés.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('boussoleCassee')
def ligne(pts, ep):
    m = np.zeros((HT, L), np.uint8)
    for l in pts: cv2.polylines(m, [np.int32(l)], False, 255, ep)
    return m
fleches = {'fleche0': [(704, 168), (785, 285), (785, 308), (742, 312), (742, 478), (672, 478), (672, 312), (626, 308), (626, 285)], 'fleche1': [(486, 262), (592, 330), (590, 352), (562, 358), (628, 452), (566, 482), (505, 378), (462, 385), (468, 290)],
           'fleche2': [(995, 288), (993, 415), (966, 414), (940, 402), (884, 492), (826, 462), (886, 374), (856, 362), (858, 336)], 'fleche3': [(312, 448), (436, 430), (442, 462), (432, 470), (524, 506), (512, 548), (418, 512), (410, 542), (388, 532)],
           'fleche4': [(922, 516), (1020, 484), (1006, 446), (1158, 448), (1050, 562), (1040, 544), (950, 568), (934, 556)], 'fleche5': [(706, 478), (758, 538), (758, 552), (738, 552), (738, 606), (676, 606), (676, 552), (656, 552), (656, 538)],
           'fleche6': [(672, 636), (724, 636), (724, 700), (768, 700), (768, 714), (688, 786), (630, 716), (630, 700), (668, 700)]}
F = {n: _poly(p) for n, p in fleches.items()}; toutes = np.bitwise_or.reduce(list(F.values()))
plateau = ellipse(706, 613, 388, 150); au_dessus = ~ellipse(710, 640, 470, 178)          # le ciel, au-dessus du bord de la table
orb0 = ligne([[(566, 752), (566, 715), (590, 668), (640, 632), (690, 616)], [(583, 612), (588, 582), (640, 534), (700, 470), (760, 415), (790, 386)], [(762, 393), (803, 378), (796, 400), (792, 416), (782, 402), (762, 393)]], 13)
orb1 = ligne([[(600, 450), (660, 420), (700, 398), (760, 357), (830, 318), (872, 302), (874, 280), (866, 268), (820, 272), (775, 288)], [(772, 282), (820, 262), (860, 248), (905, 242), (913, 250), (900, 285), (884, 308), (872, 340)], [(870, 282), (858, 308), (830, 350), (800, 388)],
              [(343, 357), (420, 358)], [(343, 358), (400, 392), (470, 420), (530, 445), (600, 455)], [(405, 366), (480, 374)], [(1010, 402), (1045, 432), (1060, 440)], [(960, 470), (1000, 450), (1050, 437)], [(970, 470), (1030, 488)]], 15)
astres = {'lune': ellipse(960, 142, 48, 48), 'station': a.detoure([(1105, 198), (1125, 185), (1155, 180), (1165, 165), (1180, 160), (1184, 100), (1190, 100), (1194, 155), (1215, 165), (1220, 178), (1255, 184), (1270, 195), (1262, 207), (1225, 215), (1205, 235), (1188, 262), (1180, 240), (1160, 218), (1120, 208)], marge=3, coeur=5) | a.fin([(1180, 75), (1196, 75), (1198, 160), (1178, 160)], 50),
          'ast0': ellipse(662, 69, 20, 18), 'ast1': ellipse(781, 48, 18, 17), 'ast2': ellipse(560, 167, 15, 15), 'ast3': ellipse(316, 216, 13, 13), 'ast4': ellipse(157, 245, 13, 13), 'ast5': ellipse(1372, 73, 23, 23), 'ast6': ellipse(1123, 290, 11, 11)}
for n in ('ast0', 'ast1', 'ast5', 'lune'): astres[n] = a.detoure(astres[n], marge=4, coeur=8)
# parasites : traits horizontaux vifs, hors des flèches et des orbites
f = a.im.astype(np.float32); clair = f.max(2); net = np.where((clair - cv2.GaussianBlur(clair, (0, 0), 8) > 26) & (clair > 62), 255, 0).astype(np.uint8)
cadre = _poly([(296, 480), (296, 330), (420, 250), (690, 140), (850, 140), (1060, 270), (1240, 400), (1240, 520), (1080, 540), (330, 520)]) & ~dilate(np.bitwise_or.reduce(list(astres.values())), 4)
E0 = dilate(net & orb0, 1); E1 = dilate(net & orb1 & ~toutes, 1)
hori = cv2.morphologyEx(net & cadre & ~orb0 & ~orb1, cv2.MORPH_OPEN, np.ones((1, 9), np.uint8)); hori = dilate(hori, 1) & cadre & (au_dessus | ellipse(710, 640, 400, 160) | 255) & ~F['fleche0'] & ~F['fleche1'] & ~F['fleche2'] & ~F['fleche3'] & ~F['fleche4'] & ~_poly([(300, 498), (430, 470), (706, 452), (980, 470), (1110, 520), (1110, 560), (300, 560)])
nb, lab = cv2.connectedComponents(dilate(hori, 3)); sort = np.random.default_rng(5).integers(0, 3, nb)
par = [np.where((hori > 0) & (sort[lab] == i), 255, 0).astype(np.uint8) for i in range(3)]

def efface(m, s=5):                                           # gomme les traits fins : la teinte voisine et un peu de grain
    ok = ((m == 0) & (dilate(toutes, 2) == 0)).astype(np.float32); im = a.decor.astype(np.float32); som = np.zeros_like(im); tot = np.zeros_like(ok)
    for k, q in ((1, 1.0), (3, 0.02), (9, 0.0004)): som += q * cv2.GaussianBlur(im * ok[..., None], (0, 0), s * k); tot += q * cv2.GaussianBlur(ok, (0, 0), s * k)
    br = cv2.resize(np.random.default_rng(4).normal(0, 1, (HT // 3, L // 3)).astype(np.float32), (L, HT), interpolation=cv2.INTER_NEAREST)[..., None]
    g = cv2.GaussianBlur(m, (0, 0), 0.7).astype(np.float32)[..., None] / 255; a.decor = np.clip(im * (1 - g) + som / np.maximum(tot, 1e-6)[..., None] * (0.96 + 0.14 * br) * g, 0, 255).astype(np.uint8)
efface(dilate(E0 | E1 | hori, 2))
solide = _poly([(0, 260), (300, 260), (340, 520), (480, 462), (940, 462), (1100, 520), (1160, 420), (1160, 270), (1440, 260), (1440, 1080), (0, 1080)]); galaxie = ellipse(215, 120, 210, 95, -24)
a.ciel((toutes & au_dessus) | np.bitwise_or.reduce(list(astres.values())), interdit=solide | galaxie | ellipse(960, 142, 60, 60) | ellipse(440, 200, 60, 50) | dilate(cadre & net, 2), marge=5, graine=4, flou=34)
bas = toutes & ~au_dessus                                      # le bout des flèches posé sur la table
# sous elles, la table est ronde : on y fait glisser la matière voisine en tournant autour de son centre (les cercles gravés se raccordent)
devant = _poly([(330, 664), (480, 690), (510, 742), (520, 790), (330, 790)]) | _poly([(895, 790), (905, 720), (1040, 690), (1060, 672), (1160, 650), (1160, 790)])
def glisse(trou, dans, cx, cy, k, angles):
    yy, xx = np.mgrid[0:HT, 0:L].astype(np.float32); reste = trou > 0; mal = (dilate(toutes, 3) > 0) | (dans == 0) | (devant > 0); net2 = np.where(mal, 0, 255).astype(np.uint8); pris = a.decor.astype(np.float32).copy(); base = a.decor.copy()
    for d in angles:
        t = np.radians(d); X, Y = xx - cx, (yy - cy) / k; u = (cx + X * np.cos(t) - Y * np.sin(t)).astype(np.float32); w = (cy + (X * np.sin(t) + Y * np.cos(t)) * k).astype(np.float32)
        ok = reste & (cv2.remap(net2, u, w, cv2.INTER_NEAREST, borderValue=0) > 0); pris[ok] = cv2.remap(base, u, w, cv2.INTER_LINEAR)[ok]; reste &= ~ok
    m = cv2.GaussianBlur(trou & np.where(reste, 0, 255).astype(np.uint8), (0, 0), 1.5).astype(np.float32)[..., None] / 255; a.decor = np.clip(a.decor * (1 - m) + pris * m, 0, 255).astype(np.uint8); return np.where(reste, 255, 0).astype(np.uint8)
table = ellipse(718, 628, 486, 168); tourne = [q * s2 for q in range(16, 180, 9) for s2 in (1, -1)]
reste = glisse(dilate(bas & plateau, 2), plateau, 706, 613, 150 / 388, tourne)
reste |= glisse(dilate(bas & ~plateau, 2), table & ~plateau, 720, 630, 0.345, [q * s2 for q in range(5, 40, 3) for s2 in (1, -1)])
a.boucher(reste, source=table & ~dilate(toutes, 4) & ~devant, marge=0, graine=7, echelles=(4, 2))
for n, m in F.items(): a.lumiere(n, m, flou=4, gain=1.05)
a.lumiere('orbite0', dilate(E0, 2), flou=1.5, gain=1.1); a.lumiere('orbite1', dilate(E1, 2), flou=1.5, gain=1.15)
for i, m in enumerate(par): a.lumiere(f'parasite{i}', dilate(m, 1), flou=1, gain=1.1)
for i, (nom, px, x, y, add) in enumerate(a.calques):          # lumières allégées : intensités par paliers
    q0 = px.astype(np.float32); m = q0.max(2); q = np.where(m < 14, 0, np.round(m / 10) * 10); a.calques[i] = (nom, np.clip(q0 / np.maximum(m, 1)[..., None] * q[..., None], 0, 255).astype(np.uint8), x, y, add)
for n, m in astres.items(): a.calque(n, m)
a.tourne(ellipse(706, 613, 380, 145) & ~_poly([(330, 664), (480, 690), (510, 742), (520, 775), (330, 775)]) & ~_poly([(895, 775), (905, 720), (1040, 690), (1060, 672), (1140, 650), (1140, 775)]), flou=4)
def rond(l): return np.bitwise_or.reduce([ellipse(*e) for e in l])
a.zone(1, rond([(105, 648, 24, 26), (365, 808, 34, 40), (1292, 560, 24, 24), (1290, 622, 24, 20), (102, 690, 20, 10)]), flou=6)
a.zone(2, rond([(285, 778, 16, 18), (219, 705, 10, 26), (880, 886, 16, 14), (1361, 563, 18, 18), (570, 884, 42, 14), (280, 524, 14, 14), (1288, 496, 32, 9)]), flou=5)
a.zone(3, rond([(678, 870, 18, 18), (798, 893, 42, 12), (1205, 728, 10, 22), (688, 966, 16, 12), (1055, 925, 36, 12)]) | ligne([[(185, 965), (200, 940), (290, 915)]], 22), flou=5)
a.zone(4, _poly([(108, 326), (242, 306), (272, 480), (134, 506)]), flou=5); a.zone(5, ellipse(706, 613, 120, 62), flou=30); a.zone(6, ellipse(1290, 400, 134, 134) & ~ellipse(1282, 412, 118, 118) & _poly([(1100, 250), (1440, 250), (1440, 470), (1380, 480), (1100, 330)]), flou=6)
a.sauver(78)
if len(sys.argv) > 1: a.planche(sys.argv[1])
