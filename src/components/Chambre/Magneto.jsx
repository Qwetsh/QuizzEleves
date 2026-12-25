// Le Curioscope : six fentes sous la télé, un compteur vert et la touche orange.
// `data-slot` = une fente, `data-dropzone="machine"` = télé + appareil (aussi lu par
// l'easter egg Nordlys pour savoir si sa cassette est lâchée au bon endroit).
import { imageTranche } from './images';
import REP from './reperes.json';

const [ZX, ZY, ZL, ZH] = REP.tele;
const pose = ([x, y, l, h]) => ({ left: x - ZX, top: y - ZY, width: l, height: h });

/** `lecture` = on regarde les cassettes de l'hôte (jeu en ligne) : rien ne s'éjecte. */
export default function Magneto({ lecture = false, slots, enVol = () => false, visee = -1, posee = null, action = null, onEjecter, onSujets, onMarque }) {
  const pleines = slots.filter(Boolean).length;
  return (
    <section className="ch-zone" data-dropzone="machine" aria-label="Curioscope, six fentes" style={{ left: ZX, top: ZY, width: ZL, height: ZH }}>
      {/* L'inscription « CURIOSCOPE » : accès discret aux outils (triple-clic + code). */}
      <span className="ch-marque" onClick={onMarque} style={pose([40, 886, 360, 34])} />
      <div className="ch-lcd" style={pose(REP.lcd)} aria-label={`${pleines} fentes prises sur ${REP.fentes.length}`}>{pleines}/{REP.fentes.length}</div>
      {action && (
        <button type="button" className="ch-lancer" style={pose(REP.lancer)} disabled={!action.actif} onClick={action.onClick}>{action.label}</button>
      )}
      {REP.fentes.map((r, i) => {
        const v = slots[i] || null, la = v && !enVol(i), nb = v?.subs?.length || 0;
        return (
          <div key={i} className={`ch-fente ${visee === i || (v && !la) ? 'ch-fente--vise' : ''}`} data-slot={i} style={pose(r)}>
            {la && lecture && (
              <div className={`ch-tranche ch-tranche--lue ${posee === v.uid ? 'ch-tranche--pousse' : ''}`}>
                <img src={imageTranche(v.domain)} alt="" draggable={false} />
                <span className={v.label.length > 16 ? 'l' : ''}>{v.label}</span>
              </div>
            )}
            {la && !lecture && (
              <button type="button" className={`ch-tranche ${posee === v.uid ? 'ch-tranche--pousse' : ''} ${nb > 1 ? 'ch-tranche--tri' : ''}`} aria-label={`Éjecter ${v.label}`} title={`Éjecter ${v.label}`} onClick={() => onEjecter?.(i)}>
                <img src={imageTranche(v.domain)} alt="" draggable={false} />
                <span className={v.label.length > 16 ? 'l' : ''}>{v.label}</span>
                <i aria-hidden="true" />
              </button>
            )}
            {la && !lecture && nb > 1 && (
              <button type="button" className="ch-tri" aria-label={`Choisir les thèmes de ${v.label}`} title={`Choisir les thèmes de « ${v.label} »`} onClick={() => onSujets?.(i)}>
                {v.subs.filter((s) => !s.excluded).length}/{nb}
              </button>
            )}
          </div>
        );
      })}
    </section>
  );
}
