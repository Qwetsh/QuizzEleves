// Scènes PEINTES : la peinture d'origine de l'événement, découpée en calques (scripts/anims/atelier.py), remise en mouvement.
//
//   import decor from '../../../assets/anims/oubli/decor.webp';   // + calques.webp, cartes.png, calques.json
//   const P = creerPeinture('oubli', { decor, calques, cartes, plan });
//   export default { peinte: true, charger: P.charger, pose: 2, dessine(c, t) { P.decor(c, t, {…}); P.pose(c, 'vaisseau', {…}); } };
//
// Trois couches, toujours dans cet ordre : P.decor (matière animée), P.pose (calques), puis grain(c, …) pour les effets
// lumineux, dessinés à la taille de pixel de la peinture. Le moteur ajoute ensuite le halo de lumière et la vitre.
import { W, H } from './kit.js';
import { peindreDecor, prechauffer, preparerDecor } from './matiere.js';

const PX = 2.25; // pixels de calque par unité de scène

const charge = (url) => new Promise((ok, non) => {
  const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i)); i.onerror = () => non(new Error(`image ${url}`)); i.src = url;
});
const toile = (l, h) => { const k = document.createElement('canvas'); k.width = l; k.height = h; return k; };

export function creerPeinture(cle, { decor, calques, cartes, plan }) {
  // hors navigateur (tests), des images factices : le dessin se vérifie quand même de bout en bout
  const sans = typeof Image === 'undefined' || typeof document === 'undefined';
  let im = sans ? { decor: {}, calques: {}, cartes: null } : null; let attente = null;
  const reflets = new Map();

  // le calque éclairé par une lumière de couleur : ses reliefs restent lisibles (éclair qui frappe un vaisseau, rougeoiement…)
  function eclaire(nom, couleur) {
    const id = `${nom}|${couleur}`; let s = reflets.get(id);
    if (!s) {
      if (reflets.size > 40) reflets.clear();
      const k = plan.calques[nom]; s = toile(k.l, k.h); const x = s.getContext('2d');
      x.drawImage(im.calques, k.u, k.v, k.l, k.h, 0, 0, k.l, k.h); 
      x.globalCompositeOperation = 'lighter'; x.drawImage(s, 0, 0); x.fillStyle = 'rgba(70,70,70,1)'; x.fillRect(0, 0, k.l, k.h); x.globalCompositeOperation = 'multiply'; x.fillStyle = couleur; x.fillRect(0, 0, k.l, k.h);
      x.globalCompositeOperation = 'destination-in'; x.drawImage(im.calques, k.u, k.v, k.l, k.h, 0, 0, k.l, k.h);
      reflets.set(id, s);
    }
    return s;
  }

  return {
    plan,
    charger() {
      if (!attente) {
        attente = sans ? Promise.resolve() : Promise.all([charge(decor), calques ? charge(calques) : null, cartes ? charge(cartes) : null, prechauffer()]).then(([a, b, d]) => { im = { decor: a, calques: b, cartes: d }; preparerDecor(cle, a, d); });
        attente.catch(() => { attente = null; });
      }
      return attente;
    },
    /** Centre d'un calque à sa place d'origine (unités de scène). */
    centre(nom) { const k = plan.calques[nom]; return [k.x + k.l / PX / 2, k.y + k.h / PX / 2]; },

    /** Le décor, animé. o : { zoom, dx, dy, vie, lumiere, teinte [r,v,b], zones {n: gain | [r,v,b]}, coulee, ondes [[x,y,rayon,force]],
     *  frissons {n: amplitude en unités} (la zone n ondule : tissu, flamme, eau, hologramme ; 0.5 à 2),
     *  tourbillon {x, y, r, angle, aspire, periode, aplat = hauteur/largeur du disque vu de biais, incl = inclinaison, rigide} }. */
    decor(c, t, o = {}) {
      if (!im) return;
      const g = sans ? null : peindreDecor(cle, im.decor, im.cartes, t, o);
      if (g) { c.drawImage(g, 0, 0, W, H); return; }
      const z = o.zoom || 1; c.drawImage(im.decor, W / 2 - (W / 2 + (o.dx || 0)) * z, H / 2 - (H / 2 + (o.dy || 0)) * z, W * z, H * z);
    },

    /** Un calque. Par défaut à sa place d'origine ; o : { dx, dy = décalage, s = taille, sx, sy, ang, a = opacité,
     *  px, py = pivot, à sa place d'origine (défaut : le centre du calque), x, y = où amener ce pivot, reflet = [couleur, force], etire = [angle, facteur] }. */
    pose(c, nom, o = {}) {
      const k = plan.calques[nom]; const a = o.a ?? 1; if (!im || !k || a <= 0) return;
      const l = k.l / PX; const h = k.h / PX; const cx = k.x + l / 2; const cy = k.y + h / 2; const px = o.px ?? cx; const py = o.py ?? cy; const s = o.s ?? 1;
      if (s <= 0.002) return;
      c.save();
      c.translate((o.x ?? px) + (o.dx || 0), (o.y ?? py) + (o.dy || 0));
      if (o.etire) { c.rotate(o.etire[0]); c.scale(o.etire[1], 1 / Math.sqrt(o.etire[1])); c.rotate(-o.etire[0]); }
      if (o.ang) c.rotate(o.ang);
      c.scale(s * (o.sx ?? 1), s * (o.sy ?? 1)); c.globalAlpha *= Math.min(1, a);
      if (k.lum) c.globalCompositeOperation = 'lighter';
      c.drawImage(im.calques, k.u, k.v, k.l, k.h, k.x - px, k.y - py, l, h);
      if (a > 1 && k.lum) { c.globalAlpha = Math.min(1, a - 1); c.drawImage(im.calques, k.u, k.v, k.l, k.h, k.x - px, k.y - py, l, h); }
      if (o.reflet && o.reflet[1] > 0.01 && !sans) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, o.reflet[1]) * Math.min(1, a); c.drawImage(eclaire(nom, o.reflet[0]), k.x - px, k.y - py, l, h); }
      c.restore();
    },
  };
}

/** Applique aux calques le même cadrage que P.decor (cam = { zoom, dx, dy }) ; profondeur > 1 : plus près, bouge davantage. */
export function cadrer(c, cam, profondeur = 1) {
  const z = 1 + ((cam.zoom || 1) - 1) * profondeur;
  c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2 - (cam.dx || 0) * profondeur, -H / 2 - (cam.dy || 0) * profondeur);
}

/* ───────────── Effets au grain de la peinture ───────────── */
let g = null;
/** Dessine des effets lumineux au grain de la peinture (pixels d'environ 2 unités), ajoutés par-dessus. mode : 'lighter' (défaut)
 *  ou 'source-over' pour de la matière opaque (fumée, éclats). */
export function grain(c, dessin, mode = 'lighter') {
  if (typeof document === 'undefined') { dessin(c); return; }
  if (!g) { const k = toile(W / 2, H / 2); g = { k, x: k.getContext('2d') }; }
  const { k, x } = g; if (!x) return;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, k.width, k.height);
  x.setTransform(0.5, 0, 0, 0.5, 0, 0); x.save(); dessin(x); x.restore();
  c.save(); c.imageSmoothingEnabled = false; c.globalCompositeOperation = mode; c.drawImage(k, 0, 0, W, H); c.restore();
}
/** Un pixel de lumière (à appeler dans grain). */
export const pixel = (x, px, py, couleur, n = 1) => { x.fillStyle = couleur; x.fillRect(Math.round(px / 2) * 2, Math.round(py / 2) * 2, n * 2, n * 2); };

/* ───────────── Halo de lumière ───────────── */
let b = null;
/** Les parties lumineuses débordent sur leur voisinage, comme dans un objectif. À appeler sur l'image finie. */
export function rayonnement(c, force = 0.5) {
  if (force <= 0 || typeof document === 'undefined' || !c.canvas?.width) return;
  if (!b) { b = [[256, 192], [128, 96], [64, 48], [32, 24]].map(([l, h]) => { const k = toile(l, h); return { k, x: k.getContext('2d'), l, h }; }); for (const q of b) { q.x.imageSmoothingEnabled = true; q.x.imageSmoothingQuality = 'high'; } }
  const [n0, n1, n2, n3] = b; const m = c.getTransform?.(); if (!m || !n0.x) return;
  n0.x.globalCompositeOperation = 'source-over'; n0.x.fillStyle = '#000'; n0.x.fillRect(0, 0, n0.l, n0.h);
  n0.x.drawImage(c.canvas, m.e, m.f, W * m.a, H * m.d, 0, 0, n0.l, n0.h);
  // l'image multipliée par elle-même deux fois : seules les vraies lumières restent
  n0.x.globalCompositeOperation = 'multiply'; n0.x.drawImage(n0.k, 0, 0); n0.x.drawImage(n0.k, 0, 0);
  let av = n0; for (const q of [n1, n2, n3]) { q.x.globalCompositeOperation = 'copy'; q.x.drawImage(av.k, 0, 0, q.l, q.h); av = q; }
  for (const [vers, de] of [[n2, n3], [n1, n2], [n0, n1]]) { vers.x.globalCompositeOperation = 'lighter'; vers.x.globalAlpha = 0.8; vers.x.drawImage(de.k, 0, 0, vers.l, vers.h); vers.x.globalAlpha = 1; }
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, force); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(n0.k, 0, 0, W, H); c.restore();
}
