// Le coffre de départ, en vrai volume : on le touche, il tremble, il s'ouvre, puis l'équipe choisit ses objets.
import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useCoffre } from '../../components/Modals/useCoffre';
import { useT } from '../../i18n';
import { image } from '../hud/images';
import Cadre, { net } from './Cadre';
import Volume from './Volume';
import ObjetChoix from './ObjetChoix';

function Coffre() {
  const T = useT(); const { phase, picked, choices, gold, target, single, opened, openChest, done, onPick, validate, online, drive } = useCoffre(); const [survol, setSurvol] = useState(false);
  const n = choices.length;
  return (
    <Cadre nom="coffre" portail sourd={!drive} titre={opened ? net(T('modal.chest.treasure', { emoji: '' })) : net(T('modal.chest.aChest'))}>
      <button type="button" className={`coffre-3d${opened ? ' ouvert' : ''}`} disabled={phase !== 'idle'} onClick={openChest} onPointerEnter={() => setSurvol(true)} onPointerLeave={() => setSurvol(false)} aria-label={net(T('modal.chest.openBtn'))}>
        <Volume genre="coffre" v={{ etat: opened ? 'ouvert' : phase === 'charging' ? 'charge' : 'ferme', survol }} />
        {opened && <strong className="gain"><img src={image('bourse')} alt="" />+{gold}</strong>}
      </button>
      {!opened ? <p className="invite">{net(phase === 'charging' ? T('modal.chest.opening') : T(online && !drive ? 'modal.chest.tapPromptOnline' : 'modal.chest.tapPrompt'))}</p> : (
        <div className="butin">
          {n > 0 ? (<>
            <p className="consigne">{single ? T('modal.chest.chooseOne') : T('modal.chest.chooseN', { n: target, picked: picked.length })} <small>{T('modal.chest.final')}</small></p>
            <div className="etal" style={{ '--col': Math.min(n, 6), '--colv': Math.min(n, 3) }}>{choices.map((cle, i) => <ObjetChoix key={cle} cle={cle} rang={i + 3} choisir={() => onPick(cle)} choisi={single ? undefined : picked.includes(cle)} />)}</div>
            {!single && <button type="button" className="bouton" onClick={validate} disabled={picked.length !== target}>{T('modal.chest.validate')}</button>}
          </>) : <button type="button" className="bouton" onClick={done}>{T('modal.nice')}</button>}
        </div>
      )}
    </Cadre>
  );
}
export default function Coffre3D() {
  const show = useGameStore((s) => s.showStarterChest); const currentTeam = useGameStore((s) => s.currentTeam);
  return show ? <Coffre key={currentTeam} /> : null;
}
