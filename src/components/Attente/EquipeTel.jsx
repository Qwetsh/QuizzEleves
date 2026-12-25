// Le téléphone d'un élève avant la partie : taper le code (CodeTel), puis créer son
// équipe (EquipeTel) : nom et héros, langue s'il y a lieu, défense, attaque, attente.
// La fiche part dès le nom choisi : le tableau montre l'équipe en train de se préparer.
// Sert aussi au jeu en ligne, à côté de la salle (Online/OnlineLobby).
import '@fontsource/archivo-black/400.css';
import '@fontsource/hanken-grotesk/600.css';
import '../../styles/pouvoirs.css';
import '../../styles/attente.css';
import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchLobbyTeams, subscribeLobby, upsertLobbyTeam } from '../../logic/sessionConfig';
import { couleurLibre, couleursLobby, fichesVives, nomsLobby } from '../../logic/lobbyTeams';
import { tFor } from '../../i18n';
import { locDesc, locName } from '../../i18n/content';
import { CHARACTERS, characterById } from '../../data/characters';
import { POWERS } from '../../data/powers';
import { sansAnimation } from '../Menu/useScene';
import Heros, { Objet, enZone } from '../Pouvoirs/Heros';
import { IMG, dessine, limitePlanches, oublie, plancheObjet, tourneObjet } from '../Pouvoirs/planches';
import ZONES from '../Pouvoirs/reperes.json';
import { dodo, eclat, file, signal } from './effets';
import ileTele from '../../assets/attente/ile-tele.webp';
import tetes from '../../assets/attente/tetes.webp';

const IDS = CHARACTERS.map((c) => c.id);
// Ordre des têtes dans tetes.webp (6 × 5). Un personnage ajouté plus tard montre son dessin.
const TETES = 'aviatrice gameur robot drone alien mecano pilote martien singe dragon baroudeuse streamer mercenaire exploratrice cosmonaute lezard mystique capitaine lapin felin renard loup ours lievre panda aigle dragonnet cerf herisson tigre'.split(' ');
const fondTete = (c) => { const n = TETES.indexOf(c.id); return n < 0 ? { background: `url("${c.body}") center/contain no-repeat` } : { backgroundImage: `url("${tetes}")`, backgroundPosition: `${(n % 6) * 20}% ${Math.floor(n / 6) * 25}%` }; };
const DE = (cat) => Object.keys(POWERS).filter((k) => POWERS[k].category === cat);
const LUEUR = { bouclier: '#5aa0ff', indice: '#ffc93a', relance: '#b06aff', foudre: '#ffb52e', sablier: '#ff6ab8', double: '#ff7a3a' };
const lueur = (k) => LUEUR[k] || POWERS[k].color;
const Fleche = ({ d }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d > 0 ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'} /></svg>;

export function Ecran({ plein, attaque, couleur, vol, pas, children }) {
  return (
    <div className={`sa-tel${plein ? ' sa-plein' : ''}${attaque ? ' sa-att' : ''}`} data-pas={pas} style={{ '--c': couleur }}>
      <div className="sa-fond" aria-hidden="true">
        <div className="sa-ciel" style={{ '--ciel': `url("${IMG.ciel}")` }} />
        <div className="sa-ciel sa-rouge" style={{ '--ciel': `url("${IMG['ciel-rouge']}")` }} />
      </div>
      <div className="sa-page">{children}</div>
      <div ref={vol} className="cp-vol sa-vol" aria-hidden="true" />
    </div>
  );
}

/** La petite télé et ses quatre lettres. Sans `setVal`, on les lit seulement ; `attend` les fait clignoter ; `refuse` : ce code vient d'être refusé. */
export function PetiteTele({ val, setVal, onOk, label, champ, attend = false, refuse = false }) {
  const ecrit = (e) => {
    const v = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
    // Sur un code refusé, la lettre suivante en commence un autre : rien à effacer.
    setVal(refuse && val.length === 4 && v.length === 5 ? v[Math.max(0, e.target.selectionStart - 1)] : v.slice(0, 4));
  };
  return (
    <label className={`sa-petite${attend ? ' sa-cherche' : ''}`}>
      <img src={ileTele} alt="" />
      <span className="sa-vitre2">
        {[0, 1, 2, 3].map((k) => <b key={k} className={k === Math.min(val.length, 3) ? 'sa-ici' : ''}>{val[k] || ''}</b>)}
        {setVal && (
          <input ref={champ} value={val} aria-label={label} autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false}
            onChange={ecrit} onKeyDown={(e) => { if (e.key === 'Enter') onOk(); }} />
        )}
      </span>
    </label>
  );
}

// Les quatre lettres s'écrivent dans la petite télé.
export function CodeTel({ code, setCode, error, connecting, T = tFor(false) }) {
  const [val, setVal] = useState(code || ''), [faux, setFaux] = useState(false);
  useEffect(() => { if (error) setFaux(true); }, [error]);
  const ok = () => { if (val.length < 4 || connecting) return; if (val === code) { setCode(''); setTimeout(() => setCode(val)); } else setCode(val); };
  return (
    <Ecran plein pas="code">
      <header className="sa-logo"><h1>{T('mobile.appTitle')}</h1></header>
      <PetiteTele val={val} setVal={(v) => { setFaux(false); setVal(v); }} onOk={ok} label={T('mobile.enterCode')} refuse={faux && !!error} />
      <p className={`sa-dit${faux && error ? ' sa-faux' : ''}`} role="status">{faux && error ? error : T('mobile.enterCode')}</p>
      <button type="button" className="sa-gros-b" disabled={val.length < 4 || connecting} onClick={ok}>{T(connecting ? 'mobile.connecting' : 'mobile.join')}</button>
    </Ecran>
  );
}

function Titre({ children, retour, T }) {
  return <header>{retour && <button type="button" className="sa-retour" onClick={retour} aria-label={T('mobile.goBack')}><Fleche d={-1} /></button>}<h1>{children}</h1></header>;
}

/** `plein` : l'écran entier d'un téléphone ; sinon il remplit la boîte où on le pose. */
export default function EquipeTel({ code, token, lv2Mode = false, englishMode = false, plein = false, enLigne = false }) {
  const T = tFor(englishMode);
  const [pas, setPas] = useState('charge');
  const [fiche, setFiche] = useState({ name: '', character: IDS[0], power_def: null, power_off: null, lv2: null, ready: false });
  const [couleur, setCouleur] = useState('#d63a3a'), [nomVu, setNomVu] = useState('');
  const [envoi, setEnvoi] = useState(false), [erreur, setErreur] = useState(null);
  const vivant = useRef(true), aJour = useRef(fiche), teinte = useRef(couleur), retiree = useRef(false), vol = useRef(null), heros = useRef(null), champ = useRef(null);
  const change = (q) => { aJour.current = { ...aJour.current, ...q }; setFiche(aJour.current); };
  useEffect(() => { vivant.current = true; if (plein) limitePlanches(10); return () => { vivant.current = false; oublie(); }; }, [plein]);

  // La couleur de l'équipe, et son nom s'il est déjà pris, viennent de la liste entière.
  const situe = useCallback((rows) => {
    const vives = fichesVives(rows), i = vives.findIndex((r) => r.token === token);
    teinte.current = i < 0 ? couleurLibre(vives) : couleursLobby(vives)[i];
    setCouleur(teinte.current);
    if (i >= 0) setNomVu(nomsLobby(vives)[i]);
    return rows.find((r) => r.token === token);
  }, [token]);
  const sort = useCallback(() => { retiree.current = true; setPas('retire'); }, []);
  const relire = useCallback(async () => {
    const r = situe(await fetchLobbyTeams(code));
    if (r?.removed && !retiree.current && vivant.current) sort();
    return r;
  }, [code, situe, sort]);

  // Au départ : reprend l'équipe si ce téléphone en avait déjà une (page rechargée).
  useEffect(() => {
    let la = true;
    (async () => {
      let r = null, pris = [];
      try {
        const rows = await fetchLobbyTeams(code);
        if (!la) return;
        r = situe(rows); pris = fichesVives(rows).map((x) => x.character);
      } catch { /* hors réseau : on commence quand même, l'envoi le dira */ }
      if (!la) return;
      if (r?.removed) { sort(); return; }
      if (r) change({ name: r.name || '', character: characterById(r.character) ? r.character : IDS[0], power_def: r.power_def, power_off: r.power_off, lv2: r.lv2, ready: !!r.ready });
      else {
        const libres = IDS.filter((k) => !pris.includes(k)), l = libres.length ? libres : IDS;
        change({ character: l[Math.floor(Math.random() * l.length)] });
      }
      setPas(r?.ready ? 'pret' : 'equipe');
    })();
    const arret = subscribeLobby(code, (p) => { if (p?.new?.token === token) relire().catch(() => {}); });
    // Le direct meurt sans bruit quand l'écran s'éteint : on relit au réveil, et de temps en temps.
    const f = () => { if (document.visibilityState === 'visible' && aJour.current.name) relire().catch(() => {}); };
    document.addEventListener('visibilitychange', f);
    const t = setInterval(f, 20000);
    return () => { la = false; arret(); clearInterval(t); document.removeEventListener('visibilitychange', f); };
  }, [code, token]); // eslint-disable-line react-hooks/exhaustive-deps

  // Envoie toute la fiche à chaque fois : un envoi perdu est rattrapé par le suivant.
  const envoie = async (q) => {
    change(q);
    setErreur(null);
    const f = aJour.current;
    try {
      const r = await upsertLobbyTeam(code, token, {
        name: f.name.trim(), emoji: characterById(f.character)?.badge || '\u{1F3B2}', character: f.character, color: teinte.current,
        power_def: f.power_def, power_off: f.power_off, lv2: lv2Mode ? f.lv2 : null, ready: f.ready, ...(retiree.current ? { removed: false } : {}),
      });
      if (!vivant.current) return false;
      if (r?.removed) { sort(); return false; }
      retiree.current = false;
      relire().catch(() => {});
      return true;
    } catch {
      if (vivant.current) setErreur(T('mobile.sendRetry'));
      return false;
    }
  };

  const complet = !!(fiche.power_def && fiche.power_off && (!lv2Mode || fiche.lv2)), nomme = !!fiche.name.trim();
  const avance = async (vers) => {
    if (envoi) return;
    if (!nomme) { champ.current?.focus(); return; }
    setEnvoi(true);
    const ok = await envoie({ ready: vers === 'pret' });
    if (!vivant.current) return;
    setEnvoi(false);
    if (ok) setPas(vers);
  };
  const avantDef = lv2Mode ? 'lv2' : 'equipe';
  const alerte = erreur && <p className="sa-dit sa-faux" role="alert">{erreur}</p>;
  const perso = { character: fiche.character, color: couleur };
  const ecran = (contenu) => <Ecran plein={plein} attaque={pas === 'off'} couleur={couleur} vol={vol} pas={pas}>{contenu}</Ecran>;

  if (pas === 'charge') return ecran(<p className="sa-dit sa-milieu">{T('mobile.connectingTo', { code })}</p>);

  if (pas === 'retire') return ecran(<>
    <Titre>{T('mobile.teamRemoved')}</Titre>
    <p className="sa-dit">{T('mobile.teamRemovedHow')}</p>
    <button type="button" className="sa-gros-b" onClick={() => { change({ power_def: null, power_off: null, ready: false }); setPas('equipe'); }}>{T('mobile.startOver')}</button>
  </>);

  if (pas === 'equipe') {
    const c = characterById(fiche.character), prend = (id) => change({ character: id });
    const passer = (d) => prend(IDS[(IDS.indexOf(fiche.character) + d + IDS.length) % IDS.length]);
    return ecran(<>
      <Titre>{T('mobile.yourTeam')}</Titre>
      <input ref={champ} className="sa-champ" maxLength={24} value={fiche.name} placeholder={T('mobile.teamName')} aria-label={T('mobile.teamName')} autoComplete="off" enterKeyHint="done"
        onChange={(e) => change({ name: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
      <Plateau onGlisse={passer} onTape={() => heros.current?.saute()}>
        <Heros ref={heros} team={perso} index={0} pose />
        <button type="button" className="sa-fl sa-g" aria-label={T('mobile.prevHero')} onClick={() => passer(-1)}><Fleche d={-1} /></button>
        <button type="button" className="sa-fl sa-d" aria-label={T('mobile.nextHero')} onClick={() => passer(1)}><Fleche d={1} /></button>
      </Plateau>
      <p className="sa-hn" aria-live="polite">{englishMode ? c.nameEn : c.name}</p>
      <Tetes choisi={fiche.character} onChoisir={prend} englishMode={englishMode} T={T} />
      {alerte}
      <div className="sa-rang">
        {complet && nomme && <button type="button" className="sa-gros-b sa-clair" disabled={envoi} onClick={() => avance(lv2Mode ? 'lv2' : 'def')}>{T('mobile.changePowers')}</button>}
        <button type="button" className={`sa-gros-b${nomme ? '' : ' sa-clair'}`} disabled={envoi} onClick={() => avance(complet ? 'pret' : lv2Mode ? 'lv2' : 'def')}>
          {T(envoi ? 'mobile.sending' : !nomme ? 'mobile.nameFirst' : complet ? 'mobile.allGood' : lv2Mode ? 'mobile.next' : 'mobile.choosePowers')}
        </button>
      </div>
    </>);
  }

  if (pas === 'lv2') return ecran(<>
    <Titre T={T} retour={() => setPas('equipe')}>{T('mobile.yourLanguage')}</Titre>
    <div className="sa-plateau sa-grand"><Heros ref={heros} team={perso} index={0} pose /></div>
    <p className="sa-dit">{T('mobile.yourLanguageHow')}</p>
    {alerte}
    <div className="sa-langues">
      {[['allemand', 'mobile.langGerman', 'Deutsch'], ['espagnol', 'mobile.langSpanish', 'Español']].map(([k, nom, mot]) => (
        <button key={k} type="button" lang={k === 'allemand' ? 'de' : 'es'} aria-pressed={fiche.lv2 === k} disabled={envoi}
          onClick={async () => { setEnvoi(true); const ok = await envoie({ lv2: k }); if (!vivant.current) return; setEnvoi(false); if (ok) setPas('def'); }}>
          <b>{mot}</b><small>{T(nom)}</small>
        </button>
      ))}
    </div>
  </>);

  if (pas === 'def' || pas === 'off') return ecran(
    <ChoixTel key={pas} T={T} cat={pas} fiche={fiche} perso={perso} vol={vol} alerte={alerte}
      onRetour={() => setPas(pas === 'def' ? avantDef : 'def')}
      onChoisir={(k) => envoie(pas === 'def' ? { power_def: k } : { power_off: k, ready: true })}
      onSuite={() => { if (vivant.current) setPas((p) => (p !== pas ? p : p === 'def' ? 'off' : 'pret')); }} />,
  );

  return ecran(<Pret T={T} fiche={fiche} perso={perso} nom={nomVu || fiche.name} enLigne={enLigne}
    onModifier={() => { setPas('equipe'); envoie({ ready: false }); }} />);
}

function Plateau({ children, onGlisse, onTape }) {
  const x0 = useRef(null);
  return (
    <div className="sa-plateau"
      onPointerDown={(e) => { x0.current = e.target.closest('button') ? null : e.clientX; }}
      onPointerUp={(e) => { if (x0.current === null) return; const d = e.clientX - x0.current; x0.current = null; if (Math.abs(d) > 30) onGlisse(d < 0 ? 1 : -1); else onTape(); }}>
      {children}
    </div>
  );
}

function Tetes({ choisi, onChoisir, englishMode, T }) {
  const liste = useRef(null), premier = useRef(true);
  useEffect(() => {
    const p = liste.current, x = p.querySelector('[aria-checked=true]');
    if (x) p.scrollTo({ left: x.offsetLeft - p.clientWidth / 2 + x.offsetWidth / 2, behavior: premier.current || sansAnimation() ? 'instant' : 'smooth' });
    premier.current = false;
  }, [choisi]);
  return (
    <div ref={liste} className="sa-tetes" role="radiogroup" aria-label={T('mobile.pickHero')}>
      {CHARACTERS.map((c) => (
        <button key={c.id} type="button" role="radio" data-heros={c.id} aria-checked={c.id === choisi} aria-label={englishMode ? c.nameEn : c.name} style={fondTete(c)} onClick={() => onChoisir(c.id)} />
      ))}
    </div>
  );
}

// Trois îles, un pouvoir sur chacune : celui qu'on touche file vers le héros.
function ChoixTel({ T, cat, fiche, perso, vol, alerte, onRetour, onChoisir, onSuite }) {
  const heros = useRef(null), objets = useRef({}), occupe = useRef(false), vivant = useRef(true);
  const [pris, setPris] = useState(fiche[`power_${cat}`]), [parti, setParti] = useState(null), [pose, setPose] = useState(null);
  const cles = DE(cat);
  useEffect(() => {
    vivant.current = true;
    if (sansAnimation()) return () => { vivant.current = false; };
    const L = cles.map((k, n) => setTimeout(() => { if (!occupe.current) tourneObjet(objets.current[k], k, 1500); }, 800 + n * 350));
    return () => { vivant.current = false; L.forEach(clearTimeout); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const choisir = async (k) => {
    if (occupe.current) return;
    occupe.current = true;
    setPris(k); setPose(null);
    const envoye = onChoisir(k), A = objets.current[k]?.getBoundingClientRect(), B = heros.current?.place(cat);
    if (A?.width && B?.width && vol.current && !sansAnimation()) {
      const v = document.createElement('canvas');
      v.className = 'cp-objet';
      dessine(v, plancheObjet(k).images?.[0]);
      setParti(k);
      const fin = file(vol.current, [signal(lueur(k)), v], A, B, 740);
      tourneObjet(v, k, 1000, 2);
      setTimeout(() => heros.current?.saute(), 480);
      await fin;
      eclat(vol.current, B.x + B.width / 2, B.y + B.height / 2, lueur(k), 14, B.width);
    } else heros.current?.saute();
    if (!vivant.current) return;
    setPose(k);
    const [ok] = await Promise.all([envoye, dodo(sansAnimation() ? 200 : 620)]);
    if (!vivant.current) return;
    if (ok) onSuite(); else { occupe.current = false; setParti(null); setPose(null); setPris(null); }
  };
  return (<>
    <Titre T={T} retour={() => { if (!occupe.current) onRetour(); }}>{T(cat === 'def' ? 'mobile.yourDefense' : 'mobile.yourAttack')}</Titre>
    <div className="sa-plateau sa-moyen"><Heros ref={heros} team={perso} index={0} def={cat === 'def' ? pose : fiche.power_def} off={cat === 'off' ? pose : null} /></div>
    {alerte}
    <div className="sa-choix">
      {cles.map((k, n) => (
        <button key={k} type="button" data-pouvoir={k} className={pris === k ? 'sa-on' : ''} aria-pressed={pris === k} style={{ '--p': lueur(k), '--n': n }} onClick={() => choisir(k)}>
          <span className="cp-ile"><i className="cp-lueur" /><img src={IMG[`ile-${k}`]} alt="" draggable={false} />
            <Objet ref={(e) => { objets.current[k] = e; }} k={k} style={{ ...enZone(ZONES.objet), visibility: parti === k ? 'hidden' : undefined }} /></span>
          <b>{locName(POWERS[k])}</b><small>{locDesc(POWERS[k])}</small>
        </button>
      ))}
    </div>
  </>);
}

function Pret({ T, fiche, perso, nom, enLigne, onModifier }) {
  const heros = useRef(null);
  useEffect(() => { const t = setTimeout(() => heros.current?.saute(), 420); return () => clearTimeout(t); }, []);
  return (<>
    <Titre>{T('mobile.ready')}</Titre>
    <div className="sa-plateau sa-grand"><Heros ref={heros} team={perso} index={0} def={fiche.power_def} off={fiche.power_off} /></div>
    <p className="sa-mon-nom">{nom}</p>
    <p className="sa-dit">{T(enLigne ? 'mobile.readyOnline' : 'mobile.readyBoard')}</p>
    <button type="button" className="sa-gros-b sa-clair" onClick={onModifier}>{T('mobile.editMyTeam')}</button>
  </>);
}
