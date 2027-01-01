# Capsule au trésor : couvercle (ouvert + version fermée fabriquée), cuve, relique, rayons, astéroïdes.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('coffre')
dome = [(739, 73), (800, 80), (850, 95), (905, 113), (955, 150), (1003, 205), (1034, 260), (1052, 310), (1055, 365), (1044, 420), (1022, 470), (1000, 500),
        (960, 517), (900, 519), (850, 508), (760, 500), (640, 455), (560, 412), (505, 372), (487, 330), (483, 295), (497, 240), (530, 185), (585, 135), (650, 98), (710, 78)]
cuve = [(452, 568), (520, 530), (600, 514), (760, 510), (850, 523), (905, 545), (945, 572), (968, 605), (976, 650), (975, 710), (964, 785), (932, 855), (882, 908), (820, 944),
        (750, 962), (680, 964), (600, 958), (540, 938), (488, 902), (447, 852), (421, 782), (413, 710), (409, 655), (418, 604)]
bijou = [(700, 423), (745, 428), (803, 437), (828, 478), (833, 530), (818, 582), (802, 622), (782, 652), (742, 668), (690, 675), (648, 658), (600, 614), (585, 582), (592, 530), (607, 490), (638, 453)]
M_dome = a.detoure(dome, marge=5, coeur=12); M_cuve = a.detoure(cuve, marge=5, coeur=12); M_bijou = erode(_poly(bijou), 3)
ouverture = ellipse(744, 385, 272, 104, 20)                    # l'ouverture du couvercle, vue de dessous
M_dome |= ouverture & _poly([(440, 200), (1060, 200), (1060, 540), (440, 540)])
M_dome &= ~erode(M_cuve, 2)

# matière cachée derrière la relique : on rebouche le couvercle et la cuve séparément
dor = reboucher(a.im, dilate(M_bijou, 16) > 0, (erode(M_cuve, 6) > 0) & (ellipse(692, 612, 225, 84) > 0), 3, (4, 2, 1))
cou = reboucher(a.im, (dilate(M_bijou, 16) > 0), (erode(ouverture, 14) > 0), 5, (4, 2, 1))

# couvercle fermé : l'extérieur du couvercle, redressé, étiré colonne par colonne jusqu'au bord avant de la cuve
ext = M_dome & ~dilate(ouverture, 2)
R = cv2.getRotationMatrix2D((744, 385), 20, 1.0); R[0, 2] += 692 - 744 - 4
ri = cv2.warpAffine(a.im, R, (L, HT), flags=cv2.INTER_LINEAR); rm = cv2.warpAffine(ext, R, (L, HT)) > 128
ferme = np.zeros_like(a.im); mf = np.zeros((HT, L), np.uint8)
x0, x1 = 412, 974; cx = (x0 + x1) / 2; ray = (x1 - x0) / 2
cols = np.nonzero(rm.any(0))[0]; g, d = cols.min() + 3, cols.max() - 3
def bornes(x):                                                   # haut et bas de la coque dans la colonne source
    ys = np.nonzero(rm[:, x])[0]
    if len(ys) < 4: return None
    coupe = np.nonzero(np.diff(ys) > 1)[0]                        # on s'arrête au liseré : pas de bord inférieur
    return (ys.min() + 1, (ys[coupe[0]] if len(coupe) else ys.max()) - 1)
B = {x: bornes(x) for x in range(g, d + 1)}
def lisse(x, n):                                                  # médiane sur les colonnes voisines : pas de stries
    v = [B[u][n] for u in range(max(g, x - 9), min(d, x + 9) + 1) if B[u]]
    return float(np.median(v)) if v else None
for x in range(x0, x1):
    s = (x - cx) / ray; q = max(0.0, 1 - s * s) ** 0.5
    haut = 668 - q * 272; bas = 640 + q * 96
    sx = int(np.clip(round((g + d) / 2 + s * (d - g) / 2), g, d)); h0, h1 = lisse(sx, 0), lisse(sx, 1)
    if h0 is None or h1 - h0 < 3 or bas - haut < 2: continue
    yy = np.arange(int(haut), int(bas) + 1); src = h0 + (yy - haut) / (bas - haut) * (h1 - h0)
    ferme[yy, x] = ri[np.clip(np.round(src).astype(int), int(h0), int(h1)), sx]; mf[yy, x] = 255

roches = [a.detoure(p, marge=4, coeur=10) for p in [
    [(200, 440), (240, 430), (298, 462), (296, 515), (262, 526), (215, 500)], [(74, 578), (120, 574), (165, 612), (160, 648), (118, 642)],
    [(196, 748), (250, 744), (330, 826), (328, 884), (290, 882), (214, 814)], [(160, 914), (205, 908), (275, 962), (270, 1004), (222, 1000), (172, 956)],
    [(1095, 582), (1140, 530), (1212, 524), (1208, 576), (1150, 620), (1100, 614)], [(1072, 832), (1130, 740), (1244, 718), (1246, 766), (1170, 862), (1086, 884)]]]

tout = M_dome | M_cuve | dilate(M_bijou, 14) | _poly([(300, 270), (480, 260), (1060, 480), (1090, 430), (980, 640), (430, 620)])
ciel = 255 - dilate(tout | np.bitwise_or.reduce(roches), 30)
a.boucher(tout | np.bitwise_or.reduce(roches), source=ciel, marge=14, graine=2)
a.lumiere('rayons', _poly([(330, 280), (500, 300), (1060, 440), (1080, 480), (960, 600), (440, 590)]) & ~dilate(M_dome | M_cuve, 2), flou=3)
a.calque('cuve', M_cuve, source=dor); a.calque('couvercle', M_dome, source=cou); a.calque('ferme', mf, source=ferme); a.calque('relique', M_bijou, doux=1.2)
for i, r in enumerate(roches): a.calque(f'roche{i}', r)
a.sauver()
if len(sys.argv) > 1: a.planche(sys.argv[1]); cv2.imwrite(sys.argv[1].replace('.png', '_f.png'), cv2.cvtColor(np.where(mf[..., None] > 0, ferme, (a.im * 0.3).astype(np.uint8))[330:1000, 380:1010], cv2.COLOR_RGB2BGR))
