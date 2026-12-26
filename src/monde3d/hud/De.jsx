// Le dé dans sa coupe, et le bouton du moment : lancer, continuer, relancer.
import { useEffect, useRef } from 'react';
import { clampFaceValue, faceEffects } from '../../logic/forge';
import { FORGE_EFFECTS } from '../../logic/forgeEffects';
import { useT } from '../../i18n';
import { image, FACES } from './images';

export default function De({ D, P }) {
  const T = useT(); const v = D.diceValue || 5; const slot = ((v - 1) % 6 + 6) % 6; const face = D.faces?.[slot]; const mod = D.faceMods?.[slot + 1];
  const ref = useRef(null); const pret = !D.disabled; const avant = useRef(pret);
  useEffect(() => { const e = ref.current; if (pret && !avant.current) { e.classList.remove('pret'); void e.offsetWidth; e.classList.add('pret'); } avant.current = pret; }, [pret]);
  const suite = P.showContinue; const agir = suite ? P.confirmLanding : D.handleRoll;
  const icones = face ? faceEffects(face).map((e) => FORGE_EFFECTS[e.type]?.icon).filter(Boolean) : [];
  return (
    <div className="de-zone">
      {D.canRelance && <button type="button" className="relancer bouton sombre" onClick={() => D.usePower('relance')}>{T('game.hud.reroll')} <small>×{D.team.powers.relance.charges}</small></button>}
      <button ref={ref} type="button" className="de" disabled={!pret && !suite} onClick={agir}>
        <span className="boite">
          <i className="lueur" /><img src={image('coupe')} alt="" />
          <span className="cube" key={v}><img src={face ? FACES[0] : FACES[slot + 1]} alt="" />{face && <svg className="valeur" viewBox="0 0 360 360" aria-hidden="true"><text transform="matrix(1.13 -.41 .61 .77 181 100)" textAnchor="middle" dominantBaseline="central"><tspan>{clampFaceValue(face.value)}</tspan>{icones.length > 0 && <tspan className="icone" dx="4">{icones.join('')}</tspan>}</text></svg>}{mod && <em className={mod.kind}>{mod.kind === 'curse' ? '☠️' : '✨'}</em>}</span>
          <img src={image('coupe-devant')} alt="" />
        </span>
        <span className="bouton">{suite ? T('common.continue') : D.rolling ? T('game.diceSpinning') : T('game.rollDie')}</span>
      </button>
    </div>
  );
}
