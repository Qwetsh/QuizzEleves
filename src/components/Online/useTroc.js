// Logique du troc du jeu en ligne, partagée par la fenêtre classique (OnlineTradeModal) et le
// ponton du troc en 3D (monde3d/menus/Troc3D). Mêmes données que le téléphone : table quete_trades
// (createTrade/setTradeStatus) ; l'échange est appliqué par le TradeConsumer de l'hôte à l'acceptation.
import { useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { createTrade, setTradeStatus } from '../../logic/sessionConfig';
import { extOn } from '../../extensions/registry';
import { normalizeBag, cellKey, cellN } from '../../store/itemHandlers';
import { PACT_DEFAULT_TURNS, PACT_MIN_TURNS, PACT_MAX_TURNS } from '../../logic/pacts';

export const EMPTY = () => ({ gold: 0, bag: [], equip: [], pact: false, pactTurns: PACT_DEFAULT_TURNS });

/** Or saisi : un entier entre 0 et la cagnotte de l'équipe. */
export const bornerOr = (v, max) => Math.max(0, Math.min(max, Math.trunc(+v || 0)));
/** Durée d'un pacte : entre le minimum et le maximum du jeu. */
export const bornerTours = (v) => Math.max(PACT_MIN_TURNS, Math.min(PACT_MAX_TURNS, Math.trunc(+v || PACT_DEFAULT_TURNS)));
/** Ajoute ou retire une clé d'une liste. */
export const basculer = (liste, cle) => (liste.includes(cle) ? liste.filter((k) => k !== cle) : [...liste, cle]);

/** Côté d'offre tel qu'il part en base : seulement ce qui est rempli. */
export function composer(s, hasDiplo) {
  const out = {};
  if (s.gold > 0) out.gold = s.gold;
  if (s.bag.length) out.bag = s.bag;
  if (s.equip.length) out.equip = s.equip;
  if (hasDiplo && s.pact) out.pact = { turns: s.pactTurns };
  return out;
}
export const aDuContenu = (o) => !!(o.gold || o.bag?.length || o.equip?.length || o.pact);

/** Ce qu'une équipe peut mettre dans un échange : chaque sorte d'objet du sac, puis l'équipement porté. */
export function etalage(team) {
  const bag = normalizeBag(team?.bag).filter(Boolean);
  return [
    ...[...new Set(bag.map((c) => cellKey(c)))].map((cle) => ({ id: `b-${cle}`, genre: 'bag', cle, n: cellN(bag.find((c) => cellKey(c) === cle)) })),
    ...Object.entries(team?.equipment || {}).filter(([, v]) => v).map(([slot, cell]) => ({ id: `e-${slot}`, genre: 'equip', slot, cle: cellKey(cell), n: 1 })),
  ];
}

/** Retire d'un brouillon ce que l'équipe n'a plus (objet utilisé, or dépensé). Rend le même objet si rien ne change. */
export function elaguer(s, team) {
  const L = etalage(team); const gold = bornerOr(s.gold, team?.money ?? 0);
  const bag = s.bag.filter((k) => L.some((o) => o.genre === 'bag' && o.cle === k));
  const equip = s.equip.filter((k) => L.some((o) => o.genre === 'equip' && o.slot === k));
  return gold === s.gold && bag.length === s.bag.length && equip.length === s.equip.length ? s : { ...s, gold, bag, equip };
}

export function useTroc({ open, onClose, teamIdx, trades = [] }) {
  const teams = useGameStore((s) => s.teams);
  const code = useGameStore((s) => s._onlineCode);
  const token = useGameStore((s) => s._onlineToken);
  const hasDiplo = useGameStore((s) => extOn(s.extensions, 'diplomacy'));
  const [target, setTarget] = useState(null);
  const [give, setGive] = useState(EMPTY());
  const [want, setWant] = useState(EMPTY());
  const [sent, setSent] = useState(false);
  const dernier = useRef(null); // la demande en cours a été composée devant cette équipe

  const me = open ? teams[teamIdx] : null;
  const builtGive = composer(give, hasDiplo); const builtWant = composer(want, hasDiplo);

  return {
    ouvert: !!me, me, teams, teamIdx, hasDiplo, fermer: onClose,
    received: trades.filter((t) => t.to_idx === teamIdx && t.status === 'pending'),
    mine: trades.filter((t) => t.from_idx === teamIdx && t.status === 'pending'),
    target, setTarget, give, setGive, want, setWant, sent,
    canSend: target != null && (aDuContenu(builtGive) || aDuContenu(builtWant)),

    /** Se tourner vers une équipe (null : aucune). Une demande composée devant une autre équipe est effacée. */
    choisirPartenaire(i) {
      if (i != null && dernier.current != null && dernier.current !== i) setWant(EMPTY());
      if (i != null) dernier.current = i;
      setTarget(i);
    },
    /** Envoie l'offre et vide le brouillon. Promesse : vrai si la base l'a reçue. */
    envoyer(g = give, w = want) {
      const p = createTrade(code, token, teamIdx, target, composer(g, hasDiplo), composer(w, hasDiplo)).then(() => true, () => false);
      setGive(EMPTY()); setWant(EMPTY()); setTarget(null);
      setSent(true); setTimeout(() => setSent(false), 2500);
      return p;
    },
    /** Remet un brouillon sur le comptoir (l'envoi a échoué). */
    reprendre(b) { dernier.current = b.target; setGive(b.give); setWant(b.want); setTarget(b.target); },
    /** 'accepted' | 'declined' | 'cancelled'. Promesse : vrai si la base a répondu. */
    repondre: (id, statut) => setTradeStatus(id, statut).then(() => true, () => false),
  };
}
