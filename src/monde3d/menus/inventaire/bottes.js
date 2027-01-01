/* BOTTES PORTÉES : la paire du catalogue 3D (objets/familles/bottes.js), une botte sur chaque tibia du héros, ornée du côté extérieur.
   La tige suit le tibia (elle penche vers le genou), le pied reste à plat sur le sol. Les jambes du héros, et ses propres chaussures, rentrent dans la botte :
   chaque point qui dépasse de sa « gaine » (la botte pleine, prolongée vers le haut) y est poussé, et de moins en moins au-dessus du bord.
   enfiler(os, tibias, ajuster) → chausser(clé | null) : vrai si la paire est portée en volume ; faux sans modèle (l'inventaire pose alors la plaque).
   ajuster(f | null) : f(attribut de position au repos) → la même jambe, rentrée dans les bottes.
   paire(clé) → { G, D } : chaque botte { g : son groupe, M : sa pose au repos du grand corps } ; gaine(clé) → f (comme ajuster), pour le pion du plateau (pion-vetu.js). */
import { THREE } from '../../socle/index.js';
import { OBJETS as PAIRES, GABARITS as GABARITS_BOTTES } from '../../objets/familles/bottes.js';
import { deLaPlace } from '../../objets/sets.js';
import { pas01 } from './sculpture.js';

const L = .96, HAUT = .68;   // grossissement en travers ; hauteur de tige au plus (sous le genou, qui plie quand le héros saute)
/* Pose de chaque botte dans le grand corps, au repos : talon au sol en (x, z) ; a, b : la tige suit le tibia (décalage en x et en z par unité de hauteur) ; ry : pointe un peu ouverte. */
const POSE = { G: { x: .32, z: -.02, a: -.1, b: .13, ry: .38, cote: 1 }, D: { x: -.2, z: -.04, a: .015, b: .11, ry: -.2, cote: -1 } };
const GRAIN = 1.7; // maillage plus lâche que pour l'icône : la botte portée se voit de loin

const DES_SETS = deLaPlace('boots'), OBJETS = { ...PAIRES, ...DES_SETS.OBJETS }, GABARITS = { ...GABARITS_BOTTES, ...DES_SETS.GABARITS };
export const enVolume = k => !!OBJETS[k];

const modeles = new Map();
function modele(k) { // une fois par clé : les deux bottes, leur pose et leur gaine
  let m = modeles.get(k); if (m) return m; m = {};
  const d = OBJETS[k], r = d.reglages || {}, h = d.gabarit === 'sandale' ? 0 : r.hauteur ?? .92, sv = h ? Math.min(L, HAUT / h) : L;
  for (const [c, P] of Object.entries(POSE)) {
    const g = GABARITS[d.gabarit]({ ...r, seule: P.cote, grain: GRAIN, lueur: null }), { sdf, haut, marge } = g.userData.gaine;
    const M = new THREE.Matrix4().makeTranslation(P.x, 0, P.z).multiply(new THREE.Matrix4().set(1, P.a, 0, 0, 0, 1, 0, 0, 0, P.b, 1, 0, 0, 0, 0, 1))
      .multiply(new THREE.Matrix4().makeRotationY(P.ry)).multiply(new THREE.Matrix4().makeScale(L, sv, L)).multiply(new THREE.Matrix4().makeTranslation(0, 0, .05));
    g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = o.name !== 'lumineux' && o.name !== 'spectre'; });
    m[c] = { g, M, inv: M.clone().invert(), sdf, haut, marge };
  }
  modeles.set(k, m); return m;
}

export const paire = k => OBJETS[k] ? modele(k) : null, gaine = k => OBJETS[k] ? attr => rentrer(attr, modele(k)) : null;

/* Rentre dans les bottes les points d'une jambe (position au repos) : le point qui sort de la gaine glisse le long de sa pente jusqu'à marge sous la surface. */
const v = new THREE.Vector3();
function rentrer(attr, m) {
  const q = attr.clone(), e = .003;
  for (let i = 0; i < attr.count; i++) {
    v.fromBufferAttribute(attr, i); if (v.y > 1.1) continue;
    const c = v.x > .06 ? m.G : m.D; v.applyMatrix4(c.inv);
    const t = 1 - pas01(c.haut, c.haut + .16, v.y); if (t <= 0) continue;
    const f = c.sdf, x0 = v.x, y0 = v.y, z0 = v.z; let d = f(v.x, v.y, v.z); if (d <= -c.marge) continue;
    for (let n = 0; n < 4 && d > -c.marge; n++) {
      const gx = f(v.x + e, v.y, v.z) - f(v.x - e, v.y, v.z), gy = f(v.x, v.y + e, v.z) - f(v.x, v.y - e, v.z), gz = f(v.x, v.y, v.z + e) - f(v.x, v.y, v.z - e), s = (d + c.marge) / (Math.hypot(gx, gy, gz) || 1);
      v.x -= gx * s; v.y -= gy * s; v.z -= gz * s; d = f(v.x, v.y, v.z);
    }
    v.set(x0 + (v.x - x0) * t, y0 + (v.y - y0) * t, z0 + (v.z - z0) * t).applyMatrix4(c.M); q.setXYZ(i, v.x, v.y, v.z);
  }
  return q;
}

/* os : les os du héros ; tibias : { G, D } position au repos des os tibiaG et tibiaD (repère du grand corps). */
export function enfiler(os, tibias, ajuster) {
  const portes = {}, faites = new WeakMap(); let vue = null;
  return function chausser(k) {
    k = k && OBJETS[k] ? k : null; if (k === vue) return !!k; vue = k;
    for (const o of Object.values(portes)) o.removeFromParent();
    if (!k) { ajuster(null); return false; }
    const m = modele(k);
    for (const c of ['G', 'D']) {
      const o = portes[c + k] ||= (() => { const t = tibias[c], g = new THREE.Group(); g.matrixAutoUpdate = false; g.matrix.makeTranslation(-t[0], -t[1], -t[2]).multiply(m[c].M); g.add(m[c].g.clone()); return g; })();
      os['tibia' + c].add(o);
    }
    ajuster(attr => { let f = faites.get(attr); if (!f) faites.set(attr, f = {}); return f[k] ||= rentrer(attr, m); });
    return true;
  };
}
