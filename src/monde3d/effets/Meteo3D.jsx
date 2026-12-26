// Une météo frappe : le ciel, la caméra et les îles la jouent (index.js) ; ici, son nom, son effet, son bruit et sa durée.
import { useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { weatherDesc, weatherName } from '../../data/weather';
import { DURATION, playWeatherSound } from '../../components/Game/meteoCommun';
import { getLang } from '../../i18n/lang';
import { useScene } from '../pont';
import '../hud/habit.css';
import './effets.css';

export default function Meteo3D() {
  const cer = useGameStore((s) => s.weatherCeremony); const close = useGameStore((s) => s.closeWeatherCeremony); const w = useGameStore((s) => s.weather); const n = useGameStore((s) => s.weatherNotice); const scene = useScene(); const lang = getLang(); const dur = DURATION[cer?.special] ?? 2600;
  useEffect(() => { if (!cer) return undefined; const a = setTimeout(() => playWeatherSound(cer.special), 120); const b = setTimeout(() => close(), dur); return () => { clearTimeout(a); clearTimeout(b); }; }, [cer, close, dur]);
  useEffect(() => { try { scene?.effets.meteo(cer || null, dur / 1000); } catch (e) { console.error('[effets]', e); } }, [scene, cer, dur]);
  const ambiante = w?.nature === 'ambient' ? w.id : null; const annonce = n?.id || null;
  useEffect(() => { try { scene?.effets.installer(ambiante, annonce); } catch (e) { console.error('[effets]', e); } }, [scene, ambiante, annonce]);
  if (!cer) return null;
  return <div className="fx3 habit temps" role="status" style={{ '--duree': `${dur}ms` }}><h2 className="plaque">{weatherName(cer.id, lang)}</h2><p>{weatherDesc(cer.id, lang).replace(/ ([;:!?])/g, '\u00a0$1')}</p></div>;
}
