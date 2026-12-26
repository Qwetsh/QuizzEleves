// Choisir le thème de la prochaine question : des panneaux de bois, avec l'île du thème quand elle existe sur le plateau.
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { SUBJECTS, SUBJECT_KEYS } from '../../data/subjects';
import { locName } from '../../i18n/content';
import { eclaircir } from '../couleurs';
import { usePlan } from '../usePlan';
import { ILES } from '../hud/images';
import Cadre from './Cadre';

export function Panneaux({ cles, choisir, nom = (s, k) => locName(s) || k }) {
  const { plan } = usePlan(); const ile = (k) => ILES[plan?.iles?.find((i) => i.sujet === k)?.modele];
  return (
    <div className="panneaux" style={{ '--n': Math.min(4, Math.ceil(cles.length / Math.ceil(cles.length / 4))) }}>
      {cles.map((k, i) => { const s = SUBJECTS[k] || {}; const vue = ile(k); return (
        <button key={k} type="button" className="panneau" style={{ '--c': s.color ? eclaircir(s.color) : '#ffd27a', '--i': i }} onClick={() => choisir(k)}><span className="vue">{vue ? <img src={vue} alt="" /> : <i>{s.icon}</i>}</span><b>{nom(s, k)}</b></button>); })}
    </div>
  );
}
export default function Theme3D() {
  const T = useT(); const choix = useGameStore((s) => s.showSubjectPicker); const selectSubject = useGameStore((s) => s.selectSubject); if (!choix) return null;
  const tires = Array.isArray(choix.choices) && choix.choices.length ? choix.choices : null;
  return <Cadre nom="theme" titre={tires || Array.isArray(choix.choices) ? T('modal.subject.randomTitle') : T('modal.subject.title')} sous={tires || Array.isArray(choix.choices) ? T('modal.subject.randomSub') : T('modal.subject.sub')}><Panneaux cles={tires || SUBJECT_KEYS} choisir={selectSubject} /></Cadre>;
}
