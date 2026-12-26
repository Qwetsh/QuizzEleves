// Défi Curioscope : la carte (intérieur du mini-jeu) reste telle quelle, le cadre prend l'habit du monde.
import { lazy, Suspense } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useCurio } from '../../components/Modals/useCurio';
import Portrait from '../hud/Portrait';
import { Ruban } from '../hud/Equipes';
import Cadre, { net } from './Cadre';

const UniverseMap = lazy(() => import('../../components/Fight/minigames/UniverseMap.jsx'));
const milieu = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
function Defi({ ch }) {
  const { T, team, u, spot, mark, reveal, total, roundNo, numLocale, fmtDist, place, validate, next, photo } = useCurio(ch); if (!team || !spot) return null;
  return (
    <Cadre nom="curio" voile={1}>
      <header className="barre"><h2 className="plaque nue">{net(T('modal.curio.title'))}</h2><span className="qui" style={{ '--c': team.color }}><span className="rond"><Portrait team={team} /></span><Ruban>{team.name}</Ruban></span><b>{T('modal.curio.round', { i: roundNo, n: ch.rounds })}</b><b className="points">{T('modal.curio.total', { n: total.toLocaleString(numLocale) })}</b></header>
      <div className="etude">
        <section className="parchemin enigme">{photo ? <><img src={photo} alt={T('fight.placement.mysteryAlt')} draggable={false} /><strong>{spot.showName ? T('fight.placement.place', { label: spot.label }) : T('fight.placement.whereIsThis')}</strong></> : <strong>{T('fight.placement.placePrefix')} {spot.label}</strong>}<p>{T('modal.curio.hint')}</p></section>
        <div className="carte"><Suspense fallback={null}>{!reveal ? <UniverseMap key={`${u.id}-place`} universe={u} interactive onPlace={place} pins={mark ? [{ team, pos: mark }] : []} /> : <UniverseMap key={`${u.id}-reveal`} universe={u} pins={[{ team, pos: mark }]} target={spot} lines={[{ from: mark, to: spot, color: team.color }]} badges={[{ pos: milieu(mark, spot), label: fmtDist(reveal.d), color: team.color }]} fit={[mark, spot]} />}</Suspense></div>
      </div>
      <footer>{reveal ? <><p className="consigne">{spot.label} : {fmtDist(reveal.d)} <b>+{T('fight.geo.points', { n: reveal.pts.toLocaleString(numLocale) })}</b></p><button type="button" className="bouton" onClick={next}>{roundNo >= ch.rounds ? T('modal.curio.finish').replace(/\s*✔/, '') : T('fight.placement.next').replace(/\s*▶/, '')}</button></> : <button type="button" className="bouton" onClick={validate} disabled={!mark}>{T('fight.placement.validatePlacement')}</button>}</footer>
    </Cadre>
  );
}
export default function Curio3D() { const ch = useGameStore((s) => s.showCurioChallenge); return ch ? <Defi ch={ch} /> : null; }
