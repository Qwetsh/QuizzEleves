// Choix des pouvoirs, juste après le zoom dans la télé : on est dans le ciel des
// îles. Un pouvoir = une petite île qui porte son objet ; le héros de l'équipe
// attrape celui qu'on choisit. Toutes les défenses d'abord, puis toutes les attaques
// (l'ordre vient du store : powerSetupIndex, powerSetupCategory).
//
// L'écran suit le store avec un peu de retard (`vue`) : il finit le vol de l'objet
// avant de passer à l'équipe suivante. Les robots choisissent et avancent tout
// seuls (botBrain) ; ici on ne fait que montrer leur choix.
import '@fontsource/archivo-black/400.css';
import '@fontsource/hanken-grotesk/600.css';
import '../../styles/pouvoirs.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { POWERS } from '../../data/powers';
import { useT } from '../../i18n';
import { locDesc, locName } from '../../i18n/content';
import { soundCharge } from '../../logic/sounds';
import { sansAnimation } from '../Menu/useScene';
import { imageIle } from '../Chambre/images';
import Heros, { Objet, enZone } from './Heros';
import { IMG, charge, dessine, dodo, idHeros, oublie, plancheHeros, plancheObjet, premieres, tourneObjet } from './planches';
import ZONES from './reperes.json';

const DE = { def: Object.keys(POWERS).filter((k) => POWERS[k].category === 'def'), off: Object.keys(POWERS).filter((k) => POWERS[k].category === 'off') };
const LUEUR = { bouclier: '#5aa0ff', indice: '#ffc93a', relance: '#b06aff', foudre: '#ffb52e', sablier: '#ff6ab8', double: '#ff7a3a' };
const lueur = (k) => LUEUR[k] || POWERS[k].color;
export const prepare = () => premieres(DE.def);
const VOL = 820, FIN = 2600;

// Petites étincelles rondes, à l'envol et à l'arrivée.
function eclat(ciel, x, y, c, n, r) {
  if (!ciel || sansAnimation()) return;
  for (let i = 0; i < n; i++) {
    const g = document.createElement('i'), t = 12 + Math.random() * 16, a = (i / n) * 6.28 + Math.random() * 0.3, d = r * (0.5 + Math.random() * 0.6);
    g.className = 'cp-grain'; g.style.cssText = `width:${t}px;height:${t}px;--p:${c}`;
    ciel.append(g);
    const ms = 600 + Math.random() * 350;
    g.animate([{ transform: `translate(${x}px,${y}px)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * d}px,${y + Math.sin(a) * d}px) scale(0)`, opacity: 0.9 }], { duration: ms, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' });
    setTimeout(() => g.remove(), ms);
  }
}

function Pouvoir({ k, n, vide, bloque, choisi, coule, refs, onChoisir }) {
  const T = useT(), p = POWERS[k], objet = useRef(null), [vise, setVise] = useState(false);
  useEffect(() => { refs.current[k] = objet.current; });
  const viser = (v) => { if (v && bloque) return; setVise(v); if (v) tourneObjet(objet.current, k); };
  return (
    <button
      type="button" data-pouvoir={k}
      className={`cp-pouvoir${(vise && !bloque) || choisi ? ' cp-vise' : ''}${vide ? ' cp-vide' : ''}${coule ? ' cp-coule' : ''}`}
      style={{ '--p': lueur(k), '--n': n }}
      aria-label={T('setup.powerChooseAria', { name: locName(p) })} aria-describedby={`cp-${k}`} aria-disabled={bloque || undefined}
      onPointerEnter={(e) => e.pointerType === 'mouse' && viser(true)} onPointerLeave={() => viser(false)}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && viser(true)} onBlur={() => viser(false)}
      onClick={() => onChoisir(k)}
    >
      <span className="cp-corps"><span className="cp-ile cp-bob">
        <span className="cp-lueur" />
        <img src={IMG[`ile-${k}`]} alt="" draggable={false} />
        <Objet ref={objet} k={k} style={enZone(ZONES.objet)} />
      </span></span>
      <b>{locName(p)}</b>
      <small id={`cp-${k}`}>{locDesc(p)}</small>
    </button>
  );
}

// La pastille d'une équipe : la tête de son héros, puis ses pouvoirs.
function Pastille({ team, index, ici, pret, def, off }) {
  const T = useT(), toile = useRef(null), id = idHeros(team, index);
  useEffect(() => {
    let vivant = true;
    plancheHeros(id, team.color).then((p) => {
      const c = toile.current;
      if (!vivant || !c) return;
      const [x, y, t] = ZONES.tetes[id], l = p[0].width;
      c.width = c.height = 120;
      c.getContext('2d').drawImage(p[0], x * l, y * l, t * l, t * l, 0, 0, 120, 120);
    }).catch(() => {});
    return () => { vivant = false; };
  }, [id, team.color]);
  const dits = [def, off].filter(Boolean).map((k) => locName(POWERS[k]));
  return (
    <li className={ici ? 'cp-ici' : pret ? 'cp-pret' : ''} style={{ '--c': team.color }} aria-current={ici ? 'step' : undefined}
      aria-label={[T(ici ? 'setup.powerTeamAriaCurrent' : 'setup.powerTeamAria', { name: team.name }), ...dits].join(', ')}>
      <canvas ref={toile} className="cp-tete" width="4" height="4" />
      <span className="cp-minis">{def && <Objet key={def} k={def} className="cp-mini" />}{off && <Objet key={off} k={off} className="cp-mini" />}</span>
    </li>
  );
}

export default function ChoixPouvoirs() {
  const T = useT();
  const teams = useGameStore((s) => s.teams);
  const idx = useGameStore((s) => s.powerSetupIndex);
  const cat = useGameStore((s) => s.powerSetupCategory);
  const themes = useGameStore((s) => s.boardSubjects);
  const [vue, setVue] = useState({ idx, cat });
  const [pret, setPret] = useState(false);     // les premières images sont là
  const [libre, setLibre] = useState(false);   // les îles sont montées, on peut choisir
  const [pris, setPris] = useState(null);      // pouvoir choisi à cette étape
  const [arrive, setArrive] = useState(false); // … et posé près du héros
  const [sortie, setSortie] = useState(null);  // 'heros' ou 'tout' : on passe à la suite
  const [fini, setFini] = useState(false);
  const vivant = useRef(true), vol = useRef(null), heros = useRef(null), ciel = useRef(null), objets = useRef({}), passe = useRef(null);

  useEffect(() => { vivant.current = true; return () => { vivant.current = false; oublie(); }; }, []);

  // Le premier écran d'abord ; le reste arrive pendant qu'on choisit.
  useEffect(() => {
    const equipe = useGameStore.getState().teams;
    const h = (i) => (equipe[i] ? plancheHeros(idHeros(equipe[i], i), equipe[i].color).catch(() => {}) : null);
    (async () => {
      await Promise.race([Promise.all([prepare(), h(vue.idx)]), dodo(9000)]);
      if (vivant.current) setPret(true);
      for (let i = 0; i < equipe.length && vivant.current; i++) await h(i);
      await charge('ciel-rouge', ...DE.off.map((k) => `ile-${k}`));
      for (const k of DE.off) if (vivant.current) await plancheObjet(k).catch(() => {});
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const team = teams[vue.idx], robot = !!team?.isBot, derniere = vue.cat === 'off' && vue.idx === teams.length - 1;
  const choix = team?.[vue.cat === 'def' ? 'powerDef' : 'powerOff'];

  // Un premier dessin presque invisible : la carte graphique prépare ses effets
  // maintenant, et le premier vol ne saccade pas.
  useEffect(() => {
    if (!pret || !ciel.current || sansAnimation()) return undefined;
    const L = ['cp-trainee', 'cp-grain'].map((c) => {
      const e = document.createElement('i');
      e.className = c; e.style.cssText = 'width:200px;height:200px;--p:#ffc93a';
      e.animate([{ transform: 'scale(1)', opacity: 0.02 }, { transform: 'translate(40px,40px) scale(.4)', opacity: 0.01 }], 900);
      ciel.current.append(e);
      return e;
    });
    const t = setTimeout(() => L.forEach((e) => e.remove()), 800);
    return () => { clearTimeout(t); L.forEach((e) => e.remove()); };
  }, [pret]);

  // Les îles montent, puis on peut choisir.
  useEffect(() => {
    if (!pret) return undefined;
    const t = setTimeout(() => setLibre(true), sansAnimation() ? 50 : 700);
    return () => clearTimeout(t);
  }, [pret, vue]);

  // L'objet monte, puis file vers le héros, qui saute de joie.
  const envole = useCallback((k) => {
    if (vol.current) return vol.current;
    const o = objets.current[k], A = o?.getBoundingClientRect(), B = heros.current?.place(vue.cat), c = lueur(k), scene = ciel.current;
    setPris(k);
    vol.current = (async () => {
      if (A?.width && B?.width && scene && !sansAnimation()) {
        const v = document.createElement('canvas'), tr = document.createElement('i');
        v.className = 'cp-objet'; v.style.cssText = `width:${A.width}px;height:${A.height}px;transform-origin:0 0`;
        tr.className = 'cp-trainee'; tr.style.cssText = `width:${A.width}px;height:${A.height}px;transform-origin:0 0;--p:${c}`;
        const R = scene.getBoundingClientRect(), ax = A.x - R.x, ay = A.y - R.y, bx = B.x - R.x, by = B.y - R.y, s = B.width / A.width, haut = Math.min(ay, by) - R.height * 0.1, P = [];
        for (let i = 0; i <= 14; i++) {
          const t = i / 14, q = 1 - t, z = (1 + 0.22 * Math.sin(Math.min(1, t * 2) * Math.PI)) * (q + t * s);
          P.push({ transform: `translate(${q * q * ax + 2 * q * t * (ax * 0.55 + bx * 0.45) + t * t * bx}px,${q * q * ay + 2 * q * t * haut + t * t * by}px) scale(${z})` });
        }
        const jeu = { duration: VOL, easing: 'cubic-bezier(.45,0,.4,1)', fill: 'forwards' };
        dessine(v, plancheObjet(k).images?.[0]); scene.append(tr, v); tr.animate(P, jeu); v.animate(P, jeu); tourneObjet(v, k, VOL + 230, 2);
        eclat(scene, ax + A.width / 2, ay + A.height / 2, c, 12, A.width * 0.6);
        await dodo(VOL - 260);
        if (vivant.current) heros.current?.saute();
        await dodo(260);
        v.remove(); tr.remove();
        eclat(scene, bx + B.width / 2, by + B.height / 2, c, 16, B.width);
      } else heros.current?.saute();
      if (!vivant.current) return;
      soundCharge();
      setArrive(true);
      await dodo(sansAnimation() ? 250 : 560);
    })();
    return vol.current;
  }, [vue]);

  const avance = useCallback(() => {
    const s = useGameStore.getState();
    if (vivant.current && s.powerSetupIndex === vue.idx && s.powerSetupCategory === vue.cat) s.advancePowerSetup();
  }, [vue]);

  const choisir = useCallback(async (k) => {
    if (!libre || robot || vol.current) return;
    useGameStore.getState().selectPower(vue.idx, vue.cat, k);
    await envole(k);
    if (!vivant.current) return;
    if (!derniere) { avance(); return; }
    setFini(true);
    passe.current = setTimeout(avance, FIN);
  }, [libre, robot, vue, derniere, envole, avance]);
  useEffect(() => () => clearTimeout(passe.current), []);

  // Robot : son choix arrive par le store. Au dernier, le tableau final s'affiche
  // pendant qu'il attend (botBrain lui laisse le temps).
  useEffect(() => {
    if (!robot || !choix || !pret || vol.current) return;
    envole(choix).then(() => { if (vivant.current && derniere) setFini(true); });
  }, [robot, choix, pret, derniere, envole]);

  // Le store est passé à l'étape suivante : on finit le vol, puis on enchaîne.
  useEffect(() => {
    if (vue.idx === idx && vue.cat === cat) return undefined;
    let ok = true;
    (async () => {
      await vol.current;
      if (!ok) return;
      setLibre(false); setSortie(vue.cat === cat ? 'heros' : 'tout');
      await dodo(sansAnimation() ? 60 : 460);
      if (!ok) return;
      vol.current = null;
      setPris(null); setArrive(false); setSortie(null); setVue({ idx, cat });
    })();
    return () => { ok = false; };
  }, [idx, cat, vue]);

  // Tant que personne ne vise, les objets tournent chacun leur tour.
  useEffect(() => {
    if (!libre || pris || sansAnimation()) return undefined;
    let n = 0;
    const t = setInterval(() => {
      if (!document.querySelector('.cp-vise')) { const k = DE[vue.cat][n++ % DE[vue.cat].length]; tourneObjet(objets.current[k], k, 1700); };
    }, 3200);
    return () => clearInterval(t);
  }, [libre, pris, vue]);

  // Touches 1, 2, 3 (rangée du haut ou pavé), quel que soit le clavier.
  useEffect(() => {
    const touche = (e) => {
      const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1], k = n && DE[vue.cat][n - 1];
      if (k && !e.repeat) choisir(k);
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, [choisir, vue]);

  // Au loin, les îles des thèmes de la partie.
  const loin = useMemo(() => [...new Set((themes || []).map(imageIle))].slice(0, 3), [themes]);

  if (!team) return null;
  const attaque = vue.cat === 'off';
  const gagne = (i, c) => {
    const t = teams[i];
    if (fini) return c === 'def' ? t.powerDef : t.powerOff;
    const fait = i < vue.idx || (i === vue.idx && arrive);
    if (c === 'def') return (attaque || fait) ? t.powerDef : null;
    return attaque && fait ? t.powerOff : null;
  };
  const quoi = attaque ? 'Off' : 'Def';
  return (
    <div className={`cp-root${attaque && sortie !== 'tout' && !fini ? ' cp-att' : ''}${pret ? ' cp-ouvert' : ''}${fini ? ' cp-fini' : ''}${teams.length > 4 ? ' cp-foule' : ''}`} style={{ '--nb': teams.length }}>
      <div className="cp-ciel" style={{ '--ciel': `url("${IMG.ciel}")` }} />
      <div className="cp-ciel cp-rouge" style={{ '--ciel': `url("${IMG['ciel-rouge']}")` }} />
      <div className="cp-loin" aria-hidden="true">{loin.map((u) => <span key={u}><img src={u} alt="" draggable={false} /></span>)}</div>
      {pret && (<>
        <header key={fini ? 'fin' : `${vue.idx}${vue.cat}`}>
          {!fini && <p style={{ '--c': team.color }}>{team.name}</p>}
          <h1 aria-live="polite">{T(fini ? 'setup.powerReady' : robot ? `setup.powerBot${quoi}` : `setup.powerPick${quoi}`)}</h1>
        </header>
        {fini ? (
          <button type="button" className="cp-fin" onClick={avance} aria-label={T('setup.powerGo')}>
            {teams.map((t, i) => (
              <span key={i} className="cp-un" style={{ '--n': i }}><Final team={t} index={i} def={t.powerDef} off={t.powerOff} /><em>{t.name}</em></span>
            ))}
          </button>
        ) : (<>
          <ol className="cp-equipes" aria-label={T('setup.powerTeams')}>
            {teams.map((t, i) => <Pastille key={i} team={t} index={i} ici={i === vue.idx} pret={i < vue.idx} def={gagne(i, 'def')} off={gagne(i, 'off')} />)}
          </ol>
          <div className="cp-scene">
            <div key={vue.idx} className={`cp-heros${sortie && (teams.length > 1) ? ' cp-sort' : ''}`}>
              <Heros ref={heros} team={team} index={vue.idx} def={gagne(vue.idx, 'def')} off={gagne(vue.idx, 'off')} />
            </div>
            <div key={vue.cat} className={`cp-choix${robot || !libre || pris ? ' cp-bloque' : ''}`}>
              {DE[vue.cat].map((k, n) => (
                <Pouvoir key={k} k={k} n={n} refs={objets} vide={pris === k} choisi={pris === k} coule={sortie === 'tout'} bloque={robot || !libre || !!pris} onChoisir={choisir} />
              ))}
            </div>
          </div>
        </>)}
      </>)}
      <div ref={ciel} className="cp-vol" aria-hidden="true" />
    </div>
  );
}

function Final({ index, ...reste }) {
  const h = useRef(null);
  useEffect(() => { const t = setTimeout(() => h.current?.saute(), 750 + index * 130); return () => clearTimeout(t); }, [index]);
  return <Heros ref={h} index={index} {...reste} />;
}
