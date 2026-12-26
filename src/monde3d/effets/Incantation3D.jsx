// Un sort vient d'être lancé : le cercle magique s'ouvre devant le plateau. Mêmes temps et mêmes sons que la cérémonie classique.
// Hors ligne, la table des sorts est encore en train de se refermer : on attend que son rideau se lève pour ne rien manquer.
import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { getLang } from '../../i18n/lang';
import { RUNES } from '../../data/runes';
import { soundSpell, soundFizzle, soundSpellDiscover, soundClick, soundCharge } from '../../logic/sounds';
import Volume from '../tour/Volume';
import { voiles } from '../tour/registre';
import { TEMPS } from './temps';
import '../hud/habit.css';
import './effets.css';

const ranger = () => { voiles.delete('incantation'); document.body.classList.remove('en-sort3d'); };
const PATIENCE = 1500; const enMenu = () => document.body.classList.contains('en-menu3d');

export default function Incantation3D() {
  const cer = useGameStore((s) => s.spellCeremony); const clear = useGameStore((s) => s.clearSpellCeremony);
  const [scene, setScene] = useState(null); const T = useT();
  useEffect(() => {
    setScene(null); if (!cer) return undefined;
    const arrets = []; const a = (s, f) => { const t = setTimeout(f, s * 1000); arrets.push(() => clearTimeout(t)); };
    const partir = () => {
      const runes = (Array.isArray(cer.runes) ? cer.runes : []).filter((k) => RUNES[k]?.variants?.[0]); const decouvre = cer.outcome === 'discover'; voiles.set('incantation', 0.86); document.body.classList.add('en-sort3d'); setScene({ id: cer.id, debut: performance.now(), runes });
      if (cer.outcome === 'fizzle') a(TEMPS.brise - 0.06, () => soundFizzle());
      else { a(0.04, () => soundSpell()); runes.forEach((_, i) => a(TEMPS.glyphe + i * TEMPS.pas, () => soundClick())); a(TEMPS.eclat, () => soundCharge()); if (decouvre) a(TEMPS.bandeau, () => soundSpellDiscover()); }
      a((decouvre ? TEMPS.finDecouverte : TEMPS.fin) - 0.25, ranger); a(decouvre ? TEMPS.finDecouverte : TEMPS.fin, () => clear?.());
    };
    if (!enMenu()) partir();
    else { const t0 = performance.now(); const m = setInterval(() => { if (enMenu() && performance.now() - t0 < PATIENCE) return; clearInterval(m); partir(); }, 40); arrets.push(() => clearInterval(m)); }
    return () => { arrets.forEach((f) => f()); ranger(); };
  }, [cer, clear]);
  if (!cer || scene?.id !== cer.id) return null;
  const rate = cer.outcome === 'fizzle'; const decouvre = cer.outcome === 'discover'; const nom = (getLang() === 'en' ? cer.name_en : cer.name) || cer.name || '';
  return (
    <div key={cer.id} className="fx3 habit sort" role="status" style={{ '--c': cer.color || '#8745d4', '--fin': `${(decouvre ? TEMPS.finDecouverte : TEMPS.fin) - 0.3}s` }}>
      <Volume genre="incantation" className="cercle-sort" v={{ runes: scene.runes, issue: cer.outcome, couleur: cer.color || '#8745d4', icone: cer.icon || '✨', debut: scene.debut, sec: true }} />
      <p className="qui">{cer.teamEmoji} {T('m3d.sorts.lance', { nom: cer.teamName })}</p>
      {rate ? <h2 className="nom rate">{T('m3d.sorts.rate')}</h2> : <div className="nom">{nom && <h2>{nom}</h2>}{cer.cost != null && <p>−{T('m3d.sorts.cout', { n: cer.cost })}</p>}</div>}
      {decouvre && <p className="annonce">{T('m3d.sorts.decouvert')}</p>}
    </div>
  );
}
