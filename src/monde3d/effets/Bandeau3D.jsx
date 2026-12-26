// Météo installée (tours restants) ou annoncée pour le tour suivant.
import { useGameStore } from '../../store/gameStore';
import { weatherName } from '../../data/weather';
import { useT } from '../../i18n';
import { net } from '../tour/Cadre';
import '../hud/habit.css';
import './effets.css';

export default function Bandeau3D() {
  const w = useGameStore((s) => s.weather); const n = useGameStore((s) => s.weatherNotice); const cer = useGameStore((s) => s.weatherCeremony); const T = useT(); if (cer) return null;
  const id = n?.id || (w?.nature === 'ambient' && w.id); if (!id) return null; const reste = w?.turnsLeft ?? 1;
  const texte = net(n?.id ? T('weather.banner.soon', { icon: '', name: weatherName(id, T.lang) }) : T.plural('weather.banner.turns', reste, { icon: '', name: weatherName(id, T.lang), n: reste }));
  return <div className={`fx3-temps habit${n?.id ? ' annonce' : ''}`} role="status"><span className="plaque nue"><b>{texte.replace(' — ', T.lang === 'en' ? ', ' : ', ')}</b></span></div>;
}
