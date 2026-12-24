// Contrôle de graves-corrections.mjs contre l'état lu par lire-graves.mjs, puis écrit la liste à relire.
//   node graves-controler.mjs <graves.json> <questions.json>
import { readFileSync, writeFileSync } from 'node:fs';
import C1, { tour2 } from './graves-corrections.mjs';
const C = Object.fromEntries(Object.entries(C1).map(([id, c]) => [id, { ...c, ...tour2[id] }]));
for (const id in tour2) if (!C1[id]) throw new Error(id);
const g = JSON.parse(readFileSync(process.argv[2]));
const toutes = JSON.parse(readFileSync(process.argv[3]));
const K = { a: 'rep_a', b: 'rep_b', c: 'rep_c', d: 'rep_d' };
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const VIDE = new Set('quel quelle quels quelles dans avec pour comment appelle fait plus sont cette leur entre jeu jeux'.split(' '));
const mots = (s) => new Set(norm(s).split(' ').filter((m) => m.length > 3 && !VIDE.has(m)));
const alertes = [], out = [], neuf = [];
if (Object.keys(C).length !== g.length) alertes.push(`${Object.keys(C).length} corrections pour ${g.length} erreurs`);
for (const x of g) {
  const r = x.row, c = C[x.id];
  if (!c) { alertes.push(`${x.id} sans correction`); continue; }
  const ch = {};
  for (const [k, v] of Object.entries(c)) { const col = K[k] || k; if (r[col] === v) alertes.push(`${x.id} ${col} inchangé`); else ch[col] = v; }
  const n = { ...r, ...ch }, reps = 'abcd'.split('').map((k) => n['rep_' + k]);
  if (new Set(reps.map(norm)).size !== 4 || reps.some((z) => !z)) alertes.push(`${x.id} réponses en double ou vides`);
  const bonne = reps[r.correcte - 1];
  const autres = mots(reps.filter((_, i) => i !== r.correcte - 1).join(' '));
  const fuite = [...mots(bonne)].filter((m) => mots(n.q).has(m) && !autres.has(m));
  if (fuite.length && n.enabled) alertes.push(`${x.id} réponse visible dans l'énoncé : ${fuite}`);
  if (/ {2}|''|\.\.$/.test(Object.values(ch).join('|'))) alertes.push(`${x.id} typographie`);
  if (r.q_en && !Object.keys(ch).some((k) => k.endsWith('_en')) && ch.enabled !== false) alertes.push(`${x.id} anglais non suivi`);
  if (n.enabled) for (const t of toutes) if (t.id !== x.id && !t.img && !t.audio && !r.img) {
    const A = mots(n.q + ' ' + bonne), B = mots(t.q + ' ' + t['rep_' + 'abcd'[t.correcte - 1]]);
    const com = [...A].filter((m) => B.has(m)).length, j = com / (A.size + B.size - com);
    if (j > 0.45) alertes.push(`${x.id} proche de ${t.id} (${t.subject}, ${j.toFixed(2)}) : ${t.q} → ${t['rep_' + 'abcd'[t.correcte - 1]]}`);
  }
  neuf.push({ id: x.id, sujet: x.sujet, raison: x.raison, source: x.source, avant: Object.fromEntries(Object.keys(ch).map((k) => [k, r[k]])), apres: ch, question: n.q, reponses: reps, correcte: r.correcte, explication: n.e, active: n.enabled });
}
console.log(alertes.join('\n') || 'aucune alerte');
console.log(neuf.length, 'corrections ;', neuf.filter((z) => !z.active).length, 'retirées ; colonnes touchées :', [...new Set(neuf.flatMap((z) => Object.keys(z.apres)))].join(','));
writeFileSync(new URL('./graves-corrections.json', import.meta.url), JSON.stringify(neuf, null, 1));
