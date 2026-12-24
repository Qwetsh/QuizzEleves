// Reporte les corrections (graves + fond) dans les questions de secours : src/data/questions/_cycle4.js, et
// quiz_brevet_complet.json (source de _brevet.js, à régénérer ensuite avec scripts/convert-brevet.mjs).
//   node secours.mjs <sauvegarde graves> <sauvegarde fond> [--ecrire]
import { readFileSync, writeFileSync } from 'node:fs';
import { BREVET_QUESTIONS } from '../../src/data/questions/_brevet.js';
import { CYCLE4_QUESTIONS } from '../../src/data/questions/_cycle4.js';
const lire = (f) => JSON.parse(readFileSync(f)), R = ['rep_a', 'rep_b', 'rep_c', 'rep_d'];
const [fg, ff] = process.argv.slice(2), ecrire = process.argv.includes('--ecrire');
const ici = (f) => new URL(f, import.meta.url);
const n = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").toLowerCase().replace(/[^a-z0-9'+−-]+/g, ' ').trim();
const cor = [['graves', fg], ['fond', ff]].flatMap(([k, f]) => { const m = new Map(lire(f).map((r) => [r.id, r])); return lire(ici(`./${k}-corrections.json`)).map((c) => ({ c, av: m.get(c.id) })); });
// Réponse formulée autrement dans la copie que dans la base.
const AUTRE = { 928: 'COS (complément d’objet second)' };
const src = ici('../../quiz_brevet_complet.json'); const brevet = readFileSync(src, 'utf8'); const obj = JSON.parse(brevet);
if (JSON.stringify(obj, null, 2) !== brevet.trimEnd()) throw new Error('mise en forme de la source du brevet inattendue');
const liste = []; (function va(o) { if (o && typeof o === 'object') { if (o.question && o.choix) liste.push(o); else Object.values(o).forEach(va); } })(obj);
const S = { cycle4: ['_cycle4.js', CYCLE4_QUESTIONS], brevet: ['_brevet.js', BREVET_QUESTIONS] };
const txt = Object.fromEntries(Object.entries(S).map(([k, [f]]) => [k, readFileSync(ici(`../../src/data/questions/${f}`), 'utf8')]));
let faits = 0; const soucis = [];
for (const { c, av } of cor) for (const pool of ['cycle4', 'brevet']) for (const [suj, qs] of Object.entries(S[pool][1])) for (const q of qs) {
  if (n(q.q) !== n(av.q) || suj !== av.subject || !q.a.some((r) => n(r) === n(AUTRE[c.id] || av[R[av.correcte - 1]]))) continue;
  if (c.action === 'retirer') { soucis.push(`${c.id} à retirer, présente (${pool}/${suj})`); continue; }
  const v = { ...q, a: [...q.a] };
  if (c.apres.q) v.q = c.apres.q;
  if (c.apres.e) v.e = c.apres.e;
  for (const k of R) if (c.apres[k]) { const i = q.a.findIndex((r) => n(r) === n(av[k])); if (i < 0) soucis.push(`${c.id} réponse introuvable : ${av[k]} dans ${q.a.join(' / ')}`); else v.a[i] = c.apres[k]; }
  if (AUTRE[c.id]) v.a[v.c] = av[R[av.correcte - 1]];
  const bonne = c.apres[R[av.correcte - 1]] || av[R[av.correcte - 1]];
  if (n(v.a[v.c]) !== n(bonne)) soucis.push(`${c.id} bonne réponse ${v.a[v.c]} au lieu de ${bonne}`);
  if (new Set(v.a.map(n)).size !== v.a.length) soucis.push(`${c.id} réponses en double`);
  if (pool === 'brevet') {
    const t = liste.filter((o) => o.question === q.q && o.choix.every((r) => q.a.includes(r)));
    if (t.length !== 1) { soucis.push(`${c.id} trouvée ${t.length} fois dans la source du brevet`); continue; }
    const o = t[0]; o.choix = o.choix.map((r) => v.a[q.a.indexOf(r)]); o.question = v.q; o.explication = v.e; faits++;
    console.log(c.id, 'brevet', suj, '|', o.question, '|', o.choix.join(' / '), '|', o.explication); continue;
  }
  const brut = JSON.stringify;
  if (txt[pool].split(brut(q)).length !== 2) { soucis.push(`${c.id} texte trouvé ${txt[pool].split(brut(q)).length - 1} fois (${pool})`); continue; }
  const p = txt[pool].split(brut(q)); txt[pool] = p.join(brut(v)); faits++;
  console.log(c.id, pool, suj, '|', v.q, '|', v.a.map((r, i) => (i === v.c ? '*' : '') + r).join(' / '), '|', v.e);
}
console.log({ faits, soucis });
if (ecrire && !soucis.length) {
  writeFileSync(ici('../../src/data/questions/_cycle4.js'), txt.cycle4);
  writeFileSync(src, JSON.stringify(obj, null, 2) + brevet.slice(brevet.trimEnd().length)); console.log('écrit');
}
