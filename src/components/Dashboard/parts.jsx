// Pièces partagées du carnet de bilan : médailles de réussite, tubes, vignettes d'îles, lignes de questions.
import { SUBJECTS } from '../../data/subjects';
import { locName } from '../../i18n/content';
import { imageIle } from '../Chambre/images';
import { image } from '../../monde3d/hud/images';

export const nomMatiere = (k) => locName(SUBJECTS[k]) || k || 'Sans matière';
export const pluriel = (n, un, des = `${un}s`) => `${n} ${n > 1 ? des : un}`;
export const niveau = (taux) => (taux >= 70 ? ['acquis', 'acquis'] : taux >= 40 ? ['moyen', 'à consolider'] : ['fragile', 'fragile']);
export const JOUR = { day: 'numeric', month: 'short' };
/** Date lisible, à l'heure de la classe : « 2 décembre 2026, 10 h 24 » ; `o` change la forme. */
export const quand = (iso, o) => {
  const d = new Date(iso || NaN); if (Number.isNaN(d.getTime())) return 'Date inconnue';
  return o ? d.toLocaleDateString('fr-FR', o) : `${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}, ${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`;
};

/** Ce que les équipes ont répondu à une question : texte choisi → nombre de fois. */
export function reponsesDonnees(reponses, q) {
  const L = reponses.filter((a) => !a.abandoned && a.subject === q.subject && a.qText === q.qText);
  const choix = new Map(); let sansReponse = 0;
  for (const a of L) {
    const t = a.chosenIndex == null ? null : a.answers?.[a.chosenIndex];
    if (t) choix.set(t, (choix.get(t) || 0) + 1); else if (!a.correct) sansReponse += 1;
  }
  const m = L.find((a) => Array.isArray(a.answers)) || {};
  return { choix, sansReponse, answers: m.answers || [], correctIndex: m.correctIndex };
}

export function Taux({ taux, grand }) {
  return <span className={`bil-taux est-${niveau(taux)[0]}${grand ? ' grand' : ''}`} title={niveau(taux)[1]}><b>{taux}</b><i>%</i></span>;
}

export function Tube({ taux }) {
  return <span className={`bil-tube est-${niveau(taux)[0]}`} aria-hidden="true"><i style={{ transform: `scaleX(${taux / 100})` }} /></span>;
}

export const Ile = ({ sujet }) => <img className="bil-ile" src={imageIle(sujet)} alt="" loading="lazy" />;

/** Une ligne chiffrée : nom, tube, pourcentage, et le compte en toutes lettres. */
export function Ligne({ debut, nom, taux, justes, total, petite }) {
  return (
    <li className={`bil-ligne${petite ? ' petite' : ''}${debut ? '' : ' nue'}`}>
      {debut}
      <b className="bil-nom">{nom}</b>
      <Tube taux={taux} />
      <span className="bil-pc">{taux} %</span>
      <span className="bil-compte">{pluriel(justes, 'juste')} sur {total}{petite ? '' : `, ${niveau(taux)[1]}`}</span>
    </li>
  );
}

export function Matieres({ liste }) {
  if (!liste.length) return <p className="bil-vide">Aucune réponse enregistrée.</p>;
  return <ul className="bil-lignes">{liste.map((s) => <Ligne key={s.subject} debut={<Ile sujet={s.subject} />} nom={nomMatiere(s.subject)} taux={s.rate} justes={s.correct} total={s.answered} />)}</ul>;
}

export const Bouton = ({ bois, children, ...p }) => <button type="button" className={`bil-bouton${bois ? ' bois' : ''}`} {...p}>{children}</button>;

export const Vide = ({ img = 'boussole', titre, children }) => (
  <div className="bil-rien"><img src={image(img)} alt="" />{titre && <h2>{titre}</h2>}{children && <p>{children}</p>}</div>
);
