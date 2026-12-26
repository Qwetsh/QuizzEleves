// L'échoppe en 3D : même état et mêmes commandes que la fenêtre classique (useBoutique), en ligne comme hors ligne.
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { locName, locDesc, loc } from '../../i18n/content';
import { POWERS, MAX_CHARGES } from '../../data/powers';
import { maxPowerLevel, powerUpgradeCost, describePowerScale, specSlotForLevel } from '../../logic/powerEffects';
import { craftEnabledFor } from '../../logic/metier';
import { teamDispatch } from '../../logic/onlineDock';
import { destination, prixObjet, useBoutique } from '../../components/Modals/useBoutique';
import { ficheFace, identiteFace, refusAchat } from '../../components/Modals/useForge';
import { faceColor } from '../../logic/forgeEffects';
import Ecran from './useEcran';
import boutique from './boutique';

export default function Boutique3D({ dock = null, echec }) {
  const T = useT(); const en = useGameStore((s) => s.englishMode);
  const b = useBoutique(dock); const { team, remise, masteryOn } = b;
  const forgeron = useGameStore((s) => !!team && craftEnabledFor(s.extensions, team, 'forge'));
  const vitrine = useGameStore((s) => s.shopFaceStock); const buyFace = useGameStore((s) => s.buyFace);
  const faces = forgeron && !b.marcheNoir ? vitrine || [] : null;

  const manque = (prix) => { const n = prix - (team?.money || 0); return n <= 0 ? null : n === 1 ? ['m3d.boutique.manqueUne'] : ['m3d.boutique.manque', { n }]; };
  const jeu = {
    ...b, faces, en,
    nomDe: (o) => locName(o), descDe: (o) => locDesc(o), prixDe: (o) => prixObjet(o, remise), ouVa: (o) => destination(team, o),
    // Raisons d'un refus : null ou [clé de texte, valeurs]. Mêmes conditions que le store, qui refuse sans rien dire.
    refusObjet: (o) => (team.shopBlockedTurns > 0 ? ['m3d.boutique.fermee'] : destination(team, o) === 'plein' ? ['m3d.boutique.sacPlein'] : manque(prixObjet(o, remise))),
    refusPouvoir: (cle, quoi) => { const q = team.powers?.[cle]; if (quoi === 'monte') return manque(powerUpgradeCost(cle, q?.level || 1, masteryOn) ?? 0); return q && (q.charges || 0) >= MAX_CHARGES ? ['m3d.boutique.plein'] : manque(POWERS[cle].price); },
    refusFace: (f) => (refusAchat(team, f) === 'reserve' ? ['m3d.boutique.reservePleine'] : manque(f.price || 0)),
    niveauMax: (cle) => maxPowerLevel(cle, masteryOn), coutNiveau: (cle, n) => powerUpgradeCost(cle, n, masteryOn), voieAu: (cle, n) => masteryOn && !!specSlotForLevel(n) && !POWERS[cle].tree?.scaleDesc, // la description du niveau l'annonce déjà quand elle existe
    texteNiveau: (cle, n) => { if (!masteryOn) return locDesc(POWERS[cle].levels[n - 1]); const d = loc(POWERS[cle].tree, 'scaleDesc'); return (Array.isArray(d) && d[n - 1]) || describePowerScale(cle, n, true, en); },
    nomFace: (f) => identiteFace(f, f.slot, en)?.nom || T('m3d.boutique.duDe', { n: f.slot || 1 }), ficheFace: (f) => ficheFace(f, en), couleurFace: (f) => faceColor(f),
    acheterFace: (f) => { const faceIndex = (vitrine || []).findIndex((v) => v?.key === f.key); if (dock) (dock.dispatch || teamDispatch)('buyFace', { faceIndex }); else buyFace(faceIndex); },
  };
  return <Ecran D={boutique} ouvert={b.ouvert} jeu={jeu} fermer={b.fermer} echec={echec} />;
}
