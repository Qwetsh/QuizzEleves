/* LES FEUILLES DU MARCHAND : ce qu'on lit d'une marchandise choisie. Tout le texte vient du jeu ou de m3dBoutique.js. */
import { ITEMS } from '../../../data/items';
import { SETS } from '../../../data/sets';
import { POWERS, MAX_CHARGES } from '../../../data/powers';
import { describeEffect, itemEffectLines } from '../../../logic/effectText';
import { setTiers } from '../../../logic/itemEffects';

export const echappe = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bouton = (fait, mot, prix, { avant = null, sombre = false, eteint = false } = {}) => `<button type="button" class="bouton${sombre ? ' sombre' : ''}" data-fait="${fait}"${eteint ? ' disabled' : ''}>${echappe(mot)}${prix == null ? '' : ` <i class="prix">${avant == null ? '' : `<s>${avant}</s>`}${prix}</i>`}</button>`;

function ensemble(E, item) {
  const s = SETS[item.set]; if (!s) return ''; const { T, jeu: J } = E;
  const n = Object.values(J.team.equipment || {}).filter((p) => ITEMS[p?.key ?? p]?.set === item.set).length;
  const ligne = (q, L) => { const mots = (L || []).map((fx) => describeEffect(fx)).filter(Boolean); return mots.length ? `<span${n >= q ? '' : ' class="eteint"'}>${echappe(T('m3d.boutique.pieces', { n: q }))} : ${echappe(mots.join(', '))}</span>` : ''; };
  return `<p class="ensemble"><b>${echappe(T('m3d.boutique.ensemble', { nom: J.nomDe(s), n }))}</b>${setTiers(s).map((t) => ligne(t.n, t.effects)).join('')}</p>`;
}

// Beaucoup d'objets n'ont qu'un effet, déjà dit par leur description : on ne le répète pas.
const nu = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\bde un\b/g, 'd un').replace(/[^a-z0-9]+/g, '');

export function feuilleObjet(E, cle) {
  const { T, jeu: J } = E; const O = ITEMS[cle]; const prix = J.prixDe(O); const ou = J.ouVa(O); const equip = O.slot !== 'consumable';
  const lignes = itemEffectLines(O, { key: cle, knownIngredients: J.team.knownIngredients || [] }).filter((l, i, L) => L.length > 1 || nu(l) !== nu(J.descDe(O)));
  const note = ou === 'plein' ? `<p class="note alerte">${echappe(T('m3d.boutique.sacPlein'))}</p>` : equip ? `<p class="note">${echappe(T(ou === 'porte' ? 'm3d.boutique.porte' : 'm3d.boutique.versSac'))}</p>` : '';
  return `<h2>${echappe(J.nomDe(O))}</h2><p class="rang ${O.rarity}">${echappe(T(`m3d.rarete.${O.rarity}`))} · ${echappe(T(`m3d.case.${O.slot}`))}</p><p>${echappe(J.descDe(O))}</p>${lignes.length ? `<p class="detail">${lignes.map((l) => `<span>${echappe(l)}</span>`).join('')}</p>` : ''}${ensemble(E, O)}${note}${bouton('achat', T('m3d.boutique.acheter'), prix, { avant: prix < O.price ? O.price : null })}`;
}

export function feuillePouvoir(E, cle, teinte) {
  const { T, jeu: J } = E; const O = POWERS[cle]; const q = J.team.powers?.[cle]; const n = q?.level || 1; const max = J.niveauMax(cle); const cout = q ? J.coutNiveau(cle, n) : null; const charges = q?.charges || 0;
  const feux = `<span class="feux" style="--c:${teinte}">${Array.from({ length: MAX_CHARGES }, (_, i) => `<i${i < charges ? ' class="vif"' : ''}></i>`).join('')}</span>`;
  const niveau = (k, classe, mot) => `<p class="niveau${classe}"><b>${echappe(T(mot, { n: k }))}</b>${echappe(J.texteNiveau(cle, k))}</p>`;
  const suite = q && n < max ? niveau(n + 1, ' suivant', 'm3d.boutique.niveau') + (J.voieAu(cle, n + 1) ? `<p class="note">${echappe(T('m3d.boutique.voie', { n: n + 1 }))}</p>` : '') : '';
  return `<h2>${echappe(J.nomDe(O))}</h2><p>${echappe(J.descDe(O))}</p>${feux}${niveau(n, '', q && n >= max ? 'm3d.boutique.niveauMax' : 'm3d.boutique.niveau')}${suite}<div class="deux">${!q ? bouton('achat', T('m3d.boutique.debloquer'), O.price) : charges >= MAX_CHARGES ? bouton('achat', T('m3d.boutique.plein'), null, { eteint: true }) : bouton('achat', T('m3d.boutique.charge'), O.price)}${cout == null ? '' : bouton('monte', T('m3d.boutique.ameliorer'), cout, { sombre: true })}</div>`;
}

export function feuilleFace(E, f) {
  const { T, jeu: J } = E; const d = J.ficheFace(f);
  return `<h2>${echappe(J.nomFace(f))}</h2><p class="rang ${f.rarity}">${echappe(T(`m3d.rarete.${f.rarity || 'commun'}`))} · ${echappe(T('m3d.boutique.duDe', { n: f.slot || 1 }))}</p><p>${echappe(d.deplacement)}</p>${d.effets.map((e) => `<p class="niveau"><b>${echappe(e.name)}</b>${echappe(e.what)} ${echappe(e.when)}</p>`).join('')}${bouton('achat', T('m3d.boutique.acheter'), f.price || 0)}`;
}
