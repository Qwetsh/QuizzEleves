# Oracle galactique : l'oracle, sa main levée, son œil et ses joyaux, la grande roue d'or et ses arcs, les quatre orbes et leurs anneaux, le foyer de la table, le cristal, les planètes.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('sphinx')
yy, xx = np.mgrid[0:HT, 0:L]
B = lambda c: np.where(c, 255, 0).astype(np.uint8)
corps = _poly([(700, 187), (727, 186), (744, 193), (759, 207), (769, 222), (776, 241), (781, 267), (785, 290), (797, 304), (803, 319), (801, 336), (807, 336), (815, 342), (834, 353), (852, 363), (867, 381), (884, 397), (881, 410), (888, 430), (889, 452), (894, 470), (919, 490), (931, 510), (936, 536), (947, 561), (950, 584), (961, 602), (974, 634), (967, 640), (944, 627), (922, 617), (893, 609), (867, 603), (813, 594), (770, 590), (719, 587), (660, 589), (614, 594), (550, 605), (511, 616), (479, 632), (466, 648), (462, 690), (415, 690), (422, 648), (433, 613), (441, 581), (445, 549), (450, 520), (452, 497), (456, 465), (451, 443),
               (460, 436), (482, 426), (492, 442), (503, 446), (512, 455), (517, 462), (527, 446), (537, 433), (548, 417), (541, 402), (545, 395), (560, 389), (563, 378), (579, 361), (601, 348), (616, 337), (630, 337), (625, 326), (629, 315), (639, 304), (644, 274), (653, 253), (658, 235), (667, 214), (681, 196)])
droite = _poly([(774, 575), (796, 565), (806, 552), (835, 528), (855, 528), (867, 548), (862, 585), (850, 608), (841, 606), (830, 616), (824, 614), (818, 620), (811, 617), (797, 613), (790, 610), (792, 587), (803, 565), (780, 582)])
main = dilate(_poly([(452, 444), (450, 434), (434, 427), (425, 423), (412, 411), (394, 400), (387, 388), (379, 372), (384, 367), (394, 377), (399, 380), (400, 366), (408, 369), (413, 385), (428, 385), (440, 389), (443, 384), (433, 365), (433, 353), (440, 355), (446, 370), (458, 383), (467, 394), (474, 410), (483, 425), (470, 438)]), 1)
O = (corps | droite) & ~(main & B(yy < 434))
orbes = [(399, 255, 86, 112), (340, 462, 45, 62), (875, 276, 40, 57), (936, 444, 37, 53)]
planetes = [(118, 335, 67), (82, 141, 34), (157, 174, 20), (1044, 198, 27), (945, 218, 18), (1190, 1003, 33), (84, 993, 30), (1415, 880, 26)]
Mp = {f'planete{i}': a.detoure(ellipse(x, y, r, r), marge=5, coeur=max(6, r - 8)) for i, (x, y, r) in enumerate(planetes)}
cristal = dilate(_poly([(1248, 373), (1262, 410), (1275, 440), (1273, 475), (1259, 496), (1238, 496), (1222, 475), (1220, 440), (1234, 410)]), 1)
V = np.bitwise_or.reduce(list(Mp.values()))
TROU = np.bitwise_or.reduce([ellipse(x, y, r, r) for x, y, _, r in orbes])
cx, cy = 714.5, 258.0; rr = np.hypot(xx - cx, yy - cy); disque = B(rr < 232) & B(yy < 455)

# — le ciel nu : sans roue, sans orbes, sans main, sans planètes —
pilier = _poly([(205, 70), (380, 70), (380, 140), (347, 140), (347, 640), (232, 640), (232, 140), (205, 140)])
panneau = _poly([(955, 262), (1182, 262), (1182, 522), (955, 500)])
pasciel = dilate(pilier, 26) | panneau | dilate(corps, 24) | B(yy > 520) | disque | dilate(TROU, 30) | dilate(V, 9) | ellipse(1305, 228, 175, 110) | ellipse(1137, 77, 130, 70) | dilate(cristal, 50) | _poly([(1180, 350), (1330, 350), (1330, 560), (1180, 560)]) | ellipse(187, 548, 100, 85) | ellipse(497, 358, 22, 22) | ellipse(1138, 207, 24, 24) | ellipse(58, 47, 50, 50)
trou = (disque | dilate(main, 9) | TROU & ~pilier & ~panneau) & ~erode(corps, 5) | V | dilate(cristal, 3)
a.ciel(trou, interdit=pasciel, marge=7, flou=36, graine=9)
# le pilier derrière les orbes : sa moitié gauche, en miroir
mir = (a.im[:, np.clip(580 - np.arange(L), 0, L - 1)] * 0.8).astype(np.uint8); m = cv2.GaussianBlur((TROU & pilier & B(xx > 288)), (0, 0), 1.5).astype(np.float32)[..., None] / 255; a.decor = (a.decor * (1 - m) + mir * m).astype(np.uint8)
a.copier(ellipse(936, 444, 54, 54) & panneau, (0, -112), flou=2)
k = cv2.GaussianBlur(ellipse(930, 445, 62, 74) & ~panneau & ~erode(corps, 5), (0, 0), 7).astype(np.float32)[..., None] / 255 * 0.85; a.decor = (a.decor * (1 - k) + np.minimum(a.decor, np.array([20, 16, 58])) * k).astype(np.uint8)          # le halo de l'orbe violet s'en va avec lui

# — la table : la carte du ciel refaite sous la main et sous le foyer, par rotation de la carte elle-même —
tx, ty, ap = 719.0, 652.0, 0.272; ux, uy = xx - tx, (yy - ty) / ap; rt = np.hypot(ux, uy); table = B(rt < 226)
cache = (dilate(droite, 7) | ellipse(719, 622, 66, 46) | B(np.abs(xx - 719) < 8)) & table; reste = cache > 0
for deg in (38, -38, 62, -62, 90, 120, 150):
    an = np.radians(deg); sx = tx + ux * np.cos(an) - uy * np.sin(an); sy = ty + (ux * np.sin(an) + uy * np.cos(an)) * ap; ix = np.clip(sx.round().astype(int), 0, L - 1); iy = np.clip(sy.round().astype(int), 0, HT - 1)
    ok = reste & (cache[iy, ix] == 0); a.decor[ok] = a.im[iy, ix][ok]; reste &= ~ok
a.decor[reste] = (40, 34, 110)

# — calques —
a.lumiere('foyer', ellipse(719, 618, 74, 66) & ~droite, flou=6)
for i, (x, y, r, R) in enumerate(orbes): a.lumiere(f'anneau{i}', ellipse(x, y, R, R) & ~ellipse(x, y, r - 1, r - 1) & ~(dilate(corps, 2) if i != 0 else main), flou=3)
# la roue : ce que l'oracle cache est pris à l'opposé du centre
vu = (erode(B(rr < 212), 1) & ~dilate(corps, 3) & ~ellipse(875, 276, 60, 60) & B(yy < 335)) > 0
qx, qy = np.clip((2 * cx - xx).round().astype(int), 0, L - 1), np.clip((2 * cy - yy).round().astype(int), 0, HT - 1)
ciel = a.decor.astype(int); part = np.clip(a.im.astype(int) - ciel - 16, 0, 255) * vu[..., None]; part[rr > 200] = 0
pleine = np.where(vu[..., None], part, part[qy, qx])
etoile = (np.abs(xx - 715) < 30) & (yy < 190) | (np.abs(xx - 714) < 30) & (yy > 326)
roue = pleine * ((rr < 176) | etoile)[..., None]; arcs = pleine * ((rr >= 176) & ~etoile)[..., None]
d2 = np.clip(a.im.astype(int) - ciel - 16, 0, 255); ra = np.hypot(xx - 712, yy - 235); arcs = d2 * ((ra > 180) & (ra < 222) & (yy < 372) & (dilate(corps, 3) == 0) & (ellipse(875, 276, 58, 58) == 0) & (ellipse(399, 255, 113, 113) == 0) & ~etoile & (ellipse(945, 218, 24, 24) == 0))[..., None]
k = (B(rr < 176) & ~B((ra > 183) & (ra < 222)) | B(etoile)) > 0; roue = pleine * k[..., None]
def additif(nom, d):
    d = d.astype(np.uint8); ys, xs = np.nonzero(d.max(2) > 4); a.calques.append((nom, d[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(), int(xs.min()), int(ys.min()), True))
additif('roue', roue); additif('arcs', arcs)
sans = a.im.copy(); sans[ellipse(715, 287, 31, 31) > 0] = (3, 4, 14)
additif('oeil', np.clip(a.im.astype(int) - sans, 0, 255) * (cv2.GaussianBlur(ellipse(715, 287, 29, 29), (0, 0), 2)[..., None] / 255))
j = cv2.GaussianBlur(ellipse(717, 477, 24, 24) | ellipse(632, 411, 15, 15) | ellipse(800, 411, 15, 15) | ellipse(718, 430, 8, 8) | _poly([(700, 375), (732, 375), (722, 412), (712, 412)]), (0, 0), 3).astype(np.float32)[..., None] / 255
additif('joyaux', a.im * j * 0.8)
a.calque('oracle', O, source=sans); noir = np.zeros_like(a.im); noir[:] = (6, 3, 20); a.calque('nuit', O, source=noir); a.calque('main', main)
for i, (x, y, r, R) in enumerate(orbes): a.calque(f'orbe{i}', ellipse(x, y, r, r))
a.calque('cristal', cristal)
for n, k in Mp.items(): a.calque(n, k)

# — cartes —
a.tourne(table, flou=3)
a.zone(1, B(rt < 236), flou=4); a.zone(2, panneau, flou=3); a.zone(3, _poly([(334, 530), (447, 530), (447, 602), (334, 602)]), flou=3); a.zone(4, ellipse(1047, 573, 90, 88), flou=5); a.zone(5, ellipse(187, 548, 50, 72), flou=8); a.zone(6, ellipse(343, 712, 62, 62), flou=12)
a.zone(7, ellipse(1247, 440, 62, 90), flou=10); a.zone(8, ellipse(720, 790, 48, 48) | ellipse(722, 1002, 44, 44), flou=8); a.zone(9, _poly([(480, 690), (640, 740), (640, 775), (480, 740)]) | _poly([(960, 690), (800, 740), (800, 775), (960, 740)]) | _poly([(600, 975), (680, 985), (680, 1010), (600, 1000)]) | _poly([(765, 985), (845, 975), (845, 1000), (765, 1010)]), flou=6)
a.zone(10, _poly([(130, 690), (225, 690), (225, 790), (130, 790)]) | _poly([(1195, 680), (1310, 680), (1310, 800), (1195, 800)]) | _poly([(1020, 740), (1080, 740), (1080, 800), (1020, 800)]), flou=6); a.zone(11, ellipse(1137, 77, 120, 62), flou=14); a.zone(12, _poly([(440, 850), (620, 850), (620, 950), (440, 950)]) | _poly([(830, 840), (1020, 840), (1020, 915), (860, 915)]) | _poly([(1090, 760), (1260, 760), (1260, 835), (1090, 835)]), flou=10)
a.zone(13, _poly([(1330, 260), (1440, 200), (1440, 560), (1330, 620)]), flou=24); a.zone(14, _poly([(1290, 880), (1440, 850), (1440, 1080), (1260, 1080)]) | _poly([(0, 850), (110, 850), (200, 1080), (0, 1080)]), flou=24)
a.sauver(76)
if len(sys.argv) > 1: a.planche(sys.argv[1])
