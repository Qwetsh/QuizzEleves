// Dans la télé : une île flottante par cassette insérée. La dernière arrive en grand,
// puis rejoint les autres. `invite` = [titre, phrase] tant qu'il n'y a aucune île.
import { imageIle } from './images';

// Places des îles selon leur nombre : [centre x, centre y, largeur] en % de l'écran.
const PLACES = {
  1: [[50, 46, 78]],
  2: [[27, 30, 48], [71, 60, 50]],
  3: [[26, 25, 41], [74, 27, 41], [50, 66, 41]],
  4: [[27, 24, 39], [73, 24, 39], [27, 65, 39], [73, 65, 39]],
  5: [[18, 25, 32], [50, 23, 32], [82, 25, 32], [33, 64, 34], [68, 64, 34]],
  6: [[18, 25, 32], [50, 23, 32], [82, 25, 32], [18, 65, 32], [50, 63, 32], [82, 65, 32]],
};

const INVITE = ['Choisis une cassette', 'Elle se glisse toute seule dans le Curioscope'];

export default function Archipel({ voies, neuve = null, titre, invite = INVITE }) {
  const places = PLACES[voies.length] || [];
  return (
    <div className={`ch-archipel ${voies.length ? 'ch-archipel--garni' : ''}`}>
      <div className={`ch-iles ${voies.length > 3 ? 'ch-iles--foule' : ''}`}>
        {voies.map((v, i) => {
          const la = neuve === v.uid;
          const [x, y, l] = la ? [50, 46, 84] : places[i];
          return (
            <div key={v.uid} className={la ? 'ch-neuve' : ''} style={{ left: `${x}%`, top: `${y}%`, width: `${l}%` }}>
              <div style={{ animationDelay: `-${i * 1.3}s` }}><img src={imageIle(v.themeId)} alt="" /></div>
              <span>{v.label}</span>
            </div>
          );
        })}
      </div>
      <div className="ch-invite"><b>{invite[0]}</b><span>{invite[1]}</span></div>
      <p className="ch-titre" aria-live="polite">{titre}</p>
    </div>
  );
}
