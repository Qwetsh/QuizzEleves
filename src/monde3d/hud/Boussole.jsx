// La boussole : vues du monde, son, affichage, journal, téléphones, plein écran, quitter.
import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useUiStore } from '../../store/uiStore';
import { useAudioStore } from '../../store/audioStore';
import { soundClick } from '../../logic/sounds';
import { OFFLINE } from '../../logic/offline';
import { extOn } from '../../extensions/registry';
import { craftEnabledFor } from '../../logic/metier';
import { useT } from '../../i18n';
import MobileSessionPanel from '../../components/Game/MobileSessionPanel';
import DevItemGiver from '../../components/Game/DevItemGiver';
import DevFaceGiver from '../../components/Game/DevFaceGiver';
import { useScene } from '../pont';
import { image } from './images';

function Son() {
  const T = useT(); const A = useAudioStore();
  const ligne = (nom, v, regler, essai) => <label><span>{nom}</span><input type="range" min="0" max="1" step="0.01" value={v} disabled={A.muted} style={{ '--v': `${v * 100}%` }} onChange={(e) => regler(parseFloat(e.target.value))} onPointerUp={essai} /></label>;
  return (
    <div className="son">
      {ligne(T('game.hud.music'), A.musicVolume, A.setMusicVolume)}{ligne(T('game.hud.effects'), A.sfxVolume, A.setSfxVolume, () => { if (!A.muted) soundClick(); })}
      <button type="button" className="bouton sombre" onClick={A.toggleMuted}>{A.muted ? T('game.hud.unmute') : T('game.hud.mute')}</button>
    </div>
  );
}

export default function Boussole({ journal, setJournal, cacher, isFs, toggleFs, onlineMode }) {
  const T = useT(); const scene = useScene(); const pos = useGameStore((s) => s.teams[s.currentTeam]?.pos); const reset = useGameStore((s) => s.reset); const code = useGameStore((s) => s.sessionCode);
  const affichage = useUiStore((s) => s.affichage); const setAffichage = useUiStore((s) => s.setAffichage);
  const [ouverte, setOuverte] = useState(false); const [partir, setPartir] = useState(false); const ref = useRef(null);
  useEffect(() => { if (!ouverte) { setPartir(false); return undefined; } const f = (e) => { if (!ref.current?.contains(e.target)) setOuverte(false); }; const k = (e) => { if (e.key === 'Escape') setOuverte(false); }; window.addEventListener('pointerdown', f, true); window.addEventListener('keydown', k); return () => { window.removeEventListener('pointerdown', f, true); window.removeEventListener('keydown', k); }; }, [ouverte]);
  const S = useGameStore; const dev = import.meta.env.DEV && !onlineMode; const itemsOn = S((s) => s.itemsEnabled()); const forgeOn = S((s) => craftEnabledFor(s.extensions, s.teams[s.currentTeam], 'forge')); const meteoOn = S((s) => extOn(s.extensions, 'weather')); const devAddMoney = S((s) => s.devAddMoney); const triggerWeather = S((s) => s.triggerWeather);
  return (
    <div className={`boussole${ouverte ? ' ouverte' : ''}`} ref={ref}>
      <button type="button" className="rose" aria-label={T('game.hud.settings')} aria-expanded={ouverte} onClick={() => setOuverte((v) => !v)}><img src={image('boussole')} alt="" /><img src={image('aiguille')} alt="" className="aiguille" /></button>
      {code && !ouverte && <button type="button" className="code" title={T('game.hud.phones')} onClick={() => setOuverte(true)}>📱 {code}</button>}
      {/* Toujours monté, même replié : le suivi sur téléphone publie d'ici */}
      <div className="reglages parchemin" aria-hidden={!ouverte}>
        <div className="corps">
          <div className="vues">
            <button type="button" className="bouton sombre" onClick={() => { scene?.ensemble(2); setOuverte(false); }}>{T('game.world3dOverview')}</button>
            <button type="button" className="bouton sombre" onClick={() => { scene?.suivre(pos); setOuverte(false); }}>{T('game.world3dFollow')}</button>
            <button type="button" className="bouton sombre signe" aria-label={T('game.world3dCloser')} title={T('game.world3dCloser')} onClick={() => scene?.approcher(0.72)}>+</button>
            <button type="button" className="bouton sombre signe" aria-label={T('game.world3dFarther')} title={T('game.world3dFarther')} onClick={() => scene?.approcher(1.4)}>−</button>
          </div>
          <Son />
          <div className="choix-vue" role="radiogroup" aria-label={T('game.viewLabel')}>{[['beau', 'game.hud.viewBeau'], ['allege', 'game.hud.viewLight'], ['classique', 'game.viewClassic']].map(([v, k]) => <button key={v} type="button" role="radio" aria-checked={affichage === v} onClick={() => setAffichage(v)}>{T(k)}</button>)}</div>
          <div className="reste">
            <button type="button" className="bouton sombre" aria-pressed={journal} onClick={() => { setJournal(!journal); setOuverte(false); }}>{T('game.journal')}</button>
            <button type="button" className="bouton sombre" onClick={toggleFs}>{isFs ? T('game.hud.window') : T('game.fullscreen')}</button>
            <button type="button" className="bouton sombre" onClick={() => { setOuverte(false); cacher(); }}>{T('game.hud.hide')}</button>
            {!OFFLINE && !onlineMode && <div className="telephones"><MobileSessionPanel /></div>}
            {!onlineMode && <button type="button" className={`bouton${partir ? '' : ' sombre'} quitter`} onClick={() => (partir ? reset() : setPartir(true))}>{partir ? T('game.hud.quitSure') : T('game.quit')}</button>}
          </div>
          {dev && (<div className="dev">
            {[10, 100, 1000].map((n) => <button key={n} type="button" className="rg-pill" onClick={() => devAddMoney(n)}>+{n} or</button>)}
            {itemsOn && <DevItemGiver />}{forgeOn && <DevFaceGiver />}
            {meteoOn && ['ventContraire', 'ventArriere', 'soleil', 'orage', 'pluieAcide', 'seisme', 'pluieMaudite'].map((id) => <button key={id} type="button" className="rg-pill" onClick={() => triggerWeather(id, { forced: true })}>{id}</button>)}
          </div>)}
        </div>
      </div>
    </div>
  );
}
