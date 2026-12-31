// Le décor : une chambre des années 90 calculée en 3D (Blender), jouée comme un film.
//   chambre → avance → devant (la télé, où s'affiche le menu)
//   devant → aller → cassettes, et retour (« revient »)
//   approche : la caméra s'avance vers la télé tant qu'un écran y est ouvert (EcranTele)
//   plonge : au lancement, on entre dans l'écran jusqu'à ce qu'il remplisse tout
// Entre deux films, c'est une image fixe. Tout ce qui est interactif est du HTML posé
// au pixel près (places mesurées dans la scène 3D : reperes.json, repère 1920 × 1080)
// et suit les films image par image : rien ne disparaît pendant que la caméra bouge.
// Petit écran : pas de film entre la télé et les cassettes.
import { useGameStore } from '../../store/gameStore';
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { sansAnimation } from '../Menu/useScene';
import { soundGresil } from '../../logic/sounds';
import REP from './reperes.json';
import debut from '../../assets/chambre/debut.webp';
import sombre from '../../assets/chambre/sombre.webp';
import fin from '../../assets/chambre/fin.webp';
import comp from '../../assets/chambre/comp.webp';
import ciel from '../../assets/chambre/ciel.webp';
import zoom from '../../assets/chambre/zoom.mp4';
import aller from '../../assets/chambre/aller.mp4';
import retour from '../../assets/chambre/retour.mp4';

const Ctx = createContext(null);
export const useChambre = () => useContext(Ctx);

const FILMS = { zoom, aller, retour };
const DERNIERE = REP.trajet.length - 1;
const IPS = 30;             // images par seconde des films
const PAUSE_CHAMBRE = 2800; // le temps de profiter de la chambre avant d'avancer
const PATIENCE = 12000;     // réseau trop lent : on entre sans le film

// L'écran HTML déborde à peine sur le cadre de la télé : aucun liseré.
const deborde = ([x, y, l, h]) => { const d = l * 0.006; return [x - d, y - d, l + 2 * d, h + 2 * d]; };
const ECRAN = deborde(REP.ecran), ECRAN_COMP = deborde(REP.ecranComp);
const TRAJET = REP.trajet.map(([e, f, c]) => [deborde(e), f, c]);

let dejaVue = false;   // l'arrivée dans la chambre ne se joue qu'une fois par visite
const charges = {};    // film → promesse de son adresse locale (gardée d'un écran à l'autre)

async function lire(url, avance) {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(url);
  const total = +r.headers.get('content-length') || 0, lecteur = r.body.getReader(), morceaux = [];
  let recu = 0;
  for (;;) {
    const { done, value } = await lecteur.read();
    if (done) break;
    morceaux.push(value); recu += value.length;
    if (total) avance(Math.min(99, Math.round((recu / total) * 100)));
  }
  return URL.createObjectURL(new Blob(morceaux, { type: 'video/mp4' }));
}
const charger = (nom, avance = () => {}) => (charges[nom] ??= lire(FILMS[nom], avance).catch(() => { delete charges[nom]; return FILMS[nom]; }));

// Neige de télé, dessinée pixel par pixel sur une petite toile.
function neige(c) {
  const x = c.getContext('2d'), im = x.createImageData(c.width, c.height), p = new Uint32Array(im.data.buffer);
  for (let i = 0; i < p.length; i++) {
    const v = (Math.random() * 165 + 18) | 0;
    p[i] = (255 << 24) | (Math.min(255, v + 34) << 16) | (v << 8) | Math.min(255, v + 14);
  }
  x.putImageData(im, 0, 0);
}
const pose = (e, [x, y, l, h]) => Object.assign(e.style, { left: `${x}px`, top: `${y}px`, width: `${l}px`, height: `${h}px` });

const MENU = ['home', 'setup', 'compose']; // phases où l'on est encore dans la chambre

/**
 * @param {'ecran'|'cassettes'} cible  ce que la caméra doit regarder
 * @param {boolean} fixe              la caméra ne bougera pas : aucun film à charger
 * @param {React.ReactNode} children   ce qui se pose dans le décor (via useChambre().lieux)
 */
export default function Decor({ cible, fixe = false, children }) {
  const [etat, setEtat] = useState(() => (cible === 'cassettes' ? 'cassettes' : dejaVue || fixe ? 'devant' : 'chambre'));
  const [taille, setTaille] = useState(() => [window.innerWidth, window.innerHeight]);
  const [plonge, setPlonge] = useState(false);
  const [pres, setPres] = useState(null);    // null | 'plein' | 'barre' (la barre du haut reste visible)
  const [bouge, setBouge] = useState(false); // la caméra s'approche ou recule
  const [charge, setCharge] = useState(0);
  const [lieux, setLieux] = useState(null); // éléments où les écrans se posent : { ecran, magneto, mur, dessus }

  const [l, h] = taille;
  const debout = l / h < 0.85, etroit = l < 900 || h < 540;
  const approche = pres && !etroit && !plonge && (etat === 'devant' || etat === 'cassettes') ? pres : null;

  const racine = useRef(null), cadre = useRef(null), ecran = useRef(null), magneto = useRef(null), mur = useRef(null), dessus = useRef(null);
  const toileNeige = useRef(null), toileGresil = useRef(null), imgSombre = useRef(null), imgFin = useRef(null), imgDebut = useRef(null);
  const films = { zoom: useRef(null), aller: useRef(null), retour: useRef(null) };
  const etatRef = useRef(etat);
  etatRef.current = etat;
  const film = useRef(null);      // film en cours : sa fonction « passer à la suite »
  const prets = useRef({});       // films prêts à jouer
  const bruit = useRef(0);        // fin du grésillement en cours
  const monte = useRef(true);
  useEffect(() => { monte.current = true; return () => { monte.current = false; }; }, []);
  useLayoutEffect(() => { setLieux({ ecran: ecran.current, magneto: magneto.current, mur: mur.current, dessus: dessus.current }); }, []);

  useEffect(() => {
    const f = () => setTaille([window.innerWidth, window.innerHeight]);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);

  // ---------- l'écran, les fentes et l'étagère suivent la caméra ----------
  const placer = useCallback((i) => {
    [[ecran, ECRAN_COMP], [magneto, REP.fentes[0]], [mur, REP.cases[4]]].forEach(([ref, r], j) => {
      const t = TRAJET[i][j], k = t[2] / r[2], ox = j ? r[0] * k : r[0], oy = j ? r[1] * k : r[1];
      ref.current.style.transform = `translate(${t[0] - ox}px,${t[1] - oy}px) scale(${k})`;
    });
  }, []);

  useLayoutEffect(() => {
    const cas = etat === 'cassettes' || etat === 'aller', loin = cas || etat === 'revient';
    let s = Math.max(l / 1920, h / 1080), dx = 0, dy = 0;
    if (plonge) { // l'écran remplit tout, coins arrondis compris
      const [x, y, el, eh] = loin ? REP.ecranComp : REP.ecran;
      s = Math.max(l / el, h / eh) * 1.03; dx = -(x + el / 2 - 960) * s; dy = -(y + eh / 2 - 540) * s;
    } else if (approche) { // la télé en grand : son écran presque à la hauteur de la fenêtre, sa coque autour
      const [x, y, el, eh] = loin ? REP.ecranComp : REP.ecran;
      const haut = approche === 'barre' ? h * 0.013 + Math.max(13.5, Math.min(26, l * 0.0097)) * 3.4 : h * 0.07;
      const zone = h - haut - h * 0.07;
      s = Math.min((l * 0.92) / el, zone / eh);
      dx = Math.max(l / 2 - 960 * s, Math.min(960 * s - l / 2, -(x + el / 2 - 960) * s)); // jamais de vide sur les côtés
      dy = haut + zone / 2 - h / 2 - (y + eh / 2 - 540) * s;
    } else if (cas && !etroit) s = Math.min(l / 1870, h / 1060);
    else if (cas) { // petit écran : la télé et le Curioscope d'un côté, les cassettes de l'autre
      const [x, y, el, eh] = REP.tele, zl = debout ? l : l * 0.46, zh = debout ? h * 0.44 : h;
      s = Math.min(zl / (el + 24), zh / (eh + 16));
      dx = Math.min(zl / 2 - l / 2 - (x + el / 2 - 960) * s, 960 * s - l / 2); dy = zh / 2 - h / 2 - (y + eh / 2 - 540) * s;
      racine.current.style.setProperty('--bac', `${Math.round(debout ? (eh + 16) * s : zl)}px`);
    } else if (etat !== 'chambre') {
      s = Math.min(s, l / (1920 * 0.63));
      if (debout) { // la télé en haut de l'écran, le menu en dessous
        s = Math.min(s, (h * 0.52) / 1080); dy = 540 * s - h / 2;
        racine.current.style.setProperty('--bas', `${Math.round(1080 * s)}px`);
      }
    }
    cadre.current.style.transform = `translate(${dx - 960}px,${dy - 540}px) scale(${s})`;
    const r = loin ? ECRAN_COMP : ECRAN;
    pose(ecran.current, r);
    ecran.current.style.borderRadius = plonge ? '0' : `${r[2] * 0.045}px`;
    if (etat === 'devant') { placer(0); ecran.current.style.transform = ''; }
    else if (etat === 'aller') placer(0);
    else if (etat === 'revient') placer(DERNIERE);
    else [ecran, magneto, mur].forEach((e) => { e.current.style.transform = ''; });
  }, [etat, l, h, etroit, debout, plonge, approche, placer]);

  // ---------- neige de la télé, lueur sur les murs, grésillements ----------
  useEffect(() => {
    pose(toileNeige.current, REP.debut);
    if (sansAnimation()) { neige(toileNeige.current); return undefined; }
    let image = 0, avant = 0, lueur = 0, but = 0;
    const vie = (t) => {
      image = requestAnimationFrame(vie);
      if (t - avant < 55 || document.hidden) return;
      avant = t;
      if (etatRef.current === 'chambre') {
        neige(toileNeige.current);
        if (Math.random() < 0.3) but = Math.random() * 0.85;
        lueur += (but - lueur) * 0.35;
        imgSombre.current.style.opacity = lueur.toFixed(2);
      }
      const g = toileGresil.current;
      if (!g) return;
      if (t < bruit.current) { neige(g); g.style.opacity = 0.9; } else if (g.style.opacity !== '0') g.style.opacity = 0;
    };
    image = requestAnimationFrame(vie);
    return () => cancelAnimationFrame(image);
  }, []);
  const gresiller = useCallback((ms = 260) => {
    if (sansAnimation()) return;
    bruit.current = performance.now() + ms;
    // Pas de son avant le premier geste : le navigateur le refuserait.
    if (navigator.userActivation?.hasBeenActive !== false) soundGresil(ms / 1000);
  }, []);

  // Un écran s'ouvre dans la télé : la caméra s'approche, et recule quand le dernier se ferme.
  const ouverts = useRef([]), minuteur = useRef(0);
  const approcher = useCallback((comment) => {
    const moi = { comment };
    const suivre = () => { // juste après l'affichage, pour que le mouvement se voie ; et une seule fois si un écran en remplace un autre
      clearTimeout(minuteur.current);
      minuteur.current = setTimeout(() => {
        setPres(ouverts.current.at(-1)?.comment ?? null); setBouge(true);
        minuteur.current = setTimeout(() => setBouge(false), 800);
      }, 30);
    };
    ouverts.current.push(moi); suivre();
    return () => { ouverts.current = ouverts.current.filter((x) => x !== moi); if (monte.current) suivre(); };
  }, []);
  useEffect(() => () => clearTimeout(minuteur.current), []);

  // ---------- films ----------
  const preparer = useCallback(async (nom, avance) => {
    const url = await charger(nom, avance), v = films[nom].current;
    if (!v || !monte.current) return;
    if (v.src !== url) { v.src = url; v.load(); }
    if (v.readyState < 4) await new Promise((r) => { v.oncanplaythrough = v.onerror = r; setTimeout(r, 4000); });
    prets.current[nom] = !v.error && v.readyState >= 3;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Joue un film puis passe à l'état `apres` ; sans film (pas prêt, ordinateur trop
  // lent, animations réduites), on y passe directement.
  const jouer = useCallback((nom, pendant, apres) => {
    const v = films[nom].current;
    let fini = false, garde = 0, image = 0;
    const finir = () => {
      if (fini) return;
      fini = true; film.current = null;
      clearTimeout(garde); cancelAnimationFrame(image);
      v.onended = null; v.pause();
      if (monte.current) { setEtat(apres); gresiller(180); }
    };
    film.current = finir;
    if (sansAnimation() || !prets.current[nom]) { finir(); return; }
    const suivi = (temps) => { // image du trajet affichée à cet instant du film
      if (fini || etatRef.current !== pendant || !cadre.current) return;
      const i = Math.max(0, Math.min(DERNIERE, temps));
      placer(nom === 'retour' ? DERNIERE - i : i);
    };
    const suivre = () => {
      if (nom === 'zoom') return;
      if (v.requestVideoFrameCallback) {
        const f = (_, m) => { if (!fini) { suivi(Math.round(m.mediaTime * IPS)); v.requestVideoFrameCallback(f); } };
        v.requestVideoFrameCallback(f);
      } else {
        const f = () => { if (!fini) { suivi(Math.floor(v.currentTime * IPS + 0.01)); image = requestAnimationFrame(f); } };
        image = requestAnimationFrame(f);
      }
    };
    v.currentTime = 0;
    v.onended = finir;
    garde = setTimeout(finir, 2500);
    suivre();
    v.play().then(() => {
      if (fini) return;
      clearTimeout(garde);
      setEtat(pendant);
      garde = setTimeout(finir, v.duration * 1000 + 2500);
    }).catch(finir);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gresiller, placer]);

  // Arrivée : la chambre s'affiche pendant le chargement, puis la caméra avance.
  const entrer = useRef(() => {});
  useEffect(() => {
    if (fixe) return undefined;
    if (etatRef.current !== 'chambre') {
      const t = setTimeout(() => { preparer('aller'); preparer('retour'); }, 600);
      return () => clearTimeout(t);
    }
    let pret = false, assez = false, la = true;
    entrer.current = (force) => {
      if (!la || film.current || etatRef.current !== 'chambre' || !(force || (pret && assez))) return;
      dejaVue = true;
      jouer('zoom', 'avance', 'devant');
    };
    Promise.all([preparer('zoom', (k) => la && setCharge(k)), imgFin.current.decode().catch(() => {})]).then(() => {
      if (!la) return;
      pret = true; setCharge(100); entrer.current();
      preparer('aller'); preparer('retour');
    });
    let t1 = 0;
    imgDebut.current.decode().catch(() => {}).then(() => { if (la) t1 = setTimeout(() => { assez = true; entrer.current(); }, PAUSE_CHAMBRE); });
    const t2 = setTimeout(() => entrer.current(true), PATIENCE);
    return () => { la = false; clearTimeout(t1); clearTimeout(t2); };
  }, [preparer, jouer, fixe]);

  // Un clic ou une touche passe l'arrivée.
  useEffect(() => {
    if (etat !== 'chambre' && etat !== 'avance') return undefined;
    const suite = () => { if (etatRef.current === 'avance') film.current?.(); else entrer.current(true); };
    const touche = (e) => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); suite(); } };
    window.addEventListener('pointerdown', suite);
    window.addEventListener('keydown', touche);
    return () => { window.removeEventListener('pointerdown', suite); window.removeEventListener('keydown', touche); };
  }, [etat]);

  // La caméra va où le jeu lui demande d'aller.
  useEffect(() => {
    if (film.current) return;
    if (plonge) return; // la chambre s'en va : la caméra ne bouge plus
    if (etat === 'devant' && cible === 'cassettes') { if (etroit) setEtat('cassettes'); else jouer('aller', 'aller', 'cassettes'); }
    if (etat === 'cassettes' && cible === 'ecran') { if (etroit) setEtat('devant'); else jouer('retour', 'revient', 'devant'); }
  }, [etat, cible, etroit, plonge, jouer]);

  // Lancement : on plonge dans la télé, puis `apres` ouvre la suite. Un rideau aux
  // couleurs de l'écran couvre le changement de page, puis s'efface sur le jeu.
  const plongee = useRef(false);
  const plonger = useCallback((apres) => {
    if (plongee.current) return;
    plongee.current = true;
    const rideau = document.createElement('div');
    rideau.className = 'ch-rideau';
    rideau.style.backgroundImage = `url("${ciel}")`;
    const suite = () => {
      document.body.append(rideau);
      Promise.resolve(apres()).finally(() => {
        const lever = () => {
          const a = rideau.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'ease-in', fill: 'forwards' });
          a.onfinish = () => rideau.remove();
          setTimeout(() => rideau.remove(), 1200);
        };
        // On attend que la chambre ait vraiment disparu : sur un ordinateur lent, un
        // délai fixe la laisserait réapparaître un instant.
        const t0 = performance.now();
        const guet = setInterval(() => {
          const passe = performance.now() - t0;
          if (!monte.current) { clearInterval(guet); setTimeout(lever, 350); return; }
          // La partie n'a pas démarré (choix impossible, réseau) : la caméra ressort.
          const rate = passe > 1000 && MENU.includes(useGameStore.getState().phase);
          if (!rate && passe < 8000) return;
          clearInterval(guet); lever();
          plongee.current = false; setPlonge(false);
        }, 100);
      });
    };
    if (sansAnimation()) { suite(); return; }
    setPlonge(true);
    gresiller(200);
    setTimeout(() => gresiller(500), 850);
    setTimeout(suite, 1250);
  }, [gresiller]);

  const valeur = useMemo(() => ({ etat, etroit, debout, plonge, lieux, gresiller, plonger, approcher }), [etat, etroit, debout, plonge, lieux, gresiller, plonger, approcher]);
  const classes = ['ch-root', `ch-${etat}`, debout && 'ch-debout', etroit && 'ch-etroit', plonge && 'ch-plonge', approche && 'ch-approche', bouge && 'ch-bouge'].filter(Boolean).join(' ');
  return (
    <Ctx.Provider value={valeur}>
      <div className={classes} ref={racine}>
        <div className="ch-flou" aria-hidden="true" style={{ backgroundImage: `url("${etat === 'cassettes' || etat === 'aller' ? comp : fin}")` }} />
        <div className="ch-cadre" ref={cadre}>
          {(etat === 'chambre' || etat === 'avance') && (
            <img className="ch-plein" ref={imgDebut} src={debut} alt="Une chambre mansardée des années 90, le soir : une grosse télévision, une étagère de cassettes, une console et un lit." />
          )}
          <img className="ch-plein ch-img-sombre" ref={imgSombre} src={dejaVue ? undefined : sombre} alt="" />
          <canvas className="ch-neige" ref={toileNeige} width="96" height="72" aria-hidden="true" />
          <video className="ch-plein ch-film-zoom" ref={films.zoom} muted playsInline preload="none" aria-hidden="true" />
          <img className="ch-plein ch-img-fin" ref={imgFin} src={fin} alt="" />
          <video className="ch-haut ch-film-aller" ref={films.aller} muted playsInline preload="none" aria-hidden="true" />
          <video className="ch-haut ch-film-retour" ref={films.retour} muted playsInline preload="none" aria-hidden="true" />
          <img className="ch-haut ch-img-comp" src={comp} alt="" />
          <section className="ch-ecran" ref={ecran} aria-label="Écran de la télé">
            <canvas className="ch-gresil" ref={toileGresil} width="200" height="150" aria-hidden="true" />
            <div className="ch-tube" aria-hidden="true" />
          </section>
          <div className="ch-magneto" ref={magneto} inert={etat !== 'cassettes' || plonge || approche ? '' : undefined} />
          <div className="ch-mur" ref={mur} inert={etat !== 'cassettes' || plonge || approche ? '' : undefined} />
        </div>
        <div className="ch-dessus-hote" ref={dessus} />
        {etat === 'chambre' && (
          <div className="ch-charge" role="status"><span>Chargement</span><i><b style={{ width: `${charge}%` }} /></i><span className="ch-pc">{charge} %</span></div>
        )}
      </div>
      {lieux && children}
    </Ctx.Provider>
  );
}

/** Pose `children` dans un des lieux du décor : 'ecran', 'magneto', 'mur' ou 'dessus'. */
export function Dans({ lieu, children }) {
  const { lieux } = useChambre();
  return createPortal(children, lieux[lieu]);
}
