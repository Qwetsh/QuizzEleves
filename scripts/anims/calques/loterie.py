# Loterie cosmique : les boules du globe et du bassin une par une (complétées là où elles se cachaient), la manivelle, les cristaux, l'étoile du sommet.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('loterie')
# boules du globe, dans l'ordre où elles se recouvrent : centre, rayon, et qui les cache
B = dict(b5=(875, 367, 41), b0=(606, 335, 42), b2=(708, 334, 39), b3=(791, 322, 41), b6=(830, 407, 40), b9=(880, 460, 42), b1=(659, 374, 44), b4=(756, 377, 42), b11=(551, 407, 43), b7=(709, 433, 42), b8=(793, 455, 43), b10=(615, 453, 44))
CACHE = dict(b0=['b1'], b2=['b1', 'b4'], b3=['b4'], b1=['b7'], b4=['b7'], b6=['b4', 'b8'], b5=['b6'], b11=['b10'])
S = dict(s3=(859, 932, 42), s0=(562, 940, 45), s1=(666, 947, 46), s2=(776, 945, 46), tiree=(710, 834, 42))
verre = _poly([(575, 228), (545, 252), (515, 292), (495, 340), (485, 390), (487, 440), (500, 490), (520, 525), (540, 543), (600, 545), (612, 530), (625, 505), (645, 480), (675, 464), (710, 459), (745, 464), (775, 480), (797, 505), (808, 530), (820, 545), (890, 540),
               (915, 525), (935, 495), (950, 450), (955, 400), (950, 350), (930, 305), (905, 268), (870, 232), (850, 228)])
def disque(c, plus=0): return ellipse(c[0], c[1], c[2] + plus, c[2] + plus)
def entiere(nom, c, cache):                                       # la partie cachée est prise de l'autre côté de la boule
    src = a.im.copy(); x, y, r = c; d = disque(c); h = d & cache
    ys, xs = np.nonzero(h)
    for yy, xx in zip(ys, xs):
        for qx, qy in ((2 * x - xx, yy), (xx, 2 * y - yy), (2 * x - xx, 2 * y - yy)):
            if 0 <= qx < L and 0 <= qy < HT and not cache[qy, qx]: src[yy, xx] = a.im[qy, qx]; break
    return src
sprites = {}
arche = 255 - verre
for n, c in B.items():
    cache = np.bitwise_or.reduce([disque(B[q], 1) for q in CACHE.get(n, [])] + [_poly([(560, 560), (600, 545), (625, 505), (645, 480), (675, 464), (710, 459), (745, 464), (775, 480), (797, 505), (820, 560)]) if n == 'b7' else np.zeros((HT, L), np.uint8)])
    sprites[n] = entiere(n, c, cache)
bord = _poly([(470, 918), (485, 934), (515, 951), (560, 965), (620, 974), (700, 977), (780, 975), (850, 967), (905, 953), (935, 936), (945, 918), (980, 918), (980, 1060), (460, 1060), (460, 918)])
for n, c in S.items(): sprites[n] = entiere(n, c, (bord | (disque(S['s2'], 1) if n == 's3' else 0)).astype(np.uint8))

# le fond du globe : l'ombre du verre, puis une rangée de boules à peine visibles derrière celles qui tourbillonnent
zone = (np.bitwise_or.reduce([disque(c, 5) for c in B.values()]) | ellipse(703, 303, 46, 46) | _poly([(520, 380), (600, 330), (860, 330), (940, 380), (930, 480), (880, 530), (540, 530), (510, 450)])) & erode(verre, 3)
yy, xx = np.mgrid[0:HT, 0:L]; q = np.clip((yy - 260) / 280, 0, 1)[..., None]; rng = np.random.default_rng(3)
g5 = cv2.resize(rng.random((HT // 5, L // 5)).astype(np.float32), (L, HT), interpolation=cv2.INTER_NEAREST)[..., None]
fond = np.array([12, 24, 62]) * (1 - q) + np.array([9, 34, 84]) * q; fond = fond * (0.82 + 0.3 * g5) + (g5 > 0.985) * np.array([40, 90, 130])
m = cv2.GaussianBlur(zone, (0, 0), 3).astype(np.float32)[..., None] / 255
globe = a.im * (1 - m) + fond * m
noms = ['b10', 'b4', 'b8', 'b1', 'b7', 'b11', 'b3', 'b9', 'b0', 'b10', 'b8', 'b4', 'b1', 'b7', 'b10', 'b11', 'b8', 'b4']
for n, (cx, cy, f) in zip(noms, [(700, 318, .34), (760, 330, .3), (640, 350, .34), (822, 352, .34), (590, 386, .36), (884, 398, .36), (690, 392, .4), (750, 404, .4), (628, 420, .42), (812, 418, .42), (545, 446, .42), (900, 452, .42), (584, 480, .48), (672, 452, .46), (758, 458, .46), (850, 482, .48), (540, 505, .5), (892, 506, .5)]):
    x, y, r = B[n]; d = disque((cx, cy, r)) & erode(verre, 3); k = cv2.GaussianBlur(d, (0, 0), 0.8).astype(np.float32)[..., None] / 255
    p = cv2.warpAffine(sprites[n], np.float32([[1, 0, cx - x], [0, 1, cy - y]]), (L, HT), flags=cv2.INTER_NEAREST).astype(np.float32)
    globe = globe * (1 - k) + (p * f * np.array([0.8, 0.9, 1.15]) + np.array([4, 10, 26])) * k
a.decor = np.clip(globe, 0, 255).astype(np.uint8)

# le bassin et la goulotte, sans leurs boules
bassin = _poly([(478, 922), (500, 900), (560, 880), (660, 870), (780, 870), (860, 880), (925, 900), (945, 922), (930, 940), (850, 968), (700, 979), (560, 967), (495, 940)])
trou = np.bitwise_or.reduce([disque(S[n], 4) for n in ('s0', 's1', 's2', 's3')]) & bassin
creux = np.array([20, 44, 92]) * np.clip(1.15 - np.hypot((xx - 712) / 270, (yy - 925) / 62), 0.35, 1)[..., None] * (0.84 + 0.28 * g5)      # eau sombre, plus claire au milieu
m = cv2.GaussianBlur(trou, (0, 0), 3).astype(np.float32)[..., None] / 255; a.decor = np.clip(a.decor * (1 - m) + creux * m, 0, 255).astype(np.uint8)
gou = _poly([(650, 870), (652, 760), (680, 745), (745, 745), (768, 762), (772, 870), (800, 895), (620, 895)])
a.boucher(disque(S['tiree'], 4), source=gou & ~disque(S['tiree'], 6), marge=0, graine=4, echelles=(4, 2))
v = cv2.GaussianBlur(disque(S['tiree'], 3) & _poly([(656, 750), (766, 750), (766, 822), (656, 822)]), (0, 0), 4).astype(np.float32)[..., None] / 255      # le tunnel reste sombre, le seuil est éclairé
a.decor = np.clip(a.decor * (1 - v) + (np.array([26, 10, 58]) * (1.5 - (yy[..., None] - 745) / 110) * (0.85 + 0.3 * g5)) * v, 0, 255).astype(np.uint8)

bras = _poly([(931, 617), (938, 610), (950, 618), (963, 626), (961, 634), (947, 634), (925, 671), (918, 671), (909, 665), (908, 660), (930, 628)]); pommeau = disque((964, 595, 31))
a.boucher(bras | pommeau & _poly([(900, 606), (1010, 606), (1010, 700), (900, 700)]), source=_poly([(925, 480), (1010, 480), (1010, 680), (925, 680)]) & ~dilate(bras | pommeau, 8), marge=4, graine=5, echelles=(4, 2))

ciel = dict(etoile=a.detoure([(717, 28), (727, 55), (757, 65), (727, 77), (717, 104), (708, 77), (680, 65), (707, 55)], marge=7, coeur=6),
            crist0=a.detoure([(444, 98), (458, 120), (476, 138), (458, 160), (444, 184), (430, 160), (412, 138), (430, 118)], marge=5, coeur=8), crist1=a.detoure([(1030, 139), (1050, 170), (1076, 194), (1050, 222), (1030, 252), (1010, 222), (985, 194), (1010, 170)], marge=5, coeur=8),
            crist2=a.detoure([(311, 293), (330, 320), (350, 340), (330, 365), (311, 394), (293, 365), (273, 340), (293, 320)], marge=5, coeur=8), crist3=a.detoure([(1050, 391), (1070, 418), (1089, 436), (1070, 460), (1050, 490), (1032, 460), (1012, 436), (1032, 418)], marge=5, coeur=8),
            orbe=disque((1119, 319, 31)), lune0=a.detoure(ellipse(1236, 353, 46, 44), marge=5, coeur=20), lune1=a.detoure(ellipse(1346, 730, 34, 36), marge=5, coeur=14))
pris = np.bitwise_or.reduce(list(ciel.values())); machine = _poly([(440, 560), (450, 300), (560, 180), (650, 110), (790, 110), (880, 180), (990, 300), (1000, 560), (1440, 560), (1440, 1080), (0, 1080), (0, 560)])
planetes = ellipse(140, 448, 90, 90) | _poly([(1060, 70), (1180, 40), (1290, 130), (1270, 160), (1160, 175)])
avant = a.decor.copy(); haut = dilate(pommeau, 10) & _poly([(925, 500), (1020, 500), (1020, 616), (925, 616)]); machine &= ~haut
a.ciel(dilate(pris, 14) | haut, interdit=machine | planetes | ellipse(207, 172, 210, 170), marge=8, flou=26, graine=7)
k = cv2.GaussianBlur(_poly([(560, 104), (880, 104), (880, 300), (560, 300)]), (0, 0), 1).astype(np.float32)[..., None] / 255; a.decor = (a.decor * (1 - k) + avant * k).astype(np.uint8)

a.tourne(ellipse(207, 172, 186, 142, -28), flou=16)
for n, c in B.items(): a.calque(n, disque(c), source=sprites[n])
for n, c in S.items(): a.calque(n, disque(c), source=sprites[n])
a.calque('bras', bras); a.calque('pommeau', pommeau)
for n, m in ciel.items(): a.calque(n, m)
# reflets du verre, reposés par-dessus les boules
r = a.im.astype(np.float32); cl = np.clip((r.min(2) - 90) / 110, 0, 1); z = cv2.GaussianBlur(_poly([(503, 352), (508, 296), (556, 236), (620, 205), (645, 205), (632, 240), (566, 300), (548, 348)]) | _poly([(800, 232), (845, 232), (895, 290), (918, 345), (880, 322), (850, 275)]), (0, 0), 3) / 255
d = (r * (cl * z)[..., None] * 0.7); d[np.bitwise_or.reduce([disque(c, 2) for c in B.values()]) > 0] *= 0; d = d.astype(np.uint8); ys, xs = np.nonzero(d.max(2) > 3); a.calques.append(('reflets', d[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(), xs.min(), ys.min(), True))

for i, e in enumerate([(235, 612, 58, 56), (388, 500, 48, 46), (428, 726, 42, 40), (1190, 640, 56, 56), (308, 828, 26, 26), (710, 668, 50, 50)], 1): a.zone(i, ellipse(*e), flou=6)
a.zone(7, gou & ~bassin, flou=8); a.zone(8, (ellipse(717, 395, 262, 196) & ~dilate(verre, 1)) & _poly([(440, 205), (1000, 205), (1000, 540), (440, 540)]), flou=5)
cy = ((a.im[..., 2].astype(int) > 120) & (a.im[..., 0] < 90) & (a.im[..., 1] > 90)).astype(np.uint8) * 255
a.zone(9, dilate(cy & _poly([(40, 800), (450, 800), (470, 940), (560, 990), (870, 990), (960, 930), (1000, 700), (1140, 700), (1400, 860), (1400, 1080), (40, 1080)]), 4), flou=4); a.zone(10, bassin & ~bord, flou=6)
a.zone(11, _poly([(1180, 480), (1440, 250), (1440, 560), (1280, 600), (1150, 600)]), flou=24); a.zone(12, dilate(cy & _poly([(520, 560), (900, 560), (900, 850), (520, 850)]), 4) & ~ellipse(710, 668, 64, 64), flou=4)
a.sauver()
if len(sys.argv) > 1: a.planche(sys.argv[1])
