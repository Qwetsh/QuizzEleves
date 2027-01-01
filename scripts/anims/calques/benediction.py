# Aura solaire : la scène est peinte éteinte (décor et vaisseau), et sa lumière dorée revient en quatre calques (soleil, colonne, dôme, vaisseau).
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('benediction')
demi = [(720, 575), (728, 577), (731, 587), (737, 592), (738, 600), (743, 607), (746, 618), (751, 625), (754, 638), (760, 645), (764, 658), (769, 658), (769, 639), (777, 637), (781, 650), (784, 655), (785, 671), (790, 671), (797, 683), (804, 688),
        (806, 700), (811, 706), (813, 723), (822, 728), (846, 737), (856, 749), (870, 756), (895, 764), (920, 771), (945, 778), (970, 786), (995, 794), (1020, 800), (1027, 804), (1022, 811), (1000, 815), (980, 823), (965, 833), (945, 839),
        (935, 847), (905, 853), (870, 857), (850, 863), (838, 873), (825, 881), (800, 889), (790, 896), (775, 904), (765, 916), (757, 916), (750, 902), (735, 897), (720, 897)]
MV = _poly(demi) | _poly([(1441 - x, y) for x, y in demi])
bas = _poly([(0, 940), (210, 940), (235, 915), (290, 950), (420, 955), (450, 938), (620, 965), (660, 935), (782, 935), (830, 965), (960, 938), (1030, 955), (1160, 940), (1190, 915), (1240, 945), (1440, 940), (1440, 1080), (0, 1080)])
tours = _poly([(85, 1000), (85, 850), (100, 790), (145, 790), (165, 850), (170, 1000)]) | _poly([(1270, 1000), (1285, 850), (1295, 790), (1345, 790), (1360, 850), (1365, 1000)])
# derrière le vaisseau : la colonne et la margelle dorée continuent
a.boucher(MV & _poly([(0, 0), (1440, 0), (1440, 868), (0, 868)]), source=_poly([(540, 480), (900, 480), (1000, 800), (1000, 868), (440, 868), (440, 800)]), marge=8, graine=3, echelles=(8, 4, 2))
a.boucher(MV & _poly([(0, 862), (1440, 862), (1440, 1080), (0, 1080)]), source=_poly([(470, 862), (980, 862), (980, 925), (470, 925)]), marge=8, graine=4, echelles=(8, 4, 2))
D = a.decor.copy()

def eteindre(im, zone, force=0.86, blanc=1):
    """La même matière, sans sa lumière dorée : les teintes chaudes et vives tombent, les ombres et les violets restent."""
    f = im.astype(np.float32); chaud = np.clip((f[..., 0] - f[..., 2] - 12) / 70, 0, 1) * np.clip((f.max(2) - 45) / 70, 0, 1)
    chaud = np.maximum(chaud, blanc * np.clip((f.min(2) - 95) / 60, 0, 1))                    # le cœur blanc du soleil s'éteint aussi
    k = (cv2.GaussianBlur(chaud, (0, 0), 1.5) * 0.5 + chaud * 0.5) * zone * force
    return np.clip(f * (1 - k[..., None] * np.array([0.95, 1.0, 0.5 + 0.45 * blanc], np.float32)), 0, 255)
zone = 1 - cv2.GaussianBlur(tours | _poly([(0, 400), (330, 560), (225, 800), (215, 940), (0, 940)]) | _poly([(1100, 0), (1440, 0), (1440, 940), (1225, 940), (1215, 800), (1100, 620)]), (0, 0), 12).astype(np.float32) / 255
E = eteindre(D, zone); EV = eteindre(a.im, np.ones((HT, L), np.float32), 0.72, 0)
im = a.im
a.calque('vaisseau', MV, source=EV.astype(np.uint8))
a.im, a.decor = im, EV.astype(np.uint8); a.lumiere('feuVaisseau', MV, flou=0.6)
# partage de la lumière du décor : la somme des trois parts vaut exactement la peinture
def flou(m, s): return cv2.GaussianBlur(m, (0, 0), s).astype(np.float32)
col = flou(_poly([(655, 330), (785, 330), (905, 560), (1010, 800), (1040, 900), (1010, 938), (430, 938), (400, 900), (430, 800), (535, 560)]), 14) + 1
dom = flou((ellipse(719, 940, 520, 428) | bas) & _poly([(0, 505), (1440, 505), (1440, 1080), (0, 1080)]), 9) * (1 - np.clip(col / 255, 0, 1)) + 0.5
sol = np.clip(255 - col - dom, 0, 255) + 0.5; tot = col + dom + sol
a.im, a.decor = D, E.astype(np.uint8)
for n, m in (('soleil', sol), ('colonne', col), ('dome', dom)): a.lumiere(n, np.clip(m / tot * 255, 0, 255).astype(np.uint8), flou=0)
a.im = im
a.zone(1, ellipse(122, 792, 46, 46) | ellipse(1317, 790, 46, 46), flou=12)                                          # fanaux des tours
cy = np.where((a.im[..., 1].astype(int) - a.im[..., 0] > 45) & (a.im[..., 1] > 90), 255, 0).astype(np.uint8)
a.zone(2, dilate(cy & _poly([(0, 980), (1440, 980), (1440, 1080), (0, 1080)]), 3), flou=3)                          # veines turquoise de la station
a.zone(3, ellipse(1347, 375, 62, 62), flou=14)                                                                       # étoile bleue
a.zone(4, _poly([(0, 420), (120, 440), (230, 600), (235, 800), (200, 900), (170, 780), (85, 780), (70, 960), (0, 980)]) | _poly([(1440, 500), (1280, 640), (1215, 800), (1240, 900), (1290, 780), (1360, 780), (1380, 960), (1440, 980)]), flou=16)   # nuées
a.tourne(ellipse(1262, 248, 168, 92, -38), flou=12)
a.sauver(qualite=72)
if len(sys.argv) > 1: a.planche(sys.argv[1]); cv2.imwrite(sys.argv[1].replace('.png', '_f.png'), cv2.cvtColor(cv2.resize(np.vstack([D, np.where(MV[..., None] > 0, EV, E).astype(np.uint8)]), None, fx=0.7, fy=0.7, interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2BGR))
