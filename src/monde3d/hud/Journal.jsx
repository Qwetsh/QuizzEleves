// Le journal : la dernière ligne passe sous la boussole ; le tout se déroule sur un parchemin.
import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { logText } from '../../logic/logFormat';
import GameLog from '../../components/Game/Sidebar/GameLog';
import { useT } from '../../i18n';
import { insecable } from './bulle';

export function Fil({ ouvrir }) {
  const T = useT(); const log = useGameStore((s) => s.log); const n = useRef(log.length); const [ligne, setLigne] = useState(null);
  useEffect(() => { if (log.length === n.current) return undefined; n.current = log.length; const t = log.length ? logText(log.at(-1)) : ''; if (!t) return undefined; setLigne({ t, k: log.length }); const id = setTimeout(() => setLigne(null), 7000); return () => clearTimeout(id); }, [log]);
  return ligne && <button type="button" key={ligne.k} className="fil" title={T('game.journal')} onClick={ouvrir}>{insecable(ligne.t)}</button>;
}

export function Journal({ fermer }) {
  const T = useT();
  return <aside className="journal parchemin" aria-label={T('game.journal')}><h4>{T('game.journal')}</h4><button type="button" className="fermer" aria-label={T('common.close')} onClick={fermer}>✕</button><GameLog /></aside>;
}
