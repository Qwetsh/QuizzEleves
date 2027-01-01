# Poseur de mines : vaisseau, neuf mines et faisceau détachés d'un ciel rebouché ; les feux orange des mines et la soute sont des calques additifs (mine éteinte, puis armée).
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('poseurPiege')
navire = [(60, 366), (66, 353), (113, 316), (185, 253), (240, 190), (249, 181), (239, 142), (225, 125), (225, 103), (250, 101), (297, 111), (352, 114), (366, 92), (384, 82), (402, 82), (425, 95), (456, 116), (474, 118), (506, 138), (538, 168), (604, 190), (697, 223), (768, 245), (834, 269), (828, 281), (750, 280), (669, 278), (634, 282), (641, 296), (635, 323), (611, 362), (617, 405), (588, 416), (532, 420), (487, 397), (444, 397), (416, 365), (397, 357), (367, 341), (351, 313), (297, 312), (281, 311), (204, 333), (138, 352), (76, 372)]


def etoile(cx, cy, r, tiges, e):
    """Corps rond hérissé de tiges : (bout x, bout y)."""
    m = ellipse(cx, cy, r, r)
    for x, y in tiges:
        cv2.line(m, (int(cx), int(cy)), (int(x), int(y)), 255, int(e))
    return m


mines = [
    etoile(1206, 309, 9, [], 2), etoile(1199, 334, 11, [], 2), etoile(1180, 361, 13, [(1180, 344), (1165, 359), (1196, 359), (1170, 349), (1190, 349), (1180, 378), (1170, 371), (1191, 371)], 5),
    etoile(1151, 396, 19, [(1150, 372), (1130, 394), (1173, 394), (1137, 378), (1164, 378), (1151, 417), (1137, 411), (1166, 411)], 6),
    etoile(1097, 440, 28, [(1096, 406), (1063, 438), (1130, 438), (1075, 415), (1117, 414), (1096, 473), (1073, 464), (1120, 464)], 8),
    etoile(1005, 509, 46, [(1002, 453), (948, 508), (1060, 508), (966, 468), (1040, 465), (1005, 565), (965, 548), (1045, 550)], 13),
    etoile(819, 587, 58, [(815, 514), (745, 587), (891, 587), (767, 537), (870, 533), (817, 656), (767, 638), (870, 637)], 15),
    etoile(624, 521, 42, [(610, 473), (646, 475), (673, 503), (670, 544), (598, 565), (573, 533), (580, 494)], 11),
    etoile(662, 704, 67, [(631, 627), (711, 635), (746, 695), (729, 757), (666, 784), (606, 765), (576, 709), (590, 661)], 17),
    ellipse(1094, 800, 176, 176) | _poly([(1086, 572), (1131, 572), (1134, 640), (1082, 640)]) | _poly([(861, 771), (945, 771), (945, 817), (861, 817)]) | _poly([(1255, 786), (1325, 786), (1325, 834), (1255, 834)]) | _poly([(1077, 965), (1119, 965), (1119, 1021), (1077, 1021)])
    | _poly([(946, 637), (961, 610), (982, 610), (1027, 660), (984, 692)]) | _poly([(1220, 685), (1266, 660), (1291, 681), (1255, 719), (1225, 719)]) | _poly([(928, 961), (946, 983), (963, 980), (1006, 944), (969, 905)]) | _poly([(1236, 906), (1268, 948), (1262, 967), (1239, 970), (1203, 936)])]
mines = [dilate(m, 1) for m in mines]; nav = dilate(_poly(navire), 2)
faisceau = _poly([(540, 385), (600, 380), (700, 640), (610, 660), (560, 470)])
planete = _poly([(0, 440), (180, 480), (360, 570), (520, 700), (640, 830), (720, 950), (790, 1080), (0, 1080)])

# — le ciel et la planète seuls —
a.ciel(np.bitwise_or.reduce(mines + [nav, faisceau]), interdit=dilate(planete, 12) | _poly([(980, 0), (1440, 0), (1440, 130), (1000, 380)]), marge=7, flou=40, graine=5)
fond = a.decor.copy()

# — objets éteints, puis leurs feux —
f = a.im.astype(np.float32); R, G, B = f[..., 0], f[..., 1], f[..., 2]
chaud = np.clip((R - 1.12 * np.maximum(G * 1.15, B) - 8) / 30, 0, 1); coeur = (R > 150) & (R > B * 1.25); chaud = np.maximum(chaud, coeur.astype(np.float32)); chaud = cv2.GaussianBlur(cv2.dilate(chaud, np.ones((3, 3), np.uint8)), (0, 0), .8)
gris = f.mean(2); sombre = np.dstack([gris * .30 + 12, gris * .22 + 9, gris * .26 + 14]); eteint = f * (1 - chaud[..., None]) + np.minimum(sombre, 62) * chaud[..., None]
soute = cv2.GaussianBlur(_poly([(470, 300), (618, 290), (618, 410), (540, 416), (480, 320)]) & nav, (0, 0), 5).astype(np.float32) / 255; V = f.max(2); cap = np.where(V > 46, 46 + (V - 46) * .12, V) / np.maximum(V, 1)
eteint = np.clip(eteint * (1 - soute[..., None]) + eteint * cap[..., None] * soute[..., None], 0, 255).astype(np.uint8)
a.calque('navire', nav, source=eteint)
for i, m in enumerate(mines[:9]): a.calque(f'mine{i}', m, source=eteint)
# la grosse mine : huit tiges qui sortent de derrière le corps quand elle s'arme
corps = dilate(ellipse(1094, 800, 174, 174), 1)
for i, (x, y) in enumerate([(1108, 575), (1275, 672), (1323, 810), (1252, 957), (1098, 1019), (945, 970), (863, 794), (962, 622)]):
    secteur = np.zeros((HT, L), np.uint8); cv2.line(secteur, (1094, 800), (x, y), 255, 76)
    a.calque(f'tige{i}', mines[9] & dilate(secteur, 2) & ~erode(corps, 5), source=eteint)
a.calque('mine9', mines[9] & corps, source=eteint)
a.decor = eteint
a.lumiere('soute', (soute * 255).astype(np.uint8), flou=0)
a.lumiere('feux', nav & ~dilate(_poly([(470, 300), (618, 290), (618, 410), (540, 416), (480, 320)]), 8), flou=0)
for i, m in enumerate(mines):
    if i > 1: a.lumiere(f'feu{i}', m, flou=0)
a.decor = fond
a.lumiere('rayon', faisceau & ~nav & ~dilate(mines[7], 1) & ~dilate(mines[8], 1), flou=1.5)

villes = (planete > 0) & (R > 70) & (R > B * 1.25)
a.zone(1, dilate((villes * 255).astype(np.uint8), 3) & _poly([(0, 480), (420, 560), (420, 1080), (0, 1080)]), flou=3); a.zone(2, dilate((villes * 255).astype(np.uint8), 3) & _poly([(420, 560), (800, 800), (800, 1080), (420, 1080)]), flou=3)
nebuleuse = _poly([(1260, 0), (1380, 0), (1290, 200), (1120, 290), (1000, 380), (1010, 250), (1180, 160)])
a.zone(3, nebuleuse, flou=34); a.coule(_poly([(1100, 0), (1440, 0), (1440, 330), (960, 480), (900, 340)]), (-26, 20), flou=50)
a.sauver(82)
if len(sys.argv) > 1: a.planche(sys.argv[1])
