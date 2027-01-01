# Troc quantique : les deux cubes (et quatre variantes du cube reçu), flèches, cristaux des piliers, astéroïdes ; l'arche reste dans le décor.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('troc')
cubeG = [(437, 434), (448, 436), (470, 444), (520, 462), (524, 466), (524, 496), (520, 500), (520, 542), (524, 545), (524, 570), (500, 581), (440, 602), (430, 602), (400, 591), (357, 573), (356, 545), (360, 541), (360, 498), (356, 495), (356, 466), (375, 457), (410, 442)]
cubeD = [(1005, 433), (1030, 439), (1060, 454), (1091, 463), (1093, 466), (1093, 497), (1089, 500), (1089, 543), (1092, 546), (1091, 571), (1060, 584), (1012, 602), (1000, 599), (950, 579), (929, 568), (928, 545), (933, 541), (933, 499), (929, 495), (928, 469), (945, 459), (980, 442)]
G, D = _poly(cubeG), _poly(cubeD)
flG = _poly([(546, 499), (601, 499), (601, 484), (644, 518), (601, 552), (601, 535), (546, 535)]); flD = _poly([(902, 499), (846, 499), (846, 484), (806, 518), (846, 552), (846, 535), (902, 535)])
criG = _poly([(183, 620), (238, 677), (204, 722), (164, 722), (128, 677)]); criD = _poly([(1260, 620), (1315, 677), (1280, 722), (1240, 722), (1205, 677)])
ROCHES = [(163, 320, 52, 50, 0), (137, 458, 25, 23, 0), (67, 603, 55, 60, 0), (972, 92, 20, 21, 0), (1117, 212, 18, 18, 0), (1352, 573, 50, 82, 28), (1385, 738, 20, 21, 0), (48, 768, 17, 17, 0)]
C = [a.detoure(ellipse(x, y, rx, ry, g), marge=4, coeur=max(4, rx // 3)) for x, y, rx, ry, g in ROCHES]
roches = np.bitwise_or.reduce(C)
arche = _poly([(180, 440), (270, 380), (330, 290), (470, 170), (560, 130), (640, 0), (820, 0), (900, 130), (980, 170), (1140, 290), (1200, 400), (1290, 480), (1290, 540), (1210, 620), (1100, 760), (340, 760), (230, 600), (180, 540)])
sol = _poly([(0, 790), (100, 800), (100, 700), (270, 700), (340, 760), (1100, 760), (1180, 700), (1350, 700), (1350, 800), (1440, 780), (1440, 1080), (0, 1080)])
halos = ellipse(183, 677, 78, 76) | ellipse(1260, 677, 78, 76)
a.ciel(roches | halos & ~sol & ~arche, interdit=arche | sol | ellipse(1306, 326, 66, 66) | halos, graine=3, marge=6)
a.symetrie(dilate(C[0], 8), (215, 172))
# derrière chaque cube : un vortex, tiré de la galaxie peinte (redressée en disque, puis teintée) ; il tournera en jeu
ang, apl = np.deg2rad(-27), 0.62; ce, si = np.cos(ang), np.sin(ang); RV = 108
yy, xx = np.mgrid[-RV:RV + 1, -RV:RV + 1].astype(np.float32); px, py = xx * ce + yy * si, (-xx * si + yy * ce) * apl
spirale = cv2.remap(cv2.cvtColor(a.im, cv2.COLOR_RGB2GRAY), (215 + (px * ce - py * si) * 0.95).astype(np.float32), (172 + (px * si + py * ce) * 0.95).astype(np.float32), cv2.INTER_NEAREST).astype(np.float32) / 255
q = np.sqrt(xx ** 2 + yy ** 2) / RV; bord = np.clip((1 - q) / 0.35, 0, 1)
vortex = {}
for nom, (cx, cy), sombre, moyen, clair in (('G', (440, 518), (66, 22, 132), (168, 70, 255), (255, 226, 255)), ('D', (1010, 518), (6, 74, 130), (20, 170, 255), (226, 255, 255))):
    m = {'G': G, 'D': D}[nom]; f = cv2.GaussianBlur(dilate(m, 8), (0, 0), 11).astype(np.float32)[..., None] / 255
    a.decor = np.clip(a.decor * (1 - f) + np.array(sombre, np.float32) * f, 0, 255).astype(np.uint8)
    k = np.clip(spirale * 1.5, 0, 1)[..., None]; cou = np.where(k < 0.55, np.array(moyen) * (k / 0.55), np.array(moyen) + (np.array(clair) - np.array(moyen)) * ((k - 0.55) / 0.45))
    vortex[nom] = (np.clip(cou, 0, 255) * bord[..., None], cx - RV, cy - RV)
for nom, (px_, x0, y0) in vortex.items(): a.calques.append((f'vortex{nom}', px_.astype(np.uint8), x0, y0, True))

for x0, x1 in ((538, 648), (802, 912)):                         # sous les flèches : le décor du dessus et du dessous, en miroir, fondus
    ys = np.arange(478, 560); w = ((ys - 478) / 81.0)[:, None, None]; w = w * w * (3 - 2 * w)
    rempli = a.decor[956 - ys, x0:x1].astype(np.float32) * (1 - w) + a.decor[1118 - ys, x0:x1].astype(np.float32) * w
    f = cv2.GaussianBlur(dilate(flG | flD, 7), (0, 0), 3).astype(np.float32)[478:560, x0:x1, None] / 255
    a.decor[478:560, x0:x1] = np.clip(a.decor[478:560, x0:x1] * (1 - f) + rempli * f, 0, 255).astype(np.uint8)
a.lumiere('flecheG', dilate(flG, 3), flou=1.5); a.lumiere('flecheD', dilate(flD, 3), flou=1.5)
a.lumiere('cristalG', criG, flou=2); a.lumiere('cristalD', criD, flou=2)
a.calque('mien', G)
# le cube reçu et ses variantes : on change la teinte de ses gemmes (et on le ternit pour la mauvaise surprise)
hsv = cv2.cvtColor(a.im, cv2.COLOR_RGB2HSV).astype(np.float32); bleu = np.clip(1 - np.abs(hsv[..., 0] - 97) / 22, 0, 1)[..., None] > 0.05
def variante(teinte, sat=1.0, val=1.0, bronze=(1, 1, 1)):
    h = hsv.copy(); h[..., 0] = teinte; h[..., 1] = np.clip(h[..., 1] * sat, 0, 255); h[..., 2] = np.clip(h[..., 2] * val, 0, 255)
    v = cv2.cvtColor(h.astype(np.uint8), cv2.COLOR_HSV2RGB); return np.clip(np.where(bleu, v, a.im * np.array(bronze)), 0, 255).astype(np.uint8)
a.calque('cyan', D); a.calque('or', D, source=variante(22, 1.0, 1.15, (1.25, 1.1, 0.8))); a.calque('rouge', D, source=variante(176, 1.0, 1.05, (1.0, 0.85, 0.85))); a.calque('vert', D, source=variante(62, 0.95, 1.0, (0.9, 1.05, 0.9)))
gris = cv2.cvtColor(a.im, cv2.COLOR_RGB2GRAY)[..., None] * np.array([0.62, 0.64, 0.7]); a.calque('terne', D, source=np.clip(gris, 0, 255).astype(np.uint8))
for i, m in enumerate(C): a.calque(f'roche{i}', m)
# lumières du décor : runes de l'arche, faisceau, dais, tourbillons des deux emplacements, marches et piliers, gemmes
r, v, b = [a.im[..., i].astype(np.int32) for i in range(3)]
sarcelle = np.where((v > 105) & (b > 105) & (r < v * 0.72), 255, 0).astype(np.uint8); sarcelle = cv2.morphologyEx(dilate(sarcelle, 3), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
anneau = ellipse(724, 517, 500, 400) & ~ellipse(724, 517, 395, 312)
colonne = _poly([(590, 0), (860, 0), (800, 130), (775, 260), (775, 430), (815, 470), (815, 570), (775, 620), (770, 760), (684, 760), (680, 620), (645, 570), (645, 470), (680, 430), (680, 260), (655, 130)])
dais = ellipse(724, 850, 380, 120) & ~colonne
a.zone(4, ellipse(446, 517, 140, 180), flou=14); a.zone(5, ellipse(1002, 517, 140, 180), flou=14)
a.zone(2, colonne & ~ellipse(724, 172, 62, 74), flou=8); a.zone(8, ellipse(724, 172, 44, 54), flou=6)
a.zone(1, sarcelle & anneau & ~colonne & ~ellipse(446, 517, 130, 190) & ~ellipse(1002, 517, 130, 190) & _poly([(0, 0), (1440, 0), (1440, 720), (0, 720)]), flou=3)
a.zone(3, sarcelle & dais, flou=3); a.zone(6, sarcelle & _poly([(0, 700), (1440, 700), (1440, 1080), (0, 1080)]) & ~dilate(dais, 6) & ~colonne, flou=3)
a.zone(7, ellipse(247, 514, 34, 38) | ellipse(1202, 514, 34, 38), flou=6)
a.coule(_poly([(600, 0), (850, 0), (790, 90), (724, 60), (660, 90)]), (0, 46), flou=8); a.coule(_poly([(695, 262), (758, 262), (758, 330), (695, 330)]) | _poly([(692, 640), (760, 640), (760, 765), (692, 765)]), (0, 40), flou=6)
a.tourne(_poly([(0, 60), (120, 0), (400, 0), (430, 90), (400, 190), (330, 280), (250, 360), (130, 400), (30, 390), (0, 300)]), flou=22)
a.sauver(82)
if len(sys.argv) > 1: a.planche(sys.argv[1])
