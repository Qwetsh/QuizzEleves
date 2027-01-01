# Défi cosmique : « ? » (crochet et point), sa lueur, cercles de visée, carrés de données, faisceau, étoile d'or ; le socle et
# les obélisques restent dans le décor, leurs lumières passent par des zones.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('bonus')
R, V, B = [a.im[..., i].astype(np.int16) for i in range(3)]
# le signe : pixels très clairs, sans les points du cercle
clair = np.where((V > 185) & (B > 185), 255, 0).astype(np.uint8)
def signe(p):
    m = cv2.morphologyEx(_poly(p) & clair, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); return np.where(lab == 1 + st[1:, 4].argmax(), 255, 0).astype(np.uint8)
M_crochet = signe([(632, 365), (800, 365), (802, 480), (745, 552), (690, 552), (690, 490), (740, 450), (690, 462), (632, 462)])
M_point = signe([(688, 560), (748, 560), (748, 618), (688, 618)])
Q = M_crochet | M_point

carres = [[(574, 438), (620, 642), (805, 545), (809, 667)], [(839, 361), (859, 421), (626, 562), (804, 601)]]
croix = [[(653, 319), (836, 519), (627, 604)], [(601, 520), (582, 553), (838, 571), (671, 632)]]
C = [np.bitwise_or.reduce([ellipse(x, y, 15, 15) for x, y in c] + [ellipse(x, y, 11, 11) for x, y in k]) for c, k in zip(carres, croix)]
bijoux = [[(474, 50), (539, 194), (922, 87), (850, 124)], [(474, 125), (892, 150), (961, 188), (929, 224), (985, 97)]]
J = [np.bitwise_or.reduce([ellipse(x, y, 20, 20) for x, y in k]) for k in bijoux]

piliers = dilate(np.bitwise_or.reduce([_poly(p) for p in [
    [(410, 560), (445, 515), (470, 515), (500, 570), (500, 725), (522, 740), (525, 765), (545, 770), (545, 800), (380, 800), (385, 740), (405, 720)],
    [(945, 515), (965, 515), (1000, 560), (1010, 720), (1030, 740), (1050, 800), (890, 800), (900, 765), (915, 735), (925, 720), (925, 570)]]]), 4)
ciel = _poly([(455, 0), (1010, 0), (1010, 250), (985, 500), (940, 560), (925, 700), (890, 772), (545, 772), (510, 700), (500, 560), (455, 500), (440, 250)]) & ~piliers
# la bande d'étoiles d'or, les cercles et le faisceau sont effacés : le ciel reste nu
a.ciel(ciel, interdit=piliers | _poly([(0, 740), (1440, 740), (1440, 1080), (0, 1080)]) | _poly([(1120, 240), (1440, 240), (1440, 620), (1080, 620)]) | ellipse(208, 410, 210, 150, -40), marge=0, flou=70, graine=3)
# le faisceau touche l'arrière du socle : sous la ligne d'horizon du disque on l'atténue en dégradé (pas de coupure nette)
yy = np.mgrid[0:HT, 0:L][0]; ombre = np.clip((yy - 768) / 56, 0, 1) * 0.72 + 0.28
mo = cv2.GaussianBlur(_poly([(532, 772), (905, 772), (880, 830), (556, 830)]), (0, 0), 4).astype(np.float32) / 255
a.decor = (a.decor * (1 - mo[..., None] * (1 - ombre[..., None]))).astype(np.uint8)
or_ = _poly([(440, 0), (1010, 0), (1000, 300), (880, 345), (790, 292), (718, 300), (640, 292), (555, 345), (440, 300)])
fais = _poly([(540, 560), (600, 545), (690, 540), (690, 615), (745, 615), (745, 540), (840, 545), (890, 560), (905, 770), (880, 832), (556, 832), (532, 770)])
lueurQ = dilate(Q, 30) & ~erode(Q, 1)
# la peinture sans le signe : cercles et faisceau passent derrière lui sans laisser de trou ; sa lueur est ce qu'il y ajoute
origine = a.im; sans = reboucher(a.im, (dilate(Q, 28) | C[0] | C[1]) > 0, (ellipse(718, 560, 150, 200) > 0) & ((dilate(Q, 34) | C[0] | C[1]) == 0), 5, (8, 4, 2)); a.im = sans
# l'or du haut et le bleu du bas se partagent en fondu : aucune coupure quand l'un s'allume avant l'autre
part = cv2.GaussianBlur(or_, (0, 0), 16).astype(np.float32) / 255; doux = lambda m: cv2.GaussianBlur(m, (0, 0), 2).astype(np.float32)
a.lumiere('etoile', (doux(ciel & ~J[0] & ~J[1]) * part).astype(np.uint8), flou=0)
a.lumiere('cercles', (doux(ciel & ~fais & ~J[0] & ~J[1]) * (1 - part)).astype(np.uint8), flou=0)
a.lumiere('faisceau', fais, flou=2)
a.im = origine; nu = a.decor; a.decor = sans; a.lumiere('lueur', lueurQ & ~C[0] & ~C[1], flou=2)
for i in (0, 1): a.lumiere(f'donnees{i}', C[i] & ~dilate(Q, 4), flou=1)
a.decor = nu
for i in (0, 1): a.lumiere(f'bijoux{i}', J[i], flou=2)
a.calque('crochet', M_crochet); a.calque('point', M_point)
# astéroïdes qui dérivent
roches = [[(52, 805), (62, 765), (100, 752), (122, 757), (165, 782), (180, 815), (172, 850), (140, 888), (95, 888), (62, 850)], [(85, 985), (118, 942), (160, 965), (162, 1000), (138, 1040), (98, 1022)],
          [(1282, 960), (1298, 930), (1332, 893), (1372, 905), (1380, 945), (1352, 985), (1310, 1005), (1285, 990)], [(1302, 808), (1330, 792), (1352, 815), (1345, 842), (1318, 852), (1302, 835)]]
M = [a.detoure(p, marge=4, coeur=8) for p in roches]
a.boucher(np.bitwise_or.reduce(M), source=_poly([(0, 620), (220, 690), (190, 1080), (0, 1080)]) & ~dilate(np.bitwise_or.reduce(M), 10) | _poly([(1230, 600), (1440, 600), (1440, 1080), (1260, 1080)]) & ~dilate(np.bitwise_or.reduce(M), 10), marge=5, echelles=(8, 4, 2))
for i, m in enumerate(M): a.calque(f'roche{i}', m)
# runes des obélisques (1 devant gauche, 2 fond gauche, 3 fond droite, 4 devant droite), socle (5 cœur, 6 anneau, 7 bord), 8 dallage d'or
orange = np.where((R > 110) & (R > B + 35), 255, 0).astype(np.uint8)
for n, p in {1: [(235, 690), (330, 690), (385, 900), (385, 960), (215, 960)], 2: [(410, 530), (500, 530), (530, 740), (535, 790), (390, 830), (400, 700)],
             3: [(925, 530), (1010, 530), (1050, 830), (890, 790), (915, 740)], 4: [(1105, 690), (1210, 690), (1230, 960), (1060, 960), (1060, 900)]}.items():
    a.zone(n, dilate(_poly(p) & orange, 5), flou=3)
a.zone(5, ellipse(718, 830, 148, 58) | _poly([(570, 760), (866, 760), (866, 830), (570, 830)]), flou=10)
a.zone(6, (ellipse(718, 850, 260, 100) | _poly([(500, 775), (560, 775), (560, 850), (480, 850)]) | _poly([(876, 775), (936, 775), (950, 850), (876, 850)])) & ~ellipse(718, 830, 160, 70) & ~piliers, flou=6)
a.zone(7, _poly([(500, 890), (940, 890), (960, 1010), (480, 1010)]) & ~ellipse(718, 845, 250, 96), flou=6)
a.zone(8, dilate(orange & _poly([(280, 850), (460, 850), (560, 1080), (300, 1080)]), 5) | dilate(orange & _poly([(980, 850), (1120, 850), (1120, 1080), (880, 1080)]), 5), flou=3)
a.tourne(ellipse(208, 410, 175, 118, -42), flou=26)
a.sauver(80)
if len(sys.argv) > 1: a.planche(sys.argv[1])
