/* LES PAPIERS DU TROC : ce qu'on lit (une lettre ouverte, l'offre en cours d'écriture, la bulle d'un objet). Du HTML posé sur la scène. */
import { ITEMS } from '../../../data/items';
import { locDesc, locName } from '../../../i18n/content';
import { PACT_DEFAULT_TURNS } from '../../../logic/pacts';
import { cellKey } from '../../../store/itemHandlers';
import { characterById } from '../../../data/characters';
import { portrait } from '../../hud/images';
import { echappe } from '../boutique/feuilles.js';

export { echappe };
const rarete = (cle) => ({ rare: 'rare', legendaire: 'legendaire' }[ITEMS[cle]?.rarity] || 'commun');
export const nomObjet = (cle) => locName(ITEMS[cle]) || cle || '?';
export const duree = (T, n) => (n === 1 ? T('m3d.troc.tour') : T('m3d.troc.tours', { n }));
const pieces = (T, n) => (n === 1 ? T('m3d.troc.piece') : T('m3d.troc.pieces', { n }));

/** Portrait rond d'une équipe, écharpe à sa couleur. */
export function bobine(team) {
  const p = portrait(team?.character); const c = characterById(team?.character); const corps = p?.corps || c?.body; const e = p?.echarpe || c?.scarf; const coul = echappe(team?.color || '#b08a4a');
  return `<span class="bobine" style="--c:${coul}">${corps ? `<img src="${echappe(corps)}" alt="" draggable="false">${e ? `<i style="--e:url('${echappe(e)}')"></i>` : ''}` : `<b>${echappe(team?.emoji || '?')}</b>`}</span>`;
}

/** Contenu d'un côté d'offre, en lignes : { signe | cle, mot, rarete }. `source` : l'équipe qui possède ces objets. */
export function contenu({ T, jeu: J }, spec = {}, source) {
  const L = []; const s = spec || {};
  if (s.gold) L.push({ signe: 'or', mot: pieces(T, s.gold) });
  for (const k of s.bag || []) L.push({ cle: k, mot: nomObjet(k) });
  for (const slot of s.equip || []) { const k = cellKey(source?.equipment?.[slot]); const c = T(`m3d.case.${slot}`); L.push(k ? { cle: k, mot: T('m3d.troc.porte', { nom: nomObjet(k), case: c }) } : { signe: 'vide', mot: c }); }
  if (s.pact) L.push({ signe: 'paix', mot: T('m3d.troc.paix', { duree: duree(T, s.pact.turns ?? PACT_DEFAULT_TURNS) }) });
  if (s.forge) L.push({ signe: 'forge', mot: T('m3d.troc.forge') }); // posés depuis un téléphone
  if (s.coalition) L.push({ signe: 'epees', mot: T('m3d.troc.coalition', { nom: J.teams[s.coalition.against]?.name || '?', duree: duree(T, s.coalition.turns ?? PACT_DEFAULT_TURNS) }) });
  return L;
}
const vignette = (E, q) => { if (q.signe) return `<span class="case signe" data-signe="${q.signe}"></span>`; const v = E.visuel(q.cle); return `<span class="case" data-rarete="${rarete(q.cle)}">${v.url ? `<img src="${echappe(v.url)}" alt="" draggable="false">` : `<b>${echappe(v.signe)}</b>`}</span>`; };
const colonne = (E, titre, L, sens) => `<section class="cote ${sens}"><h3>${echappe(titre)}</h3>${L.length ? `<ul>${L.map((q) => `<li>${vignette(E, q)}<span>${echappe(q.mot)}</span></li>`).join('')}</ul>` : `<p class="rien">${echappe(E.T('m3d.troc.rien'))}</p>`}</section>`;

export function feuilleLettre(E, tr, recue, n, total) {
  const { T, jeu: J } = E; const autre = J.teams[recue ? tr.from_idx : tr.to_idx]; const nom = autre?.name || '?';
  const bouton = (fait, mot, sombre) => `<button type="button" class="bouton${sombre ? ' sombre' : ''}" data-fait="${fait}">${echappe(mot)}</button>`; const donne = contenu(E, tr.give, J.teams[tr.from_idx]); const veut = contenu(E, tr.want, J.teams[tr.to_idx]);
  return `<header>${bobine(autre)}<h2>${echappe(T(recue ? 'm3d.troc.offreDe' : 'm3d.troc.offreA', { nom }))}</h2></header>
<div class="cotes">${recue ? colonne(E, T('m3d.troc.tuRecois'), donne, 'plus') + colonne(E, T('m3d.troc.tuDonnes'), veut, 'moins') : colonne(E, T('m3d.troc.tuDonnes'), donne, 'moins') + colonne(E, T('m3d.troc.tuDemandes'), veut, 'plus')}</div>
<footer>${recue ? bouton('declined', T('mobile.decline'), true) + bouton('accepted', T('mobile.accept')) : bouton('cancelled', T('m3d.troc.annuler'), true)}</footer>
${total > 1 ? `<nav><button type="button" class="fleche" data-fait="avant" aria-label="${echappe(T('m3d.troc.lettresAvant'))}"></button><span>${echappe(T('m3d.troc.rang', { n, total }))}</span><button type="button" class="fleche droite" data-fait="apres" aria-label="${echappe(T('m3d.troc.lettresApres'))}"></button></nav>` : ''}
<button type="button" class="clore" data-fait="fermer" aria-label="${echappe(T('m3d.troc.fermer'))}"></button>`;
}

/** L'offre qui s'écrit au bas du comptoir. */
export function feuilleOffre(E, donne, veut) {
  const { T, jeu: J } = E; const cote = (titre, L) => `<p><b>${echappe(titre)}</b><span>${L.length ? echappe(L.map((q) => q.mot).join(' · ')) : `<em>${echappe(T('m3d.troc.rien'))}</em>`}</span></p>`;
  return `<h2>${echappe(T('m3d.troc.offrePour', { nom: J.teams[J.target]?.name || '?' }))}</h2>${donne.length || veut.length ? `<div class="lignes" tabindex="-1">${cote(T('m3d.troc.jeDonne'), donne)}${cote(T('m3d.troc.jeDemande'), veut)}</div>` : `<p class="lignes vide">${echappe(T('m3d.troc.vide'))}</p>`}`;
}
export const bulleObjet = (E, q) => `<b>${echappe(nomObjet(q.cle))}${q.n > 1 ? ` ×${q.n}` : ''}</b><i data-rarete="${rarete(q.cle)}">${echappe(E.T(`m3d.rarete.${rarete(q.cle)}`))}${q.slot ? ` · ${echappe(E.T(`m3d.case.${q.slot}`))}` : ''}</i><span>${echappe(locDesc(ITEMS[q.cle]))}</span>`;
export { rarete };
