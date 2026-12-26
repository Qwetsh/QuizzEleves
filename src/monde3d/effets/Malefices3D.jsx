// Malédiction ou bonus : un sceau frappé apparaît au centre, file vers le médaillon de l'équipe et s'y enfonce ; son pion s'entoure de lumière.
import { useEffect, useLayoutEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useScene } from '../pont';
import Volume from '../tour/Volume';
import { calme, centre, medaillon } from './cibles';
import '../hud/habit.css';
import './effets.css';

function Un({ inst, rang, foule, fini }) {
  const scene = useScene(); const [m, setM] = useState(null);
  useLayoutEffect(() => { const c = centre(); setM({ ...medaillon(inst.teamIndex, foule), cx: c.x + rang * 210, cy: c.y }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const touche = setTimeout(() => { try { scene?.effets.aura(inst.teamIndex, { ton: inst.tone === 'malus' ? 'malus' : 'buff', couleur: inst.color }); } catch (e) { console.error('[effets]', e); } }, calme() ? 0 : 760);
    const t = setTimeout(fini, calme() ? 760 : 1780); return () => { clearTimeout(t); clearTimeout(touche); };
  }, [inst.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return null;
  const s = { '--x': `${m.px}px`, '--y': `${m.py}px`, '--t': `${m.t * 0.92}px`, '--dx': `${m.cx - m.px}px`, '--dy': `${m.cy - m.py}px`, '--mx': `${m.x - m.px}px`, '--my': `${m.y - m.py}px`, '--mx0': `${m.x}px`, '--my0': `${m.y}px`, '--md': `${m.d}px`, '--c': inst.color, '--d': '.78s' };
  return <div style={s}><Volume genre="sceau" v={{ ton: inst.tone === 'malus' ? 'malus' : 'buff', couleur: inst.color, icone: inst.icon, sec: true }} className="pose vole" /><i className="cercle" /></div>;
}
export default function Malefices3D() {
  const L = useGameStore((s) => s.curseVfx) || []; const clear = useGameStore((s) => s.clearCurseVfx);
  return L.length ? <div className="fx3 habit" aria-hidden="true">{L.map((x, i) => <Un key={x.id} inst={x} rang={i - (L.length - 1) / 2} foule={L.length > 1} fini={() => clear(x.id)} />)}</div> : null;
}
