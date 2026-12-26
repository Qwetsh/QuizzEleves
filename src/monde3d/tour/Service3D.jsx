// La forge pour une autre équipe : un petit coin d'atelier au bord de l'écran. La classe voit l'enclume, le dé du client, les six faces
// (les nouvelles rougeoient) et le sceau de chaque équipe. Tout se joue sur les téléphones ; seul geste ici : annuler, pour le professeur.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { faceSig } from '../../logic/forge';
import { extOn } from '../../extensions/registry';
import { useForgeService } from '../../components/Game/useForgeService';
import { carte } from '../menus/forge/lecture';
import { useScene } from '../pont';
import Portrait from '../hud/Portrait';
import { net } from './Cadre';
import Volume from './Volume';
import '../hud/habit.css';
import './service.css';

const VIDES = [1, 2, 3, 4, 5, 6].map((n) => ({ sig: `${n}`, neuve: false, dessin: { ton: 'origine', pas: n, signes: [] } }));
// Un menu ou une fenêtre de tour prend l'écran : l'encart s'efface et rend sa place
const prise = () => /\ben-(menu|tour)3d\b/.test(document.body.className);
function useEcranPris() {
  const [pris, setPris] = useState(prise);
  useEffect(() => { const o = new MutationObserver(() => setPris(prise())); o.observe(document.body, { attributes: true, attributeFilter: ['class'] }); setPris(prise()); return () => o.disconnect(); }, []);
  return pris;
}

// Dit à la feuille de style où se trouve l'encart, image après image : il glisse à l'arrivée, change de côté avec le journal, grandit avec un long titre
function useDecoupe(ref, visible) {
  useLayoutEffect(() => {
    if (!visible) return undefined; const { classList, style } = document.body; let n = 0; let avant = '';
    const suivre = () => {
      n = requestAnimationFrame(suivre); const r = ref.current?.getBoundingClientRect(); const c = document.querySelector('.m3d-calque')?.getBoundingClientRect(); if (!r || !c) return;
      const L = [r.left - c.left, r.top - c.top, r.right - c.left, r.bottom - c.top].map(Math.round); if (L.join() === avant) return; avant = L.join(); ['g', 'h', 'd', 'b'].forEach((k, i) => style.setProperty(`--srv-${k}`, `${L[i]}px`)); classList.add('avec-service');
    };
    suivre(); return () => { cancelAnimationFrame(n); classList.remove('avec-service'); for (const k of ['g', 'h', 'd', 'b']) style.removeProperty(`--srv-${k}`); };
  }, [ref, visible]);
}

function Equipe({ team, role, ok, T }) {
  const etat = T(ok ? 'm3d.service.accord' : 'm3d.service.attend');
  return (
    <div className={`eq${ok ? ' ok' : ''}`} style={{ '--c': team.color }} role="img" aria-label={T('m3d.service.etat', { role: T(`m3d.service.${role}`), equipe: team.name, etat })}>
      <span className="medaille"><span className="fond" /><Portrait team={team} /><span className="cercle" /></span>
      <b>{T(`m3d.service.${role}`)}</b>
      <Volume genre="accord" className="sceau" v={{ ok, couleur: team.color }} />
      <small>{etat}</small>
    </div>
  );
}

// Un téléphone n'a pas la place de l'encart : la barre se met en haut (couché, sur la carte du parcours). Couché, elle laisse l'écran aux questions
const COUCHE = '(max-height: 500px) and (min-aspect-ratio: 1/1)', DEBOUT = '(max-width: 560px) and (max-aspect-ratio: 1/1)';
const ecouter = (f) => { const M = [COUCHE, DEBOUT].map((q) => window.matchMedia(q)); M.forEach((m) => m.addEventListener('change', f)); return () => M.forEach((m) => m.removeEventListener('change', f)); };
const useTelephone = () => useSyncExternalStore(ecouter, () => (window.matchMedia(COUCHE).matches ? 'couche' : window.matchMedia(DEBOUT).matches ? 'debout' : ''));
export default function Service3D() {
  const T = useT(); const en = T.lang === 'en'; const service = useForgeService(); const tel = useTelephone(); const ecran = useEcranPris(); const scene = useScene();
  const question = useGameStore((s) => !!s.showQuestion); const possible = useGameStore((s) => extOn(s.extensions, 'forge') && extOn(s.extensions, 'trade'));
  // Tout est fabriqué pendant un moment calme : rien ne saccade quand un forgeron se met au travail
  useEffect(() => {
    if (!scene?.instants || !possible) return undefined; let vivant = true; const souffle = () => new Promise((r) => { setTimeout(r, 60); });
    const t = setTimeout(() => { scene.instants.preparer([['atelier', {}], ['etabli', { faces: VIDES }], ['gril', { faces: VIDES }], ['gril', { faces: VIDES, rangee: true }], ['accord', { ok: false, couleur: '#ffffff' }]], souffle, () => vivant).catch((e) => console.error('[instants]', e)); }, 5000);
    return () => { vivant = false; clearTimeout(t); };
  }, [scene, possible]);
  const draft = service?.draft;
  const faces = useMemo(() => draft?.map((d, i) => ({ ...carte(d.face, i + 1, { en, posee: !d.drafted }), sig: faceSig(d.face), neuve: d.drafted })), [draft, en]);
  const pris = ecran || (tel === 'couche' && question); const bande = (question || !!tel) && !!service && !pris; const ref = useRef(null); useDecoupe(ref, !!service && !pris);
  // Le parchemin vient de changer de place : il réajuste la taille de son texte
  useEffect(() => { if (question) window.dispatchEvent(new Event('resize')); }, [bande]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!service || pris) return null;
  const { fs, provider, customer, impaye, annuler } = service;
  const dire = (f) => T('m3d.service.face', { n: f.numero, valeur: T.plural('m3d.service.cases', f.pas), effets: f.effets.map((e) => `, ${e.quoi}`).join('') }) + (f.neuve ? T('m3d.service.provisoire') : '');
  const nom = (t) => (t.name.length <= 16 ? t.name.replace(/ /g, '\u00a0') : t.name); const long = provider.name.length + customer.name.length > 34;
  const titre = T('m3d.service.titre', { p: nom(provider), c: nom(customer) });
  return (
    <aside ref={ref} className={`srv3 habit${bande ? ' bande' : ''}${bande && !question ? ' haute' : ''}`} aria-label={titre}>
      <Volume genre="atelier" className="nuit" v={{ sec: true }} />
      {impaye ? <p className="titre alerte" role="alert">{net(T('game.forgeSvcPayFail'))}</p> : <h3 className={`titre${long ? ' long' : ''}`} title={long ? titre : undefined}><span>{titre}</span></h3>}
      <div className="scene">
        <Equipe team={provider} role="forgeron" ok={!!fs.providerOk} T={T} />
        {!bande && <Volume genre="etabli" className="enclume" v={{ faces }} />}
        <Equipe team={customer} role="client" ok={!!fs.customerOk} T={T} />
      </div>
      <div className="faces">
        <Volume genre="gril" key={bande ? 'r' : 'c'} className="plateau" v={{ faces, rangee: bande }} />
        <ol>{faces.map((f) => <li key={f.numero} className={f.neuve ? 'neuve' : undefined} title={dire(f)}><i aria-hidden="true">{f.numero}</i><span>{dire(f)}</span></li>)}</ol>
      </div>
      <button type="button" className="bouton sombre" onClick={annuler}>{T('game.forgeSvcCancel')}</button>
    </aside>
  );
}
