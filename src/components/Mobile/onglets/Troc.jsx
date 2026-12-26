import { useEffect, useRef, useState } from 'react';
import { createTrade, setTradeStatus, deleteTrade } from '../../../logic/sessionConfig';
import { ITEMS, SLOTS } from '../../../data/items';
import { itemImg } from '../../../logic/itemAssets';
import { itemEffectLines } from '../../../logic/effectText';
import { craftEnabledFor } from '../../../logic/metier';
import { isDiploTrade, PACT_DEFAULT_TURNS, PACT_MIN_TURNS, PACT_MAX_TURNS } from '../../../logic/pacts';
import { tFor } from '../../../i18n';
import { locName, locDesc } from '../../../i18n/content';
import Portrait from '../../../monde3d/hud/Portrait';
import Heros from '../../Pouvoirs/Heros';
import { slotEnchants, cellKey, cellN } from './communs';
import { Page, Enseigne, Feuille, FicheObjet, Bouton, Croix, image } from './pieces';
import '../../../styles/tel-troc.css';

const I = import.meta.glob('../../../assets/telephone/troc/*.webp', { eager: true, query: '?url', import: 'default' });
const piece = (n) => I[`../../../assets/telephone/troc/${n}.webp`];
const rien = () => {}, long = (t) => ((t?.name || '').length > 16 ? 'tt-longnom' : undefined);

/* ---------- ce qu'un côté d'une offre contient ---------- */
// [{ id, nom, item | src, or, cle, enchants, porte, poids }] ; `de` : l'équipe qui possède les objets ; `mien` : c'est moi qui donne.
function contenu(spec, { de, mien, T, nomDe }) {
  const L = [], tours = (x) => x?.turns ?? PACT_DEFAULT_TURNS;
  if (spec?.forge) L.push({ id: 'forge', long: true, src: image('forge'), nom: T(mien ? 'tel.troc.forgeMoi' : 'tel.troc.forgeLui'), poids: 20 });
  if (spec?.gold) L.push({ id: 'or', src: image('bourse'), or: spec.gold, nom: T.plural('tel.troc.pieces', spec.gold), poids: spec.gold });
  for (const [i, c] of (spec?.bag || []).entries()) { const k = cellKey(c), item = ITEMS[k]; if (item) L.push({ id: `sac${i}`, bag: k, cle: k, item, enchants: [], nom: locName(item), poids: item.price || 5 }); }
  for (const s of (spec?.equip || [])) {
    const k = cellKey(de?.equipment?.[s]), item = ITEMS[k];
    L.push(item ? { id: s, equip: s, cle: k, item, enchants: slotEnchants(de, s), porte: true, nom: locName(item), poids: item.price || 5 } : { id: s, src: image('besace'), nom: T('tel.troc.partie'), poids: 5 });
  }
  if (spec?.pact) L.push({ id: 'pacte', pacte: true, long: true, src: piece('pacte'), nom: T.plural(mien ? 'tel.troc.paixMoi' : 'tel.troc.paixLui', tours(spec.pact)), poids: 20 });
  if (spec?.coalition) L.push({ id: 'coalition', long: true, src: image('pouvoir-foudre'), nom: T.plural('tel.troc.contre', tours(spec.coalition), { nom: nomDe(spec.coalition.against) }), poids: 20 });
  return L;
}
const Vue = ({ q }) => (q.item ? (itemImg(q.item) ? <img src={itemImg(q.item)} alt="" /> : <i>{q.item.icon}</i>) : <img src={q.src} alt="" />);
const Blason = ({ team, droite }) => <span className={`tt-blason${droite ? ' tt-droite' : ''}`} style={{ '--c': team?.color }}><span className="mn-pastille">{team && <Portrait team={team} />}</span><b className={long(team)}>{team?.name || '…'}</b></span>;

/* ---------- la balance ---------- */
// Où se posent n choses sur un plateau : [x, y, taille] en % de sa largeur.
function tas(n) {
  const m = n <= 2 ? n : n <= 6 ? 3 : n <= 12 ? 4 : 5, t = [0, 52, 46, 36, 29, 24][m] || 24, serre = [0, 0, 44, 31, 24, 19][m];
  return Array.from({ length: n }, (_, i) => { const r = Math.floor(i / m), ici = Math.min(m, n - r * m); return [50 + ((i % m) - (ici - 1) / 2) * serre, r * t * (n > 12 ? 0.42 : 0.66), t]; });
}
function Balance({ gauche, droite, onTouche, T }) {
  const p = (L) => L.reduce((s, q) => s + q.poids, 0), a = p(gauche), b = p(droite);
  const angle = a === b ? 0 : Math.sign(b - a) * (0.05 + 0.12 * Math.min(1, Math.abs(b - a) / (a + b + 15)));
  return (
    <div className="tt-balance" style={{ '--a': `${angle}rad`, '--dy': `${(35.4 * Math.sin(angle)).toFixed(2)}%` }} aria-hidden={onTouche ? undefined : true}>
      <img src={piece('balance-pied')} alt="" /><img className="tt-fleau" src={piece('balance-fleau')} alt="" />
      {[gauche, droite].map((L, c) => { const P = tas(L.length); return (
        <div key={c} className={`tt-plat ${c ? 'tt-plat-d' : 'tt-plat-g'}`}>
          <img src={piece(`balance-plat-${c ? 'd' : 'g'}`)} alt="" />
          <div className="tt-tas">{L.map((q, i) => {
            const Balise = onTouche ? 'button' : 'span', [x, y, t] = P[i];
            return <Balise key={q.id} {...(onTouche ? { type: 'button', 'aria-label': T('tel.troc.reprendre', { nom: q.nom }), onClick: () => onTouche(c, q) } : {})} className="tt-pose" style={{ left: `${x}%`, bottom: `${y}%`, width: `${t}%`, zIndex: 9 - Math.floor(i / 5) }}><Vue q={q} />{q.or > 0 && <b>{q.or}</b>}</Balise>;
          })}</div>
        </div>); })}
    </div>
  );
}

/* ---------- le contrat : ce que je donne à gauche, ce que je reçois à droite ---------- */
function Contrat({ donne, recoit, titres = ['donnes', 'recois'], onInfo, T }) {
  return (
    <div className="tt-contrat">
      {[donne, recoit].map((L, c) => (
        <section key={c} className={c ? 'tt-recoit' : 'tt-donne'}>
          <h3><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d={c ? 'M12 4v14M5 12l7 7 7-7' : 'M12 20V6M5 12l7-7 7 7'} /></svg></i>{T(`tel.troc.${titres[c]}`)}</h3>
          <ul>{L.length ? L.map((q) => (
            <li key={q.id} className={q.long ? 'tt-long' : ''}>{q.cle && onInfo ? <button type="button" aria-label={T('tel.troc.voir', { nom: q.nom })} onClick={() => onInfo(q)}><Vue q={q} /><span>{q.nom}{q.porte && <small>{T('tel.troc.porte')}</small>}</span>{q.enchants.length > 0 && <img className="tt-rune" src={image('enchantement')} alt="" />}</button> : <div><Vue q={q} /><span>{q.nom}</span></div>}</li>
          )) : <li className="tt-rien">{T('tel.troc.rien')}</li>}</ul>
        </section>
      ))}
    </div>
  );
}

// Échange conclu (ou raté), du point de vue de mon équipe.
export function DealToast({ trade, teamIdx, teams, onClose, T = tFor(false) }) {
  const pourMoi = trade.to_idx === teamIdx, recu = pourMoi ? trade.give : trade.want, donne = pourMoi ? trade.want : trade.give;
  const autre = teams[pourMoi ? trade.from_idx : trade.to_idx], rate = trade.status === 'failed', titre = T(rate ? 'tel.troc.rate' : 'mobile.dealDone');
  // Les objets portés ont déjà changé de main : on ne peut plus les nommer, on les compte.
  const lignes = (s, mien) => {
    const L = contenu({ ...s, equip: [] }, { de: null, mien, T, nomDe: (i) => teams[i]?.name || '' }), n = s?.equip?.length || 0;
    return n ? [...L, { id: 'equip', src: image('besace'), nom: T.plural('tel.troc.equipements', n) }] : L;
  };
  return (
    <Feuille titre={titre} onFerme={onClose} T={T} className="tt-conclu">
      <img className="tt-grande" src={image('troc')} alt="" />
      <h2>{titre}</h2>
      <p className="tt-avec">{T('tel.troc.avec', { nom: autre?.name || T('tel.troc.autreEquipe') })}</p>
      {rate ? <p className="tl-phrase">{T(trade.give?.forge || trade.want?.forge ? 'tel.troc.rateForge' : 'tel.troc.rateTroc')}</p>
        : <Contrat donne={lignes(donne, true)} recoit={lignes(recu, false)} titres={['asDonne', 'asRecu']} T={T} />}
      <div className="tl-gestes"><Bouton onClick={onClose}>{T(rate ? 'common.close' : 'mobile.great')}</Bouton></div>
    </Feuille>
  );
}

/* ---------- le ponton ---------- */
const aDesFaces = (t) => (t?.faceStock || []).length > 0;
// Les accords qu'on peut proposer. Forger, dans les deux sens : je forge son dé (il me faut des faces en réserve), sinon je lui demande de forger le mien.
function accords(session, teamIdx, hasDiplo) {
  const me = session.teams[teamIdx], forgeron = (t) => craftEnabledFor(session.extensions, t, 'forge'), moi = forgeron(me);
  const forge = (moi && aDesFaces(me)) || (!moi && session.teams.some((t, i) => i !== teamIdx && forgeron(t) && aDesFaces(t)));
  return ['free', ...(hasDiplo ? ['extort', 'gift', 'mutual', ...(session.teams.length >= 3 ? ['coalition'] : [])] : []), ...(forge ? ['forge'] : [])];
}
const SECRETS = ['extort', 'gift', 'mutual', 'coalition'];
const SIGNES = { free: () => image('troc'), extort: () => image('bourse'), gift: () => piece('pacte'), mutual: () => image('pouvoir-bouclier'), coalition: () => image('pouvoir-foudre'), forge: () => image('forge') };

// Trocs ouverts (`hasTrade`) et complots secrets (`hasDiplo`) : deux faces du même flux d'offres (table quete_trades), chacune visible si son extension est active.
export function TradeView({ session, teamIdx, code, token, trades = [], hasTrade = true, hasDiplo = false }) {
  const T = tFor(session?.englishMode);
  const [vers, setVers] = useState(null); // l'équipe avec qui je négocie
  const [accord, setAccord] = useState(null), [menu, setMenu] = useState(false);
  const [contre, setContre] = useState(null); // offre reçue qu'on contre (ou null)
  const [info, setInfo] = useState(null);
  const me = session.teams[teamIdx], nomDe = (i) => session.teams[i]?.name || `#${i}`;
  const visible = (t) => (isDiploTrade(t) ? hasDiplo : hasTrade);
  const recues = trades.filter((t) => t.to_idx === teamIdx && t.status === 'pending' && visible(t));
  const envoyees = trades.filter((t) => t.from_idx === teamIdx && t.status === 'pending' && visible(t));
  const pactes = hasDiplo ? (me.promises || []).filter((p) => p && p.turns > 0) : [], ligues = hasDiplo ? (me.coalitions || []).filter((c) => c && c.turns > 0) : [];
  const choix = accords(session, teamIdx, hasDiplo);
  const cote = (spec, i) => contenu(spec, { de: session.teams[i], mien: i === teamIdx, T, nomDe });
  const quitter = () => { setVers(null); setAccord(null); setMenu(false); setContre(null); };
  const aborder = (i) => { setContre(null); setVers(i); if (choix.length > 1) setMenu(true); else setAccord('free'); };
  const contrer = (tr) => { setContre(tr); setVers(tr.from_idx); setAccord('free'); };
  const envoyer = (toIdx, give, want) => {
    createTrade(code, token, teamIdx, toIdx, give, want).catch(rien);
    // Contre-proposition : l'offre d'origine est remplacée (refusée).
    if (contre) setTradeStatus(contre.id, 'declined').catch(rien);
    quitter();
  };
  const voir = (equipe) => (q) => setInfo({ itemKey: q.cle, team: equipe, enchants: q.enchants });
  const feuilles = <>
    {menu && <ChoixAccord choix={choix} session={session} teamIdx={teamIdx} vers={vers} T={T} onFerme={() => (accord ? setMenu(false) : quitter())} onChoisir={(k) => { setAccord(k); setMenu(false); }} />}
    {info?.itemKey && <FicheObjet itemKey={info.itemKey} loc={null} team={info.team} enchants={info.enchants} owned={false} locked={false} onAction={rien} onClose={() => setInfo(null)} T={T} />}
  </>;
  if (accord && session.teams[vers]) return <><Comptoir session={session} teamIdx={teamIdx} vers={vers} accord={accord} hasDiplo={hasDiplo} T={T} onInfo={setInfo} onQuitter={quitter} onChanger={choix.length > 1 ? () => setMenu(true) : null} onEnvoyer={envoyer} initial={contre && { give: contre.want, want: contre.give }} />{feuilles}</>;

  const autres = session.teams.map((t, i) => ({ t, i })).filter((x) => x.i !== teamIdx), parRang = autres.length <= 3 ? autres.length : Math.ceil(autres.length / 2);
  return (
    <Page session={session} teamIdx={teamIdx} lieu="large" className="tt">
      {recues.length > 0 && <Enseigne>{T.plural('tel.troc.recues', recues.length)}</Enseigne>}
      {recues.map((tr) => {
        const donne = cote(tr.want, teamIdx), recoit = cote(tr.give, tr.from_idx), secret = isDiploTrade(tr), or = me.money ?? 0;
        return (
          <article key={tr.id} className={`tt-offre${secret ? ' tt-secret' : ''}`} aria-label={T('mobile.from', { who: nomDe(tr.from_idx) })}>
            <div className="tt-duo"><Blason team={me} /><Blason team={session.teams[tr.from_idx]} droite /></div>
            <Balance gauche={donne} droite={recoit} T={T} />
            <div className="tt-papier">
              {secret && <p className="tt-sceau">{T('tel.troc.secret')}</p>}
              <Contrat donne={donne} recoit={recoit} onInfo={(q) => voir(donne.includes(q) ? me : session.teams[tr.from_idx])(q)} T={T} />
              {(tr.want?.gold || 0) > or && <p className="tl-non">{T('tel.troc.pauvre', { n: T.plural('tel.troc.pieces', or) })}</p>}
            </div>
            <div className="tt-reponse">
              <Bouton bois onClick={() => setTradeStatus(tr.id, 'declined').catch(rien)}>{T('mobile.decline')}</Bouton>
              <Bouton onClick={() => setTradeStatus(tr.id, 'accepted').catch(rien)}>{T('mobile.accept')}</Bouton>
              {/* On ne contre pas un engagement secret. */}
              {!secret && <Bouton bois className="tt-contrer" onClick={() => contrer(tr)}>{T('tel.troc.proposer')}</Bouton>}
            </div>
          </article>
        );
      })}

      <section className={`tt-quai${recues.length ? ' tt-suite' : ''}`} style={{ '--n': parRang }}>
        <Enseigne>{T('tel.troc.qui')}</Enseigne>
        <div className={`tt-equipes${autres.length > 3 ? ' tt-deux' : ''}`}>{autres.map(({ t, i }) => (
          <button key={i} type="button" aria-label={T('tel.troc.negocier', { nom: t.name })} onClick={() => aborder(i)}><span className="tt-heros"><Heros team={t} index={i} taille={0.7} /></span><b className={long(t)} style={{ '--c': t.color }}><span>{t.name}</span></b></button>
        ))}</div>
      </section>

      {envoyees.length > 0 && <Enseigne>{T.plural('tel.troc.envoyees', envoyees.length)}</Enseigne>}
      {envoyees.map((tr) => { const secret = isDiploTrade(tr), autre = session.teams[tr.to_idx], donne = cote(tr.give, teamIdx); return (
        <article key={tr.id} className={`tt-offre tt-envoyee${secret ? ' tt-secret' : ''}`}>
          <div className="tt-papier">
            <div className="tt-pour"><Blason team={autre} /><p>{T('tel.troc.attente')}</p></div>
            {secret && <p className="tt-sceau">{T('tel.troc.secret')}</p>}
            <Contrat donne={donne} recoit={cote(tr.want, tr.to_idx)} titres={['donnes', 'recevras']} onInfo={(q) => voir(donne.includes(q) ? me : autre)(q)} T={T} />
          </div>
          <Bouton bois onClick={() => deleteTrade(tr.id).catch(rien)}>{T('tel.troc.annuler')}</Bouton>
        </article>); })}

      {pactes.length + ligues.length > 0 && <section className="tt-accords tt-secret">
        <Enseigne>{T('tel.troc.promesses')}</Enseigne>
        <ul className="tt-papier">
          {pactes.map((p, n) => <li key={`p${n}`}><img src={piece('pacte')} alt="" /><span>{T.plural('tel.troc.epargnes', p.turns, { nom: nomDe(p.to) })}</span></li>)}
          {ligues.map((c, n) => <li key={`c${n}`}><img src={image('pouvoir-foudre')} alt="" /><span>{T.plural('tel.troc.allies', c.turns, { ami: nomDe(c.with), nom: nomDe(c.against) })}</span></li>)}
        </ul>
      </section>}
      <div className="tt-notes">
        {!recues.length && !envoyees.length && <p>{T('tel.troc.aucune')}</p>}
        {hasTrade && <p>{T('tel.troc.automatique')}</p>}
        {hasDiplo && <p>{T('tel.troc.secretDit')}</p>}
      </div>
      {feuilles}
    </Page>
  );
}

function ChoixAccord({ choix, session, teamIdx, vers, T, onFerme, onChoisir }) {
  const autre = session.teams[vers], forgeron = (t) => craftEnabledFor(session.extensions, t, 'forge'), moi = forgeron(session.teams[teamIdx]), titre = T('tel.troc.quoi', { nom: autre?.name || '…' });
  return (
    <Feuille titre={titre} onFerme={onFerme} T={T} className="tt-choix">
      <h2>{titre}</h2>
      <div>{choix.map((k) => {
        const non = k === 'forge' && !moi && !(forgeron(autre) && aDesFaces(autre)), secret = SECRETS.includes(k);
        return <button key={k} type="button" disabled={non} className={secret ? 'tt-tu' : ''} onClick={() => onChoisir(k)}><img src={SIGNES[k]()} alt="" /><span><b>{T(`tel.troc.${k}`)}{secret && <em>{T('tel.troc.secret')}</em>}</b><small>{T(non ? 'tel.troc.sansForgeron' : k === 'forge' ? `tel.troc.forgeDit${moi ? 'Moi' : 'Lui'}` : `tel.troc.${k}Dit`)}</small></span></button>;
      })}</div>
    </Feuille>
  );
}

/* ---------- le comptoir : composer une offre ---------- */
// Moins, champ, plus. Un appui long fait défiler, de plus en plus vite.
function Compteur({ nom, valeur, regler, min = 0, max, moins, plus, dit, champ }) {
  const fil = useRef(0), ref = useRef(regler), arrete = () => { clearTimeout(fil.current); fil.current = 0; };
  ref.current = regler;
  useEffect(() => arrete, []);
  useEffect(() => { if (valeur <= min || (max != null && valeur >= max)) arrete(); }, [valeur, min, max]); // un bouton éteint ne dit plus qu'on le lâche
  const tiens = (d) => (e) => { if (e.button) return; let n = 0; const suite = () => { ref.current((v) => v + d * (n > 22 ? 10 : n > 10 ? 5 : 1)); fil.current = setTimeout(suite, n++ ? 90 : 420); }; arrete(); suite(); };
  const touche = (d, label, off, trait) => <button type="button" aria-label={label} disabled={off} onPointerDown={champ ? tiens(d) : undefined} onPointerUp={arrete} onPointerLeave={arrete} onPointerCancel={arrete} onContextMenu={(e) => e.preventDefault()} onClick={(e) => { if (!champ || !e.detail) regler((v) => v + d); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={trait} /></svg></button>;
  return (
    <div className={`tt-compteur${champ ? ' tt-monnaie' : ''}`} role="group" aria-label={nom}>
      {touche(-1, moins, valeur <= min, 'M5 12h14')}
      {champ ? <label><img src={image('piece')} alt="" /><input type="number" inputMode="numeric" min="0" max={max} aria-label={nom} value={valeur} onFocus={(e) => e.target.select()} onChange={(e) => { const v = Math.max(0, Number(e.target.value) || 0); regler(() => v); }} /></label> : <b>{dit}</b>}
      {touche(1, plus, max != null && valeur >= max, 'M5 12h14M12 5v14')}
      {champ && <small>{dit}</small>}
    </div>
  );
}

// Produit { give, want } pour la table quete_trades. `initial` pré-remplit un échange (contre-proposition).
function Comptoir({ session, teamIdx, vers, accord, hasDiplo, initial, T, onInfo, onQuitter, onChanger, onEnvoyer }) {
  const me = session.teams[teamIdx], autre = session.teams[vers], net = (s) => ({ gold: s?.gold || 0, bag: [...(s?.bag || [])], equip: [...(s?.equip || [])] });
  const [give, setGive] = useState(() => net(initial?.give)), [want, setWant] = useState(() => net(initial?.want));
  const [turns, setTurns] = useState(PACT_DEFAULT_TURNS), [demand, setDemand] = useState(10), [peace, setPeace] = useState(false), [cible, setCible] = useState(null);
  const [etal, setEtal] = useState(0), [dernier, setDernier] = useState(null); // l'étal ouvert ; le dernier objet touché, dont on lit l'effet
  const libre = accord === 'free', forge = accord === 'forge', forgeron = (t) => craftEnabledFor(session.extensions, t, 'forge'), jeForge = forge && forgeron(me);
  const victimes = session.teams.map((t, i) => ({ t, i })).filter(({ i }) => i !== teamIdx && i !== vers), against = victimes.some((v) => v.i === cible) ? cible : (victimes[0]?.i ?? null);

  const garni = (s) => { const r = {}; if (s.gold > 0) r.gold = s.gold; if (s.bag.length) r.bag = s.bag; if (s.equip.length) r.equip = s.equip; return r; };
  const construire = () => {
    const pact = { turns };
    if (forge) return jeForge ? { give: { forge: true }, want: garni(want) } : { give: garni(give), want: { forge: true } };
    if (accord === 'extort') return { give: { pact }, want: { gold: Math.max(0, demand) } };
    if (accord === 'gift') return { give: { pact }, want: {} };
    if (accord === 'mutual') return { give: { pact }, want: { pact } };
    // Attaque commune : les deux côtés s'engagent à viser la même équipe.
    if (accord === 'coalition') return { give: { coalition: { against, turns } }, want: { coalition: { against, turns } } };
    return { give: { ...garni(give), ...(hasDiplo && peace ? { pact } : {}) }, want: garni(want) };
  };
  const offre = construire(), plein = (s) => !!(s.pact || s.coalition || s.gold || s.bag?.length || s.equip?.length);
  const non = forge ? (jeForge ? !aDesFaces(me) : !(forgeron(autre) && aDesFaces(autre))) && 'sansForgeron' : !((accord !== 'coalition' || against != null) && (plein(offre.give) || plein(offre.want))) && 'balanceVide';

  const nomDe = (i) => session.teams[i]?.name || `#${i}`, donne = contenu(offre.give, { de: me, mien: true, T, nomDe }), recoit = contenu(offre.want, { de: autre, mien: false, T, nomDe });
  const COTES = [[me, give, setGive], [autre, want, setWant]];
  const basculer = (c, champ, val) => COTES[c][2]((s) => ({ ...s, [champ]: s[champ].includes(val) ? s[champ].filter((x) => x !== val) : [...s[champ], val] }));
  const retirer = (c, q) => { if (q.or) COTES[c][2]((s) => ({ ...s, gold: 0 })); else if (q.pacte && libre) setPeace(false); else if (q.bag) basculer(c, 'bag', q.bag); else if (q.equip) basculer(c, 'equip', q.equip); };
  const ouverts = libre ? [0, 1] : forge ? [jeForge ? 1 : 0] : [], c = ouverts.includes(etal) ? etal : ouverts[0], secret = SECRETS.includes(accord) || (libre && peace && hasDiplo);
  const [equipe, spec] = COTES[c] || [];
  const stock = equipe ? [
    ...(libre && hasDiplo && !c ? [{ id: 'paix', src: piece('pacte'), nom: T('tel.troc.paix'), dit: T('tel.troc.paixDit'), on: peace, geste: () => setPeace(!peace) }] : []),
    ...Object.keys(SLOTS).map((s) => [s, cellKey(equipe.equipment?.[s])]).filter(([, k]) => ITEMS[k]).map(([s, k]) => ({ id: s, cle: k, item: ITEMS[k], porte: true, enchants: slotEnchants(equipe, s), nom: locName(ITEMS[k]), on: spec.equip.includes(s), geste: () => basculer(c, 'equip', s) })),
    ...(equipe.bag || []).filter((x) => ITEMS[cellKey(x)]).map((x, n) => { const k = cellKey(x); return { id: `sac${n}`, cle: k, item: ITEMS[k], n: cellN(x), enchants: [], nom: locName(ITEMS[k]), on: spec.bag.includes(k), geste: () => basculer(c, 'bag', k) }; }),
  ] : [];
  const lu = dernier && dernier.c === c ? stock.find((q) => q.id === dernier.id) : null, effet = lu && (lu.dit || locDesc(lu.item) || itemEffectLines(lu.item)[0] || '');
  const duree = <Compteur nom={T('tel.troc.duree')} valeur={turns} min={PACT_MIN_TURNS} max={PACT_MAX_TURNS} regler={(f) => setTurns((v) => Math.max(PACT_MIN_TURNS, Math.min(PACT_MAX_TURNS, f(v))))} moins={T('tel.troc.toursMoins')} plus={T('tel.troc.toursPlus')} dit={T.plural('tel.troc.tours', turns)} />;
  // Ce que je donne est plafonné à mon or ; ce que je demande ne l'est pas : le solde de l'autre équipe bouge.
  const or = (i) => { const [t, s, set] = COTES[i], max = i ? undefined : t.money ?? 0; return <Compteur key={i} champ nom={T(i ? 'tel.troc.orDemande' : 'tel.troc.orDonne')} valeur={s.gold} max={max} regler={(f) => set((q) => ({ ...q, gold: Math.max(0, max != null ? Math.min(max, f(q.gold)) : f(q.gold)) }))} moins={T('tel.troc.moins')} plus={T('tel.troc.plus')} dit={T('tel.troc.sur', { n: t.money ?? 0 })} />; };

  return (
    <Page session={session} teamIdx={teamIdx} lieu="ponton" fixe className={`tt tt-comptoir tt-v-${accord}${secret ? ' tt-secret' : ''}`}>
      <div className="tt-pesee">
        <button type="button" className="mn-ferme" aria-label={T('common.cancel')} onClick={onQuitter}><Croix /></button>
        <div className="tt-duo"><Blason team={me} /><Blason team={autre} droite /></div>
        <Balance gauche={donne} droite={recoit} onTouche={retirer} T={T} />
        {ouverts.length > 0 && <div className="tt-ors">{[0, 1].map((i) => (ouverts.includes(i) ? or(i) : <span key={i} />))}</div>}
      </div>
      {ouverts.length > 0 ? (
        <section className="tt-etal">
          <div className="tt-auvents" role={ouverts.length > 1 ? 'tablist' : undefined}>{ouverts.map((i) => (
            <button key={i} type="button" role={ouverts.length > 1 ? 'tab' : undefined} aria-selected={ouverts.length > 1 ? c === i : undefined} className={c === i ? 'tt-ouvert' : ''} style={{ '--c': COTES[i][0].color }} onClick={() => setEtal(i)}><i aria-hidden="true" /><b>{T(forge ? (jeForge ? 'tel.troc.monPrix' : 'tel.troc.jePaie') : i ? 'tel.troc.jeDemande' : 'tel.troc.jeDonne')}</b></button>
          ))}</div>
          <div key={c} className="tt-rayons">
            {stock.map((q) => <button key={q.id} type="button" aria-pressed={q.on} aria-label={T(q.on ? 'tel.troc.reprendre' : 'tel.troc.poser', { nom: q.nom })} onClick={() => { q.geste(); setDernier({ c, id: q.id }); }}><Vue q={q} />{q.n > 1 && <span className="mn-jeton">{q.n}</span>}{q.porte && <small>{T('tel.troc.porte')}</small>}</button>)}
            {!stock.length && <p>{T('tel.troc.etalVide')}</p>}
          </div>
          <div className="tt-lecture" aria-live="polite">
            {lu ? <><p><b>{lu.nom}</b> {!(lu.id === 'paix' && peace) && effet}</p>{lu.id === 'paix' ? peace && duree : <button type="button" onClick={() => onInfo({ itemKey: lu.cle, team: equipe, enchants: lu.enchants })}>{T('tel.troc.details')}</button>}</> : <p>{T('tel.troc.touche')}</p>}
          </div>
          {peace && libre && lu?.id !== 'paix' && <div className="tt-lecture"><p><b>{T('tel.troc.paix')}</b></p>{duree}</div>}
        </section>
      ) : (
        <section className="tt-papier tt-pacte">
          <h2>{T(`tel.troc.${accord}`)}</h2><p>{T(`tel.troc.${accord}Dit`)}</p>
          {accord === 'extort' && <div className="tt-regle"><h3>{T('tel.troc.reclame')}</h3><Compteur champ nom={T('tel.troc.orDemande')} valeur={demand} regler={(f) => setDemand((v) => Math.max(0, f(v)))} moins={T('tel.troc.moins')} plus={T('tel.troc.plus')} dit={T('tel.troc.sur', { n: autre.money ?? 0 })} /></div>}
          {accord === 'coalition' && <div className="tt-cibles"><h3>{T('tel.troc.cible')}</h3><div role="radiogroup" aria-label={T('tel.troc.cible')}>{victimes.map(({ t, i }) => <button key={i} type="button" role="radio" aria-checked={against === i} onClick={() => setCible(i)}><Blason team={t} /></button>)}</div></div>}
          <div className="tt-regle"><h3>{T('tel.troc.duree')}</h3>{duree}</div>
          <p className="tt-chut">{T('tel.troc.secretDit')}</p>
        </section>
      )}
      <div className="tt-envoi">
        {onChanger && <Bouton bois onClick={onChanger}>{T('tel.troc.changer')}</Bouton>}
        <Bouton disabled={!!non} onClick={() => onEnvoyer(vers, offre.give, offre.want)}>{T('tel.troc.envoyer')}</Bouton>
        {non && <p>{T(`tel.troc.${non}`)}</p>}
      </div>
    </Page>
  );
}
