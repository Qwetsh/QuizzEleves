# Atelier de découpe : une peinture d'événement (grande taille) → des calques animables.
#
#   from atelier import Atelier
#   a = Atelier('coffre')                         # ouvre <SOURCES>/coffre.png, ramenée à 1440 × 1080
#   m = a.detoure([(x, y), …])                    # polygone grossier (px 1440 × 1080) → masque précis (GrabCut)
#   a.calque('couvercle', m)                      # calque transparent, recadré, à sa place d'origine
#   a.boucher(m, source=…)                        # efface l'objet du décor : trou rebouché avec la matière voisine
#   a.lumiere('rayons', poly)                     # calque ADDITIF (image − décor) : flammes, rayons, lueurs
#   a.zone(3, poly, flou=20)                      # zone lumineuse n° 3, pilotée en jeu (éteinte, allumée, poussée)
#   a.coule(poly, (dx, dy), flou=20)              # la matière du décor coule dans cette direction
#   a.sauver()                                    # src/assets/anims/<cle>/ : decor.webp, *.webp, calques.json
#
# Aides : a.grille('vue.png', (x0, y0, x1, y1)) = recadrage agrandi avec coordonnées, pour relever un polygone ;
#         a.planche('controle.png') = le décor rebouché et tous les calques sur fond magenta.
# Les sources (PNG 1448 × 1086 ou 1402 × 1122) viennent de SOURCES_ANIMS, rangées par clé d'événement.
import json
import os

import cv2
import numpy as np

L, HT = 1440, 1080            # taille de travail
U = L / 640                   # px de travail par unité de scène (repère 640 × 480)
RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SOURCES = os.environ.get('SOURCES_ANIMS', '')


def _poly(points, forme=(HT, L)):
    m = np.zeros(forme, np.uint8)
    cv2.fillPoly(m, [np.round(np.array(points, np.float32)).astype(np.int32)], 255)
    return m


def ellipse(cx, cy, rx, ry, angle=0):
    """Masque elliptique (px de travail)."""
    m = np.zeros((HT, L), np.uint8)
    cv2.ellipse(m, (int(cx), int(cy)), (int(rx), int(ry)), angle, 0, 360, 255, -1)
    return m


def _masque(x):
    return x if isinstance(x, np.ndarray) and x.shape[:2] == (HT, L) else _poly(x)


def dilate(m, r):
    return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))


def erode(m, r):
    return cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))


# ───────────── Rebouchage par motifs (PatchMatch multi-échelle) ─────────────
def _distances(img, connu, ty, tx, sy, sx, r):
    """Écart entre le carré autour de chaque cible et celui autour de sa source (un point sur deux : bien assez)."""
    d = np.zeros(len(ty), np.float32)
    w = img.shape[1]; plat = img.reshape(-1, 3); cp = connu.ravel()
    it = ty * w + tx; js = sy * w + sx
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if (dx + dy) & 1:
                continue
            o = dy * w + dx
            e = plat.take(it + o, 0) - plat.take(js + o, 0)
            d += np.einsum('ij,ij->i', e, e) * cp.take(it + o)
    return d


def _niveau(img, trou, source, dep, r, tours, rng, final, fin=False):
    h, w = trou.shape
    bord = np.zeros_like(trou)
    bord[r:h - r, r:w - r] = True
    k = np.ones((2 * r + 1, 2 * r + 1), np.uint8)
    ok = (cv2.dilate((trou | ~source).astype(np.uint8), k) == 0) & bord      # sources entièrement connues
    if ok.sum() < 200:
        ok = (~trou) & bord
    vy, vx = np.nonzero(ok)
    P = np.pad(img, ((r, r), (r, r), (0, 0)), mode='reflect')
    ty, tx = np.nonzero(trou)
    n = len(ty)
    poids = np.pad(np.where(trou, 0.35, 1.0).astype(np.float32), r, mode='edge')
    if dep is None:
        c = rng.integers(0, len(vy), n)
        sy, sx = vy[c].copy(), vx[c].copy()
    else:
        sy = np.clip(ty + dep[0][trou], 0, h - 1)
        sx = np.clip(tx + dep[1][trou], 0, w - 1)
        mauvais = ~ok[sy, sx]
        c = rng.integers(0, len(vy), mauvais.sum())
        sy[mauvais], sx[mauvais] = vy[c], vx[c]
    oy = np.zeros((h, w), np.int32); ox = np.zeros((h, w), np.int32)
    for tour in range(tours):
        d = _distances(P, poids, ty + r, tx + r, sy + r, sx + r, r)
        for saut in ((1,) if fin else (4, 2, 1)):
            for ay, ax in ((-saut, 0), (saut, 0), (0, -saut), (0, saut)):
                oy[ty, tx] = sy - ty; ox[ty, tx] = sx - tx
                ny = np.clip(ty + ay, 0, h - 1); nx = np.clip(tx + ax, 0, w - 1)
                dans = trou[ny, nx]
                cy = np.clip(ty + oy[ny, nx], 0, h - 1); cx = np.clip(tx + ox[ny, nx], 0, w - 1)
                bon = dans & ok[cy, cx]
                i = np.nonzero(bon)[0]
                if not len(i):
                    continue
                nd = _distances(P, poids, ty[i] + r, tx[i] + r, cy[i] + r, cx[i] + r, r)
                m = nd < d[i]; j = i[m]
                sy[j], sx[j], d[j] = cy[j], cx[j], nd[m]
        ray = 4 if fin else max(h, w) / 2
        while ray > 2:
            cy = np.clip(sy + rng.integers(-int(ray), int(ray) + 1, n), 0, h - 1)
            cx = np.clip(sx + rng.integers(-int(ray), int(ray) + 1, n), 0, w - 1)
            i = np.nonzero(ok[cy, cx])[0]
            nd = _distances(P, poids, ty[i] + r, tx[i] + r, cy[i] + r, cx[i] + r, r)
            m = nd < d[i]; j = i[m]
            sy[j], sx[j], d[j] = cy[j], cx[j], nd[m]
            ray /= 3
        if final and tour == tours - 1:
            img[ty, tx] = img[sy, sx]                    # copie franche : on garde le grain de la peinture
        else:                                            # vote : chaque carré propose ses pixels
            som = np.zeros((h + 2 * r, w + 2 * r, 3), np.float32); pp = np.zeros((h + 2 * r, w + 2 * r), np.float32)
            q = 1 / (1 + d / (np.median(d) + 1e-3))
            for dy in range(-r, r + 1):
                for dx in range(-r, r + 1):
                    som[ty + dy + r, tx + dx + r] += P[sy + dy + r, sx + dx + r] * q[:, None]
                    pp[ty + dy + r, tx + dx + r] += q
            som = som[r:-r, r:-r]; pp = pp[r:-r, r:-r]
            img[trou] = (som / np.maximum(pp, 1e-6)[..., None])[trou]
        P = np.pad(img, ((r, r), (r, r), (0, 0)), mode='reflect')
    oy[ty, tx] = sy - ty; ox[ty, tx] = sx - tx
    return oy, ox


def reboucher(img, trou, source=None, graine=1, echelles=(8, 4, 2, 1)):
    """img RVB uint8, trou/source booléens → image au trou rempli par des motifs pris dans `source`."""
    rng = np.random.default_rng(graine)
    source = np.ones_like(trou) if source is None else source
    ys, xs = np.nonzero(trou)
    if not len(ys):
        return img
    dep = None; prec = None
    out = img.astype(np.float32)
    for e in echelles:
        t = (HT // e, L // e)
        im = cv2.resize(out, (t[1], t[0]), interpolation=cv2.INTER_AREA)
        tr = cv2.resize(trou.astype(np.float32), (t[1], t[0]), interpolation=cv2.INTER_AREA) > 0.001
        if e > 1:
            tr = cv2.dilate(tr.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        so = cv2.resize(source.astype(np.uint8), (t[1], t[0]), interpolation=cv2.INTER_NEAREST) > 0
        if prec is None:
            im = cv2.inpaint(np.clip(im, 0, 255).astype(np.uint8), tr.astype(np.uint8), 3, cv2.INPAINT_TELEA).astype(np.float32)
        else:
            im[tr] = cv2.resize(prec, (t[1], t[0]), interpolation=cv2.INTER_LINEAR)[tr]
            f = t[0] // dep[0].shape[0]
            dep = [np.repeat(np.repeat(q, f, 0), f, 1) * f for q in dep]
            dep = [np.pad(q, ((0, max(0, t[0] - q.shape[0])), (0, max(0, t[1] - q.shape[1]))), mode='edge')[:t[0], :t[1]] for q in dep]
        dep = _niveau(im, tr, so, dep, 3, {8: 10, 4: 5, 2: 3, 1: 1}[e], rng, final=e <= 2, fin=e == 1)
        prec = im
    if prec.shape[:2] != (HT, L):                     # arrêt à mi-échelle : le grain peint fait de toute façon plusieurs pixels
        prec = cv2.resize(prec, (L, HT), interpolation=cv2.INTER_CUBIC)
    flou = cv2.GaussianBlur(trou.astype(np.float32), (0, 0), 1.2)[..., None]
    res = np.where(trou[..., None], np.clip(prec, 0, 255), img * (1 - flou) + np.clip(prec, 0, 255) * flou)
    return np.clip(res, 0, 255).astype(np.uint8)


# ───────────── L'atelier ─────────────
class Atelier:
    def __init__(self, cle, source=None):
        self.cle = cle
        im = cv2.imread(source or os.path.join(SOURCES, f'{cle}.png'), cv2.IMREAD_COLOR)
        if im is None:
            raise FileNotFoundError(f'{cle}.png introuvable : définir SOURCES_ANIMS')
        h, w = im.shape[:2]
        if w / h > 4 / 3:
            n = int(round(h * 4 / 3)); x = (w - n) // 2; im = im[:, x:x + n]
        else:
            n = int(round(w * 3 / 4)); y = (h - n) // 2; im = im[y:y + n]
        self.im = cv2.cvtColor(cv2.resize(im, (L, HT), interpolation=cv2.INTER_LANCZOS4), cv2.COLOR_BGR2RGB)
        self.decor = self.im.copy()
        self.calques = []                       # (nom, rvba ou rvb, x, y, additif)
        self.zones = np.zeros((HT, L, 2), np.float32)
        self.flux = np.zeros((HT, L, 2), np.float32)
        self.tourb = np.zeros((HT, L), np.uint8)
        self.couvre = np.zeros((HT, L), np.uint8)   # tout ce qui a été découpé

    # — masques —
    def detoure(self, points, marge=10, coeur=14, tours=6, plein=True, garde=None):
        """Masque précis d'un objet dont on donne le contour grossier. marge : débord autorisé autour du tracé ;
        coeur : au-delà de cette distance à l'intérieur, c'est l'objet à coup sûr ; garde : masque imposé en plus."""
        p = _masque(points)
        ext = dilate(p, marge) if marge else p
        m = np.full((HT, L), cv2.GC_BGD, np.uint8)
        m[ext > 0] = cv2.GC_PR_BGD
        m[p > 0] = cv2.GC_PR_FGD
        m[erode(p, coeur) > 0] = cv2.GC_FGD
        if garde is not None:
            m[_masque(garde) > 0] = cv2.GC_FGD
        ys, xs = np.nonzero(ext)
        q = 60
        y0, y1, x0, x1 = max(0, ys.min() - q), min(HT, ys.max() + q), max(0, xs.min() - q), min(L, xs.max() + q)
        sous = m[y0:y1, x0:x1].copy()
        cv2.grabCut(cv2.cvtColor(self.im[y0:y1, x0:x1], cv2.COLOR_RGB2BGR), sous, None, np.zeros((1, 65)), np.zeros((1, 65)), tours, cv2.GC_INIT_WITH_MASK)
        r = np.zeros((HT, L), np.uint8)
        r[y0:y1, x0:x1] = np.where((sous == cv2.GC_FGD) | (sous == cv2.GC_PR_FGD), 255, 0)
        r = cv2.morphologyEx(r, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        nb, lab, st, _ = cv2.connectedComponentsWithStats(r)
        if nb > 1:
            gros = st[1:, 4].max()
            r = np.where(np.isin(lab, [i for i in range(1, nb) if st[i, 4] > gros * 0.02]), 255, 0).astype(np.uint8)
        if plein:
            cs, _ = cv2.findContours(r, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            r = np.zeros_like(r); cv2.drawContours(r, cs, -1, 255, -1)
        return r

    # — calques —
    def calque(self, nom, masque, doux=0.7, source=None):
        """Calque transparent. source : autre image RVB que la peinture (par défaut, la peinture)."""
        m = _masque(masque); self.couvre |= m
        a = cv2.GaussianBlur(m, (0, 0), doux) if doux else m
        ys, xs = np.nonzero(a); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        rvb = (self.im if source is None else source)[y0:y1, x0:x1]
        self.calques.append((nom, np.dstack([rvb, a[y0:y1, x0:x1]]), x0, y0, False))
        return m

    def lumiere(self, nom, zone, flou=14, gain=1.0):
        """Calque additif : ce que la peinture ajoute au décor rebouché (à appeler APRÈS boucher)."""
        m = cv2.GaussianBlur(_masque(zone), (0, 0), flou).astype(np.float32) / 255 if flou else _masque(zone).astype(np.float32) / 255
        d = np.clip((self.im.astype(np.float32) - self.decor.astype(np.float32)) * gain, 0, 255) * m[..., None]
        v = d.max(2) > 3
        ys, xs = np.nonzero(v); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        self.calques.append((nom, d[y0:y1, x0:x1].astype(np.uint8), x0, y0, True))

    # — décor —
    def boucher(self, masque, source=None, sauf=None, marge=6, graine=1, echelles=(8, 4, 2, 1)):
        """Efface l'objet du décor. source : où prendre la matière (défaut : partout) ; sauf : à ne pas copier."""
        m = dilate(_masque(masque), marge) > 0
        s = np.ones((HT, L), bool) if source is None else _masque(source) > 0
        if sauf is not None:
            s &= _masque(sauf) == 0
        self.decor = reboucher(self.decor, m, s, graine, echelles)

    def ciel(self, masque, interdit=None, marge=8, flou=46, graine=1):
        """Efface un objet posé sur un ciel (nébuleuse, étoiles) : la teinte est interpolée depuis le pourtour, le grain
        (étoiles, volutes) est recopié d'un autre endroit du ciel. Aucune silhouette ne reste. interdit : à ne pas copier."""
        trou = dilate(_masque(masque), marge); mauvais = trou.copy()
        if interdit is not None:
            mauvais |= _masque(interdit)
        rng = np.random.default_rng(graine); im = self.decor.astype(np.float32)
        def bas(valide, s):                                 # teinte lissée, calculée seulement sur les pixels valides
            v = (valide > 0).astype(np.float32); f = 4
            vi = cv2.resize(im * v[..., None], (L // f, HT // f), interpolation=cv2.INTER_AREA); pv = cv2.resize(v, (L // f, HT // f), interpolation=cv2.INTER_AREA)
            som = np.zeros_like(vi); tot = np.zeros_like(pv)
            for k, q in ((1, 1.0), (2.5, 0.05), (6, 0.002)):    # le voisinage proche prime, le lointain dépanne
                som += q * cv2.GaussianBlur(vi, (0, 0), s * k / f); tot += q * cv2.GaussianBlur(pv, (0, 0), s * k / f)
            return cv2.resize(som / np.maximum(tot, 1e-7)[..., None], (L, HT), interpolation=cv2.INTER_CUBIC)
        teinte = bas(255 - mauvais, flou); grain = im - teinte
        # par cases de 240 px : une petite case trouve bien plus facilement un bout de ciel ressemblant
        yy, xx = np.mgrid[0:HT, 0:L]; lab = np.where(trou > 0, yy // 240 * 6 + xx // 240 + 1, 0); nb = int(lab.max()) + 1
        pt = teinte[::8, ::8]; pm = mauvais[::8, ::8] > 0; somme = np.zeros_like(im); poids = np.full((HT, L, 1), 1e-4, np.float32)
        for i in range(1, nb):
            ys, xs = np.nonzero(lab[::8, ::8] == i)
            if not len(ys):
                continue
            mieux = None
            for _ in range(1500):
                dy, dx = int(rng.integers(-HT // 8, HT // 8)), int(rng.integers(-L // 8, L // 8))
                y, x = ys + dy, xs + dx; dans = (y >= 0) & (y < HT // 8) & (x >= 0) & (x < L // 8)
                y, x = np.clip(y, 0, HT // 8 - 1), np.clip(x, 0, L // 8 - 1)
                cout = 400 * np.mean(~dans | pm[y, x]) + np.abs(pt[y, x] - pt[ys, xs]).mean()
                if mieux is None or cout < mieux[0]:
                    mieux = (cout, dy * 8, dx * 8)
            M = np.float32([[1, 0, -mieux[2]], [0, 1, -mieux[1]]])
            g = cv2.warpAffine(np.where(mauvais[..., None] > 0, 0, grain), M, (L, HT), flags=cv2.INTER_NEAREST, borderMode=cv2.BORDER_REFLECT)
            a = cv2.GaussianBlur(np.where(lab == i, 1, 0).astype(np.float32), (0, 0), 12)[..., None]
            somme += g * a; poids += a                      # les cases voisines se fondent l'une dans l'autre
        bord = np.maximum(cv2.GaussianBlur(trou, (0, 0), 7).astype(np.float32) / 255, trou / 255)[..., None]
        self.decor = np.clip(self.decor * (1 - bord) + (teinte + somme / poids) * bord, 0, 255).astype(np.uint8)

    def symetrie(self, masque, centre, flou=10):
        """Complète une galaxie ou un disque à deux bras symétriques : la partie manquante est prise à l'opposé du centre."""
        M = np.float32([[-1, 0, 2 * centre[0]], [0, -1, 2 * centre[1]]])
        r = cv2.warpAffine(self.im, M, (L, HT), flags=cv2.INTER_NEAREST).astype(np.float32)
        a = cv2.GaussianBlur(_masque(masque), (0, 0), flou).astype(np.float32)[..., None] / 255
        self.decor = np.clip(np.maximum(self.decor, r * a), 0, 255).astype(np.uint8)

    def fin(self, points, seuil=62):
        """Pièces trop fines pour le détourage (mâts, antennes, cordages) : les pixels clairs à l'intérieur du tracé."""
        g = self.im.max(2); m = _masque(points) & np.where(g > seuil, 255, 0).astype(np.uint8)
        return cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))

    def tourne(self, masque, flou=14):
        """Partie du décor qui tourne autour d'un centre donné en jeu (tourbillon). Le reste ne bouge pas."""
        self.tourb = cv2.GaussianBlur(_masque(masque), (0, 0), flou)

    def copier(self, vers, decalage, flou=8, source=None):
        """Rebouche à la main : recopie dans `vers` la matière prise à (+dx, +dy)."""
        M = np.float32([[1, 0, -decalage[0]], [0, 1, -decalage[1]]])
        pris = cv2.warpAffine(self.decor if source is None else source, M, (L, HT), borderMode=cv2.BORDER_REFLECT)
        m = cv2.GaussianBlur(_masque(vers), (0, 0), flou).astype(np.float32)[..., None] / 255
        self.decor = (self.decor * (1 - m) + pris * m).astype(np.uint8)

    # — cartes (pilotées en jeu) —
    def zone(self, n, masque, flou=10, force=1.0):
        """Zone lumineuse n (1..15). Les zones ne doivent pas se chevaucher (la dernière gagne)."""
        m = cv2.GaussianBlur(_masque(masque), (0, 0), flou).astype(np.float32) / 255 * force
        k = m > self.zones[..., 1]
        self.zones[k] = np.dstack([np.full_like(m, n), m])[k]

    def coule(self, masque, direction, flou=16):
        """La matière du décor coule (dx, dy en px de travail par cycle, 64 au plus)."""
        m = cv2.GaussianBlur(_masque(masque), (0, 0), flou).astype(np.float32)[..., None] / 255
        self.flux = self.flux * (1 - m) + np.array(direction, np.float32) * m

    # — sorties —
    def sauver(self, qualite=86):
        d = os.path.join(RACINE, 'src', 'assets', 'anims', self.cle)
        os.makedirs(d, exist_ok=True)
        for f in os.listdir(d):
            os.remove(os.path.join(d, f))
        from PIL import Image
        Image.fromarray(self.decor).save(os.path.join(d, 'decor.webp'), quality=qualite, method=6)
        # tous les calques dans une seule image (rangement par étagères, du plus haut au plus bas)
        larg = 2048; X = Y = H = 0; place = {}
        for nom, px, *_ in sorted(self.calques, key=lambda q: -q[1].shape[0]):
            h, w = px.shape[:2]
            if X + w > larg:
                X = 0; Y += H + 2; H = 0
            place[nom] = (X, Y); X += w + 2; H = max(H, h)
        info = {'l': max([place[q[0]][0] + q[1].shape[1] for q in self.calques], default=1), 'h': Y + H or 1, 'calques': {}}
        atlas = np.zeros((info['h'], info['l'], 4), np.uint8)
        for nom, px, x, y, add in self.calques:
            h, w = px.shape[:2]; u, v = place[nom]
            if add:                                                # lumière : couleur pleine + alpha = intensité
                f = px.astype(np.float32); m = f.max(2); px = np.dstack([np.clip(f / np.maximum(m, 1)[..., None] * 255, 0, 255), m]).astype(np.uint8)
            atlas[v:v + h, u:u + w] = px
            info['calques'][nom] = {'x': round(x / U, 2), 'y': round(y / U, 2), 'u': u, 'v': v, 'l': w, 'h': h, **({'lum': 1} if add else {})}
        if self.calques:
            Image.fromarray(atlas).save(os.path.join(d, 'calques.webp'), quality=qualite, method=6, alpha_quality=95)
        if np.abs(self.flux).max() > 0 or self.zones[..., 1].max() > 0 or self.tourb.max() > 0:
            # en haut : coulée (R, V) et tourbillon (B) ; en bas : numéro de zone × 16 (R) et poids (V)
            t = (480, 360); f = cv2.resize(self.flux, t, interpolation=cv2.INTER_AREA); b = cv2.resize(self.tourb, t, interpolation=cv2.INTER_AREA)
            z = np.round(cv2.resize(self.zones[..., 0], t, interpolation=cv2.INTER_NEAREST)); w = cv2.resize(self.zones[..., 1], t, interpolation=cv2.INTER_AREA)
            z8 = np.where(z > 0, z * 16, cv2.dilate((z * 16).astype(np.uint8), np.ones((5, 5), np.uint8))); nul = np.zeros_like(w)
            haut = np.dstack([np.clip(f[..., 0] * 2 + 128, 0, 255), np.clip(f[..., 1] * 2 + 128, 0, 255), b]); basse = np.dstack([z8, np.clip(w * 255, 0, 255), nul])
            Image.fromarray(np.vstack([haut, basse]).astype(np.uint8)).save(os.path.join(d, 'cartes.png'), optimize=True)
        with open(os.path.join(d, 'calques.json'), 'w', encoding='utf-8') as f:
            json.dump(info, f, ensure_ascii=False, separators=(',', ':'))
        poids = sum(os.path.getsize(os.path.join(d, f)) for f in os.listdir(d))
        print(f'{self.cle} : {len(self.calques)} calques, {poids / 1024:.0f} Ko')

    def grille(self, fichier, cadre=(0, 0, L, HT), pas=None, image=None):
        x0, y0, x1, y1 = cadre
        im = (self.im if image is None else image)[y0:y1, x0:x1].copy()
        k = min(1500 / (x1 - x0), 1150 / (y1 - y0))
        im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_NEAREST if k > 1 else cv2.INTER_AREA)
        im = np.clip(im.astype(np.float32) * 1.25 + 14, 0, 255).astype(np.uint8)
        pas = pas or (20 if x1 - x0 < 300 else 50 if x1 - x0 < 800 else 100)
        for x in range((x0 // pas + 1) * pas, x1, pas):
            p = int((x - x0) * k); cv2.line(im, (p, 0), (p, im.shape[0]), (90, 255, 90), 1); cv2.putText(im, str(x), (p + 2, 12), 0, 0.42, (255, 255, 0), 1, cv2.LINE_AA)
        for y in range((y0 // pas + 1) * pas, y1, pas):
            p = int((y - y0) * k); cv2.line(im, (0, p), (im.shape[1], p), (90, 255, 90), 1); cv2.putText(im, str(y), (2, p - 3), 0, 0.42, (255, 255, 0), 1, cv2.LINE_AA)
        cv2.imwrite(fichier, cv2.cvtColor(im, cv2.COLOR_RGB2BGR))

    def planche(self, fichier):
        """Contrôle : le décor rebouché, puis tous les calques à leur place sur magenta."""
        f = np.zeros_like(self.im); f[:] = (200, 0, 200)
        for _, px, x, y, add in self.calques:
            h, w = px.shape[:2]
            if add:
                f[y:y + h, x:x + w] = np.clip(f[y:y + h, x:x + w].astype(np.int32) + px, 0, 255); continue
            a = px[..., 3:].astype(np.float32) / 255
            f[y:y + h, x:x + w] = (f[y:y + h, x:x + w] * (1 - a) + px[..., :3] * a).astype(np.uint8)
        v = np.vstack([self.decor, f])
        cv2.imwrite(fichier, cv2.cvtColor(cv2.resize(v, None, fx=0.8, fy=0.8, interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2BGR))


if __name__ == '__main__':
    # python scripts/anims/atelier.py <clé> <sortie.png> [x0 y0 x1 y1]   → vue quadrillée, pour relever des contours
    import sys
    a = Atelier(sys.argv[1]); c = tuple(int(v) for v in sys.argv[3:7])
    a.grille(sys.argv[2], c if len(c) == 4 else (0, 0, L, HT))
