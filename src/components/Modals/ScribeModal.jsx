import ScribeView from '../Mobile/ScribeView';
import { useCadreAutel } from './useAutel';
import { aiguiller } from './aiguiller';

// Autel du Scribe sur le TBI : même créateur que l'app élève (ScribeView réutilisé),
// mais le craft est appliqué DIRECTEMENT (craftParchmentFor) pour l'équipe active.
// `dock` (jeu en ligne) : atelier PRIVÉ de MON équipe, gravure via l'intent
// `craftParchment` (dock.dispatch) — mêmes gardes que le téléphone.
// Équipe, ouverture et gravure : useAutel.js, partagé avec l'autel du Monde 3D.
function ScribeClassique({ dock = null }) {
  const { show, close, team, en, inscrire } = useCadreAutel(dock);

  if (!show) return null;
  if (!team) return null;

  return (
    <div onClick={close} style={{ position: 'fixed', inset: 0, zIndex: 120, background: 'rgba(20,12,30,0.62)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(560px,96vw)', height: 'min(86vh,780px)', background: 'linear-gradient(180deg,#fffefb,#f4e8cf)', borderRadius: 20, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative', boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}>
        <button onClick={close} aria-label="✕" style={{ position: 'absolute', top: 8, right: 10, zIndex: 80, width: 32, height: 32, borderRadius: 16, border: 'none', background: 'rgba(110,63,174,0.12)', color: '#6e3fae', fontSize: 18, cursor: 'pointer' }}>✕</button>
        <ScribeView team={team} en={en} onInscribe={inscrire} />
      </div>
    </div>
  );
}

export default aiguiller(ScribeClassique, () => import('../../monde3d/menus/Autel3D'));
