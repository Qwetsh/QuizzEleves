// Lancer le dé : on le pousse vers le tableau, il y roule, puis il retombe dans la coupe
// avec la valeur que le tableau a publiée. Le même écran couvre « à toi » et « le dé roule ».
import { useEffect, useRef, useState } from 'react';
import { POWERS } from '../../data/powers';
import { image } from '../../monde3d/hud/images';
import { Bouton, Gemme, Heros1, Titre, useTour, vibre } from './pieces';
import { faceDe, monte, prepareDe, retombe } from './images';

export default function De({ turn }) {
  const { T, team, teamIdx, act, busy, calque, dit, tiens, dock } = useTour();
  const heros = useRef(null), toile = useRef(null), doigt = useRef(null), montee = useRef(Promise.resolve()), vivant = useRef(true);
  const roule = turn.phase === 'dice', valeur = roule && !turn.dice?.rolling ? turn.dice?.value ?? null : null;
  const [parti, setParti] = useState(roule), [tombe, setTombe] = useState(null), [tenu, setTenu] = useState(false);
  const enAir = useRef(roule);

  useEffect(() => {
    vivant.current = true;
    prepareDe();
    if (enAir.current) toile.current.style.visibility = 'hidden'; else faceDe(toile.current, 5);
    return () => { vivant.current = false; };
  }, []);
  const part = (dx = 0, dy = 0) => {
    if (enAir.current) return;
    enAir.current = true;
    setParti(true); setTombe(null); vibre(40);
    montee.current = monte(calque.current, toile.current, dx, dy);
  };
  const lance = (dx, dy) => { if (busy || enAir.current) return; act('turnRoll'); part(dx, dy); };
  // Le tableau a lancé le dé à notre place, ou une face « Relance » le renvoie.
  useEffect(() => { if (roule && valeur == null) part(); }, [roule, valeur]); // eslint-disable-line react-hooks/exhaustive-deps
  // Le lancer n'a rien donné (réseau, tableau occupé) : le dé revient dans la coupe.
  useEffect(() => {
    if (busy || roule || !enAir.current) return;
    montee.current.then(() => {
      if (!vivant.current || !toile.current) return;
      enAir.current = false;
      toile.current.style.visibility = '';
      setParti(false); setTombe(null);
    });
  }, [busy, roule]);
  useEffect(() => {
    if (valeur == null) return;
    tiens(1700);
    montee.current.then(() => (vivant.current ? retombe(calque.current, toile.current, valeur) : null)).then(() => {
      if (!vivant.current) return;
      enAir.current = false;
      setTombe(valeur); vibre(30); heros.current?.saute();
    });
  }, [valeur]); // eslint-disable-line react-hooks/exhaustive-deps

  const bouge = (e) => { const d = doigt.current; if (d) toile.current.style.transform = `translate(${e.clientX - d[0]}px,${Math.min(24, e.clientY - d[1])}px) rotate(${(e.clientX - d[0]) / 6}deg)`; };
  const lache = (e) => {
    const d = doigt.current;
    if (!d) return;
    const x = e.clientX - d[0], y = e.clientY - d[1];
    doigt.current = null; setTenu(false);
    if (y < -45 || Math.hypot(x, y) < 9) { lance(x, Math.min(24, y)); return; }
    toile.current.animate([{ transform: toile.current.style.transform }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' });
    toile.current.style.transform = '';
  };
  const bloques = team.powersBlockedTurns || 0;
  const offs = Object.entries(team.powers || {}).filter(([k, p]) => POWERS[k]?.category === 'off' && (p?.charges || 0) > 0);
  const gemme = ([k, p]) => <Gemme key={k} k={k} n={p.charges} disabled={parti || busy} aria-disabled={bloques > 0} onClick={() => (bloques ? dit(T('mobile.ctrlPowersBlocked', { n: bloques })) : act('turnUsePower', { key: k }))} />;
  return (<>
    <Titre>{tombe != null ? T('mobile.ctrlDiceResult', { n: tombe }) : parti ? T('mobile.ctrlWatchBoard') : T('mobile.ctrlTitle')}</Titre>
    <div className="mn-scene" onClick={() => heros.current?.saute()}><Heros1 ref={heros} team={team} index={teamIdx} /></div>
    <div className={`mn-lancer${parti ? ' mn-parti' : ''}`}>
      {offs[0] ? gemme(offs[0]) : <span />}
      <div className={`mn-coupe${parti ? ' mn-vide' : ''}${tenu ? ' mn-tenu' : ''}`} role="button" tabIndex={0} aria-label={T('mobile.ctrlRoll')} aria-disabled={parti}
        onPointerDown={(e) => { if (parti || busy) return; doigt.current = [e.clientX, e.clientY]; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointeur simulé */ } setTenu(true); }}
        onPointerMove={bouge} onPointerUp={lache} onPointerCancel={() => { doigt.current = null; setTenu(false); toile.current.style.transform = ''; }}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lance(); } }}>
        <img src={image('coupe')} alt="" draggable={false} /><canvas ref={toile} width="360" height="360" /><img src={image('coupe-devant')} alt="" draggable={false} />
        <svg className="mn-fleches" viewBox="0 0 44 54" aria-hidden="true"><path d="M8 20 22 6l14 14" /><path d="M8 35l14-14 14 14" /><path d="M8 50l14-14 14 14" /></svg>
      </div>
      {offs[1] ? gemme(offs[1]) : <span />}
    </div>
    <Bouton disabled={parti || busy} onClick={() => lance()}>{T('mobile.ctrlRoll')}</Bouton>
    {offs.length > 2 && <div className="mn-rang">{offs.slice(2).map(gemme)}</div>}
    {turn.checkpoint && !parti && <Bouton bois disabled={busy} onClick={() => act('turnCheckpoint')}>{T('mobile.ctrlCheckpointGo')}</Bouton>}
    {dock(parti)}
  </>);
}
