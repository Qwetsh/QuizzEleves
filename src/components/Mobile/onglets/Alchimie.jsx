import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { sendIntent } from '../../../logic/sessionConfig';
import { ITEMS } from '../../../data/items';
import { itemImg } from '../../../logic/itemAssets';
import { alcColor, alcMix } from '../../../logic/alchemyVisual';
import { soundPower, soundCharge, soundFizzle } from '../../../logic/sounds';
import { tFor } from '../../../i18n';
import { locName } from '../../../i18n/content';
import { useMarmite, placesPour, PLACES } from '../../Modals/useAlchimie';
import { Page, Feuille, Bouton, image } from './pieces';
import labo from '../../../assets/telephone/alchimie/labo.webp';
import eau from '../../../assets/telephone/alchimie/eau.webp';
import remous from '../../../assets/telephone/alchimie/remous.webp';
import coupelle from '../../../assets/telephone/alchimie/coupelle.webp';
import devant from '../../../assets/telephone/alchimie/coupelle-devant.webp';
import '../../../styles/tel-alchimie.css';

// Teintes des ingrédients, les mêmes qu'au laboratoire du tableau (monde3d/menus/alchimie.js).
const TEINTE = { herbeSolaire: '#8fd02a', roseeMatin: '#5a78ff', champNuit: '#14d8b0', silexAncien: '#7a3fe0', pousseVive: '#b8ea3a', plumeCorbeau: '#4a4a78', sableDore: '#ffb51e', ecorceRunique: '#c9cfe8', baieEcarlate: '#f01f35', ailePapillon: '#86dcee', crinMetal: '#e8b56a', larmeLune: '#6a62a8', epineRonce: '#c046e0', cristalFoudre: '#1f8dff', cendreVolcan: '#ff7412', mielSauvage: '#ff9d0a', osDragon: '#f0dca0', vifArgent: '#d0dcf4', fleurAbysse: '#ff6f9e', coeurEtoile: '#22c4ff' };
const teinte = (cle) => TEINTE[cle] || alcColor(cle);
const ECLAT = { commun: '#ffe2a0', rare: '#6fb0ff', legendaire: '#ffb02e' };
const rang = (cle) => (ECLAT[ITEMS[cle]?.rarity] ? ITEMS[cle].rarity : 'commun');
const nom = (cle) => locName(ITEMS[cle]) || cle;
const lier = (t) => t.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); // jamais de « : » en début de ligne
const dors = (ms) => new Promise((r) => { setTimeout(r, ms); });
const son = (f) => { try { f(); } catch { /* audio indisponible */ } };
const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const compter = (sac) => { const c = {}; for (const x of sac || []) { const k = x?.key || x; if (typeof k === 'string') c[k] = (c[k] || 0) + (x?.n || 1); } return c; };
const Vue = ({ cle }) => { const i = ITEMS[cle]; return i && itemImg(i) ? <img src={itemImg(i)} alt="" draggable={false} /> : <i>{i?.icon || '🧪'}</i>; };

// Un ingrédient dans le chaudron : il arrive en cloche depuis sa coupelle (ou depuis le doigt).
function Flottant({ cle, k, depart, ...p }) {
  const r = useRef(null);
  useLayoutEffect(() => {
    const b = depart(), a = r.current.getBoundingClientRect();
    if (!b?.width || calme()) return;
    const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2, g = b.width / a.width, v = (k - 1 || 0.6) * 24;
    r.current.animate([{ transform: `translate(${x}px,${y}px) scale(${g})` }, { transform: `translate(${x * 0.35}px,${Math.min(y * 0.3, 0) - 56}px) rotate(${v}deg) scale(1.1)`, offset: 0.55 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.35,.1,.6,1)' });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <button ref={r} type="button" className={`tal-flotte tal-f${k}`} {...p}><Vue cle={cle} /></button>;
}

// Le laboratoire : les coupelles au premier plan, le chaudron, le grimoire ouvert et le serpentin.
export function AlchimieView({ session, teamIdx, code, token }) {
  const T = tFor(session?.englishMode), team = session.teams[teamIdx];
  const M = useMarmite({ show: true, teamIdx, team, enLigne: true, onCraft: (keys) => { sendIntent(code, token, 'craft', { keys }).catch(() => {}); } });
  const [temps, setTemps] = useState(''); // '' | remous | monte | sort | fumee : où en est la distillation
  const [mot, setMot] = useState(null); // ce que dit la bande de parchemin : { titre?, texte, alerte? }
  const [livre, setLivre] = useState(false);
  const [tenu, setTenu] = useState(null); // ingrédient sous le doigt : { pos, cle }
  const [surprise, setSurprise] = useState(null); // potion reçue alors que ce téléphone ne connaissait pas la recette
  const sac = useRef(null); sac.current = team.bag;
  const vif = useRef(M); vif.current = M;
  const la = useRef(true), cuve = useRef(null), coupes = useRef({}), depuis = useRef({}), fantome = useRef(null), geste = useRef(null), glisse = useRef(false);
  useEffect(() => { la.current = true; return () => { la.current = false; }; }, []);

  const i = M.issue && surprise ? { ...M.issue, ok: true, potion: surprise } : M.issue;
  const fini = session.status === 'finished', verrou = session.currentTeam === teamIdx && !!session.locked;
  const pris = M.places.filter(Boolean), n = pris.length, libre = M.phase === 'choix';
  const plein = libre && n === PLACES && M.prevoir().raison === 'sac-plein';
  const motif = !libre ? '' : fini ? T('tel.alchimie.fini') : !M.ingredients.length ? T('tel.alchimie.vide') : M.ingredients.length < PLACES ? T('m3d.alchimie.pauvre') : plein ? T('m3d.alchimie.sacPlein') : verrou && n === PLACES ? T('tel.attends') : '';
  const pret = M.peutDistiller && !motif;
  const bande = motif && (n === PLACES || !mot) ? { texte: motif, alerte: true } : mot;
  const liquide = alcMix((libre ? pris.map((p) => p.cle) : M.cles).map(teinte));

  // Le sac a changé ailleurs (troc, objet utilisé) et le chaudron s'est vidé : ce qui était dit ne vaut plus.
  useEffect(() => { if (!n) setMot((m) => (m?.tient ? m : null)); }, [n]);

  // Ce que l'on apprend du mélange après chaque geste : l'effet du dernier ingrédient, puis si le trio est déjà connu.
  const raconter = (cle) => {
    const t = vif.current.placesVives().filter(Boolean).map((p) => p.cle);
    if (t.length === PLACES) {
      const r = M.recettes.find((x) => [...x.ingredients].sort().join() === [...t].sort().join());
      setMot(r ? { texte: T('tel.alchimie.connu', { nom: nom(r.potion) }) } : { texte: T('tel.alchimie.mystere') });
    } else if (cle) { const e = M.essence(cle); setMot({ titre: nom(cle), texte: e.connue ? T('tel.alchimie.seul', { effet: e.lignes.join(', ') }) : T('tel.alchimie.inconnu') }); }
    else setMot(null);
  };
  const REFUS = { plein: 'tel.alchimie.plein', deja: 'tel.alchimie.deja' };
  const ajouter = (c, rect) => {
    const r = M.refus(c.pos);
    if (r) { if (REFUS[r]) setMot({ texte: T(REFUS[r]), alerte: true }); return; }
    depuis.current[c.pos] = rect || coupes.current[c.pos]?.getBoundingClientRect();
    M.ajouter(c.pos); raconter(c.cle);
  };
  const toucher = (c) => { if (glisse.current) { glisse.current = false; return; } if (pris.some((p) => p.pos === c.pos)) retirer(c.pos); else ajouter(c); };
  const retirer = (pos) => { M.retirer(pos); raconter(null); };

  // Glisser : vers le haut on prend l'ingrédient, de côté on fait défiler l'établi (touch-action).
  const suivre = (x, y) => { if (fantome.current) fantome.current.style.transform = `translate(${x}px,${y}px)`; };
  const bas = (e, c) => { glisse.current = false; if (!e.button && libre) geste.current = { id: e.pointerId, x: e.clientX, y: e.clientY, c }; };
  const bouge = (e) => {
    const g = geste.current;
    if (!g || g.id !== e.pointerId) return;
    if (!g.tenu) {
      if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 9) return;
      glisse.current = true;
      if (M.refus(g.c.pos)) { geste.current = null; ajouter(g.c); return; }
      g.tenu = true; e.currentTarget.setPointerCapture?.(e.pointerId); setTenu(g.c);
    }
    g.x = e.clientX; g.y = e.clientY; suivre(g.x, g.y);
  };
  const leve = (e, annule) => {
    const g = geste.current; geste.current = null;
    if (!g?.tenu) return;
    const rect = fantome.current?.getBoundingClientRect(), z = cuve.current.getBoundingClientRect(), m = z.width * 0.2;
    if (!annule && e.clientX > z.left - m && e.clientX < z.right + m && e.clientY > z.top - z.height && e.clientY < z.bottom + z.height * 0.8) ajouter(g.c, rect);
    setTenu(null);
    setTimeout(() => { glisse.current = false; }, 60);
  };
  useLayoutEffect(() => { if (tenu && geste.current) suivre(geste.current.x, geste.current.y); }, [tenu]);

  const distiller = async () => {
    const avant = compter(sac.current), issue = pret && M.distiller();
    if (!issue) return;
    setSurprise(null);
    setMot(null); setTemps('remous'); son(soundPower); await dors(1100);
    if (issue.ok && la.current) { setTemps('monte'); await dors(900); }
    // Le jeu répond en retirant les ingrédients du sac : tant que ce n'est pas fait, rien n'est gagné.
    for (let i = 0; la.current && i < 80 && !vif.current.confirme; i++) { if (i === 6) setMot({ texte: T('tel.alchimie.attend') }); await dors(100); }
    if (!la.current) return;
    if (!vif.current.confirme) { vif.current.ranger(); setTemps(''); setMot({ texte: T('tel.alchimie.silence'), alerte: true, tient: true }); return; }
    // Le tableau a toujours raison : si une potion est arrivée, c'est gagné, même si les recettes n'ont pas pu se charger ici.
    const recu = issue.ok ? null : Object.entries(compter(sac.current)).find(([k, q]) => q > (avant[k] || 0) && ITEMS[k])?.[0], ok = issue.ok || !!recu;
    setSurprise(recu || null); setMot(null); setTemps(ok ? 'sort' : 'fumee'); son(ok ? soundCharge : soundFizzle); await dors(ok ? 1000 : 800);
    if (la.current) vif.current.reveler();
  };
  const ranger = () => { M.ranger(); setTemps(''); };
  const preparer = (r) => {
    if (M.preparer(r).length) return;
    depuis.current = Object.fromEntries(vif.current.placesVives().map((p) => [p.pos, coupes.current[p.pos]?.getBoundingClientRect()]));
    setLivre(false); raconter(null);
  };

  const L = M.ingredients, vides = Math.max(0, 4 - L.length), total = L.length + vides;
  return (
    <Page session={session} teamIdx={teamIdx} lieu={labo} className={`tal${temps ? ` tal-${temps}` : ''}`} fixe>
      <div className="tal-scene" aria-hidden="true">
        <div className="tal-cadre" style={{ '--liquide': liquide, '--p': ECLAT[rang(i?.potion)] }}>
          <img className="tal-labo" src={labo} alt="" />
          <img className="tal-eau tal-vague" src={eau} alt="" /><img className="tal-eau tal-remue" src={remous} alt="" key={n} />
          <span className={`tal-eau tal-teinte${n || !libre ? ' tal-oui' : ''}`} />
          {[0, 1, 2].map((k) => { const c = libre ? M.places[k]?.cle : M.cles[k]; return <span key={k} className={`tal-gemme tal-g${k}${c ? ' tal-oui' : ''}`} style={c ? { '--g': teinte(c) } : undefined} />; })}
          <span className="tal-serpentin" />
        </div>
      </div>
      <div className="tal-vifs">
        <div className="tal-cadre">
          <button type="button" className="tal-livre" aria-label={T.plural('tel.alchimie.ouvrir', M.recettes.length)} disabled={!libre} onClick={() => setLivre(true)}><b>{T('tel.alchimie.grimoire')}</b>{M.recettes.length > 0 && <span className="mn-jeton">{M.recettes.length}</span>}</button>
          <span ref={cuve} className="tal-eau tal-cuve" />
          {M.phase !== 'resultat' && M.places.map((p, k) => p && !['monte', 'sort', 'fumee'].includes(temps) && <Flottant key={`${p.pos}-${p.cle}`} cle={p.cle} k={k} depart={() => depuis.current[p.pos]} aria-label={T('m3d.alchimie.retirer', { nom: nom(p.cle) })} disabled={!libre} onClick={() => retirer(p.pos)} />)}
          {temps === 'sort' && i?.potion && <span className="tal-potion" style={{ '--p': ECLAT[rang(i.potion)] }}><Vue cle={i.potion} /></span>}
          {temps === 'fumee' && <span className="tal-nuage">{[0, 1, 2, 3, 4].map((k) => <i key={k} />)}</span>}
        </div>
      </div>
      <p className={`tal-mot${bande ? ' tal-dit' : ''}${bande?.alerte ? ' tal-alerte' : ''}`} role="status">{bande && <span key={bande.texte}>{bande.titre && <b>{bande.titre}</b>}{lier(bande.texte)}</span>}</p>
      <div className="tal-geste">
        <Bouton disabled={!pret} onClick={distiller}>{!libre ? T('tel.alchimie.enCours') : n === PLACES || M.ingredients.length < PLACES || fini ? T('m3d.alchimie.distiller') : T(`m3d.alchimie.${['choisis', 'encoreDeux', 'encoreUn'][n]}`)}</Bouton>
      </div>
      <div className={`tal-etabli${total > 4 ? '' : ' tal-peu'}`} style={{ '--c1': total, '--c2': Math.ceil(total / 2) }}>
        <div className="tal-coupes" role="group" aria-label={T('tel.alchimie.coupelles')}>
          {L.map((c) => {
            const dedans = pris.some((p) => p.pos === c.pos), reste = c.n - ((dedans && !(!libre && M.confirme)) || tenu?.pos === c.pos ? 1 : 0);
            return (
              <button key={c.pos} type="button" className="tal-coupe" aria-pressed={dedans} aria-label={dedans ? T('m3d.alchimie.retirer', { nom: nom(c.cle) }) : T('m3d.alchimie.ajouter', { nom: nom(c.cle), n: c.n })} disabled={!libre}
                onClick={() => toucher(c)} onPointerDown={(e) => bas(e, c)} onPointerMove={bouge} onPointerUp={leve} onPointerCancel={(e) => leve(e, true)}>
                <span ref={(e) => { coupes.current[c.pos] = e; }} className="tal-bol"><img src={coupelle} alt="" />{reste > 0 && <span className="tal-ing"><Vue cle={c.cle} /></span>}<img src={devant} alt="" />{reste > 0 && <span className="mn-jeton">{reste}</span>}</span>
                <b>{nom(c.cle)}</b>
              </button>
            );
          })}
          {Array.from({ length: vides }, (_, k) => <span key={`v${k}`} className="tal-coupe tal-creuse"><span className="tal-bol"><img src={coupelle} alt="" /></span></span>)}
        </div>
      </div>
      {tenu && <span ref={fantome} className="tal-fantome"><Vue cle={tenu.cle} /></span>}
      {livre && <Grimoire M={M} team={team} T={T} onPreparer={preparer} onFerme={() => setLivre(false)} />}
      {M.phase === 'resultat' && i && <Resultat i={i} M={M} T={T} onFerme={ranger} />}
    </Page>
  );
}

function Resultat({ i, M, T, onFerme }) {
  if (!i.ok) return (
    <Feuille titre={T('m3d.alchimie.ratee')} onFerme={onFerme} T={T} className="tal-resultat">
      <div className="tal-perdus">{M.cles.map((c, k) => <Vue key={k} cle={c} />)}</div>
      <h2>{T('m3d.alchimie.ratee')}</h2><p>{T('m3d.alchimie.rateeTexte')}</p><p>{T('m3d.alchimie.rateeConseil')}</p>
      <div className="tl-gestes"><Bouton onClick={onFerme}>{T('m3d.alchimie.reessayer')}</Bouton></div>
    </Feuille>
  );
  const r = rang(i.potion), l = M.effetPotion(i.potion);
  return (
    <Feuille titre={nom(i.potion)} onFerme={onFerme} T={T} className="tal-resultat">
      {i.neuve && <p className="tal-neuve"><b>{T('m3d.alchimie.neuve')}</b></p>}
      <div className="tal-gain" style={{ '--p': ECLAT[r] }}><Vue cle={i.potion} /></div>
      <h2>{nom(i.potion)}</h2><p className={`tl-rang tl-${r}`}>{T(`m3d.alchimie.potion.${r}`)}</p>
      <ul className="tl-effets">{l.map((x, k) => <li key={k}>{x}</li>)}</ul>
      {i.neuve && <p className="tal-ecrite">{T('tel.alchimie.ecrite')}</p>}
      <div className="tl-gestes"><Bouton onClick={onFerme}>{T('m3d.alchimie.ranger')}</Bouton></div>
    </Feuille>
  );
}

function Grimoire({ M, team, T, onPreparer, onFerme }) {
  // D'abord ce que l'on peut préparer tout de suite, puis la dernière découverte en tête.
  const L = [...M.recettesFiltrees].reverse().map((r) => ({ r, ...placesPour(team, r.ingredients) })).sort((a, b) => !!a.manque.length - !!b.manque.length);
  return (
    <Feuille titre={T('tel.alchimie.grimoire')} onFerme={onFerme} T={T} className="tal-grimoire">
      <header className="tal-tete"><img src={image('grimoire')} alt="" /><div><h2>{T('tel.alchimie.grimoire')}</h2><p>{T.plural('tel.alchimie.recettes', M.recettes.length)}</p></div></header>
      {M.recettes.length > 1 && <section className="tal-filtre" aria-label={T('m3d.alchimie.filtreTitre')}>
        <h3>{T('m3d.alchimie.filtreTitre')}</h3>
        <div className="tal-choix">{M.ingredientsDuGrimoire.map((c) => <button key={c} type="button" aria-pressed={M.filtres.includes(c)} aria-label={nom(c)} onClick={() => M.basculerFiltre(c)}><Vue cle={c} /></button>)}</div>
        {M.filtres.length > 0 && <div className="tal-modes">
          <button type="button" aria-pressed={M.modeFiltre === 'and'} onClick={() => M.setModeFiltre('and')}>{T('m3d.alchimie.tous')}</button>
          <button type="button" aria-pressed={M.modeFiltre === 'or'} onClick={() => M.setModeFiltre('or')}>{T('m3d.alchimie.auMoinsUn')}</button>
          <button type="button" className="tal-efface" onClick={M.effacerFiltres}>{T('m3d.alchimie.effacer')}</button>
        </div>}
      </section>}
      {!L.length && <p className="tal-rien">{T(M.recettes.length ? 'm3d.alchimie.rienFiltre' : 'm3d.alchimie.livreVide')}</p>}
      <ul className="tal-recettes">{L.map(({ r, places, manque }) => {
        const a = places.map((p) => p.cle);
        return (
          <li key={r.id}>
            <span className="tal-fiole"><Vue cle={r.potion} /></span>
            <div><h3>{nom(r.potion)}</h3><p>{M.effetPotion(r.potion).join(', ')}</p></div>
            <div className="tal-trio">{r.ingredients.map((c, k) => { const j = a.indexOf(c); if (j >= 0) a.splice(j, 1); return <span key={k} className={j < 0 ? 'tal-absent' : ''} role="img" aria-label={nom(c)}><Vue cle={c} /></span>; })}
              {!manque.length && <Bouton aria-label={T('m3d.alchimie.recettePrete', { nom: nom(r.potion) })} onClick={() => onPreparer(r)}>{T('m3d.alchimie.preparer')}</Bouton>}</div>
            {manque.length > 0 && <p className="tal-manque">{T('m3d.alchimie.ilManque', { liste: manque.map(nom).join(', ') })}</p>}
          </li>
        );
      })}</ul>
    </Feuille>
  );
}
