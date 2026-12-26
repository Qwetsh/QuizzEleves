// Le coffre de départ : phases d'ouverture et choix des objets, communs aux deux habillages.
import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { canDriveTurn } from '../../logic/onlineSelf';
import { ITEMS } from '../../data/items';
import { soundClick, soundMoney, soundEvent } from '../../logic/sounds';

export function useCoffre() {
  const reward = useGameStore((s) => s.lastStarterReward);
  const close = useGameStore((s) => s.closeStarterChest);
  const [phase, setPhase] = useState('idle'); // idle | charging | open
  const [picked, setPicked] = useState([]);
  const minuterie = useRef(0); useEffect(() => () => clearTimeout(minuterie.current), []);

  const choices = (reward?.choices || []).filter((k) => ITEMS[k]);
  const gold = reward?.gold ?? 20;
  const keep = Math.max(1, Math.min(reward?.keep ?? 1, choices.length || 1));
  const target = Math.min(keep, choices.length);
  const single = target <= 1;

  const openChest = () => {
    if (phase !== 'idle') return;
    soundEvent();
    setPhase('charging');
    minuterie.current = setTimeout(() => { soundMoney(); setPhase('open'); }, 1050);
  };
  const done = () => { soundClick(); close(null); };
  const onPick = (key) => {
    soundClick();
    if (single) { close(key); return; }
    setPicked((cur) => {
      if (cur.includes(key)) return cur.filter((k) => k !== key);
      if (cur.length >= target) return cur;
      return [...cur, key];
    });
  };
  const validate = () => { soundClick(); close(picked); };

  // En LIGNE, le coffre se clique DIRECTEMENT — mais uniquement sur l'écran du
  // joueur dont c'est le tour (portail hors plateau : le gating de GameLayout
  // ne s'applique pas ici). Sur le miroir, ses clics partent en intents
  // (closeStarterChest → turnStarterChest via onlineMirror) ; les autres
  // écrans regardent le spectacle.
  const online = useGameStore((s) => s.connectionMode === 'online' || !!s._mirror);
  const drive = useGameStore(canDriveTurn);
  return { phase, picked, choices, gold, target, single, opened: phase === 'open', openChest, done, onPick, validate, online, drive };
}
