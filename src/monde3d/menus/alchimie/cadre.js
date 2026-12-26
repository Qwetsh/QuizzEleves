/* LE CADRE DU LABORATOIRE : où placer la caméra selon la forme de l'écran, passer d'un point de l'écran à la scène, et la bulle d'explication. */
import { THREE, borne } from '../../socle/index.js';
import { V3 } from '../commun/objets.js';

const T20 = Math.tan(20 * Math.PI / 180), EL = 23, C = Math.cos(EL * Math.PI / 180), Z = Math.sin(EL * Math.PI / 180);
/* Le théâtre recule de lui-même quand l'écran est étroit : on lui rend une distance déjà corrigée. */
const recul = (E) => Math.max(1, 1.6 / (E.l / E.h));
/** Vue de départ. rangs : nombre de marches de l'établi (deux au moins sur un écran en hauteur) ; large : demi-largeur à montrer. */
export function vueDe(E, rangs, large = 2.35) {
  const a = E.l / E.h; if (!E.haute) { const d = Math.min(1.111, Math.max(1, 1.777 / a)); return rangs > 1 ? { cible: [0, 1.34, 0], dist: 10.5 * d, az: 0, el: EL, fov: 40 } : { cible: [0, 1.95, 0], dist: 8.6 * d, az: 0, el: EL, fov: 40 }; }
  // en hauteur : du mot sur la poutre (sous l'enseigne de sortie) au nom du dernier rang, et toute la largeur de l'établi avec son levier
  const n = Math.max(2, rangs), bas = [1 - (n - 1) * 1.02, 3.45 + (n - 1) * .8], haut = [6.12, .9], cime = 1 - 236 / E.h; let d = large / (T20 * a) + 2.4, c = 2;
  const vu = ([y, z]) => ((y - c) * C - z * Z) / ((d - (y - c) * Z - z * C) * T20); // hauteur à l'écran, de -1 (bas) à 1 (haut)
  for (let i = 0; i < 60; i++) { let u = -2, v = 6; for (let j = 0; j < 24; j++) { c = (u + v) / 2; if (vu(bas) < -.93) v = c; else u = c; } if (vu(haut) <= cime) break; d += .25; }
  return { cible: [0, c, 0], dist: d / recul(E), az: 0, el: EL, fov: 40 };
}

/** Place un objet là où l'on veut à l'écran, pour la caméra au repos d'une vue : r.point(x, y en pixels du cadre, distance), r.px(distance) = taille d'un pixel. */
export function repere(E, vue) {
  const c = new THREE.PerspectiveCamera(vue.fov, E.l / E.h, .1, 400), a = vue.az * Math.PI / 180, h = vue.el * Math.PI / 180, d = vue.dist * recul(E), o = V3(...vue.cible); c.position.set(o.x + Math.sin(a) * Math.cos(h) * d, o.y + Math.sin(h) * d, o.z + Math.cos(a) * Math.cos(h) * d); c.lookAt(o); c.updateMatrixWorld();
  const T = Math.tan(vue.fov * Math.PI / 360), av = V3(0, 0, -1).applyQuaternion(c.quaternion), dr = V3(1, 0, 0).applyQuaternion(c.quaternion), ha = V3(0, 1, 0).applyQuaternion(c.quaternion), px = q => 2 * T * q / E.h;
  return { camera: c, d, px, point: (x, y, q = d) => c.position.clone().addScaledVector(av, q).addScaledVector(dr, (x - E.l / 2) * px(q)).addScaledVector(ha, (E.h / 2 - y) * px(q)) };
}

/** Bulle d'explication posée au-dessus d'un objet, gardée dans l'écran. montrer(objet, titre, lignes, hauteur) : une ligne peut être [fort, texte]. */
export function bulle(E) {
  const point = V3(), el = document.createElement('div'), corps = document.createElement('div'); el.className = 'bulle'; corps.className = 'corps'; el.append(corps); el.hidden = true; el.setAttribute('aria-hidden', 'true'); E.ancre(point, el); let de = null, haut = 0;
  const poser = () => { if (de) { de.getWorldPosition(point); point.y += haut * de.scale.y; } };
  return {
    montrer(o, titre, lignes, h) {
      de = o; haut = h; const t = document.createElement('b'); t.textContent = titre; corps.replaceChildren(t, ...lignes.map(l => { const q = document.createElement('p'); if (Array.isArray(l)) { const f = document.createElement('strong'); f.textContent = l[0]; q.append(f, ` ${l[1]}`); } else q.textContent = l[0].toUpperCase() + l.slice(1); return q; }));
      poser(); el.hidden = false; const p = point.clone().project(E.camera), x = (p.x * .5 + .5) * E.l, y = (.5 - p.y * .5) * E.h, l = corps.offsetWidth / 2 + 10; corps.style.setProperty('--dx', `${borne(x, l, E.l - l) - x}px`); corps.style.setProperty('--dy', `${Math.max(0, corps.offsetHeight + 24 - y)}px`);
    },
    cacher(o) { if (o && o !== de) return; de = null; el.hidden = true; }, maj: poser,
  };
}
