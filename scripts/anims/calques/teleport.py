# Saut hyperspatial : vaisseau vu de dos et ses jets, plus la jonction d'arrivée (prise dans la peinture de l'interception pirate).
# Le tunnel reste dans le décor : toute la matière file vers nous depuis le cœur (carte du tourbillon).
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('teleport')
CX, CY = 720, 535                                               # cœur du tunnel
vaisseau = [(702, 624), (738, 624), (752, 640), (757, 655), (762, 672), (778, 676), (785, 692), (805, 690), (820, 698), (822, 715), (845, 735), (880, 752), (905, 772), (912, 790), (911, 810), (870, 809), (830, 808), (830, 835),
            (828, 850), (805, 862), (775, 857), (768, 843), (766, 850), (745, 866), (700, 866), (676, 852), (673, 842), (668, 850), (655, 862), (630, 858), (613, 848), (610, 815), (612, 808), (560, 809), (528, 810), (530, 790),
            (545, 770), (580, 745), (615, 722), (620, 698), (650, 692), (665, 674), (680, 655), (685, 645)]
M = a.detoure(vaisseau, marge=3, coeur=8)
# sous le vaisseau et ses jets : le tunnel étant circulaire, on y fait pivoter un quartier voisin
R = cv2.getRotationMatrix2D((CX, CY), -81, 1.0)
quartier = cv2.warpAffine(a.im, R, (L, HT), flags=cv2.INTER_NEAREST, borderMode=cv2.BORDER_REFLECT)
jets = _poly([(560, 800), (880, 800), (905, 900), (985, 1080), (455, 1080), (545, 900)])
f = cv2.GaussianBlur(dilate(M, 12) | jets, (0, 0), 9).astype(np.float32)[..., None] / 255
f = np.maximum(f, (dilate(M, 3)[..., None] > 0).astype(np.float32))
a.decor = (a.im * (1 - f) + quartier * f).astype(np.uint8)
a.lumiere('jets', jets & _poly([(440, 838), (1000, 838), (1000, 1080), (440, 1080)]) | ellipse(636, 842, 26, 30) | ellipse(720, 838, 44, 36) | ellipse(804, 842, 26, 30), flou=8)
a.calque('vaisseau', M)
a.tourb = np.full((HT, L), 255, np.uint8)

# la jonction
b = Atelier('embuscade')
station = [(690, 530), (677, 545), (677, 565), (680, 590), (660, 590), (610, 597), (565, 614), (548, 638), (541, 665), (545, 690), (560, 714), (572, 722), (535, 727), (490, 733), (435, 733), (420, 740), (412, 722), (390, 707), (350, 694),
           (290, 691), (235, 702), (205, 722), (203, 745), (195, 760), (198, 790), (215, 820), (245, 835), (262, 862), (290, 875), (340, 875), (385, 858), (392, 842), (410, 825), (425, 815), (490, 820), (520, 820), (545, 838), (580, 848),
           (552, 855), (548, 878), (430, 968), (390, 966), (330, 974), (290, 1000), (270, 1025), (261, 1050), (261, 1080), (535, 1080), (560, 1050), (600, 1000), (640, 960), (650, 925), (690, 948), (745, 950), (790, 930), (795, 945), (840, 990),
           (885, 1060), (890, 1080), (1168, 1080), (1172, 1040), (1152, 1000), (1120, 980), (1060, 967), (1005, 968), (985, 948), (882, 880), (880, 858), (860, 845), (890, 835), (920, 822), (935, 830), (970, 838), (1000, 822), (1036, 815), (1060, 830),
           (1085, 842), (1100, 865), (1130, 875), (1180, 870), (1195, 845), (1230, 820), (1245, 790), (1248, 760), (1240, 735), (1220, 712), (1180, 697), (1130, 691), (1080, 697), (1040, 715), (1022, 733), (910, 733), (882, 722), (892, 700), (900, 675),
           (899, 650), (886, 625), (850, 600), (800, 590), (765, 583), (765, 555), (752, 535), (720, 528)]
S = b.detoure(station, marge=3, coeur=7)
a.calque('station', S, source=b.im)
for nom, p in dict(phare=[(703, 395), (739, 395), (748, 550), (694, 550)], jet=[(680, 946), (760, 946), (765, 1080), (675, 1080)]).items():
    m = cv2.GaussianBlur(_poly(p) & (~S if nom == 'jet' else 255), (0, 0), 7).astype(np.float32)[..., None] / 255
    d = np.clip(b.im.astype(np.float32) - np.array([16, 14, 46], np.float32), 0, 255) * m
    ys, xs = np.nonzero(d.max(2) > 3); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    a.calques.append((nom, d[y0:y1, x0:x1].astype(np.uint8), x0, y0, True))
a.sauver()
if len(sys.argv) > 1: a.planche(sys.argv[1])
