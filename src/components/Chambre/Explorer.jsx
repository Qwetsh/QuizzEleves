// « Explorer » : on visite en 3D le continent d'une cassette, sans partie ni équipe.
// La scène est celle du jeu (monde3d/page/scene.js), avec une île seule. Rien n'est
// écrit : ni sauvegarde, ni statistiques, ni réglage.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useUiStore } from '../../store/uiStore';
import { useT } from '../../i18n';
import { getLang } from '../../i18n/lang';
import { planSeul } from '../../monde3d/plan';
import { ouvrirScene } from '../../monde3d/page/scene';
import { couleurDe, prendre } from '../../monde3d/preparation';
import '../../monde3d/hud/habit.css';
import '../../styles/affichage.css';
import '../../styles/explorer.css';

const AIDE = 9000; // la phrase d'aide s'en va au premier geste, ou au bout de ce temps (ms)
const TROP_LONG = 40000;

/**
 * @param {{ modele:string, nom:string, nomEn?:string }[]} iles  les continents de la cassette (visite.js)
 * @param {() => void} onFermer
 */
export default function Explorer({ iles, onFermer }) {
  const T = useT();
  const affichage = useUiStore((s) => s.affichage);
  const setAffichage = useUiStore((s) => s.setAffichage);
  const leger = affichage !== 'beau'; // plateau classique choisi : l'appareil est sans doute modeste
  const [rang, setRang] = useState(0);
  const ile = iles[rang];
  const nom = (getLang() === 'en' && ile.nomEn) || ile.nom;

  const racine = useRef(null);
  const hote = useRef(null);
  const [scene, setScene] = useState(null);
  const [avance, setAvance] = useState(0);
  const [vue, setVue] = useState(-1); // -1 : tout le continent ; sinon, rang du point de vue
  const [aide, setAide] = useState(true);
  const [avis, setAvis] = useState(null); // 'panne' | 'long' | 'lent'

  useEffect(() => {
    let vivant = true; let S = null;
    setAvance(0); setVue(-1); setAvis(null);
    const long = setTimeout(() => vivant && setAvis((a) => a || 'long'), TROP_LONG);
    const panne = (e) => { if (e) console.error('[explorer]', e); clearTimeout(long); if (vivant) { setScene(null); setAvis('panne'); } };
    // un petit délai : React monte deux fois en développement, inutile de fabriquer deux mondes
    const depart = setTimeout(async () => {
      try {
        const { board, plan } = planSeul(ile.modele);
        const atelier = prendre(`explorer:${ile.modele}`, leger, { board, plan, premiers: [], equipes: [] });
        S = await ouvrirScene(hote.current, {
          board, plan, couleurDe, leger, atelier, promenade: true, vivant: () => vivant,
          avance: (k) => vivant && setAvance(k), surPerte: () => panne(), surLenteur: () => vivant && setAvis('lent'),
        });
        if (!S || !vivant) { S?.fermer(); return; }
        if (!(await S.demarrer()) || !vivant) return;
        clearTimeout(long); setAvis(null); setScene(S);
        if (import.meta.env.DEV) window.__monde3d = S;
      } catch (e) { panne(e); }
    }, 60);
    return () => { vivant = false; clearTimeout(depart); clearTimeout(long); setScene(null); S?.fermer(); if (window.__monde3d === S) delete window.__monde3d; };
  }, [ile.modele, leger]);

  // La chambre n'est plus dessinée sous la visite.
  useEffect(() => {
    document.body.classList.add('en-visite');
    racine.current?.focus({ preventScroll: true });
    return () => document.body.classList.remove('en-visite');
  }, []);

  useEffect(() => {
    if (!scene || !aide) return undefined;
    const t = setTimeout(() => setAide(false), AIDE);
    return () => clearTimeout(t);
  }, [scene, aide]);

  // Toutes les vues à la suite : le continent entier, puis ses points de vue, et l'on recommence.
  const total = scene?.vues || 0;
  const regarder = useCallback((pas) => {
    if (!scene) return;
    const n = total + 1; const v = ((vue + 1 + pas + n) % n) - 1;
    setVue(v); setAide(false); scene.contempler(v);
  }, [scene, total, vue]);
  const changer = (pas) => setRang((r) => (r + pas + iles.length) % iles.length);

  const touches = useRef(() => {});
  touches.current = (e) => {
    const f = { Escape: onFermer, ArrowRight: () => regarder(1), ArrowLeft: () => regarder(-1), '+': () => scene?.approcher(0.72), '-': () => scene?.approcher(1.4) }[e.key];
    if (f) { e.preventDefault(); f(); }
  };
  useEffect(() => {
    const f = (e) => touches.current(e);
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);

  const tactile = matchMedia('(pointer: coarse)').matches;
  const fleche = (sens, mot, f) => <button type="button" className="bouton sombre ex-signe" aria-label={mot} title={mot} onClick={f}>{sens < 0 ? '‹' : '›'}</button>;
  return createPortal(
    <div className="ex habit" ref={racine} tabIndex={-1} role="dialog" aria-label={nom}>
      <div className="ex-monde" ref={hote} onPointerDown={() => setAide(false)} />

      {!scene && (
        <div className="m3d-attente" role="status">
          <i className="m3d-navire" aria-hidden="true" />
          <strong>{T('game.visit.opening', { nom })}</strong>
          {avis === 'panne' ? <p>{T('game.visit.failed')}</p> : <div className="m3d-barre"><i style={{ width: `${6 + avance * 94}%` }} /></div>}
          {avis === 'long' && <p>{T('game.world3dLongWait')}</p>}
        </div>
      )}

      <header className="ex-haut">
        <button type="button" className="bouton sombre ex-retour" onClick={onFermer}>{T('game.visit.back')}</button>
        {scene && (
          <div className="ex-nom">
            {iles.length > 1 && fleche(-1, T('game.visit.prevIsland'), () => changer(-1))}
            <h2 className="plaque nue">{nom}{iles.length > 1 && <small>{rang + 1} / {iles.length}</small>}</h2>
            {iles.length > 1 && fleche(1, T('game.visit.nextIsland'), () => changer(1))}
          </div>
        )}
      </header>

      {scene && (
        <footer className="ex-bas">
          <p className={`ex-aide${aide ? '' : ' ex-aide--non'}`} aria-hidden={!aide}>{T(tactile ? 'game.visit.hintTouch' : 'game.visit.hint')}</p>
          <div className="ex-vues">
            {fleche(-1, T('game.visit.prevView'), () => regarder(-1))}
            <span className="ex-vue" aria-live="polite">{vue < 0 ? T('game.visit.whole') : T('game.visit.view', { n: vue + 1, total })}</span>
            {fleche(1, T('game.visit.nextView'), () => regarder(1))}
          </div>
          <div className="ex-loupe">
            <button type="button" className="bouton sombre ex-signe" aria-label={T('game.world3dCloser')} title={T('game.world3dCloser')} onClick={() => scene.approcher(0.72)}>+</button>
            <button type="button" className="bouton sombre ex-signe" aria-label={T('game.world3dFarther')} title={T('game.world3dFarther')} onClick={() => scene.approcher(1.4)}>−</button>
          </div>
        </footer>
      )}

      {scene && avis === 'lent' && !leger && (
        <div className="m3d-avis" role="status">
          {T('game.world3dSlow')}
          <button type="button" onClick={() => setAffichage('allege')}>{T('game.world3dGoLight')}</button>
          <button type="button" onClick={() => setAvis(null)}>{T('game.world3dKeep')}</button>
        </div>
      )}
    </div>, document.body);
}
