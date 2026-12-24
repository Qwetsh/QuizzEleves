// Contrôle les corrections des 355 erreurs de fond (réponse des agents + reprises) contre la base lue
// par lire-fond.mjs, puis écrit fond-corrections.json.
//   node fond-controler.mjs <dossier fond> <questions.json> <résultat agents.json> [reprises.json]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const [dir, fq, fr, frep] = process.argv.slice(2);
const g = JSON.parse(readFileSync(join(dir, 'fond.json')));
const toutes = JSON.parse(readFileSync(fq));
let res = JSON.parse(readFileSync(fr, 'utf8')); res = res.result || res; if (typeof res === 'string') res = JSON.parse(res);
const rep = frep && existsSync(frep) ? JSON.parse(readFileSync(frep, 'utf8')) : {};
const V = new Map(res.flatMap((l) => l.corrections).map((c) => [c.id, c]));
const A = new Map(res.flatMap((l) => l.copies || []).map((c) => [c.id, c]));
const L = ['a', 'b', 'c', 'd'];
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9-]+/g, ' ').trim();
const VIDE = new Set('quel quelle quels quelles dans avec pour comment appelle fait plus sont cette leur entre jeu jeux'.split(' '));
const mots = (s) => new Set(norm(s).split(/[ -]/).filter((m) => m.length > 3 && !VIDE.has(m)));
const al = [], neuf = [];
const mots2 = (s, r) => mots(`${s} ${r}`);
for (const x of g) {
  const r = x.row, v0 = V.get(x.id);
  if (!v0) { al.push(`${x.id} MANQUANTE`); continue; }
  const p = rep[x.id] || {}, v = { ...v0, ...p, en: { ...(v0.en || {}), ...(p.en || {}) } };
  const ch = {};
  if (v.action === 'retirer') ch.enabled = false;
  else if (v.action === 'corriger') {
    const met = (col, val) => { const z = (val ?? '').trim(); if (z && z !== (r[col] ?? '').trim()) ch[col] = z; else if (!z && r[col]) al.push(`${x.id} ${col} vidée`); };
    met('q', v.q); L.forEach((k) => met(`rep_${k}`, v[k])); met('e', v.e);
    for (const [k, z] of Object.entries(v.en)) { const col = k === 'q' ? 'q_en' : k === 'e' ? 'e_en' : `rep_${k}_en`; if (z && z.trim() !== (r[col] ?? '').trim()) ch[col] = z.trim(); }
    if (v.bonne !== L[r.correcte - 1]) al.push(`${x.id} LETTRE ${v.bonne} au lieu de ${L[r.correcte - 1]}`);
    if (!Object.keys(ch).length) al.push(`${x.id} rien ne change`);
  }
  const n = { ...r, ...ch }, reps = L.map((k) => n['rep_' + k]), bonne = reps[r.correcte - 1];
  if (v.action !== 'retirer') {
    if (new Set(reps.map((z) => String(z).toLowerCase().trim())).size !== 4) al.push(`${x.id} réponses en double`);
    const autres = mots(reps.filter((_, i) => i !== r.correcte - 1).join(' '));
    const fuite = [...mots(bonne)].filter((m) => mots(n.q).has(m) && !autres.has(m));
    if (fuite.length) al.push(`${x.id} réponse visible : ${fuite} | ${n.q} → ${bonne}`);
    const lon = reps.map((z) => z.length), lb = bonne.length, max = Math.max(...lon.filter((_, i) => i !== r.correcte - 1));
    if (lb > 18 && lb > 1.8 * max) al.push(`${x.id} réponse trop longue : ${reps.join(' / ')} (${bonne})`);
    const enOld = L.some((k) => r[`rep_${k}_en`]) || r.q_en || r.e_en;
    for (const k of Object.keys(ch)) if (enOld && !k.endsWith('_en') && r[k + '_en'] && !(k + '_en' in ch)) al.push(`${x.id} anglais non suivi : ${k} « ${r[k]} » → « ${ch[k]} » (${r[k + '_en']})`);
    for (const k of Object.keys(ch)) if (k.endsWith('_en') && !r[k]) al.push(`${x.id} anglais ajouté : ${k} « ${ch[k]} »`);
    if (/ {2}|''|\.\.$/.test(Object.values(ch).join('|'))) al.push(`${x.id} typographie`);
    if (!r.img && !r.audio) for (const t of toutes) if (t.id !== x.id && !t.img && !t.audio) {
      const B = mots2(t.q, t['rep_' + L[t.correcte - 1]]), Q = mots2(n.q, bonne);
      const com = [...Q].filter((m) => B.has(m)).length, j = com / (Q.size + B.size - com);
      if (j > 0.55 && ch.q) al.push(`${x.id} proche de ${t.id} (${t.subject}, ${j.toFixed(2)}) : ${n.q} → ${bonne} || ${t.q} → ${t['rep_' + L[t.correcte - 1]]}`);
    }
  }
  const a = A.get(x.id);
  if (v.action !== 'retirer' && !Object.keys(p).length) {
    if (!a) al.push(`${x.id} pas de copie`);
    else if (a.reponse !== L[r.correcte - 1]) al.push(`${x.id} AVEUGLE ${a.reponse} attendu ${L[r.correcte - 1]} : ${n.q} | ${reps.join(' / ')} | ${a.remarque}`);
    else if (a.autres_defendables || a.remarque) al.push(`${x.id} copie : [${a.autres_defendables}] ${a.remarque} | ${n.q} | ${reps.join(' / ')} (${bonne})`);
  }
  if (v.verdict === 'doute' && !Object.keys(p).length) al.push(`${x.id} DOUTE : ${v.note} | ${n.q} → ${bonne} | ${n.e}`);
  neuf.push({ id: x.id, sujet: x.sujet, action: v.action, raison: x.raison, note: v.note, source: v.source || x.source || '', avant: Object.fromEntries(Object.keys(ch).map((k) => [k, r[k]])), apres: ch, question: n.q, reponses: reps, correcte: r.correcte, explication: n.e, active: n.enabled });
}
const comp = JSON.parse(readFileSync(new URL('./fond-complements.json', import.meta.url), 'utf8'));
for (const [id, k] of Object.entries(comp)) {
  const r = toutes.find((t) => t.id === +id), n = { ...r, ...k.apres };
  neuf.push({ id: r.id, sujet: 'cycle4/' + r.subject, complement: true, action: 'corriger', raison: k.raison, note: '', source: '', avant: Object.fromEntries(Object.keys(k.apres).map((z) => [z, r[z]])), apres: k.apres, question: n.q, reponses: L.map((z) => n['rep_' + z]), correcte: r.correcte, explication: n.e, active: n.enabled });
}
const c = {}; neuf.forEach((z) => { c[z.action] = (c[z.action] || 0) + 1; }); const w = {}; V.forEach((z) => { w[z.verdict] = (w[z.verdict] || 0) + 1; });
console.log(neuf.length, JSON.stringify(c), JSON.stringify(w), 'avec source', neuf.filter((z) => z.source).length, 'alertes', al.length);
writeFileSync(join(dir, 'alertes.txt'), al.sort().join('\n'));
writeFileSync(new URL('./fond-corrections.json', import.meta.url), JSON.stringify(neuf, null, 1));
