// La manette du téléphone : tout le tour de l'équipe active se joue ici.
// C'est un MIROIR de `session.turn` : aucune règle du jeu, chaque bouton envoie un
// intent `turn*` que le tableau valide (premier arrivé gagne, le tableau reste
// utilisable). Une étape non couverte renvoie au tableau : rien ne bloque la partie.
import '../../styles/pouvoirs.css';
import '../../styles/manette.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { randomToken, sendIntent } from '../../logic/sessionConfig';
import { ITEMS } from '../../data/items';
import { itemImg } from '../../logic/itemAssets';
import { itemEffectLines } from '../../logic/effectText';
import { locDesc, locName } from '../../i18n/content';
import { image } from '../../monde3d/hud/images';
import Portrait from '../../monde3d/hud/Portrait';
import { sansAnimation } from '../Menu/useScene';
import { IMG, limitePlanches } from '../Pouvoirs/planches';
import { file } from '../Attente/effets';
import { Bouton, Tour, vibre } from './pieces';
import { pendant, pluie } from './images';
import De from './De';
import { Question } from './Question';
import { Arrivee, Case, Charge, Cibles, Croisement, Duel, Theme } from './Chemin';
import { Ailleurs, Boutique, Butin, CoffreDepart, Combat, Evenement } from './Rencontres';

// Phase → [écran, bloc du tour dont il a besoin, ce qui en fait un nouvel écran].
const ECRANS = {
  idle: [De], dice: [De], junction: [Croisement, 'junction', (t) => t.junction.options?.map((o) => o.id).join()], landing: [Arrivee, 'landing'],
  question: [Question, 'question', (t) => `${t.question.multiIndex}${t.question.q}`], event: [Evenement, 'event', (t) => `${t.event.key}${t.event.phase}${t.event.data?.question?.q || ''}`],
  targetPicker: [Cibles, 'targetPicker'], subjectPicker: [Theme, 'subjectPicker'], chargePicker: [Charge, 'chargePicker'], tilePicker: [Case, 'tilePicker'],
  duelChoice: [Duel, 'duel'], loot: [Butin, 'loot'], starterChest: [CoffreDepart, 'starterChest'], shopPrompt: [Boutique, 'shopPrompt'], fight: [Combat, 'fight', (t) => t.fight.phase],
};
function ecranDe(turn) {
  const [E, bloc, plus] = ECRANS[turn.phase] || [];
  if (!E || (bloc && !turn[bloc])) return [Ailleurs, 'ailleurs'];
  return [E, E === De ? 'de' : `${turn.phase}${plus ? plus(turn) : ''}`];
}

export default function Manette({ session, teamIdx, code, token, T, lastSync = 0, onglets = {}, onOnglet }) {
  const { turn } = session, team = session.teams?.[teamIdx], en = !!session.englishMode;
  const racine = useRef(null), calque = useRef(null), or = useRef(null);
  const [reduite, setReduite] = useState(false), [sac, setSac] = useState(false), [mot, setMot] = useState(null);

  useEffect(() => { vibre(200); limitePlanches(8); }, []);
  const dit = useCallback((texte) => setMot({ texte }), []);
  useEffect(() => { if (!mot) return undefined; const t = setTimeout(() => setMot(null), 2800); return () => clearTimeout(t); }, [mot]);

  // Bouton verrouillé après l'envoi, relâché dès que le tour change (ou après 4 s si
  // le tableau n'a rien fait de notre demande).
  const [busy, setBusy] = useState(false), sig = JSON.stringify(turn), vue = useRef(sig);
  useEffect(() => { if (sig !== vue.current) { vue.current = sig; setBusy(false); } }, [sig]);
  useEffect(() => { if (!busy) return undefined; const t = setTimeout(() => setBusy(false), 4000); return () => clearTimeout(t); }, [busy]);
  const act = (type, payload = {}) => {
    if (busy) return;
    setBusy(true);
    sendIntent(code, token, type, { ...payload, uid: randomToken() }).catch(() => { setBusy(false); dit(T('mobile.ctrlNotSent')); });
  };

  // L'écran affiché peut retenir la suite un instant, le temps de finir son geste.
  const [affiche, setAffiche] = useState(turn), garde = useRef(0);
  const tiens = useCallback((ms) => { garde.current = performance.now() + ms; }, []);
  useEffect(() => {
    if (!turn) return undefined;
    const reste = garde.current - performance.now();
    if (reste <= 0 || !affiche || ecranDe(turn)[1] === ecranDe(affiche)[1]) { setAffiche(turn); return undefined; }
    const t = setTimeout(() => setAffiche(turn), reste);
    return () => clearTimeout(t);
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps

  // Le tableau se signale toutes les 15 s : un long silence veut dire liaison coupée.
  const [heure, setHeure] = useState(() => Date.now());
  useEffect(() => { const h = setInterval(() => setHeure(Date.now()), 5000); return () => clearInterval(h); }, []);
  const muet = lastSync > 0 && heure - lastSync > 40000;

  // Des pièces en plus filent jusqu'à la bourse avant que le compte ne monte.
  const argent = team?.money ?? 0, [compte, setCompte] = useState(argent), avant = useRef(argent);
  useEffect(() => {
    const de = avant.current, plus = argent - de;
    avant.current = argent;
    if (!plus) return undefined;
    if (plus < 0 || sansAnimation() || !racine.current) { setCompte(argent); return undefined; }
    let vivant = true;
    const source = ['.mn-juste', '.mn-malle', '.mn-scene', '.mn-guet'].map((s) => racine.current.querySelector(s)).find(Boolean);
    pluie(calque.current, Math.min(7, plus), source?.getBoundingClientRect(), or.current?.querySelector('img').getBoundingClientRect(), file).then(() => {
      if (!vivant) return;
      or.current?.animate([{ transform: 'none' }, { transform: 'scale(1.25)', offset: 0.4 }, { transform: 'none' }], 450);
      pendant(600, (t) => { if (vivant) setCompte(Math.round(de + (plus * t) / 600)); });
    });
    return () => { vivant = false; };
  }, [argent]);

  const ailleurs = (id) => { setSac(false); setReduite(true); onOnglet?.(id); };
  const atelier = ['forge', 'alchemy', 'scribe', 'magic'].find((k) => onglets[k]);
  const dock = (off) => (
    <nav className={`mn-dock${off ? ' mn-off' : ''}`}>
      <button type="button" disabled={off} onClick={() => setSac(true)}><img src={image('besace')} alt="" />{T('mobile.ctrlBag')}</button>
      {onglets.shop && <button type="button" disabled={off} onClick={() => ailleurs('shop')}><img src={image('echoppe')} alt="" />{T('mobile.tabShop')}</button>}
      {atelier && <button type="button" disabled={off} onClick={() => ailleurs(atelier)}><img src={image('outils')} alt="" />{T('mobile.ctrlWorkshops')}</button>}
    </nav>
  );
  if (!turn || !team) return null;
  if (reduite) return <button type="button" className="mn-rappel" onClick={() => setReduite(false)}><b>{T('mobile.ctrlTitle')}</b><span>{T('mobile.ctrlExpand')}</span></button>;

  const [Ecran, cle] = ecranDe(affiche || turn);
  return (
    <div ref={racine} className={`mn${['targetPicker', 'duelChoice', 'fight'].includes((affiche || turn).phase) ? ' mn-att' : ''}`} style={{ '--c': team.color }}>
      <div className="mn-fond" aria-hidden="true"><i style={{ backgroundImage: `url("${IMG.ciel}")` }} /><i className="mn-braise" style={{ backgroundImage: `url("${IMG['ciel-rouge']}")` }} /></div>
      <header className="mn-equipe">
        <span className="mn-rosace"><i /><Portrait team={team} /></span><span className="mn-ruban"><i /><b className={team.name.length > 13 ? 'mn-long2' : undefined}>{team.name}</b></span>
        <span ref={or} className="mn-or"><img src={image('bourse')} alt={T('mobile.ctrlCoinsAlt')} /><b>{compte}</b></span>
        <button type="button" className="mn-reduit" aria-label={T('mobile.ctrlHide')} onClick={() => setReduite(true)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg></button>
      </header>
      {muet && <p className="mn-muet" role="alert">{T('mobile.ctrlReconnecting')}</p>}
      <Tour.Provider value={{ session, team, teamIdx, en, T, busy, act, calque, racine, dit, tiens, dock, sac: () => setSac(true) }}>
        <main key={cle} className="mn-page"><Ecran turn={affiche || turn} /></main>
      </Tour.Provider>
      {sac && <Sac team={team} T={T} busy={busy} ouvert={['idle', 'landing'].includes(turn.phase)} onFerme={() => setSac(false)} onUse={(key) => { setSac(false); act('turnUseConsumable', { key }); }} onEquipe={() => ailleurs('team')} />}
      <p className={`mn-mot${mot ? ' mn-la' : ''}`} role="status">{mot?.texte}</p>
      <div ref={calque} className="mn-calque" aria-hidden="true" /><div className="mn-eclair" aria-hidden="true" />
      <div className="mn-couche"><img src={image('de-5')} alt="" />{T('mobile.ctrlTurnPhone')}</div>
    </div>
  );
}

// Le sac : on touche un objet pour lire son effet, puis on l'utilise.
function Sac({ team, T, busy, ouvert, onFerme, onUse, onEquipe }) {
  const compte = useMemo(() => {
    const c = {};
    (team.bag || []).forEach((o) => { const k = o?.key || o; if (ITEMS[k]) c[k] = (c[k] || 0) + 1; });
    return c;
  }, [team.bag]);
  const L = Object.keys(compte), [choix, setChoix] = useState(null), ferme = useRef(null);
  const sel = compte[choix] ? choix : L.find((k) => ITEMS[k].slot === 'consumable') || L[0], it = ITEMS[sel], bloques = team.consumablesBlockedTurns || 0;
  useEffect(() => {
    ferme.current?.focus({ preventScroll: true });
    const f = (e) => { if (e.key === 'Escape') onFerme(); };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const places = Math.max(6, Math.ceil(L.length / 3) * 3), seServir = it?.slot === 'consumable';
  return (<>
    <div className="mn-voile" onClick={onFerme} />
    <section className="mn-sac" role="dialog" aria-label={T('mobile.ctrlYourBag')}>
      <header><h2>{T('mobile.ctrlYourBag')}</h2><button ref={ferme} type="button" className="mn-ferme" aria-label={T('common.close')} onClick={onFerme}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg></button></header>
      <div className="mn-poches">
        {Array.from({ length: places }, (_, i) => (L[i]
          ? <button key={L[i]} type="button" className={`mn-poche${L[i] === sel ? ' mn-on' : ''}`} aria-label={locName(ITEMS[L[i]])} aria-pressed={L[i] === sel} onClick={() => setChoix(L[i])}>{itemImg(ITEMS[L[i]]) ? <img src={itemImg(ITEMS[L[i]])} alt="" /> : <em>{ITEMS[L[i]].icon || '🎒'}</em>}<i />{compte[L[i]] > 1 && <span className="mn-jeton">{compte[L[i]]}</span>}</button>
          : <span key={i} className="mn-poche mn-creuse"><i /></span>))}
      </div>
      {it ? (
        <div className="mn-fiche">
          <div><b>{locName(it)}</b>{locDesc(it) && <p>{locDesc(it)}</p>}{itemEffectLines(it).map((l) => <p key={l} className="mn-effet">{l}</p>)}{seServir && bloques > 0 && <p className="mn-rouge">{T('mobile.ctrlConsoBlocked', { n: bloques })}</p>}</div>
          {seServir ? <Bouton disabled={busy || !ouvert || bloques > 0} onClick={() => onUse(sel)}>{T('mobile.ctrlUseItem')}</Bouton> : ['head', 'body', 'feet'].includes(it.slot) && <Bouton bois onClick={onEquipe}>{T('mobile.ctrlWear')}</Bouton>}
        </div>
      ) : <p className="mn-fiche">{T('mobile.ctrlBagEmpty')}</p>}
    </section>
  </>);
}
