// La salle d'attente vue du tableau : la télé de la chambre, posée sur une île, montre
// le QR code et le code de la partie ; chaque équipe qui arrive a son île autour.
// Ne sait rien de la base : on lui donne les fiches (`fiches`), il les montre.
import '@fontsource/archivo-black/400.css';
import '@fontsource/hanken-grotesk/600.css';
import '../../styles/pouvoirs.css';
import '../../styles/attente.css';
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { couleursLobby, nomsLobby } from '../../logic/lobbyTeams';
import { sansAnimation } from '../Menu/useScene';
import { imageIle } from '../Chambre/images';
import Heros from '../Pouvoirs/Heros';
import { IMG } from '../Pouvoirs/planches';
import { dodo, eclat, file, signal } from './effets';
import ileTele from '../../assets/attente/ile-tele.webp';
import ile2 from '../../assets/attente/ile-heros2.webp';
import ile3 from '../../assets/attente/ile-heros3.webp';

const ILES = [IMG['ile-heros'], ile2, ile3];
const MAX = 30; // îles affichées ; au-delà, un compteur
const LOIN = ['moyen_age', 'plantes_botanique', 'astronomie_espace'];

// Places des îles : [centre x, haut y, largeur], sur une scène de 100 × 56,25 (écran
// large), 52,6 × 100 (écran debout), 100 × 75 (dans la télé de la chambre) ou 60 × 70
// (`tele` = 'duo' : dans la télé, à côté de mon équipe). Le code reste au milieu.
export function places(n, debout, tele = false) {
  if (tele === 'duo') {
    if (n <= 2) return [[9.6, 27, 18.6], [50.4, 27, 18.6]];
    if (n <= 4) return [[9.6, 17, 18], [50.4, 17, 18], [9.6, 38, 18], [50.4, 38, 18]];
    if (n <= 6) return [[9.6, 14.5, 15], [50.4, 14.5, 15], [9.6, 30, 15], [50.4, 30, 15], [9.6, 45.5, 15], [50.4, 45.5, 15]];
    const c = n <= 16 ? 2 : 3, l = c === 2 ? 9.3 : 6.2, pas = n <= 12 ? 14.5 : c === 2 ? 11.4 : 9;
    const rangees = Math.ceil(Math.ceil(n / 2) / c), haut = 14 + (46 - rangees * pas) / 2;
    return Array.from({ length: n }, (_, i) => {
      const k = Math.floor(i / 2), x = l / 2 + 0.2 + (c - 1 - (k % c)) * l;
      return [i % 2 ? 60 - x : x, haut + Math.floor(k / c) * pas, l];
    });
  }
  if (tele) {
    if (n <= 2) return [[17, 22, 31], [83, 22, 31]];
    if (n <= 4) return [[17, 13, 26], [83, 13, 26], [17, 43, 26], [83, 43, 26]];
    if (n <= 6) return [[21, 13, 19.5], [79, 13, 19.5], [11, 32, 19.5], [89, 32, 19.5], [21, 51, 19.5], [79, 51, 19.5]];
    // Deux ou trois colonnes de chaque côté, centrées en hauteur.
    const c = n <= 16 ? 2 : 3, l = c === 2 ? 15.8 : 10.8, pas = c === 3 ? 11.8 : n <= 12 ? 19.5 : 14.8;
    const rangees = Math.ceil(Math.ceil(n / 2) / c), haut = 13.5 + (58.5 - rangees * pas) / 2;
    return Array.from({ length: n }, (_, i) => {
      const k = Math.floor(i / 2), col = c - 1 - (k % c), x = l / 2 + 0.7 + col * (l + 0.2);
      return [i % 2 ? 100 - x : x, haut + Math.floor(k / c) * pas + (col % 2 ? 1 : 0), l];
    });
  }
  if (debout) {
    const c = n <= 2 ? 2 : n <= 6 ? 3 : n <= 12 ? 4 : 6, l = n <= 2 ? 22 : n <= 6 ? 18 : n <= 12 ? 12.6 : 8.6;
    return Array.from({ length: n }, (_, i) => {
      const r = Math.floor(i / c), dans = Math.min(c, n - r * c);
      return [26.3 + ((i % c) - (dans - 1) / 2) * l * (n > 6 ? 1.01 : 0.98), (n > 12 ? 50 : 53) + r * l * (n > 12 ? 0.94 : 1.06) + (i % 2 ? 1 : 0), l];
    });
  }
  if (n <= 2) return [[14.5, 15, 27], [85.5, 15.5, 27]];
  if (n <= 4) return [[15.5, 7, 22], [84.5, 7.5, 22], [12.5, 30, 22], [87.5, 30.5, 22]];
  if (n <= 6) return [[18, 5.5, 18.5], [82, 6, 18.5], [9.5, 19, 18.5], [90.5, 19.5, 18.5], [17.5, 34.5, 18.5], [82.5, 35, 18.5]];
  if (n <= 12) return [[21.5, 7, 14.5], [78.5, 7, 14.5], [7.5, 9, 14.5], [92.5, 9, 14.5], [19.5, 21.5, 14.5], [80.5, 21.5, 14.5], [6.8, 24, 14.5], [93.2, 24, 14.5], [20.5, 36, 14.5], [79.5, 36, 14.5], [7.8, 38.5, 14.5], [92.2, 38.5, 14.5]];
  // Une classe entière : trois colonnes de cinq de chaque côté.
  return Array.from({ length: n }, (_, i) => {
    const gauche = i % 2 === 0, k = Math.floor(i / 2), col = 2 - (k % 3), x = 5 + col * 10;
    return [gauche ? x : 100 - x, 6 + Math.floor(k / 3) * 9.7 + (col % 2 ? 1.2 : 0), 9.6];
  });
}

const etatDe = (r, lv2Mode) => (r.ready ? null : lv2Mode && !r.lv2 ? 'setup.roomPickingLv2' : !r.power_def ? 'setup.roomPickingDef' : !r.power_off ? 'setup.roomPickingOff' : 'setup.roomChecking');

const Equipe = forwardRef(function Equipe({ T, r, rang, place: [x, y, l], nom, couleur, moi, lv2Mode, vite, refs, menu, setMenu, onRetirer }, ref) {
  const racine = useRef(null), heros = useRef(null), avant = useRef({});
  const [la, setLa] = useState(false);
  useImperativeHandle(ref, () => ({ saute: () => heros.current?.saute() }));

  // Un signal part de la télé ; l'île apparaît là où il se pose.
  useEffect(() => {
    let vivant = true;
    (async () => {
      const A = refs.tele.current?.getBoundingClientRect(), B = racine.current.getBoundingClientRect(), ou = refs.vol.current;
      if (vite || sansAnimation() || !A || !ou) { if (vivant) setLa(true); return; }
      await file(ou, [signal(couleur)], { x: A.x + A.width * 0.4, y: A.y + A.height * 0.35, width: A.width * 0.2, height: A.width * 0.2 }, { x: B.x + B.width * 0.35, y: B.y + B.height * 0.4, width: B.width * 0.3 }, 620);
      if (!vivant) return;
      setLa(true);
      eclat(ou, B.x + B.width / 2, B.y + B.height * 0.52, couleur, 14, B.width * 0.5);
    })();
    return () => { vivant = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Un pouvoir choisi, une équipe prête : le héros saute de joie.
  useEffect(() => {
    const a = avant.current;
    avant.current = { la, def: r.power_def, off: r.power_off, ready: r.ready };
    if (!la || !a.la) return undefined;
    if ((r.power_def && r.power_def !== a.def) || (r.power_off && r.power_off !== a.off)) heros.current?.saute();
    if (!r.ready || a.ready) return undefined;
    const t = setTimeout(() => {
      const R = racine.current?.getBoundingClientRect();
      heros.current?.saute();
      if (R) eclat(refs.vol.current, R.x + R.width / 2, R.y + R.height * 0.35, '#8dffb0', 16, R.width * 0.45);
    }, 350);
    return () => clearTimeout(t);
  }, [la, r.power_def, r.power_off, r.ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const etat = etatDe(r, lv2Mode), retirable = !!onRetirer && !moi;
  const contenu = (<>
    <i /><b>{nom}</b>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19 7.6" /></svg>
  </>);
  return (
    <div ref={racine} className={`sa-equipe${la ? ' sa-nait' : ' sa-attend'}${r.ready ? ' sa-pret' : ''}`} style={{ '--x': x, '--y': y, '--l': l, '--c': couleur }}>
      {la && (<>
        <Heros ref={heros} team={{ character: r.character, color: couleur }} index={rang % 6} def={r.power_def} off={r.power_off}
          ile={ILES[rang % 3]} retour={rang % 2 === 1} pose taille={rang < 12 ? 1 : 0.5} />
        {retirable
          ? <button type="button" className="sa-nom" aria-expanded={menu} onClick={() => setMenu(menu ? null : r.id)}>{contenu}</button>
          : <span className="sa-nom">{contenu}</span>}
        <span className="sa-etat">{moi ? <em>{T('setup.roomYou')}</em> : etat && T(etat)}</span>
        {menu && retirable && (
          <div className="sa-retirer">
            <button type="button" className="sa-oui" onClick={() => { setMenu(null); onRetirer(r); }}>{T('setup.lobbyRemoveTeam')}</button>
            <button type="button" onClick={() => setMenu(null)}>{T('setup.roomKeep')}</button>
          </div>
        )}
      </>)}
    </div>
  );
});

/**
 * @param fiches    équipes présentes (sans les retirées), dans l'ordre d'arrivée
 * @param moi       jeton de l'équipe de cet écran (jeu en ligne) : elle ne se retire pas
 * @param titre, sousTitre, coins, bas   ce qui entoure la scène
 * @param plonge    la caméra entre dans la télé
 * @param dansTele  affiché dans la télé de la chambre : le code est posé à même l'écran
 *                  ('duo' : la salle n'en occupe qu'une partie, mon équipe est à côté)
 */
export default function Tableau({ T, code, url, fiches, moi = null, lv2Mode = false, charge = true, titre, sousTitre, coins, bas, basToujours = false, plonge = false, dansTele = false, erreur, onRetirer }) {
  const racine = useRef(null), tele = useRef(null), vol = useRef(null), refs = useRef({ tele, vol }).current;
  const [debout, setDebout] = useState(false), [gros, setGros] = useState(false), [menu, setMenu] = useState(null);
  const ici = fiches.slice(0, MAX), n = ici.length, P = places(n, debout, dansTele);
  const noms = useMemo(() => nomsLobby(fiches), [fiches]), couleurs = useMemo(() => couleursLobby(fiches), [fiches]);

  // Les équipes déjà là à l'ouverture apparaissent toutes ensemble, sans signal.
  const [ouvert, setOuvert] = useState(false);
  useEffect(() => { if (!charge) return undefined; const t = setTimeout(() => setOuvert(true), 60); return () => clearTimeout(t); }, [charge]);
  // Le numéro d'une équipe (son île, son sens) ne change pas quand une autre s'en va.
  const rangs = useRef(new Map());
  ici.forEach((r) => { if (!rangs.current.has(r.id)) rangs.current.set(r.id, rangs.current.size); });

  useLayoutEffect(() => {
    const f = () => { const e = racine.current; if (e) setDebout(e.clientHeight > e.clientWidth); };
    f();
    const ro = new ResizeObserver(f);
    ro.observe(racine.current);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!gros && menu === null) return undefined;
    // En capture : Échap referme d'abord le code en grand, sans quitter la salle.
    const f = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setGros(false); setMenu(null); } };
    window.addEventListener('keydown', f, true);
    return () => window.removeEventListener('keydown', f, true);
  }, [gros, menu]);
  useEffect(() => { if (plonge) { setGros(false); setMenu(null); } }, [plonge]);

  const classes = ['sa-tableau', !n && 'sa-vide', n > 6 && 'sa-foule', n > 12 && 'sa-classe', gros && 'sa-gros', dansTele && 'sa-dans', dansTele === 'duo' && 'sa-demi', plonge && 'sa-plonge'].filter(Boolean).join(' ');
  return (
    <section ref={racine} className={classes} aria-label={T('setup.roomTitle')}>
      <div className="sa-fond" aria-hidden="true">
        <div className="sa-ciel" style={{ '--ciel': `url("${IMG.ciel}")` }} />
        <div className="sa-loin">{LOIN.map((k) => <span key={k}><img src={imageIle(k)} alt="" draggable={false} /></span>)}</div>
      </div>
      <div className="sa-scene"><div className="sa-camera">
        <div className="sa-tele"><div className="cp-bob sa-lent">
          {!dansTele && <img src={ileTele} alt="" draggable={false} />}
          <button type="button" ref={tele} className="sa-vitre" disabled={!code} aria-label={T(gros ? 'setup.roomShrink' : 'setup.roomEnlarge')} onClick={() => setGros((v) => !v)}>
            {code ? (<>
              <QRCodeSVG value={url} level="M" bgColor="transparent" fgColor="#1c0b45" className="sa-qr" size={256} />
              <span className="sa-code" aria-label={T('mobile.gameCode', { code: code.split('').join(' ') })}>{code.split('').map((c, i) => <b key={i}>{c}</b>)}</span>
            </>) : <span className="sa-ouvre">{erreur || T('setup.roomOpening')}</span>}
          </button>
        </div></div>
        <div className="sa-iles">
          <AnimatePresence>
            {ici.map((r, i) => (
              <motion.div key={r.id} className="sa-place" style={{ zIndex: menu === r.id ? 99 : Math.round(P[i][1]) }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
                <Equipe T={T} r={r} rang={rangs.current.get(r.id)} place={P[i]} nom={noms[i]} couleur={couleurs[i]} moi={!!moi && r.token === moi} lv2Mode={lv2Mode} vite={!ouvert || gros}
                  refs={refs} menu={menu === r.id} setMenu={setMenu} onRetirer={onRetirer} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div></div>
      <header>
        <h1 aria-live="polite">{titre}</h1>
        <p>{sousTitre}{fiches.length > MAX && ` ${T('setup.roomMore', { n: fiches.length - MAX })}`}</p>
      </header>
      {coins}
      {bas && <div className={`sa-bas${basToujours ? ' sa-toujours' : ''}`}>{bas}</div>}
      <div ref={vol} className="cp-vol sa-vol" aria-hidden="true" />
      <div className="sa-noir" aria-hidden="true" />
    </section>
  );
}

// Le lien de la partie : un clic le copie, pour le coller dans une conversation.
export function CopierLien({ T, url }) {
  const [copie, setCopie] = useState(false);
  const copier = async () => {
    try { await navigator.clipboard.writeText(url); } catch { // page servie sans https
      const t = document.createElement('textarea');
      t.value = url;
      document.body.append(t);
      t.select();
      const ok = document.execCommand('copy');
      t.remove();
      if (!ok) return;
    }
    setCopie(true);
    await dodo(1800);
    setCopie(false);
  };
  return <button type="button" className={`sa-pilule${copie ? ' sa-ok' : ''}`} onClick={copier} title={url} disabled={!url}><span aria-live="polite">{T(copie ? 'setup.roomCopied' : 'setup.roomCopy')}</span></button>;
}
