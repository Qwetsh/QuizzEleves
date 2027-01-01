/* LA FEUILLE de l'objet choisi : nom, effets, enchantements, ensemble, gestes possibles. Tout le texte vient du jeu ou de m3dInventaire.js. */
import { RARITIES } from '../../../data/items';

const el = (n, c, t) => { const e = document.createElement(n); if (c) e.className = c; if (t != null) e.textContent = t; return e; };

/** Ce qu'on peut faire d'un objet : 'piece' (se porte) | 'grave' (parchemin à poser) | 'vierge' (parchemin à graver) | 'ingredient' | 'usage' */
export function sorte(c) {
  const o = c.item; if (o.slot !== 'consumable') return 'piece'; if (o.family === 'parchment') return o.blank ? 'vierge' : 'grave'; return o.family === 'ingredient' ? 'ingredient' : 'usage';
}

/** q = { i } poche ou { place } pièce portée ; g = les gestes d'inventaire.js */
export function ecrireFeuille(E, F, q, clavier, g) {
  const { T, jeu: J } = E; const c = J.lireCase(q.place ? `equip:${q.place}` : `bag:${q.i}`); const o = c.item; const s = sorte(c);
  const lu = el('div', 'texte'); const gestes = el('div', 'gestes'); F.replaceChildren(lu, gestes); F.scrollTop = 0;
  const bouton = (cle, f, sombre) => { const b = el('button', `bouton${sombre ? ' sombre' : ''}`, T(cle)); b.type = 'button'; b.onclick = f; gestes.append(b); return b; };
  const note = (t, k = '') => t && lu.append(el('p', `change ${k}`, t));

  const rang = el('p', 'rang'); rang.dataset.rarete = o.rarity; const genre = s === 'ingredient' ? 'm3d.inventaire.ingredient' : s === 'grave' || s === 'vierge' ? 'm3d.inventaire.parchemin' : `m3d.case.${o.slot}`;
  rang.append(el('b', '', RARITIES[o.rarity] ? T(`m3d.rarete.${o.rarity}`) : ''), ` · ${T(genre)}`); lu.append(el('h2', '', J.nomDe(o)), rang);
  if (J.inconnu(c)) lu.append(el('p', 'mystere', '???'), el('p', 'effet', T('m3d.inventaire.mystere')));
  else {
    const lignes = J.lignes(c); const mots = J.descDe(o); if (mots) lu.append(el('p', 'effet', mots));
    if (lignes.length) { const d = el('p', 'detail'); d.append(...lignes.map((l) => el('span', '', l))); lu.append(d); }
  }
  const L = J.gravures(c); if (L.length) { const d = el('p', 'detail grave'); d.append(el('b', '', `✦ ${T('m3d.inventaire.enchantement')}`), ...L.map((l) => el('span', '', l))); lu.append(d); }
  const e = J.ensemble(o); if (e) { const d = el('p', 'ensemble'); d.append(el('b', '', T('m3d.inventaire.ensemble', e)), ...e.paliers.map(([n, m]) => el('span', e.n >= n ? '' : 'eteint', `${T('m3d.inventaire.pieces', { n })} : ${m.join(', ')}`))); lu.append(d); }

  if (q.place) bouton('m3d.inventaire.retirer', g.retirer);
  else if (s === 'piece') { const v = J.lireCase(`equip:${o.slot}`); note(v?.item ? T('m3d.inventaire.remplace', { nom: J.nomDe(v.item) }) : T(`m3d.inventaire.manque.${o.slot}`)); bouton('m3d.inventaire.equiper', g.equiper); }
  else if (s === 'grave') {
    const P = J.portes.filter((p) => p.item); if (!P.length) note(T('m3d.inventaire.equipeDabord')); else { const r = J.refusEnchant(q.i, P[0].slot); if (r?.[0] === 'm3d.inventaire.enchanteur') note(T(...r)); else for (const p of P) bouton(`m3d.inventaire.sur.${p.slot}`, () => g.enchanter(p.slot)); }
  } else if (s === 'vierge') { if (J.grave) bouton('m3d.inventaire.graver', () => g.aller('scribe')); else note(T('m3d.inventaire.viergeSans')); }
  else { bouton('m3d.inventaire.utiliser', g.utiliser); if (s === 'ingredient' && J.distille) bouton('m3d.inventaire.distiller', () => g.aller('alchemy'), true); }
  bouton('m3d.inventaire.vendre', g.vendre, true).append(el('span', 'prix', c.prix)); if (clavier && !q.place) bouton('m3d.inventaire.deplacer', g.deplacer, true);
}
