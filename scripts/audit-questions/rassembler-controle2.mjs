// Rassemble les remarques du deuxième contrôle (voir preparer-controle2.mjs), LECTURE SEULE :
//   node scripts/audit-questions/rassembler-controle2.mjs <dossier de travail>
// Vérifie chaque correction (question connue, champs permis, 4 réponses différentes, bonne réponse pas trop longue)
// et écrit controle2.json (tout) + 7-CONTROLE-JANVIER.md (à relire) dans scripts/audit-questions/.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2]; if (!dir) throw new Error('dossier de travail manquant');
const qs = new Map(JSON.parse(readFileSync(join(dir, 'questions.json'), 'utf8')).map((r) => [r.id, r]));
const CHAMPS = ['q', 'e', 'rep_a', 'rep_b', 'rep_c', 'rep_d', 'correcte']; const REPS = CHAMPS.slice(2, 6);
const lignes = []; const syntheses = []; const ennuis = []; const finis = []; const pasFinis = [];
for (const f of readdirSync(join(dir, 'resultats')).filter((x) => x.endsWith('.jsonl'))) {
  let fini = false;
  readFileSync(join(dir, 'resultats', f), 'utf8').split('\n').filter((l) => l.trim()).forEach((l, i) => {
    let r; try { r = JSON.parse(l); } catch { ennuis.push(`${f} ligne ${i + 1} : JSON illisible`); return; }
    if (r.fini) { fini = true; finis.push([f, r.relues]); return; }
    if (!r.id) { syntheses.push({ ...r, fichier: f }); return; }
    const o = qs.get(r.id); if (!o) { ennuis.push(`#${r.id} (${f}) : question inconnue`); return; }
    const c = r.correction || {}; const pb = [];
    const change = Object.fromEntries(Object.entries(c).filter(([k, v]) => CHAMPS.includes(k) && v !== o[k]));
    for (const k of Object.keys(c)) if (!CHAMPS.includes(k) && k !== 'retirer') pb.push(`champ inconnu ${k}`);
    const n = { ...o, ...change }; const a = REPS.map((k) => String(n[k] ?? '').trim());
    if (!c.retirer && Object.keys(change).length) {
      if (new Set(a.map((x) => x.toLowerCase())).size !== 4 || a.some((x) => !x)) pb.push('réponses vides ou en double');
      if (!(n.correcte >= 1 && n.correcte <= 4)) pb.push('numéro de bonne réponse');
      if (a.some((x) => x.startsWith('*'))) pb.push('étoile restée dans une réponse');
      const b = a[n.correcte - 1].length; const m = Math.max(...a.filter((_, k) => k !== n.correcte - 1).map((x) => x.length));
      if (REPS.some((k) => k in change) && b > 1.5 * m && b - m > 6) pb.push(`bonne réponse bien plus longue (${b}/${m})`);
    }
    lignes.push({ ...r, sujet: o.subject, fichier: f, avant: Object.fromEntries(Object.keys(change).map((k) => [k, o[k]])), change, retirer: !!c.retirer, pb, question: o.q, bonne: [o.rep_a, o.rep_b, o.rep_c, o.rep_d][o.correcte - 1] });
  });
  if (!fini) pasFinis.push(f);
}
const vus = new Map(); for (const r of lignes) vus.set(r.id, [...(vus.get(r.id) || []), r]);
const doubles = [...vus].filter(([, l]) => l.length > 1).map(([id]) => id);
lignes.sort((a, b) => b.gravite - a.gravite || a.sujet.localeCompare(b.sujet) || a.id - b.id);
const compte = (k) => Object.entries(Object.groupBy(lignes, (r) => r[k])).map(([v, l]) => `${v} ${l.length}`).join(', ');
const out = new URL('.', import.meta.url);
writeFileSync(new URL('controle2.json', out), JSON.stringify({ lignes, syntheses }, null, 1));
const un = (s) => String(s ?? '').replace(/\s+/g, ' ').replace(/\|/g, '/');
const corr = (r) => (r.retirer ? '**retirer**' : Object.entries(r.change).map(([k, v]) => `${k} : ${un(v)}`).join('<br>') || (r.image_montre || /IMAGE|VISIBLE/.test(r.type) ? 'image à remplacer' : '—'));
writeFileSync(new URL('7-CONTROLE-JANVIER.md', out), `# Contrôle du 1er janvier 2027\n\nQuestions ajoutées le 30 décembre et images des questions. Rien n'est écrit en base : ce sont des propositions.\n\n- Remarques : ${lignes.length} (${compte('type')}) ; gravité ${compte('gravite')}\n\n## Défauts généraux\n\n${syntheses.map((s) => `- **${s.type}** : ${un(s.raison)}${s.ids ? ` (${s.ids.length} questions)` : ''}`).join('\n')}\n\n## Question par question\n\n| Id | Sujet | Type | Gravité | Question → réponse actuelle | Problème | Correction proposée |\n|---:|---|---|---:|---|---|---|\n${lignes.map((r) => `| ${r.id} | ${r.sujet} | ${r.type}${r.sur === false ? ' (à vérifier)' : ''} | ${r.gravite} | ${un(r.question)} → **${un(r.bonne)}** | ${un(r.raison)} | ${corr(r)} |`).join('\n')}\n`);
console.log(lignes.length, 'remarques |', compte('type'), '| gravité', compte('gravite'));
console.log('avec texte à changer', lignes.filter((r) => Object.keys(r.change).length).length, '| à retirer', lignes.filter((r) => r.retirer).length, '| non sûres', lignes.filter((r) => r.sur === false).length, '| synthèses', syntheses.length);
console.log('lots finis', finis.length, '| pas finis', pasFinis.join(', ') || 'aucun', '| en double', doubles.join(', ') || 'aucune');
for (const r of lignes.filter((x) => x.pb.length)) console.log(`#${r.id} ${r.sujet} : ${r.pb.join(' ; ')}`);
for (const e of ennuis) console.log('!', e);
