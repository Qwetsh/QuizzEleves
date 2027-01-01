# Manœuvre risquée : la cannonière bleue et le chasseur rouge (tuyères éteintes), leurs flammes, la grande courbe de lumière bleue,
# douze débris ; l'épave reste dans le décor, ses braises passent par une zone.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('sacrifice')
bleu = [(953, 264), (970, 261), (1008, 271), (1050, 256), (1073, 249), (1070, 238), (1095, 224), (1125, 219), (1150, 199), (1175, 174), (1195, 171), (1210, 157), (1222, 161), (1230, 171), (1265, 154), (1285, 149), (1295, 143), (1306, 146), (1322, 156), (1337, 174), (1349, 185), (1354, 210), (1347, 240), (1337, 262),
        (1342, 272), (1331, 297), (1317, 332), (1302, 357), (1290, 386), (1275, 389), (1250, 382), (1237, 400), (1252, 440), (1267, 475), (1263, 488), (1245, 486), (1215, 463), (1206, 466), (1216, 505), (1213, 523), (1198, 523), (1170, 506), (1160, 526), (1145, 533), (1136, 530), (1140, 510), (1125, 503), (1112, 500), (1118, 480), (1108, 456),
        (1090, 448), (1076, 452), (1070, 440), (1055, 450), (1040, 442), (1040, 425), (1028, 415), (1016, 413), (1021, 400), (1016, 380), (1000, 368), (985, 375), (975, 362), (965, 345), (945, 338), (934, 342), (938, 331), (965, 308), (985, 298), (960, 282)]
rouge = [(213, 722), (232, 705), (230, 690), (260, 681), (290, 669), (300, 662), (318, 656), (338, 656), (348, 664), (348, 690), (370, 691), (385, 694), (405, 684), (440, 671), (465, 671), (485, 684), (520, 667), (545, 654), (565, 649), (595, 649), (615, 658), (641, 684), (653, 699), (653, 730), (641, 766), (621, 786), (611, 792),
         (626, 799), (641, 817), (655, 817), (670, 807), (680, 796), (697, 796), (708, 808), (708, 830), (692, 851), (651, 886), (636, 905), (622, 905), (608, 888), (603, 870), (617, 855), (615, 850), (560, 849), (556, 868), (514, 866), (509, 846), (500, 851), (477, 881), (461, 894), (449, 894), (452, 872), (436, 852), (412, 846), (407, 832),
         (425, 814), (440, 800), (430, 796), (410, 802), (397, 842), (377, 859), (354, 856), (361, 826), (350, 803), (330, 798), (313, 800), (314, 784), (325, 774), (345, 771), (318, 760), (315, 735), (290, 727), (260, 745), (235, 750), (230, 735), (224, 722)]
Mb, Mr = a.detoure(bleu, marge=3, coeur=7), a.detoure(rouge, marge=3, coeur=7)
debris = [[(970, 880), (985, 862), (1010, 868), (1060, 898), (1090, 930), (1087, 966), (1062, 984), (1020, 962), (990, 932)], [(823, 946), (850, 919), (895, 906), (920, 925), (912, 956), (870, 977), (833, 970)], [(685, 912), (710, 910), (760, 943), (777, 965), (767, 992), (735, 987), (690, 952)],
          [(632, 468), (650, 461), (676, 485), (692, 540), (694, 564), (675, 562), (645, 520)], [(526, 460), (560, 403), (575, 395), (619, 435), (602, 462), (570, 492), (533, 482)], [(224, 108), (240, 105), (276, 133), (300, 170), (297, 192), (265, 187), (238, 150)],
          [(1203, 833), (1225, 826), (1260, 865), (1260, 890), (1233, 887)], [(960, 1010), (985, 993), (1032, 1024), (1042, 1050), (1020, 1062), (980, 1042)], [(16, 760), (35, 753), (76, 793), (97, 820), (92, 852), (60, 842), (28, 800)], [(516, 230), (535, 226), (587, 258), (609, 285), (602, 294), (555, 277)],
          [(772, 565), (790, 560), (815, 582), (818, 598), (800, 600), (780, 588)], [(937, 658), (950, 650), (973, 672), (974, 688), (960, 692), (942, 676)]]
Md = [a.detoure(p, marge=3, coeur=5) for p in debris]; rocs = np.bitwise_or.reduce(Md)
courbe = _poly([(690, 535), (860, 535), (1010, 555), (1110, 600), (1180, 670), (1225, 690), (1215, 800), (1170, 880), (1090, 915), (960, 945), (900, 1000), (700, 975), (690, 890), (850, 850), (930, 815), (990, 755), (1010, 700), (990, 640), (930, 600), (840, 580), (690, 565)])
fb = _poly([(925, 320), (980, 345), (1040, 400), (1060, 440), (1120, 480), (1160, 530), (1120, 620), (980, 600), (830, 575), (760, 470), (800, 400)]); fr = _poly([(200, 715), (240, 715), (330, 770), (370, 800), (440, 840), (470, 870), (600, 870), (640, 900), (560, 980), (420, 1080), (0, 1080), (0, 940), (80, 800)])
autour = _poly([(0, 60), (760, 300), (760, 700), (900, 620), (900, 850), (760, 880), (800, 1080), (0, 1080)])            # épave et champ de débris : à ne pas copier
# (le trou est fermé d'un bloc : un éclat oublié au milieu teinterait tout le ciel autour de lui)
trou = cv2.morphologyEx(dilate(Mb | Mr, 9) | courbe | fb | fr, cv2.MORPH_CLOSE, np.ones((61, 61), np.uint8))
a.ciel(trou & ~_poly([(805, 625), (905, 620), (905, 800), (805, 800)]), interdit=autour | rocs | _poly([(620, 520), (720, 360), (920, 140), (1030, 90), (1030, 220), (880, 360), (720, 530)]), marge=0, flou=44, graine=9)
a.boucher(rocs, source=255 - dilate(rocs | _poly([(60, 170), (500, 200), (520, 640), (60, 640)]), 8), marge=5, graine=3, echelles=(8, 4, 2))
# là où le ciel rebouché reste lisse (aucun bout ressemblant trouvé), on remet des étoiles et des volutes prises dans le ciel intact, et on l'assombrit un peu
net = a.im.astype(np.float32); net = net - cv2.GaussianBlur(net, (0, 0), 30); rng = np.random.default_rng(12)
coins = [(1235, 505, 200, 320), (1265, 890, 170, 185), (1100, 0, 335, 135), (1100, 0, 335, 135), (560, 0, 380, 125), (1240, 560, 195, 250)]; semis = np.zeros_like(net); somme = np.zeros((HT, L, 1), np.float32)
for cy in range(0, HT + 60, 62):
    for cx in range(0, L + 60, 62):
        x0, y0, l, h = coins[int(rng.integers(len(coins)))]; n = 124; sx, sy = x0 + int(rng.integers(0, max(1, l - n))), y0 + int(rng.integers(0, max(1, h - n)))
        m = net[sy:sy + n, sx:sx + n]; m = m[:, ::-1] if rng.random() < 0.3 else m; gy, gx = np.mgrid[0:m.shape[0], 0:m.shape[1]]; g = np.exp(-(((gx - 62) / 26.0) ** 4 + ((gy - 62) / 26.0) ** 4))[..., None].astype(np.float32)
        ax, ay = cx - 62, cy - 62; u0, v0 = max(0, -ax), max(0, -ay); u1, v1 = min(m.shape[1], L - ax), min(m.shape[0], HT - ay)
        if u1 > u0 and v1 > v0: semis[ay + v0:ay + v1, ax + u0:ax + u1] += m[v0:v1, u0:u1] * g[v0:v1, u0:u1]; somme[ay + v0:ay + v1, ax + u0:ax + u1] += g[v0:v1, u0:u1]
semis /= np.maximum(somme, 1e-3); d = a.decor.astype(np.float32); gris = d.mean(2); detail = cv2.GaussianBlur(np.abs(gris - cv2.GaussianBlur(gris, (0, 0), 3)), (0, 0), 12); repere = float(np.median(detail[540:800, 1280:1430]))
lisse = np.clip(2.1 - detail / (0.6 * repere), 0, 1) * cv2.GaussianBlur(np.where((trou > 0) | (rocs > 0), 255, 0).astype(np.uint8), (0, 0), 8).astype(np.float32) / 255; lisse = cv2.GaussianBlur(lisse, (0, 0), 7)[..., None]
nuit = np.median(a.im[540:800, 1280:1430].reshape(-1, 3), 0) * 1.25                     # la couleur du ciel intact, à droite
a.decor = np.clip(d * (1 - 0.72 * lisse) + nuit * 0.72 * lisse + semis * 1.25 * lisse, 0, 255).astype(np.uint8)

# coques, réacteurs coupés : les tuyères incandescentes retombent en gris
im = a.im.astype(np.float32); gris = im.mean(2, keepdims=True); R, V, B = im[..., 0], im[..., 1], im[..., 2]
cyan = cv2.GaussianBlur((np.clip((B - R - 55) / 50, 0, 1) * (_poly([(925, 320), (1010, 340), (1090, 430), (1180, 470), (1180, 540), (1000, 460)]) > 0)).astype(np.float32), (0, 0), 1)[..., None]
braise = cv2.GaussianBlur((np.clip((R - B - 45) / 50, 0, 1) * (_poly([(200, 700), (300, 740), (520, 760), (560, 850), (600, 830), (650, 870), (640, 920), (200, 920)]) > 0)).astype(np.float32), (0, 0), 1)[..., None]
T = im * (1 - cyan) + np.minimum(gris, 130) * 0.4 * cyan; T = (T * (1 - braise) + np.minimum(gris, 130) * 0.42 * braise).clip(0, 255).astype(np.uint8)
obj = (Mb | Mr) > 0; nu = a.decor; a.decor = np.clip(np.where(obj[..., None], T, nu).astype(np.int16) + 7, 0, 255).astype(np.uint8)
a.lumiere('feuBleu', fb | (dilate(fb, 50) & Mb), flou=3); a.lumiere('feuRouge', (fr | (dilate(fr, 50) & Mr)) & ~rocs, flou=3); a.lumiere('courbe', courbe & ~dilate(fb, 2) & ~dilate(Mr, 3) & ~rocs, flou=5)
a.decor = nu
a.calque('bleu', Mb, source=T); a.calque('rouge', Mr, source=T)
for i, m in enumerate(Md): a.calque(f'debris{i}', m)
orange = np.where((R > 95) & (R > B + 45), 255, 0).astype(np.uint8) & _poly([(0, 60), (520, 200), (720, 420), (900, 700), (900, 1080), (640, 1080), (720, 800), (640, 660), (200, 650), (0, 700)])
a.zone(1, dilate(orange, 4), flou=3); a.zone(2, _poly([(650, 480), (760, 340), (960, 160), (1000, 180), (880, 320), (720, 500)]), flou=18)
a.sauver(80)
if len(sys.argv) > 1: a.planche(sys.argv[1])
