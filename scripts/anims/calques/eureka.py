# Signal Eurêka : la carte stellaire est retirée du ciel et rendue par trois calques de lumière (carte, cœur, faisceau) ; planètes et lunette à part.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('eureka')
lunette = [(62, 748), (100, 725), (112, 715), (105, 700), (104, 690), (118, 680), (105, 674), (97, 663), (105, 651), (118, 649), (203, 560), (215, 552), (225, 559), (225, 572), (236, 578), (240, 570), (235, 548), (250, 537), (258, 531), (268, 532),
           (275, 539), (295, 519), (310, 505), (327, 503), (338, 511), (348, 504), (355, 503), (372, 518), (386, 538), (383, 552), (375, 562), (377, 580), (366, 596), (350, 606), (338, 618), (338, 640), (328, 649), (312, 654), (300, 651), (280, 666),
           (268, 676), (262, 690), (240, 701), (222, 706), (219, 731), (205, 741), (190, 753), (180, 763), (165, 766), (150, 756), (140, 763), (134, 778), (136, 791), (125, 801), (110, 801), (100, 786), (80, 766), (62, 756)]
astres = dict(bleue=ellipse(950, 164, 45, 44), rose=ellipse(857, 588, 25, 25), ocre1=ellipse(617, 328, 14, 14), ocre2=ellipse(923, 345, 18, 18), lune=ellipse(948, 424, 21, 21), ocre3=ellipse(771, 607, 13, 13),
              anneau=ellipse(487, 544, 50, 49) | _poly([(420, 564), (425, 576), (440, 581), (500, 581), (520, 577), (537, 573), (550, 567), (565, 561), (580, 557), (585, 545), (588, 536), (568, 533), (556, 529), (540, 528), (540, 533), (556, 535), (568, 541),
                                                            (566, 550), (555, 557), (548, 561), (520, 566), (500, 572), (440, 575), (432, 569), (428, 560)]))
ML = a.detoure(lunette, marge=3, coeur=8); plateau = ellipse(728, 868, 300, 58); MA = np.bitwise_or.reduce(list(astres.values()))
zone = (ellipse(728, 392, 400, 382) | _poly([(380, 560), (1080, 560), (1100, 640), (800, 860), (650, 860), (350, 640)])) & ~plateau & ~dilate(ML, 4) & ~_poly([(1440, 330), (1135, 380), (1092, 440), (1072, 510), (1000, 585), (985, 640), (1100, 660), (1440, 640)])   # la nuée turquoise reste au ciel
decorD = _poly([(0, 0), (470, 0), (440, 160), (200, 330), (0, 420)]) | _poly([(1440, 60), (1440, 440), (1150, 640), (1000, 640), (1000, 480), (1200, 300)])
terre = _poly([(0, 440), (110, 440), (115, 700), (330, 680), (400, 840), (480, 800), (1000, 800), (1110, 760), (1130, 640), (1440, 500), (1440, 1080), (0, 1080)])
a.ciel(zone | dilate(ML, 7), interdit=decorD | terre, marge=2, flou=40, graine=7)
ciel = np.minimum(a.decor, np.where(((zone > 0) & (dilate(MA, 5) == 0))[..., None], np.maximum(a.im, (a.decor * 0.72).astype(np.uint8)), 255)).astype(np.float32)
# la dalle du projecteur, éteinte : ses pixels vifs tombent
f = a.im.astype(np.float32); socle = cv2.GaussianBlur((ellipse(728, 872, 330, 82) | _poly([(690, 860), (770, 860), (780, 930), (680, 930)])), (0, 0), 7).astype(np.float32) / 255
vif = np.clip((f.max(2) - 55) / 90, 0, 1) * 0.72 + cv2.GaussianBlur(ellipse(728, 845, 95, 42), (0, 0), 20).astype(np.float32) / 255 * 0.22
E = np.where((zone > 0)[..., None], ciel, np.where((dilate(ML, 7) > 0)[..., None], a.decor.astype(np.float32), f * (1 - socle * vif)[..., None]))
E = np.clip(E, 0, 255).astype(np.uint8); im = a.im
# partage de la lumière de l'hologramme
def flou(m, s): return cv2.GaussianBlur(m, (0, 0), s).astype(np.float32)
utile = np.maximum(flou(zone, 1.5) * (1 - flou(MA, 1.2) / 255), socle * 255 * (1 - (zone > 0))) * (1 - flou(ML, 1) / 255)
fai = flou(_poly([(330, 590), (560, 690), (728, 560), (900, 690), (1120, 590), (1120, 960), (330, 960)]) | _poly([(720, 440), (736, 440), (760, 700), (696, 700)]), 22); cof = flou(ellipse(728, 432, 88, 88), 26) * (1 - fai / 255); car = 255 - fai - cof
a.decor = E
for n, m in (('carte', car), ('coeur', cof), ('faisceau', fai)): a.lumiere(n, np.clip(m * utile / 255, 0, 255).astype(np.uint8), flou=0)
a.calque('lunette', ML)
for n, m in astres.items(): a.calque(n, m, doux=0.6)
a.zone(1, ellipse(150, 865, 52, 34), flou=8); a.zone(2, ellipse(1312, 868, 66, 34), flou=8)                                        # pupitres
cl = _poly([(390, 890), (1100, 890), (1100, 1040), (390, 1040)]) & np.where((im.max(2) > 110), 255, 0).astype(np.uint8); a.zone(3, dilate(cl, 3), flou=3)   # écrans du projecteur
a.zone(4, ellipse(294, 975, 50, 75) | ellipse(390, 901, 26, 26) | ellipse(1072, 901, 26, 26), flou=10)                               # balises au sol
a.zone(5, _poly([(1100, 660), (1300, 660), (1300, 860), (1100, 860)]) | ellipse(1340, 515, 60, 60) | ellipse(1262, 628, 26, 26), flou=10)
a.zone(6, _poly([(1440, 90), (1300, 180), (1210, 300), (1100, 430), (1140, 560), (1080, 600), (1180, 610), (1290, 480), (1360, 330), (1440, 250)]), flou=16)                # nuée turquoise
a.zone(7, _poly([(380, 950), (560, 1040), (900, 1040), (1100, 950), (1240, 1080), (300, 1080)]) , flou=14)
a.tourne(ellipse(225, 150, 150, 98, -32), flou=14)
a.sauver(qualite=70)
if len(sys.argv) > 1: a.planche(sys.argv[1])
