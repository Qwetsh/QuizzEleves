/* HÉROS (1,1 de haut), animés par un petit squelette : un seul maillage par matière. groupe.userData.marche = 1 → il marche.
   Bras et jambes plient au coude et au genou, l'écharpe flotte au vent. Le héros regarde vers +z. Un personnage = une fiche dans ./pions/. */
import { V3, NE, DIR, atelier, echarpe, osQueue } from './pions/communs.js';
import PREMIERS from './pions/premiers.js';
import AUTRES from './pions/liste.js';
const TROIS = ['aventuriere', 'aigle', 'extraterrestre'];
export const PERSONNAGES = [...TROIS, 'exploratrice'];
const REGLAGES = { aventuriere: {}, aigle: { cou: .108 }, extraterrestre: { col: .69 } };
export const FICHES = { ...Object.fromEntries(TROIS.map((n, i) => [n, { ...REGLAGES[n], graine: i + 3, rythme: i * 1.7, construire: PREMIERS[n] }])), ...AUTRES };
/* pion(personnage | fiche, couleur, { echarpe }) → { groupe, maj(t, dt), os, haut } ; echarpe = couleur de toute l'écharpe */
export function pion(personnage = 'aventuriere', couleur = '#46b8ff', { echarpe: teinte = null } = {}) {
  const F = personnage?.construire ? personnage : FICHES[personnage] || FICHES.aventuriere, A = atelier(F.graine ?? 3, { ...(F.queue ? osQueue(F.queue) : {}), ...F.os }), nq = F.queue ? F.queue.length - 1 : 0;
  F.construire(A, couleur); if (F.echarpe !== false) echarpe(A, couleur, F.col ?? .672, F.cou ?? .097, teinte);
  A.sur('racine', () => { A.k.eclat = 1.3; A.k.tore('lumineux', couleur, .285, .011, 0, .012, 0, { rx: Math.PI / 2, n: 44 }); });
  const { G, os } = A.monter(), d = F.rythme ?? (F.graine || 0) * 1.7, X = V3(DIR.z, 0, -DIR.x); G.userData.marche = 0; let m = 0, p = 0;
  const maj = (t, dt = 0) => {
    m += ((G.userData.marche ? 1 : 0) - m) * Math.min(1, dt * 7); p += dt * 9.5; const r = 1 - m, s = Math.sin(p), c = Math.cos(p), T = t * 2.5 + d, h = Math.sin(T), f = os.racine;
    /* attente : léger rebond élastique ; marche : le bassin monte et descend, buste penché */
    f.scale.set(1 - .012 * h * r, 1 + .02 * h * r, 1 - .012 * h * r); f.position.y = m * .035 * Math.abs(c); os.bassin.rotation.set(m * .07, m * .14 * s, 0); os.torse.rotation.set(m * .05 + r * .012 * h, -m * .26 * s + r * .035 * Math.sin(T * .37), 0); os.tete.rotation.set(-m * .08 + r * .025 * Math.sin(T - .7), m * .1 * s + r * .16 * Math.sin(t * .55 + d) * Math.abs(Math.sin(t * .23 + d)), r * .035 * Math.sin(T * .5));
    for (const [L, q] of [['G', 1], ['D', -1]]) { const S = s * q, C = c * q; os['jambe' + L].rotation.x = -m * .72 * S; os['pied' + L].rotation.x = m * (.12 + .85 * Math.max(0, C)); os['bras' + L].rotation.set(m * .78 * S + r * .05 * Math.sin(T - .5), 0, q * (r * (.05 + .035 * h) + m * .04)); os['main' + L].rotation.x = -m * .75 - r * (.12 + .05 * h); }
    os.meche.rotation.set(.1 * Math.sin(t * 2.3 + d) + m * (.35 + .16 * Math.sin(p * 2)), 0, .12 * Math.sin(t * 1.9 + d) + m * .15 * s);
    for (let i = 0; i < NE; i++) { const a = Math.sin(t * 5.2 - i * .95 + d) * (.1 + .035 * i), b = .16 * Math.sin(t * 3.4 - i * .8 + d) * (i ? .55 : .5) + (i ? -.035 : .05); os['e' + i].rotation.set(X.x * b, a + (i ? 0 : .5 * m), X.z * b); }
    for (let i = 0; i < nq; i++) os['q' + i].rotation.set(.05 * Math.sin(t * 1.7 - i * .6 + d) - m * .04, (.09 + .03 * i) * Math.sin(t * 2.1 - i * .7 + d) * (1 + .5 * m) + m * .1 * s, 0); // queue
    if (os.oreilleG) for (const [L, q] of [['G', 1], ['D', -1]]) { const v = Math.max(0, Math.sin(t * .9 + d + q)) ** 24; os['oreille' + L].rotation.set(.05 * Math.sin(T - .9) - m * (.28 + .1 * Math.sin(p * 2)), 0, -q * (.03 * h * r + .2 * v)); } // oreilles : elles tressaillent, et se couchent quand il court
    F.anime?.(os, t, dt, { m, p, d, s, c, r });
  }; maj(0); return { groupe: G, maj, os, haut: F.haut ?? 1.15 };
}
