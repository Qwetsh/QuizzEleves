// Prend de l'avance sur l'ouverture du plateau en 3D. Dans la chambre, on télécharge son code et on
// fabrique le ciel, puis les îles des thèmes posés dans le Curioscope. Le plateau tiré, le choix des
// pouvoirs sert à les assembler. Devant le menu, une partie sauvegardée est préparée en entier.
// Rien en affichage classique.
import { useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useUiStore } from '../../store/uiStore';
import { loadGame } from '../../store/persistence';

let module = null; // une fois demandé, il est commun à toute la page
const charger = () => (module ||= import('../../monde3d/preparation').then(async (p) => { await p.echauffer(); return p; }).catch((e) => { module = null; throw e; }));
// Le tableau de bord et les premières fenêtres d'une partie : là dès que le monde s'ouvre
const habits = () => Promise.all([import('../../monde3d/Monde3D'), import('../../monde3d/hud/Hud3D'), import('../../monde3d/hud/Question3D'), import('../../monde3d/tour/Coffre3D'), import('../../monde3d/tour/De3D')]);
// Les longs calculs des îles, à côté de la page : ils peuvent commencer tout de suite, l'écran n'en souffre pas
const enFond = (f) => import('../../monde3d/anticiper').then(f).catch(() => {});
const abandonner = () => module?.then((p) => p.abandonner()).catch(() => {});

/** La partie que « Reprendre » ouvrirait, ou null. */
function sauvegarde() {
  const s = loadGame();
  return s?.phase === 'game' && s.board && Array.isArray(s.teams) && s.teams.length ? { ...useGameStore.getState(), ...s } : null;
}

/** Une cassette de duel sous la souris ou sous le doigt : ses deux îles. */
export function avancerDuel(sujet) {
  const { affichage } = useUiStore.getState(); if (affichage !== 'classique') enFond((a) => a.anticiperDuel(sujet, affichage === 'allege'));
}

/** « Explorer » : la cassette est en main, puis en place (`poser`) : son île se prépare. */
export function avancerIle(modele, poser = false) {
  const { affichage } = useUiStore.getState(); if (affichage === 'classique') return; const leger = affichage === 'allege';
  if (poser) charger().then((p) => { if (!useUiStore.getState().visite) p.reserverIle(modele, leger); }).catch(() => {}); else enFond((a) => a.anticiperIle(modele, leger));
}

/** Fabrique d'avance ce que l'on connaît du monde avant le tirage du plateau. */
export function useReserve(actif, sujets) {
  const affichage = useUiStore((s) => s.affichage); const nbSections = useGameStore((s) => s.boardParams?.nbSections);
  const voulu = actif && affichage !== 'classique'; const cle = (sujets || []).join('|');
  useEffect(() => {
    if (!voulu) return undefined; let vivant = true;
    const t = setTimeout(() => { // l'écran s'installe d'abord, et l'on n'attrape pas chaque cassette au vol
      charger().then((p) => vivant && p.reserver(cle ? cle.split('|') : [], affichage === 'allege', nbSections)).catch(() => {});
    }, cle ? 900 : 2500);
    return () => { vivant = false; clearTimeout(t); };
  }, [voulu, cle, affichage, nbSections]);
}

export default function AvancePlateau() {
  const phase = useGameStore((s) => s.phase);
  const board = useGameStore((s) => s.board);
  const affichage = useUiStore((s) => s.affichage);
  const sujets = useUiStore((s) => s.sujetsPoses);
  const visite = useUiStore((s) => !!s.visite); // une île se visite : un seul monde à la fois
  const voulu = affichage !== 'classique';

  useEffect(() => {
    if (!voulu || phase === 'game') return undefined;
    const t = setTimeout(() => { charger().catch(() => {}); habits().catch(() => {}); }, 2500);
    return () => clearTimeout(t);
  }, [voulu, phase]);

  // Devant le menu, la partie à reprendre passe avant la réserve
  const reprise = phase === 'home' && voulu && !!sauvegarde();
  useReserve(phase !== 'game' && phase !== 'powerSelect' && !reprise && !visite, sujets);

  useEffect(() => { if (!voulu) abandonner(); }, [voulu]);
  useEffect(() => {
    if (!reprise) return undefined; let vivant = true;
    const t = setTimeout(() => { const s = sauvegarde(); if (s) enFond((a) => vivant && a.anticiperPartie(s, affichage === 'allege')); }, 700);
    return () => { vivant = false; clearTimeout(t); };
  }, [reprise, affichage]);
  useEffect(() => {
    const lire = phase === 'powerSelect' && board ? useGameStore.getState : reprise ? sauvegarde : null;
    if (!voulu || !lire) return undefined;
    let vivant = true;
    const t = setTimeout(() => { // l'écran s'installe d'abord
      const s = lire(); if (!s) return;
      charger().then((p) => { if (vivant) p.preparer(s, affichage === 'allege'); }).catch(() => {});
    }, phase === 'home' ? 2500 : 1200);
    return () => { vivant = false; clearTimeout(t); };
  }, [voulu, phase, board, affichage, reprise]);
  return null;
}
