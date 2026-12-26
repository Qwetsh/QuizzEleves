// Messages courts des effets d'objet : planchettes de bois qui s'empilent sous la traversée.
import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { net } from '../tour/Cadre';
import { calme } from './cibles';
import '../hud/habit.css';
import './effets.css';

function Mot({ mot, fini }) {
  const [part, setPart] = useState(false);
  useEffect(() => { const d = calme() ? 1100 : 1900; const a = setTimeout(() => setPart(true), d - 220); const b = setTimeout(fini, d); return () => { clearTimeout(a); clearTimeout(b); }; }, [mot.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className={`mot${part ? ' part' : ''}`} style={{ '--c': mot.color }}><i>{mot.icon}</i><span className="plaque nue">{net(mot.text)}</span></div>;
}
export default function Annonces3D() {
  const L = useGameStore((s) => s.effectToasts) || []; const dismiss = useGameStore((s) => s.dismissFx); const temps = useGameStore((s) => !!s.weatherCeremony);
  return <div className={`fx3 habit mots fx-toasts${temps ? ' plus-bas' : ''}`} role="status">{L.map((m) => <Mot key={m.id} mot={m} fini={() => dismiss(m.id)} />)}</div>;
}
