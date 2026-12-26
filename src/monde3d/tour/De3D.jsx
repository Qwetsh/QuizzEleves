// Le lancer du tour : le dé de l'équipe roule dans son plateau, les faces forgées sont gravées dessus.
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { useLancer } from '../../components/Modals/useLancer';
import { carte } from '../menus/forge/lecture';
import Cadre, { net } from './Cadre';
import Volume from './Volume';

const LANCER = 1.2; // secondes, comme useLancer
export const dessinsDe = (faces) => faces && faces.map((f, i) => carte(f, i + 1, { posee: true }).dessin);

export default function De3D() {
  const T = useT(); const { ouvert, team, diceValue, faces, faceMods, landedIcons, moveVal, faceVal, phase, montre } = useLancer(); const tour = useGameStore((s) => s.turnCount);
  if (!ouvert) return null;
  const sort = faceMods?.[((diceValue - 1) % 6 + 6) % 6 + 1]; const ecart = moveVal - faceVal;
  return (
    <Cadre nom="de" passif voile={0.72}>
      <Volume genre="de" key={tour} className="scene" v={{ dessins: dessinsDe(faces), valeur: diceValue, attend: phase === 'intro', roule: phase === 'rolling', lance: LANCER }} />
      <p className={`resultat${montre ? ' montre' : ''}`} aria-live="polite">
        {montre ? <><strong>{moveVal}</strong><span>{net(moveVal === 1 ? T('modal.dice.oneSquare') : T('modal.dice.nSquares', { n: '' }))} {T('modal.dice.toTravel')}</span>
          {(landedIcons.length > 0 || sort || ecart !== 0) && <small>{landedIcons.join(' ')}{sort ? ` ${sort.kind === 'curse' ? '☠️' : '✨'}` : ''}{ecart ? ` ${T('m3d.tour.bonusDe', { face: faceVal, ecart: `${ecart > 0 ? '+' : '−'}${Math.abs(ecart)}` })}` : ''}</small>}</>
          : <span className="attente">{phase === 'intro' ? T('modal.dice.preparing') : T('modal.dice.rolling')}</span>}
      </p>
    </Cadre>
  );
}
