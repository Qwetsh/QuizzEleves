# Effacement astral : runes violettes et poussière peintes deviennent des calques de lumière (la moitié droite des runes est le miroir de la gauche) ; le disque de pierre est remis à nu.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from atelier import *
from atelier import _poly

a = Atelier('effacement'); AXE = 751                          # axe vertical du cercle de runes
r, v, b = [a.im[..., i].astype(np.float32) for i in range(3)]
violet = np.where((b - v > 38) & (r - v > 8) & (b > 74), 255, 0).astype(np.uint8)
disque = ellipse(747, 521, 303, 317); cristaux = _poly([(1270, 420), (1440, 420), (1440, 940), (1180, 940), (1180, 780), (1270, 760)])
champ = _poly([(430, 180), (760, 60), (1000, 120), (1180, 200), (1300, 330), (1300, 740), (1170, 740), (1060, 860), (430, 870)]) & ~cristaux
reserve = _poly([(560, 60), (900, 60), (850, 150), (770, 205), (740, 212), (690, 195), (560, 190)])        # le joyau du haut et sa ferrure
objets = {'station': [(1200, 240), (1230, 222), (1260, 200), (1265, 165), (1285, 168), (1300, 150), (1306, 105), (1312, 105), (1318, 155), (1335, 180), (1352, 195), (1372, 205), (1415, 232), (1413, 250), (1380, 258), (1345, 290), (1325, 300), (1310, 335), (1295, 305), (1265, 295), (1250, 272), (1205, 252)],
          'cristal0': [(1219, 314), (1232, 330), (1232, 345), (1220, 362), (1208, 345), (1208, 328)], 'cristal1': [(1247, 512), (1259, 530), (1248, 548), (1234, 530)], 'cristal2': [(1205, 560), (1220, 580), (1220, 602), (1205, 622), (1189, 602), (1189, 578)],
          'roche': [(1163, 660), (1200, 648), (1238, 643), (1256, 652), (1254, 672), (1232, 685), (1215, 700), (1208, 728), (1198, 712), (1190, 690), (1166, 674)], 'cristal3': [(203, 655), (225, 644), (245, 655), (245, 680), (226, 700), (205, 680)]}
M = {n: a.detoure(p, marge=3, coeur=5) for n, p in objets.items()}
a.ciel(np.bitwise_or.reduce(list(M.values())), interdit=_poly([(250, 1080), (250, 400), (480, 120), (740, 50), (1000, 110), (1140, 400), (1160, 1080)]) | cristaux | _poly([(0, 440), (250, 440), (250, 1080), (0, 1080)]) | dilate(violet & champ, 2), graine=3)
def efface(m, s=5):                                           # gomme des points fins : la teinte voisine, et un peu de grain
    ok = (m == 0).astype(np.float32); im = a.decor.astype(np.float32); som = np.zeros_like(im); tot = np.zeros_like(ok)
    for k, q in ((1, 1.0), (3, 0.02)): som += q * cv2.GaussianBlur(im * ok[..., None], (0, 0), s * k); tot += q * cv2.GaussianBlur(ok, (0, 0), s * k)
    br = cv2.resize(np.random.default_rng(4).normal(0, 1, (HT // 3, L // 3)).astype(np.float32), (L, HT), interpolation=cv2.INTER_NEAREST)[..., None]
    f = cv2.GaussianBlur(m, (0, 0), 0.7).astype(np.float32)[..., None] / 255; a.decor = np.clip(im * (1 - f) + som / np.maximum(tot, 1e-5)[..., None] * (1 + 0.16 * br) * f, 0, 255).astype(np.uint8)
efface(dilate(violet & champ & ~reserve, 2), 4)
# disque nu : la pierre est reprise dans les intervalles propres de la moitié gauche
runes = dilate(violet & disque, 9); propre = erode(disque, 12) & _poly([(430, 200), (735, 200), (735, 840), (430, 840)]) & ~runes
a.boucher((runes | _poly([(742, 150), (1100, 150), (1100, 880), (742, 880)])) & erode(disque, 5), source=propre, marge=0, graine=6, echelles=(8, 4, 2))
# la pierre : moins bleue que sous la lueur des runes, ombrée vers la droite
yy, xx = np.mgrid[0:HT, 0:L].astype(np.float32); md = cv2.GaussianBlur(erode(disque, 4), (0, 0), 4).astype(np.float32)[..., None] / 255
gris = a.decor.astype(np.float32).mean(2, keepdims=True); pierre = (a.decor * 0.62 + gris * np.array([0.40, 0.385, 0.43], np.float32)) * (1.08 - 0.42 * np.clip((xx - 480) / 560, 0, 1))[..., None]
# marbrures, petits trous et fissures, puis l'empreinte en creux des runes : la pierre garde la trace de ce qui s'efface
hz = np.random.default_rng(9); pas = 3
def nappe(t): return cv2.resize(cv2.resize(hz.normal(0, 1, (HT // t, L // t)).astype(np.float32), (L // pas, HT // pas), interpolation=cv2.INTER_CUBIC), (L, HT), interpolation=cv2.INTER_NEAREST)
marbre = np.round((0.6 * nappe(64) + 0.5 * nappe(26) + 0.4 * nappe(11)) * 3) / 3; trous = nappe(5) + 0.5 * nappe(26)
pierre *= (1 + 0.16 * marbre)[..., None]; pierre = np.where((trous > 2.05)[..., None], pierre * 0.38, pierre); pierre = np.where((np.roll(trous, (3, 3), (0, 1)) > 2.05)[..., None] & (trous <= 2.05)[..., None], pierre * 1.45, pierre)
fis = np.zeros((HT, L), np.uint8)
for x0, y0, ang, n in [(540, 300, 1.2, 16), (1010, 420, 2.2, 15), (860, 800, -1.9, 13), (620, 770, -0.9, 9), (900, 260, 1.7, 10)]:
    q = np.array([x0, y0], float)
    for _ in range(n):
        ang += hz.normal(0, 0.45); s2 = q + 15 * np.array([np.cos(ang), np.sin(ang)]); cv2.line(fis, tuple(int(k) for k in q), tuple(int(k) for k in s2), 255, 3); q = s2
pierre = np.where(fis[..., None] > 0, pierre * 0.45, pierre)
creux = np.where((violet > 0) & (b > 168), 255, 0).astype(np.uint8) & _poly([(425, 200), (AXE, 200), (AXE, 850), (425, 850)]); nb, lab, st, _ = cv2.connectedComponentsWithStats(creux, connectivity=8); creux = np.where((lab > 0) & (st[lab, 4] > 30), 255, 0).astype(np.uint8)
creux |= cv2.warpAffine(creux, np.float32([[-1, 0, 2 * AXE], [0, 1, 0]]), (L, HT)); c1 = creux > 128
pierre = np.where(np.roll(c1, (3, 3), (0, 1))[..., None], pierre * 1.22, pierre); pierre = np.where(c1[..., None], pierre * 0.52, pierre)
a.decor = np.clip(a.decor * (1 - md) + pierre * md, 0, 255).astype(np.uint8)
# runes : moitié gauche peinte, moitié droite en miroir
g = _poly([(425, 200), (AXE, 200), (AXE, 850), (425, 850)]) & dilate(disque, 4)
a.lumiere('runesG', dilate(violet & g, 7) & g, flou=3)
n, px, x, y, add = a.calques[-1]; a.calques.append(('runesD', px[:, ::-1].copy(), 2 * AXE - x - px.shape[1], y, True))
# poussière : trois nappes tirées au sort, grain par grain, pour dériver à des vitesses différentes
pou = violet & champ & _poly([(770, 150), (1310, 150), (1310, 880), (770, 880)]) & ~reserve; bloc = np.kron(np.random.default_rng(6).random((HT // 4, L // 4)), np.ones((4, 4))); pou = np.where(bloc < np.clip((np.arange(L)[None] - 762) / 90, 0.1, 1) ** 0.8, pou, 0).astype(np.uint8)   # bord gauche effiloché : pas de barre verticale quand la poussière dérive
nb, lab = cv2.connectedComponents(pou, connectivity=4); sort = np.random.default_rng(2).integers(0, 3, nb)
for i in range(3): a.lumiere(f'poudre{i}', dilate(np.where((lab > 0) & (sort[lab] == i), 255, 0).astype(np.uint8), 1), flou=0.8, gain=1.1)
for i, (nom, px, x, y, add) in enumerate(a.calques):          # lumières allégées : intensités par paliers
    f = px.astype(np.float32); m = f.max(2); q = np.where(m < 22, 0, np.round(m / 14) * 14); a.calques[i] = (nom, np.clip(f / np.maximum(m, 1)[..., None] * q[..., None], 0, 255).astype(np.uint8), x, y, add)
for n, m in M.items(): a.calque(n, m)
a.tourne(ellipse(203, 108, 172, 84, -24), flou=20)
U2 = np.bitwise_or.reduce
a.zone(1, U2([_poly(p) for p in [[(585, 185), (650, 170), (652, 184), (588, 202)], [(458, 300), (488, 262), (496, 268), (466, 310)], [(424, 680), (436, 678), (475, 745), (462, 750)], [(610, 850), (662, 862), (660, 874), (608, 862)], [(815, 180), (880, 202), (876, 212), (812, 190)], [(270, 880), (298, 880), (298, 945), (270, 945)],
                               [(1184, 882), (1202, 882), (1202, 935), (1184, 935)], [(940, 970), (1030, 970), (1030, 992), (940, 992)], [(1130, 1012), (1165, 1012), (1165, 1034), (1130, 1034)], [(760, 870), (830, 870), (830, 895), (760, 895)], [(290, 790), (312, 790), (312, 830), (290, 830)]]]), flou=5)
a.zone(2, ellipse(738, 120, 36, 42) | ellipse(380, 515, 28, 32), flou=7); a.zone(3, ellipse(1088, 532, 24, 34), flou=6)
a.zone(4, _poly([(62, 455), (132, 520), (132, 705), (70, 705)]), flou=8); a.zone(5, _poly([(1305, 570), (1360, 540), (1362, 740), (1300, 740)]) | _poly([(1340, 920), (1345, 870), (1400, 822), (1405, 905)]) | _poly([(15, 920), (30, 850), (70, 870), (78, 920)]), flou=8)
a.sauver(80)
if len(sys.argv) > 1: a.planche(sys.argv[1])
