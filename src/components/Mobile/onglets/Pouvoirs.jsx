import { useEffect, useRef, useState } from 'react';
import { sendIntent } from '../../../logic/sessionConfig';
import { POWERS, MAX_CHARGES } from '../../../data/powers';
import { describePowerScale, specSlotForLevel, specOptionsFor, powerUpgradeCost, resolvePowerEffect, tierLevelsFor } from '../../../logic/powerEffects';
import { extOn } from '../../../extensions/registry';
import { tFor } from '../../../i18n';
import { locName, locDesc, loc } from '../../../i18n/content';
import { Objet, enZone } from '../../Pouvoirs/Heros';
import { IMG, plancheObjet, tourneObjet } from '../../Pouvoirs/planches';
import ZONES from '../../Pouvoirs/reperes.json';
import { LUEUR } from '../../Manette/pieces';
import { sansAnimation } from '../../Menu/useScene';
import { Page, Feuille, Bouton, Prix } from './pieces';
import '../../../styles/tel-pouvoirs.css';

const F = import.meta.glob('../../../assets/sanctuaire/objet-*.webp', { eager: true, query: '?url', import: 'default' });
const fixe = (k) => F[`../../../assets/sanctuaire/objet-${k}.webp`];
const DE = { def: Object.keys(POWERS).filter((k) => POWERS[k].category !== 'off'), off: Object.keys(POWERS).filter((k) => POWERS[k].category === 'off') };
const lueur = (k) => LUEUR[k] || POWERS[k].color;
const pct = (x) => Math.round(x * 100), faces = (d) => String(d).replace(/^d/, '');

// Ce que le pouvoir fait aujourd'hui, en phrases, d'après ses vraies valeurs.
function effets(k, niveau, maitrise, T) {
  if (!maitrise || !POWERS[k].tree) return [locDesc(POWERS[k].levels[Math.min(niveau, POWERS[k].levels.length) - 1])];
  const e = resolvePowerEffect({ powers: { [k]: { level: niveau } } }, k, true), f = (c, v) => T(`tel.pouvoirs.fx.${c}`, v), p = (c, n) => T.plural(`tel.pouvoirs.fx.${c}`, n);
  const L = {
    reduceRecul: () => [p('recul', e.amount), e.bonusMoney && f('reculOr', { n: e.bonusMoney }), e.passiveReduce && p('passif', e.passiveReduce)],
    hideAnswers: () => [p('indice', e.count), e.secondChance && f('encoreUne', { p: pct(e.secondChance) }), e.bonusTime && f('temps', { n: e.bonusTime })],
    reroll: () => [f(e.mode || 'replace'), e.refundChance && f('garde', { p: pct(e.refundChance) }), e.minRoll && f('min', { n: e.minRoll })],
    reculTarget: () => [typeof e.amount === 'number' ? p('foudre', e.amount) : f(e.flat ? 'foudreDePlus' : 'foudreDe', { f: faces(e.amount), n: e.flat }), e.opportuniste && f('opportuniste', { f: faces(e.opportuniste) })],
    timerReduce: () => [f('sablier', { n: T.lang === 'en' ? e.divisor : String(e.divisor).replace('.', ',') }), e.autoTarget && f('surToi')],
    multiQuestion: () => [p('double', e.add), e.bonusChance && f('encoreQuestion', { p: pct(e.bonusChance) })],
  }[e.type];
  return L ? L().filter(Boolean) : [describePowerScale(k, niveau, true, T.lang === 'en')];
}

const Charges = ({ n, T }) => <span className="tp-charges" role="img" aria-label={T.plural('tel.pouvoirs.charges', n, { max: MAX_CHARGES })}>{Array.from({ length: MAX_CHARGES }, (_, i) => <i key={i} className={i < n ? 'tp-plein' : ''} />)}</span>;
const Manque = ({ prix, argent, locked, T }) => (locked ? <p className="tl-non">{T('tel.attends')}</p> : argent < prix ? <p className="tl-non">{T.plural('tel.pouvoirs.manque', prix - argent)}</p> : null);
const Avec = ({ prix, children }) => <span className="tp-avec">{children}<Prix n={prix} /></span>;
// Une pierre sertie : un numéro de niveau, ou le signe d'une voie.
const Pierre = ({ children, className = '' }) => <span className={`tp-pierre ${className}`} aria-hidden="true"><i /><b>{children}</b></span>;

// Ce que contient l'état d'un pouvoir, calculé une fois.
function lit(t, k, maitrise) {
  const p = POWERS[k], e = t.powers?.[k], arbre = maitrise && p.tree, niveau = e?.level ?? 1, max = arbre ? p.tree.scale.length : p.levels?.length || 3;
  const attente = arbre && e ? (niveau >= 5 && !e.spec5 && specOptionsFor(k, 'spec5').length ? 'spec5' : niveau >= 10 && !e.spec10 && specOptionsFor(k, 'spec10').length ? 'spec10' : null) : null;
  return { k, p, e, arbre, niveau, max, attente, charges: e?.charges ?? 0, prix: niveau < max ? powerUpgradeCost(k, niveau, maitrise) : null, recharge: p.price || 15 };
}
function phrase({ k, p, arbre }, n) {
  const L = arbre ? loc(p.tree, 'scaleDesc') : null;
  return arbre ? (Array.isArray(L) && L[n - 1]) || describePowerScale(k, n, true) : locDesc(p.levels[n - 1]);
}
const sansNiveau = (s) => { const x = s.replace(/^(Niv|Lvl)\.?\s*\d+\s*:\s*/, ''); return x.charAt(0).toUpperCase() + x.slice(1); };

// L'arbre : un sentier de lumière descend de l'île, passe de pierre en pierre et se sépare en trois aux niveaux 5 et 10.
const PAS = { 1: [180, 30], 2: [290, 62], 3: [180, 98], 4: [70, 130], 5: [180, 172], 6: [180, 384], 7: [290, 416], 8: [180, 452], 9: [70, 484], 10: [180, 526] };
const COURT = { 1: [52, 46], 2: [308, 150], 3: [52, 254] }, VOIES = [62, 180, 298], HAUT = { spec5: 272, spec10: 626 };
const trait = ([a, b], [c, d]) => `M${a} ${b}C${a} ${(b + d) / 2} ${c} ${(b + d) / 2} ${c} ${d}`;
function Arbre({ S, onNiveau, onVoie, T }) {
  const { k, e, arbre, niveau, max, attente, prix } = S, P = arbre ? PAS : COURT, H = arbre ? 712 : 310, traits = [];
  const mene = (a, b, oui, appel) => traits.push({ d: trait(a, b), c: oui ? 'tp-vif' : appel ? 'tp-ouvert' : '' });
  for (let n = 1; n < max; n++) {
    if (!P[n + 1]) break;
    const slot = arbre && specSlotForLevel(n);
    if (!slot) { mene(P[n], P[n + 1], niveau > n); continue; }
    specOptionsFor(k, slot).forEach((o, i) => { const g = [VOIES[i], HAUT[slot]]; mene(P[n], g, e?.[slot] === o.key, attente === slot); mene(g, P[n + 1], e?.[slot] === o.key && niveau > n); });
  }
  if (arbre && P[max]) specOptionsFor(k, 'spec10').forEach((o, i) => mene(P[max], [VOIES[i], HAUT.spec10], e?.spec10 === o.key, attente === 'spec10'));
  const ou = ([x, y]) => ({ left: `${x / 3.6}%`, top: `${(y / H) * 100}%` });
  return (
    <div className={`tp-arbre${arbre ? '' : ' tp-court'}`} style={{ aspectRatio: `360/${H}`, '--p': lueur(k) }}>
      <svg viewBox={`0 0 360 ${H}`} aria-hidden="true">{['', 'tp-ouvert', 'tp-vif'].map((c) => traits.filter((t) => t.c === c).map((t) => <g key={t.d} className={c}><path d={t.d} />{c === 'tp-vif' && <path d={t.d} />}</g>))}</svg>
      {Array.from({ length: max }, (_, i) => i + 1).filter((n) => P[n]).map((n) => {
        const etat = n < niveau ? 'fait' : n === niveau ? 'ici' : n === niveau + 1 ? 'suite' : 'loin';
        return (
          <button key={n} type="button" className={`tp-noeud tp-${etat}`} style={ou(P[n])} onClick={() => onNiveau(n)} aria-label={`${T('tel.pouvoirs.niveau', { n })}, ${T(`tel.pouvoirs.${{ fait: 'acquis', ici: 'ici', suite: 'suivant', loin: 'plusTard' }[etat]}`, { n: n - 1 })}`}>
            <Pierre>{n}</Pierre>{etat === 'suite' && prix != null && <Prix n={prix} />}
            {!arbre && <span className="tp-a-cote">{phrase(S, n)}</span>}
          </button>
        );
      })}
      {arbre && ['spec5', 'spec10'].map((slot) => specOptionsFor(k, slot).map((o, i) => {
        const pris = e?.[slot] === o.key;
        return (
          <button key={o.key} type="button" className={`tp-voie ${pris ? 'tp-prise' : e?.[slot] ? 'tp-fermee' : attente === slot ? 'tp-ouverte' : 'tp-loin'}`} style={ou([VOIES[i], HAUT[slot]])} onClick={() => onVoie(slot, o.key)}>
            <Pierre>{o.icon}</Pierre><b>{locName(o)}</b>
          </button>
        );
      }))}
    </div>
  );
}

// La fiche d'un niveau.
function FicheNiveau({ S, n, argent, owned, locked, onAction, onClose, T }) {
  const { k, p, e, arbre, niveau, prix } = S, slot = arbre ? specSlotForLevel(n) : null, voie = arbre && specOptionsFor(k, 'spec5').find((o) => o.key === e?.spec5);
  const r = voie ? tierLevelsFor(k).indexOf(n) : -1, renfort = r >= 0 && loc(voie, 'tierDesc')?.[r], cout = n > 1 ? (arbre ? p.tree.upgradeCosts : p.upgradeCosts)?.[n - 2] : null, suite = n === niveau + 1;
  return (
    <Feuille titre={T('tel.pouvoirs.niveau', { n })} onFerme={onClose} T={T} className="tp-fiche">
      <header style={{ '--p': lueur(k) }}><Pierre className={n <= niveau ? '' : 'tp-sombre'}>{n}</Pierre><div><h2>{T('tel.pouvoirs.niveau', { n })}</h2><p>{T(`tel.pouvoirs.${n < niveau ? 'acquis' : n === niveau ? 'ici' : suite ? 'suivant' : 'coute'}`, { n: cout })}</p></div></header>
      <p className="tl-phrase">{phrase(S, n)}</p>
      {renfort && <ul className="tl-effets"><li>{locName(voie)} : {sansNiveau(renfort)}</li></ul>}
      {slot && <ul className="tl-effets">{specOptionsFor(k, slot).map((o) => <li key={o.key}>{locName(o)}</li>)}</ul>}
      {owned && suite && prix != null && <div className="tl-gestes">
        <Bouton disabled={locked || argent < prix} onClick={() => onAction('upgradePower', { key: k })}><Avec prix={prix}>{T('tel.pouvoirs.debloquer')}</Avec></Bouton>
        <Manque prix={prix} argent={argent} locked={locked} T={T} />
      </div>}
      {owned && n > niveau + 1 && <p className="tl-non">{T('tel.pouvoirs.plusTard', { n: n - 1 })}</p>}
    </Feuille>
  );
}

// La fiche d'un carrefour : les trois pierres, et ce que donne celle qu'on touche.
function FicheVoie({ S, slot, vue, onVue, owned, locked, onAction, onClose, T }) {
  const { k, e, niveau } = S, L = specOptionsFor(k, slot), o = L.find((x) => x.key === vue) || L[0], pris = e?.[slot], n = slot === 'spec10' ? 10 : 5, ultime = n === 10;
  const paliers = slot === 'spec5' && o.tierDesc ? loc(o, 'tierDesc') : null, rangs = tierLevelsFor(k), libre = !pris && niveau >= n;
  const titre = T(`tel.pouvoirs.${libre && owned ? (ultime ? 'choisirUltime' : 'choisir') : ultime ? 'titreUltimes' : 'titreVoies'}`);
  return (
    <Feuille titre={titre} onFerme={onClose} T={T} className="tp-fiche">
      <h2 className="tp-titre">{titre}</h2>
      <div className="tp-trois" style={{ '--p': lueur(k) }}>{L.map((x) => <button key={x.key} type="button" aria-pressed={x === o} aria-label={locName(x)} className={pris && pris !== x.key ? 'tp-fermee' : ''} onClick={() => onVue(x.key)}><Pierre>{x.icon}</Pierre></button>)}</div>
      <div key={o.key} className="tp-detail">
        <h3>{locName(o)}</h3><p>{locDesc(o)}</p>
        {paliers && <ul className="tl-effets">{paliers.map((d, i) => <li key={d} className={pris === o.key && niveau >= rangs[i] ? 'tp-gagne' : ''}>{T('tel.pouvoirs.auNiveau', { n: rangs[i], quoi: sansNiveau(d) })}</li>)}</ul>}
      </div>
      {owned && libre ? <div className="tl-gestes">
        <Bouton disabled={locked} onClick={() => onAction('chooseSpec', { key: k, slot, specKey: o.key })}>{T(ultime ? 'tel.pouvoirs.prendreUltime' : 'tel.pouvoirs.prendre')}</Bouton>
        <p className={locked ? 'tl-non' : 'tp-regle'}>{T(locked ? 'tel.attends' : 'tel.pouvoirs.definitif')}</p>
      </div> : <p className="tp-regle tp-fin">{T(`tel.pouvoirs.${pris ? (pris === o.key ? 'taVoie' : 'autreVoie') : libre ? 'pasEncore' : 'aNiveau'}`, { n })}</p>}
    </Feuille>
  );
}

// L'autel d'un pouvoir : son objet tourne sur son île, l'arbre descend dessous.
function Autel({ S, t, session, teamIdx, owned, locked, act, onRetour, T }) {
  const { k, p, e, arbre, niveau, max, attente, charges, prix, recharge } = S, objet = useRef(null), retour = useRef(null), [pret, setPret] = useState(false), [fiche, setFiche] = useState(null), fin = useRef(onRetour);
  fin.current = onRetour;
  const tourne = (ms, n) => { if (!sansAnimation()) tourneObjet(objet.current, k, ms, n); };
  useEffect(() => { let vivant = true; plancheObjet(k).then(() => { if (vivant) setPret(true); }).catch(() => {}); retour.current?.focus({ preventScroll: true }); return () => { vivant = false; }; }, [k]);
  useEffect(() => { if (!pret) return undefined; const a = requestAnimationFrame(() => tourne(1500, 2)); return () => cancelAnimationFrame(a); }, [pret, niveau, charges, e?.spec5, e?.spec10]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (fiche) return undefined; const f = (x) => { if (x.key === 'Escape') fin.current(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [fiche]);
  const agit = (type, payload) => { act(type, payload); setFiche(null); }, monTour = session.currentTeam === teamIdx;
  const ultime = !arbre || !owned ? null : (() => {
    const fx = resolvePowerEffect(t, k, true);
    if (k === 'relance' && fx.swapWithLeader) return { ordre: 'relanceSwap', mot: 'echange', cout: fx.swapCost || 5 };
    if (k === 'bouclier' && fx.totalImmune) return { ordre: 'shieldImmunity', mot: 'immunite', cout: fx.immuneCost || 5, tours: fx.immuneTurns || 2, deja: (t.totalImmuneTurns ?? 0) > 0 };
    return null;
  })();
  const non = ultime && (!monTour ? 'pasTonTour' : ultime.deja ? 'dejaImmune' : charges < ultime.cout ? 'ilFaut' : null);
  return (<>
    <section className="tp-autel" style={{ '--p': lueur(k) }}>
      <button ref={retour} type="button" className="tp-retour" aria-label={T('tel.pouvoirs.retour')} onClick={onRetour}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" /></svg></button>
      <button type="button" className="tp-socle" aria-label={T('tel.pouvoirs.tourner', { nom: locName(p) })} onClick={() => tourne(1300, 1)}>
        <span className="cp-ile cp-bob"><span className="cp-lueur" /><img src={IMG[`ile-${k}`]} alt="" />{pret ? <Objet ref={objet} k={k} style={enZone(ZONES.objet)} /> : <img src={fixe(k)} alt="" style={enZone(ZONES.objet)} />}</span>
      </button>
      <div className="tp-etat">
        <h1>{locName(p)}</h1><p>{T('tel.pouvoirs.niveauSur', { n: niveau, max })}</p>
        <Charges n={charges} T={T} />
        {owned && charges < MAX_CHARGES && <Bouton bois disabled={locked || t.money < recharge} onClick={() => act('buyPowerCharge', { key: k })}><Avec prix={recharge}>{T('tel.pouvoirs.recharger')}</Avec></Bouton>}
        {owned && (charges >= MAX_CHARGES ? <p>{T('tel.pouvoirs.pleines')}</p> : <Manque prix={recharge} argent={t.money} locked={locked} T={T} />)}
      </div>
      <div className="tp-effet">{effets(k, niveau, !!arbre, T).map((l) => <p key={l}>{l}</p>)}</div>
      {!owned ? <p className="tl-lecture">{T('tel.pouvoirs.lecture')}</p> : <div className="tp-geste">
        {ultime && <><Bouton disabled={locked || !!non} onClick={() => act(ultime.ordre, {})}>{T(`tel.pouvoirs.${ultime.mot}`)}</Bouton><p>{T(`tel.pouvoirs.${ultime.mot}Dit`, { n: ultime.tours })} {T(locked ? 'tel.attends' : `tel.pouvoirs.${non || 'coutCharges'}`, { n: ultime.cout })}</p></>}
        {attente ? <Bouton className="tp-appelle" onClick={() => setFiche({ slot: attente })}>{T(attente === 'spec10' ? 'tel.pouvoirs.choisirUltime' : 'tel.pouvoirs.choisir')}</Bouton>
          : prix != null ? <Bouton onClick={() => setFiche({ n: niveau + 1 })}><Avec prix={prix}>{T('tel.pouvoirs.ameliorer')}</Avec></Bouton>
            : !ultime && <p className="tp-sommet">{T('tel.pouvoirs.max')}</p>}
      </div>}
    </section>
    <Arbre S={S} T={T} onNiveau={(n) => setFiche({ n })} onVoie={(slot, vue) => setFiche({ slot, vue })} />
    {fiche?.n && <FicheNiveau S={S} n={fiche.n} argent={t.money ?? 0} owned={owned} locked={locked} onAction={agit} onClose={() => setFiche(null)} T={T} />}
    {fiche?.slot && <FicheVoie S={S} slot={fiche.slot} vue={fiche.vue} onVue={(vue) => setFiche({ ...fiche, vue })} owned={owned} locked={locked} onAction={agit} onClose={() => setFiche(null)} T={T} />}
  </>);
}

// Une île du sanctuaire : éveillée si l'équipe a le pouvoir, endormie sinon.
function Ile({ S, i, owned, onOuvre, T }) {
  const { k, p, e, niveau, charges } = S, attente = owned && S.attente, nom = locName(p), dits = T.plural('tel.pouvoirs.charges', charges, { max: MAX_CHARGES });
  return (
    <button type="button" className={`tp-ile${e ? '' : ' tp-dort'}${attente ? ' tp-appel' : ''}`} style={{ '--p': lueur(k), '--n': i }} data-pouvoir={k} onClick={onOuvre}
      aria-label={!e ? T('tel.pouvoirs.dort', { nom, prix: p.price }) : attente ? T('tel.pouvoirs.voieIci', { nom }) : T('tel.pouvoirs.ouvrir', { nom, n: niveau, charges: dits })}>
      <span className="cp-ile cp-bob"><span className="cp-lueur" /><img src={IMG[`ile-${k}`]} alt="" /><img src={fixe(k)} alt="" style={enZone(ZONES.objet)} /></span>
      <span className="tp-plaque"><b>{nom}</b></span>
      {!e ? <Prix n={p.price} /> : attente ? <em>{T('tel.pouvoirs.choisir')}</em> : <span className="tp-sous"><small>{T('tel.pouvoirs.niveau', { n: niveau })}</small><Charges n={charges} T={T} /></span>}
    </button>
  );
}

// Le sanctuaire : trois îles de défense, trois îles d'attaque. On en touche une pour s'en approcher.
export function PowersView({ session, teamIdx, owned, code, token }) {
  const T = tFor(session?.englishMode), t = session.teams[teamIdx], maitrise = extOn(session.extensions, 'mastery');
  const [ouvert, setOuvert] = useState(null), [achat, setAchat] = useState(null);
  const locked = (session.currentTeam === teamIdx && !!session.locked) || session.status === 'finished';
  const act = (type, payload) => { if (owned && code && token) sendIntent(code, token, type, payload).catch(() => {}); };
  useEffect(() => { setOuvert(null); setAchat(null); }, [teamIdx]);
  const page = { session, teamIdx }, ici = ouvert && t.powers?.[ouvert] ? ouvert : null, veut = achat && !t.powers?.[achat] ? POWERS[achat] : null;
  if (ici) return (
    <Page {...page} key={ici} lieu={IMG[POWERS[ici].category === 'off' ? 'ciel-rouge' : 'ciel']} className="tp tp-pres">
      <Autel S={lit(t, ici, maitrise)} t={t} session={session} teamIdx={teamIdx} owned={owned} locked={locked} act={act} onRetour={() => setOuvert(null)} T={T} />
    </Page>
  );
  return (
    <Page {...page} key="ciel" lieu={IMG.ciel} className="tp tp-large">
      <div className="tp-sanctuaire">
        {['def', 'off'].map((c) => (
          <section key={c}><h2>{T(`tel.pouvoirs.${c}`)}</h2>
            {DE[c].map((k, i) => <Ile key={k} S={lit(t, k, maitrise)} i={i} owned={owned} T={T} onOuvre={() => (t.powers?.[k] ? setOuvert(k) : setAchat(k))} />)}
          </section>
        ))}
      </div>
      {veut && <Feuille titre={locName(veut)} onFerme={() => setAchat(null)} T={T} className="tp-fiche">
        <header className="tp-dormeur"><img src={fixe(achat)} alt="" /><div><h2>{locName(veut)}</h2><p>{T(`tel.pouvoirs.${veut.category === 'off' ? 'off' : 'def'}`)}</p></div></header>
        {effets(achat, 1, maitrise, T).map((l) => <p key={l} className="tl-phrase">{l}</p>)}
        {owned ? <div className="tl-gestes">
          <Bouton disabled={locked || (t.money ?? 0) < veut.price} onClick={() => { act('buyPower', { key: achat }); setAchat(null); }}><Avec prix={veut.price}>{T('tel.pouvoirs.reveiller')}</Avec></Bouton>
          <Manque prix={veut.price} argent={t.money ?? 0} locked={locked} T={T} />
        </div> : <p className="tp-regle tp-fin">{T('tel.pouvoirs.lecture')}</p>}
      </Feuille>}
    </Page>
  );
}
