// Le rapport d'UNE partie archivée : questions ratées et matières fragiles d'abord,
// puis les équipes, le temps, les niveaux, les objets et les pouvoirs. Export CSV.
import { useMemo } from 'react';
import { ITEMS } from '../../data/items';
import { POWERS } from '../../data/powers';
import { locName } from '../../i18n/content';
import { itemImg } from '../../logic/itemAssets';
import { computeGameReport } from '../../logic/statsAggregate';
import { image } from '../../monde3d/hud/images';
import Feuille from './Feuille';
import Livre, { ARevoir } from './Livre';
import { Ligne, Taux, Tube, nomMatiere, pluriel, quand } from './parts';

export function exportCsv(stats, meta) {
  const report = computeGameReport(stats);
  const lines = [['Section', 'Clé', 'Posées', 'Justes', 'Taux %']];
  lines.push(['Global', 'Total', report.totals.answered, report.totals.correct, report.totals.rate]);
  for (const s of report.bySubject) lines.push(['Matière', nomMatiere(s.subject), s.answered, s.correct, s.rate]);
  for (const t of report.byTheme) lines.push(['Thème', t.theme, t.answered, t.correct, t.rate]);
  for (const t of report.byTeam) lines.push(['Équipe', t.teamName, t.answered, t.correct, t.rate]);
  for (const q of report.hardestQuestions) lines.push(['Question', q.qText, q.asked, q.correct, q.rate]);
  const csv = lines.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `analyse-${meta.classLabel || 'partie'}-${(meta.endedAt || '').slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function Usages({ report }) {
  const L = [
    ...report.powerUses.map((p) => ({ cle: `p${p.powerKey}`, img: image(`pouvoir-${p.powerKey}`), nom: locName(POWERS[p.powerKey]) || p.powerKey, n: p.count })),
    ...report.itemUses.map((o) => ({ cle: `o${o.itemKey}`, img: ITEMS[o.itemKey] && itemImg(ITEMS[o.itemKey]), nom: locName(ITEMS[o.itemKey]) || o.itemKey, n: o.count })),
  ];
  if (!L.length) return null;
  return <><h3>Pouvoirs et objets utilisés</h3><ul className="bil-usages">{L.map((u) => <li key={u.cle}><span>{<img src={u.img || image('besace')} alt="" />}<i>{u.n}</i></span>{u.nom}</li>)}</ul></>;
}

const Chiffre = ({ n, children }) => <li><b>{n}</b>{children}</li>;

export default function GameReport({ row, chapitre, setChapitre }) {
  const stats = row?.data || {}; const report = useMemo(() => computeGameReport(stats), [stats]); const t = report.totals;
  const reponses = stats.answers || []; const fin = row?.ended_at || stats.endedAt;
  const { ratees, reussies, matieres } = useMemo(() => ({ ratees: report.hardestQuestions.filter((q) => q.rate < 100), reussies: report.hardestQuestions.filter((q) => q.rate === 100), matieres: [...report.bySubject].sort((a, b) => a.rate - b.rate) }), [report]);
  const couleur = (i) => stats.teams?.find((e) => e.idx === i)?.color || '#8a5a2a';
  const phrase = `${pluriel(t.answered, 'question posée', 'questions posées')}, ${t.rate} % de bonnes réponses.`;
  const themes = report.byTheme.length > 0 && (
    <><h3>Les thèmes, du plus fragile au mieux réussi</h3><ul className="bil-lignes">{report.byTheme.slice(0, 12).map((x) => <Ligne key={x.theme} petite nom={x.theme} taux={x.rate} justes={x.correct} total={x.answered} />)}</ul></>
  );
  return (
    <>
      <Livre
        chapitres={[['revoir', 'À revoir'], ['equipes', 'Les équipes']]} chapitre={chapitre} choisir={setChapitre}
        {...(chapitre === 'revoir' ? ARevoir({ phrase, ratees, reussies, reponses, matieres, themes }) : {
          gauche: (
            <>
              <h1>Les équipes</h1>
              <ol className="bil-equipes">
                {report.byTeam.map((e) => (
                  <li key={e.teamIdx} style={{ '--c': couleur(e.teamIdx) }}>
                    <b className="bil-ruban"><i /><span>{e.teamName}</span></b><Taux taux={e.rate} />
                    <Tube taux={e.rate} /><span className="bil-compte">{pluriel(e.correct, 'juste')} sur {e.answered}</span>
                  </li>
                ))}
              </ol>
            </>
          ),
          droite: (
            <>
              <h2>La partie en chiffres</h2>
              <ul className="bil-chiffres">
                <Chiffre n={t.answered}>{t.answered > 1 ? 'questions posées' : 'question posée'}</Chiffre><Chiffre n={`${t.rate} %`}>de bonnes réponses</Chiffre>
                <Chiffre n={t.wrong}>{t.wrong > 1 ? 'mauvaises réponses' : 'mauvaise réponse'}</Chiffre><Chiffre n={t.timedOut}>fois où le temps s’est écoulé</Chiffre>
                <Chiffre n={`${t.avgTimeLeft} %`}>du temps encore disponible, en moyenne</Chiffre>
              </ul>
              {report.byLevel.length > 1 && <><h3>Réussite par niveau</h3><ul className="bil-lignes">{report.byLevel.map((l) => <Ligne key={l.level} petite nom={String(l.level)} taux={l.rate} justes={l.correct} total={l.answered} />)}</ul></>}
              <Usages report={report} />
            </>
          ),
        })}
      />
      <Feuille
        titre={`Bilan de partie${row?.class_label ? `, ${row.class_label}` : ''}`} phrase={`${quand(fin)}. ${phrase}`} questions={ratees} reponses={reponses}
        tableaux={[
          { titre: 'Matières', tete: 'Matière', lignes: matieres.map((s) => ({ ...s, cle: s.subject, nom: nomMatiere(s.subject) })) },
          { titre: 'Thèmes, du plus fragile au mieux réussi', tete: 'Thème', lignes: report.byTheme.slice(0, 12).map((x) => ({ ...x, cle: x.theme, nom: x.theme })) },
          { titre: 'Équipes', tete: 'Équipe', lignes: report.byTeam.map((e) => ({ ...e, cle: e.teamIdx, nom: e.teamName })) },
          { titre: 'Niveaux', tete: 'Niveau', lignes: report.byLevel.length > 1 ? report.byLevel.map((l) => ({ ...l, cle: l.level, nom: String(l.level) })) : [] },
        ]}
      />
    </>
  );
}
