// Sablier et Double : un objet en 3D près du médaillon de l'équipe visée, et une aura sur son pion.
import { useEffect, useLayoutEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useScene } from '../pont';
import Volume from '../tour/Volume';
import { calme, medaillon } from './cibles';
import '../hud/habit.css';
import './effets.css';

const GENRES = { sablier: { genre: 'sablier', duree: 2380, ton: 'malus', couleur: '#ff5a8a', v: {} }, sablierSelf: { genre: 'sablier', duree: 1980, ton: 'buff', couleur: '#46e08a', v: { remonte: true } }, double: { genre: 'double', duree: 1740, ton: 'malus', couleur: '#ffc552', v: {} } };
function Un({ inst, fini }) {
  const F = GENRES[inst.type]; const scene = useScene(); const [m, setM] = useState(null);
  useLayoutEffect(() => { setM(medaillon(inst.teamIndex)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { try { scene?.effets.aura(inst.teamIndex, { ton: F.ton, couleur: F.couleur }); } catch (e) { console.error('[effets]', e); } const t = setTimeout(fini, calme() ? 1000 : F.duree); return () => clearTimeout(t); }, [inst.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return null; const s = { '--x': `${m.px}px`, '--y': `${m.py}px`, '--t': `${m.t}px`, '--mx0': `${m.x}px`, '--my0': `${m.y}px`, '--md': `${m.d}px`, '--c': F.couleur, '--d': inst.type === 'sablier' ? '.95s' : '.3s' };
  return <div style={s}><Volume genre={F.genre} v={F.v} className="pose" /><i className="cercle" /></div>;
}
export default function Pouvoirs3D() {
  const L = useGameStore((s) => s.powerFx) || []; const clear = useGameStore((s) => s.clearPowerFx); const vus = L.filter((x) => GENRES[x.type]);
  return vus.length ? <div className="fx3 habit" aria-hidden="true">{vus.map((x) => <Un key={x.id} inst={x} fini={() => clear(x.id)} />)}</div> : null;
}
