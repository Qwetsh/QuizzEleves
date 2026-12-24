// Compare des questions proposées à celles de la base :
//   node nouveaute.mjs <questions.json> <proposees.jsonl>
// Chaque ligne proposée : {"question":"…","bonne_reponse":"…",…}. Affiche les trop proches.
import { readFileSync } from 'node:fs';
const [, , base, prop] = process.argv;
const VIDES = new Set('le la les un une des de du d l en et a au aux est sont quel quelle quels quelles qui que qu quoi ou dans par pour sur ce cette ces se s son sa ses il elle on nom appelle combien comment t n ne pas plus avec'.split(' '));
const mots = (s) => new Set(String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').split(' ').filter((m) => m && !VIDES.has(m)));
const recouvre = (a, b) => { let n = 0; for (const m of a) if (b.has(m)) n++; return [n, n / (Math.min(a.size, b.size) || 1)]; };
const qs = JSON.parse(readFileSync(base, 'utf8')).map((r) => ({
  id: r.id, s: r.subject, q: r.q, rep: r[`rep_${'abcd'[(r.correcte || 1) - 1]}`] ?? '', media: !!(r.img || r.audio || r.rep_a_img),
})).filter((r) => !r.media).map((r) => ({ ...r, m: mots(r.q), k: [...mots(r.rep)].sort().join(' ') }));
const l = readFileSync(prop, 'utf8').split('\n').filter((x) => x.trim()).map((x, i) => { try { return JSON.parse(x); } catch { throw new Error(`ligne ${i + 1} : JSON invalide`); } });
const vues = []; let n = 0;
l.forEach((p, i) => {
  const m = mots(p.question), k = [...mots(p.bonne_reponse)].sort().join(' ');
  for (const r of [...qs, ...vues]) {
    const [c, s] = recouvre(m, r.m);
    if ((k === r.k && c >= 1 && s >= 0.5) || (c >= 4 && s >= 0.85)) { n++; console.log(`ligne ${i + 1} « ${p.question} » => ${p.bonne_reponse}\n   proche de #${r.id} ${r.s} : ${r.q} => ${r.rep}`); break; }
  }
  vues.push({ id: `ligne ${i + 1}`, s: 'proposée', q: p.question, rep: p.bonne_reponse, m, k });
});
console.log(`${l.length} proposées, ${n} trop proches d'une question existante`);
