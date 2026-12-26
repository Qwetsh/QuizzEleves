// Logique de l'atelier d'alchimie, commune aux deux habillages (fenêtre classique et
// laboratoire du Monde 3D).
//  - useAlchimie : la porte — quelle équipe, ouvert ou fermé, par où part la distillation.
//  - useMarmite  : le mélange et le grimoire, pour le laboratoire 3D. La fenêtre classique
//    ne s'en sert pas : elle affiche AlchemyView (partagée avec le téléphone), qui tient
//    déjà son propre mélange. Toute règle changée là-bas est à reporter ici.
import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { ITEMS } from '../../data/items';
import { RECIPES, matchRecipe } from '../../data/recipes';
import { cellKey, cellN, mkCell, normalizeBag, placeItem } from '../../store/itemHandlers';
import { itemEffectLines } from '../../logic/effectText';
import { locDesc } from '../../i18n/content';

export const PLACES = 3; // ingrédients par mélange

// === Règles pures ============================================================

// Cases du sac qui portent un ingrédient : { pos, cle, n } (pos = case du sac).
export function ingredientsDuSac(team) {
  return (team?.bag || []).map((c, pos) => ({ pos, cle: cellKey(c), n: cellN(c) })).filter((x) => ITEMS[x.cle]?.family === 'ingredient');
}

// Une case DISTINCTE du sac par clé, dans l'ordre du sac (comme craftPotionFor).
// Renvoie { places: [{ pos, cle }], manque: [clés introuvables] }.
export function placesPour(team, cles) {
  const libres = ingredientsDuSac(team); const places = []; const manque = [];
  for (const cle of cles) {
    const i = libres.findIndex((x) => x.cle === cle);
    if (i < 0) { manque.push(cle); continue; }
    places.push({ pos: libres[i].pos, cle }); libres.splice(i, 1);
  }
  return { places, manque };
}

// Issue d'une distillation SANS la faire, avec les règles de craftPotion :
// { ok, raison, recette, potion, neuve, consomme }. `raison` : 'ingredients' |
// 'aucune-recette' | 'sac-plein'. `consomme` : les ingrédients sont-ils perdus ?
// (oui aussi quand aucune recette ne correspond, non quand le sac est plein).
export function prevoirDistillation(team, cles) {
  const issue = (ok, raison, recette = null, neuve = false) => ({ ok, raison, recette, potion: recette?.potion || null, neuve, consomme: ok || raison === 'aucune-recette' });
  const { places } = placesPour(team, cles);
  if (cles.length !== PLACES || places.length !== PLACES) return issue(false, 'ingredients');
  const recette = matchRecipe(cles);
  if (!recette || !ITEMS[recette.potion]) return issue(false, 'aucune-recette');
  const bag = normalizeBag(team.bag);
  for (const { pos } of places) { const n = cellN(bag[pos]); bag[pos] = n > 1 ? mkCell(cellKey(bag[pos]), n - 1) : null; }
  if (placeItem({ ...team, bag }, recette.potion).outcome === 'refunded') return issue(false, 'sac-plein', recette);
  return issue(true, null, recette, !(team.knownRecipes || []).includes(recette.id));
}

// Le résultat rendu par le store fait foi quand il existe (tableau hors ligne) ; en ligne
// le geste part par le réseau sans réponse, on garde la prévision.
const RAISONS = { 'sac plein': 'sac-plein', 'aucune recette': 'aucune-recette', 'métier': 'metier' };
export function issueReelle(prevue, reel) {
  if (!reel) return prevue;
  if (reel.ok) return { ...prevue, ok: true, raison: null, potion: reel.potion, neuve: !!reel.discovered, consomme: true };
  const raison = RAISONS[reel.reason] || 'ingredients';
  return { ...prevue, ok: false, raison, neuve: false, consomme: raison === 'aucune-recette' };
}

// Recettes du grimoire, dans l'ordre où l'équipe les a découvertes (la dernière est la
// plus récente). Les recettes ou potions retirées du catalogue sont ignorées.
export function recettesConnues(team) {
  const parId = new Map(RECIPES.map((r) => [r.id, r]));
  return (team?.knownRecipes || []).map((id) => parId.get(id)).filter((r) => r && ITEMS[r.potion]);
}

// Filtre du grimoire par ingrédients : 'and' = tous, 'or' = au moins un.
export function filtrerRecettes(recettes, filtres, mode = 'and') {
  if (!filtres.length) return recettes;
  return recettes.filter((r) => (mode === 'and' ? filtres.every((f) => r.ingredients.includes(f)) : filtres.some((f) => r.ingredients.includes(f))));
}

// Effet d'un ingrédient bu seul : caché (« effet inconnu ») tant que l'équipe ne l'a pas goûté.
export function essence(team, cle) {
  const knownIngredients = team?.knownIngredients || [];
  return { connue: knownIngredients.includes(cle), lignes: itemEffectLines(ITEMS[cle], { key: cle, knownIngredients }) };
}

// Effet d'une potion, en lignes ; à défaut, sa description.
export function effetPotion(cle) {
  const item = ITEMS[cle]; if (!item) return [];
  const lignes = itemEffectLines(item);
  return lignes.length ? lignes : [locDesc(item)].filter(Boolean);
}

// === La porte ================================================================

// `dock` (jeu en ligne) : atelier PRIVÉ de MON équipe, distillation via l'intent
// `craft` (dock.dispatch) — mêmes gardes que le téléphone.
export function useAlchimie({ dock = null } = {}) {
  const showAlchemy = useGameStore((s) => s.showAlchemy);
  const closeAlchemy = useGameStore((s) => s.closeAlchemy);
  const teams = useGameStore((s) => s.teams);
  const currentTeam = useGameStore((s) => s.currentTeam);
  const en = useGameStore((s) => s.englishMode);
  const craftPotionFor = useGameStore((s) => s.craftPotionFor);

  const show = dock ? dock.open : showAlchemy;
  const close = dock ? dock.onClose : closeAlchemy;
  const teamIdx = dock ? dock.teamIdx : currentTeam;
  // On envoie des CLÉS, jamais des cases : le store retrouve les cases lui-même.
  const onCraft = dock
    ? (keys) => dock.dispatch('craft', { keys })
    : (keys) => craftPotionFor(currentTeam, keys);

  return { show, close, teamIdx, team: teams[teamIdx], en, onCraft, enLigne: !!dock };
}

// === Le mélange et le grimoire (laboratoire 3D) ==============================

const VIDE = { places: [null, null, null], phase: 'choix', issue: null, cles: [], avant: null };
// Quantité de chaque ingrédient du mélange. Réussie ou ratée, une distillation les consomme :
// c'est à cela que l'on voit, en ligne, que l'hôte l'a bien faite.
const reste = (team, cles) => cles.map((cle) => ingredientsDuSac(team).reduce((s, x) => s + (x.cle === cle ? x.n : 0), 0));

// `atelier` = ce que renvoie useAlchimie. Aucune horloge ici : c'est la scène qui décide
// quand le résultat se montre (reveler) et quand on revient au mélange (ranger).
export function useMarmite(atelier) {
  const { show, teamIdx, team, onCraft, enLigne } = atelier;
  const [etat, setEtat] = useState(VIDE);
  const [filtres, setFiltres] = useState([]);
  const [modeFiltre, setModeFiltre] = useState('and');
  // La scène enchaîne ses gestes sans attendre un rendu : elle lit toujours le dernier état.
  const vif = useRef(null); vif.current = { etat: vif.current?.etat || VIDE, team, onCraft, enLigne };
  const poser = (e) => { vif.current.etat = e; setEtat(e); };

  // Autre équipe, ouverture ou fermeture : on repart d'une marmite vide.
  useEffect(() => { poser(VIDE); setFiltres([]); setModeFiltre('and'); }, [show, teamIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  // Le sac peut changer pendant qu'on choisit (vol, troc) : une place dont la case ne porte
  // plus le même ingrédient se vide d'elle-même.
  const tenues = (e, t) => (e.phase === 'choix' ? e.places.map((p) => (p && cellKey(t?.bag?.[p.pos]) === p.cle ? p : null)) : e.places);

  // … et pour de bon : l'ingrédient ne doit pas y revenir tout seul si le sac le retrouve.
  useEffect(() => {
    const e = vif.current.etat; const places = tenues(e, team);
    if (e.phase === 'choix' && places.some((p, i) => p !== e.places[i])) poser({ ...e, places });
  }, [team?.bag]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pourquoi cette case ne peut pas entrer dans la marmite : null si elle le peut.
  const refus = (pos) => {
    const { etat: e, team: t } = vif.current; const places = tenues(e, t);
    if (e.phase !== 'choix') return 'occupe';
    if (!ingredientsDuSac(t).some((x) => x.pos === pos)) return 'absent';
    if (places.some((p) => p?.pos === pos)) return 'deja';
    return places.includes(null) ? null : 'plein';
  };
  const ajouter = (pos) => {
    const r = refus(pos); if (r) return r;
    const { etat: e, team: t } = vif.current; const places = tenues(e, t);
    places[places.indexOf(null)] = { pos, cle: cellKey(t.bag[pos]) };
    poser({ ...e, places }); return null;
  };
  const retirer = (pos) => {
    const { etat: e, team: t } = vif.current; if (e.phase !== 'choix') return;
    poser({ ...e, places: tenues(e, t).map((p) => (p?.pos === pos ? null : p)) });
  };
  const vider = () => { if (vif.current.etat.phase === 'choix') poser(VIDE); };
  // Remplit la marmite d'après une recette connue. Rend les clés manquantes ([] si c'est fait).
  const preparer = (recette) => {
    if (vif.current.etat.phase !== 'choix') return [];
    const { places, manque } = placesPour(vif.current.team, recette.ingredients);
    if (!manque.length) poser({ ...VIDE, places });
    return manque;
  };

  // Distille et rend l'issue tout de suite, ou null si le geste n'est pas possible.
  const distiller = () => {
    const { etat: e, team: t, onCraft: envoyer, enLigne: loin } = vif.current; const places = tenues(e, t);
    if (e.phase !== 'choix' || places.includes(null)) return null;
    const cles = places.map((p) => p.cle);
    // Prévision et comptes AVANT l'envoi : le sac change aussitôt.
    const prevue = prevoirDistillation(t, cles); const avant = loin ? reste(t, cles) : null;
    const issue = issueReelle(prevue, loin ? (envoyer(cles), null) : envoyer(cles));
    poser({ places, cles, issue, avant, phase: 'distille' });
    return issue;
  };
  // Issue du mélange en cours, sans rien envoyer (sert à refuser un sac plein avant de tirer le levier).
  const prevoir = () => { const { etat: e, team: t } = vif.current; return prevoirDistillation(t, tenues(e, t).filter(Boolean).map((p) => p.cle)); };
  const reveler = () => { const e = vif.current.etat; if (e.phase === 'distille') poser({ ...e, phase: 'resultat' }); };
  const ranger = () => { if (vif.current.etat.phase !== 'choix') poser(VIDE); };

  const places = tenues(etat, team); const pretes = places.filter(Boolean);
  const cles = etat.phase === 'choix' ? pretes.map((p) => p.cle) : etat.cles;
  const recettes = show ? recettesConnues(team) : []; // atelier fermé : rien à relire
  return {
    phase: etat.phase, // 'choix' | 'distille' | 'resultat'
    ingredients: ingredientsDuSac(team), places, cles, issue: etat.issue,
    peutDistiller: etat.phase === 'choix' && pretes.length === PLACES,
    // En ligne, l'hôte peut ignorer le geste (équipe en pleine question…) : vrai dès que les
    // ingrédients ont quitté le sac. Toujours vrai hors ligne.
    confirme: etat.phase !== 'choix' && (etat.avant === null || reste(team, etat.cles).some((n, i) => n < etat.avant[i])),
    placesVives: () => tenues(vif.current.etat, vif.current.team), prevoir, // sans attendre un rendu
    refus, ajouter, retirer, vider, preparer, distiller, reveler, ranger,
    essence: (cle) => essence(team, cle), effetPotion,
    recettes, recettesFiltrees: filtrerRecettes(recettes, filtres, modeFiltre),
    ingredientsDuGrimoire: [...new Set(recettes.flatMap((r) => r.ingredients))].filter((k) => ITEMS[k]),
    filtres, modeFiltre, setModeFiltre, effacerFiltres: () => setFiltres([]),
    basculerFiltre: (cle) => setFiltres((f) => (f.includes(cle) ? f.filter((x) => x !== cle) : [...f, cle])),
  };
}
