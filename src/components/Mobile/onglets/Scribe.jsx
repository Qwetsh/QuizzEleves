import { useEffect, useRef, useState } from 'react';
import { sendIntent } from '../../../logic/sessionConfig';
import { SUBJECTS, MODULES } from '../../../data/subjects';
import { ENCHANT_EFFECTS, EFFECT_BY_ID, MAX_EFFECTS_PER_PARCHMENT, MAX_TOTAL_POWER, enchantCost, totalPower } from '../../../data/enchantPalette';
import { soundPower, soundCharge } from '../../../logic/sounds';
import { tFor } from '../../../i18n';
import { locName } from '../../../i18n/content';
import { imageIle } from '../../Chambre/images';
import { basculerFaceDe, blocageGravure, compterVierges, decrirePart, direMotif, matieresEnJeu, parcheminsGraves, partParDefaut, reglerPart } from '../../Modals/useAutel';
import { Page, Feuille, Bouton, Prix } from './pieces';
import plume from '../../../assets/telephone/scribe/plume.webp';
import sceau from '../../../assets/telephone/scribe/sceau.webp';
import '../../../styles/tel-scribe.css';

// Ordre des pierres dans scribe/runes.webp (5 × 5, voir outils/images-ateliers-tel.py de la maquette).
const PIERRES = ['timerBonus', 'reculReduction', 'reflectChance', 'stealProtection', 'lootBonusSubject', 'duelImmune', 'goldStealImmune', 'itemStealImmune', 'gainGold', 'advance', 'recharge', 'extraTime', 'shield', 'correct', 'wrong', 'roll', 'questionSubject', 'moins', 'plus', 'de1', 'de2', 'de3', 'de4', 'de5', 'de6'];
const Pierre = ({ id }) => { const i = Math.max(0, PIERRES.indexOf(id)); return <i className="tsc-rune" aria-hidden="true" style={{ backgroundPosition: `${(i % 5) * 25}% ${Math.floor(i / 5) * 25}%` }} />; };
const PASSIFS = ENCHANT_EFFECTS.filter((e) => e.kind === 'passive'), ACTIFS = ENCHANT_EFFECTS.filter((e) => e.kind === 'triggered');
const lier = (t) => t.replace(/ ([:;!?»])/g, '\u00a0$1');
const dors = (ms) => new Promise((r) => { setTimeout(r, ms); });
const son = (f) => { try { f(); } catch { /* audio indisponible */ } };
const decimal = (n, en) => { const t = String(Math.round(n * 10) / 10); return en ? t : t.replace('.', ','); };

// L'autel : le parchemin flotte, les runes sont posées sur la pierre. Une rune touchée s'écrit, puis se règle.
export function AutelView({ session, teamIdx, code, token }) {
  const en = !!session?.englishMode, T = tFor(en), team = session.teams[teamIdx];
  const [parts, setParts] = useState([]), [actif, setActif] = useState(null); // actif : l'effet que l'on règle
  const [phase, setPhase] = useState(''); // '' | grave | attend
  const [mot, setMot] = useState(null), [ile, setIle] = useState(false), [gagne, setGagne] = useState(null);
  const la = useRef(true), sac = useRef(null); sac.current = parcheminsGraves(team.bag).length;
  useEffect(() => { la.current = true; return () => { la.current = false; }; }, []);
  useEffect(() => { if (!mot) return undefined; const id = setTimeout(() => setMot(null), 3200); return () => clearTimeout(id); }, [mot]);

  const cles = matieresEnJeu(), vierges = compterVierges(team.bag), or = team.money ?? 0, fini = session.status === 'finished';
  const cout = parts.length ? enchantCost(parts) : 0, force = totalPower(parts), trop = force > MAX_TOTAL_POWER;
  const blocage = blocageGravure({ teams: session.teams, extensions: session.extensions, currentTeam: session.currentTeam, finished: fini, pendingActions: session.locked }, teamIdx, parts, { enLigne: true });
  const raison = phase === 'attend' ? T('tel.scribe.attend') : phase ? '' : mot || (!blocage ? T.plural('tel.scribe.reste', vierges)
    : fini ? T('tel.fini') : blocage === 'vide' ? T.plural('tel.scribe.commence', vierges) : blocage === 'vierge' ? T('m3d.autel.sansVierge')
      : blocage === 'or' ? (cout - or === 1 ? T('m3d.autel.manqueUne') : T('m3d.autel.manque', { n: cout - or })) : direMotif(blocage, en));
  const manque = !!mot || (!!blocage && blocage !== 'vide');

  const nomDe = (e) => (en ? e.en : e.fr).replace(/'/g, '’'), reglable = (e) => !e.binary || e.kind === 'triggered' || e.needsSubject;
  const toucher = (e) => {
    const i = parts.findIndex((p) => p.id === e.id);
    if (i >= 0) { setActif(i); return; }
    if (parts.length >= MAX_EFFECTS_PER_PARCHMENT) { setMot(direMotif('deux', en)); return; }
    setMot(null); setParts([...parts, partParDefaut(e, cles)]); setActif(reglable(e) ? parts.length : null);
  };
  const regler = (patch) => setParts((ps) => ps.map((p, j) => (j === actif ? reglerPart(p, patch, cles) : p)));
  const retirer = () => { setParts((ps) => ps.filter((_, j) => j !== actif)); setActif(null); };
  const face = (n) => { const r = basculerFaceDe(parts[actif].dice, n); if (r.refus) setMot(direMotif(r.refus, en)); else regler({ dice: r.dice }); };

  const graver = async () => {
    if (blocage || phase) return;
    const avant = sac.current, lignes = parts.map((p) => ({ id: p.id, texte: decrirePart(p, en) }));
    setActif(null); setMot(null); setPhase('grave'); son(soundPower);
    sendIntent(code, token, 'craftParchment', { parts }).catch(() => {});
    await dors(1000 * parts.length + 700);
    if (la.current) setPhase('attend');
    // Le parchemin n'est gagné que lorsqu'il est dans le sac : c'est le jeu qui le dit.
    for (let i = 0; la.current && i < 80 && sac.current <= avant; i++) await dors(100);
    if (!la.current) return;
    setPhase('');
    if (sac.current <= avant) { setMot(T('tel.scribe.silence')); return; }
    son(soundCharge); setGagne(lignes);
  };
  const ranger = () => { setGagne(null); setParts([]); setActif(null); };

  const p = parts[actif], e = p && EFFECT_BY_ID[p.id];
  const rune = (x) => { const i = parts.findIndex((q) => q.id === x.id); return <button key={x.id} type="button" className="tsc-pierre" aria-pressed={i >= 0} aria-label={nomDe(x)} disabled={!!phase} onClick={() => toucher(x)}><Pierre id={x.id} /><b>{T(`m3d.autel.court.${x.id}`)}</b></button>; };
  return (
    <Page session={session} teamIdx={teamIdx} lieu="autel" className={`tsc${phase ? ` tsc-${phase}` : ''}`} fixe>
      <section className="tsc-parchemin">
        {[0, 1].map((i) => {
          const q = parts[i], t = q ? decrirePart(q, en) : i === parts.length ? T(i ? 'm3d.autel.second' : 'm3d.autel.touche') : '';
          return (
            <button key={i} type="button" className={`tsc-ligne tsc-l${i}${q ? '' : ' tsc-vide'}${actif === i ? ' tsc-actif' : ''}`} style={{ '--i': i }} disabled={!t || !!phase} aria-label={q ? T('tel.scribe.regler', { nom: t }) : t || undefined} onClick={() => setActif(q ? i : null)}>
              {q && <Pierre key={q.id} id={q.id} />}<span key={`t${q?.id}`} className={t.length > 62 ? 'tsc-long' : ''}>{t}</span>
            </button>
          );
        })}
        {phase === 'grave' && <img className={`tsc-plume tsc-n${parts.length}`} src={plume} alt="" />}
        {phase && <img className="tsc-sceau" style={{ '--n': parts.length }} src={sceau} alt="" />}
      </section>
      <section className="tsc-prix">
        <p className={trop ? 'tsc-trop' : ''} aria-label={T('tel.scribe.puissanceDite', { n: decimal(force, en), max: MAX_TOTAL_POWER })}><b>{decimal(force, en)}<i>/{MAX_TOTAL_POWER}</i></b><small>{T('tel.scribe.puissance')}</small></p>
        <Bouton disabled={!!blocage || !!phase} onClick={graver}>{phase ? T('tel.scribe.gravure') : T('m3d.autel.graver')}</Bouton>
        <p className={cout > or ? 'tsc-trop' : ''} aria-label={T('tel.scribe.prixDit', { n: cout, or })}><Prix n={cout} /><small>{T('m3d.autel.tuAs', { n: or })}</small></p>
        <p className={`tsc-raison${manque ? ' tsc-manque' : ''}`} role="status">{lier(raison)}</p>
      </section>
      <section className="tsc-autel" key={e ? 'regle' : 'runes'}>
        {!e ? (<>
          <h2>{T('m3d.autel.toujours')}</h2><div className="tsc-rang">{PASSIFS.map(rune)}</div>
          <h2>{T('m3d.autel.declenche')}</h2><div className="tsc-rang">{ACTIFS.map(rune)}</div>
        </>) : <Reglage e={e} p={p} T={T} en={en} nom={nomDe(e)} regler={regler} face={face} matiere={() => setIle(true)} retirer={retirer} finir={() => setActif(null)} />}
      </section>
      {ile && p && <Matieres cles={cles} choix={p.subject} T={T} onChoisir={(subject) => { regler({ subject }); setIle(false); }} onFerme={() => setIle(false)} />}
      {gagne && <Feuille titre={T('tel.scribe.grave')} onFerme={ranger} T={T} className="tsc-gagne">
        <img className="tsc-cire" src={sceau} alt="" /><h2>{T('tel.scribe.grave')}</h2>
        <ul>{gagne.map((l) => <li key={l.id}><Pierre id={l.id} /><span>{l.texte}</span></li>)}</ul>
        <p>{T('tel.scribe.ensuite')}</p>
        <div className="tl-gestes"><Bouton onClick={ranger}>{T('m3d.autel.garder')}</Bouton></div>
      </Feuille>}
    </Page>
  );
}

// Régler une rune : l'anneau de force, le moment, puis les faces du dé ou la matière.
function Reglage({ e, p, T, en, nom, regler, face, matiere, retirer, finir }) {
  const anneau = useRef(null), n = e.binary ? 1 : Math.round((e.max - e.min) / e.step) + 1, i = e.binary ? 0 : Math.round((p.value - e.min) / e.step);
  const angle = (k) => (n > 1 ? -135 + (270 * k) / (n - 1) : 0), pas = (s) => regler({ value: p.value + s * e.step });
  const cle = `m3d.autel.unite${p.value > 1 ? 's' : ''}.${e.id}`, unite = e.unitLabel === '%' ? '' : T(cle);
  const tourner = (ev) => {
    if (n < 2 || (ev.type === 'pointermove' && !ev.currentTarget.hasPointerCapture(ev.pointerId))) return;
    const r = anneau.current.getBoundingClientRect(), x = ev.clientX - r.left - r.width / 2, y = ev.clientY - r.top - r.height / 2;
    if (Math.hypot(x, y) < r.width * 0.16) return;
    const a = Math.max(-135, Math.min(135, (Math.atan2(x, -y) * 180) / Math.PI)), value = e.min + Math.round(((a + 135) / 270) * (n - 1)) * e.step;
    if (value !== p.value) regler({ value });
  };
  const clavier = (ev) => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key]; if (s) { ev.preventDefault(); pas(s); } };
  const roule = e.kind === 'triggered' && p.trigger === 'roll', sujet = e.needsSubject || (e.kind === 'triggered' && p.trigger === 'questionSubject');
  return (<>
    <h2>{nom}</h2>
    {e.binary ? <p className="tsc-fixe">{T('tel.scribe.fixe')}</p> : (
      <div className="tsc-force">
        <button type="button" className="tsc-pierre" aria-label={T('m3d.autel.moins')} disabled={i <= 0} onClick={() => pas(-1)}><Pierre id="moins" /></button>
        <div ref={anneau} className="tsc-anneau" role="slider" tabIndex={0} aria-label={T('m3d.autel.anneau')} aria-valuemin={e.min} aria-valuemax={e.max} aria-valuenow={p.value} aria-valuetext={decrirePart(p, en)} onKeyDown={clavier}
          onPointerDown={(ev) => { ev.currentTarget.setPointerCapture(ev.pointerId); tourner(ev); }} onPointerMove={tourner}>
          {Array.from({ length: n }, (_, k) => <i key={k} className={k <= i ? 'tsc-lu' : ''} style={{ '--a': `${angle(k)}deg` }} />)}
          <em style={{ '--a': `${angle(i)}deg` }} />
          <span><b>{p.value}{unite ? '' : ' %'}</b>{unite && <small>{unite}</small>}</span>
        </div>
        <button type="button" className="tsc-pierre" aria-label={T('m3d.autel.plus')} disabled={i >= n - 1} onClick={() => pas(1)}><Pierre id="plus" /></button>
      </div>
    )}
    {e.kind === 'triggered' && <><h3>{T('m3d.autel.quand')}</h3><div className="tsc-rang tsc-quand">{e.triggers.map((t) => <button key={t} type="button" className="tsc-pierre" aria-pressed={p.trigger === t} onClick={() => regler({ trigger: t })}><Pierre id={t} /><b>{T(`m3d.autel.quand.${t}`)}</b></button>)}</div></>}
    {roule && <><h3>{T('m3d.autel.faces')}</h3><div className="tsc-rang tsc-des">{[1, 2, 3, 4, 5, 6].map((f) => <button key={f} type="button" className="tsc-pierre" aria-pressed={(p.dice || []).includes(f)} aria-label={T('m3d.autel.face', { n: f })} onClick={() => face(f)}><Pierre id={`de${f}`} /></button>)}</div></>}
    {sujet && <button type="button" className="tsc-matiere" onClick={matiere}><img src={imageIle(p.subject)} alt="" /><span><small>{T('m3d.autel.matiere')}</small><b>{locName(SUBJECTS[p.subject]) || p.subject}</b></span><u>{T('tel.scribe.changer')}</u></button>}
    <div className="tsc-suite"><Bouton bois onClick={retirer}>{T('m3d.autel.retirer')}</Bouton><Bouton bois onClick={finir}>{T('tel.scribe.toutes')}</Bouton></div>
  </>);
}

function Matieres({ cles, choix, T, onChoisir, onFerme }) {
  const rayons = {};
  cles.forEach((k) => { (rayons[SUBJECTS[k]?.module || ''] ??= []).push(k); });
  return (
    <Feuille titre={T('m3d.autel.matiere')} onFerme={onFerme} T={T} className="tsc-matieres">
      <h2>{T('m3d.autel.matiere')}</h2>
      {Object.entries(rayons).map(([m, l]) => <section key={m}>{MODULES[m] && <h3>{locName(MODULES[m])}</h3>}<div>{l.map((k) => (
        <button key={k} type="button" aria-pressed={k === choix} onClick={() => onChoisir(k)}><img src={imageIle(k)} alt="" loading="lazy" /><b>{locName(SUBJECTS[k]) || k}</b></button>
      ))}</div></section>)}
    </Feuille>
  );
}
