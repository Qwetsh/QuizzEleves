// L'inventaire en 3D (le bivouac) : même état et mêmes gestes que la fenêtre classique (useInventaire), en ligne comme hors ligne.
import { useEffect, useRef } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { locName, locDesc } from '../../i18n/content';
import { ITEMS } from '../../data/items';
import { SETS } from '../../data/sets';
import { ENCHANT_CAP_PER_PIECE } from '../../data/enchantPalette';
import { craftEnabledFor, metierAllows } from '../../logic/metier';
import { equippedSetCounts, setSize, setTiers } from '../../logic/itemEffects';
import { describeEffect, enchantEffectLines, itemEffectLines } from '../../logic/effectText';
import { useOnlineDock } from '../../logic/onlineDock';
import { useInventaire } from '../../components/Modals/useInventaire';
import Ecran from './useEcran';
import inventaire from './inventaire';

// Une fenêtre du plateau attend une réponse (choix de cible, question…) : en ligne, le bivouac lui laisse la place.
const CHOIX = ['showTargetPicker', 'showEnchantPicker', 'showChargePicker', 'showSpecPicker', 'showTilePicker', 'showActionDice', 'showSubjectPicker', 'showInvestPicker', 'showDuelChoice', 'showCurioChallenge', 'showQuestion', 'showEvent', 'showFight'];
const phrases = (effets) => (effets || []).map((fx) => describeEffect(fx)).filter(Boolean);

export default function Inventaire3D({ dock = null, echec }) {
  const T = useT(); const inv = useInventaire(dock);
  const { ouvert, fermer, team, blocage, monTour, enLigne } = inv;
  const enchanteur = useGameStore((s) => !!team && metierAllows(s.extensions, team, 'enchant'));
  const grave = useGameStore((s) => !!team && craftEnabledFor(s.extensions, team, 'enchant'));
  const distille = useGameStore((s) => !!team && craftEnabledFor(s.extensions, team, 'alchemy'));

  const choix = useGameStore((s) => CHOIX.some((c) => s[c])); const avant = useRef(choix);
  useEffect(() => { const nouveau = choix && !avant.current; avant.current = choix; if (enLigne && monTour && ouvert && nouveau) fermer(); }, [choix, enLigne, monTour, ouvert, fermer]);

  const refusUsage = () => {
    if (!monTour) return ['m3d.inventaire.pasTonTour'];
    if (blocage !== 'objets') return blocage && [`m3d.inventaire.${blocage}`];
    const n = team.consumablesBlockedTurns; return n === 1 ? ['m3d.inventaire.bloqueUn'] : ['m3d.inventaire.bloque', { n }];
  };
  const jeu = {
    ...inv, grave, distille,
    nomDe: (o) => locName(o), descDe: (o) => locDesc(o),
    inconnu: (c) => c.item.family === 'ingredient' && !(team.knownIngredients || []).includes(c.itemKey),
    lignes: (c) => itemEffectLines(c.item, { key: c.itemKey, knownIngredients: team.knownIngredients || [] }),
    gravures: (c) => enchantEffectLines(c.enchants.length || !c.item?.enchant ? c.enchants : [c.item.enchant]),
    ensemble: (item) => {
      const s = SETS[item.set]; if (!s) return null; const max = setSize(s); const n = equippedSetCounts(team)[item.set] || 0;
      return { nom: locName(s), n: Math.min(n, max), max, paliers: setTiers(s).map((t) => [t.n, phrases(t.effects)]).filter(([, l]) => l.length) };
    },
    // Raisons d'un refus : null ou [clé de texte, valeurs]. Mêmes conditions que le store, qui refuse sans rien dire.
    refusUsage,
    refusEnchant: (i, slot) => {
      if (!enchanteur) return ['m3d.inventaire.enchanteur'];
      if (!enLigne && blocage) return refusUsage();
      if (!ITEMS[inv.lireCase(`equip:${slot}`)?.itemKey]) return ['m3d.inventaire.equipeDabord'];
      return inv.peutEnchanter(i, slot) ? null : ['m3d.inventaire.enchantPlein', { max: ENCHANT_CAP_PER_PIECE }];
    },
    // L'atelier s'ouvre d'abord ; le bivouac se referme juste après, sans repasser par le plateau.
    aller: (atelier) => {
      if (dock) { useOnlineDock.getState().openDock(atelier); return; }
      const s = useGameStore.getState(); if (atelier === 'scribe') s.openScribe(); else s.openAlchemy(); setTimeout(fermer, 0);
    },
  };
  return <Ecran D={inventaire} ouvert={ouvert && !!team} jeu={jeu} fermer={fermer} echec={echec} />;
}
