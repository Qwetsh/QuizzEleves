// Essaie chaque générateur de generateurs.mjs un grand nombre de fois :
//   node tester-generateurs.mjs [nombre de tirages]
import { generateurs } from './generateurs.mjs';
const N = Number(process.argv[2] || 2000);
const graine = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let ko = 0; const ids = new Set();
for (const g of generateurs) {
  const err = new Map(); const vus = new Set(); let ex;
  if (ids.has(g.id)) err.set('identifiant en double', 1); ids.add(g.id);
  for (let i = 0; i < N; i++) {
    let p = null; const note = (m) => err.set(m, (err.get(m) || 0) + 1);
    try { p = g.generer(graine(i * 7919 + 13)); } catch (e) { note(`plante : ${e.message}`); continue; }
    if (!p.q || !p.e) note('énoncé ou explication vide');
    if (!Array.isArray(p.a) || p.a.length !== 4) { note('il faut 4 réponses'); continue; }
    if (p.a.some((x) => typeof x !== 'string' || !x.trim())) note('réponse vide ou non texte');
    if (new Set(p.a.map((x) => x.replace(/\s/g, ''))).size !== 4) note('réponses en double');
    if (/NaN|undefined|Infinity|null|\d\.\d{3,}|\d,\d{5,}/.test([p.q, ...p.a, p.e].join(' | '))) note('nombre mal formé');
    vus.add(p.q); ex ??= p;
  }
  if (err.size) ko++;
  console.log(`${err.size ? 'KO' : 'ok'} ${g.id} : ${vus.size} énoncés différents sur ${N} tirages${err.size ? ` -> ${[...err].map(([m, n]) => `${m} (${n})`).join(', ')}` : ''}\n     ex. ${ex ? `${ex.q} => ${ex.a.join(' / ')}` : '-'}`);
}
console.log(`${generateurs.length} générateurs, ${ko} en erreur`);
process.exitCode = ko ? 1 : 0;
