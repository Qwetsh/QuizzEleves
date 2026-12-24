// Prépare l'audit des questions (LECTURE SEULE sur la base) :
//   node scripts/audit-questions/preparer.mjs <dossier de travail>
// Écrit : questions.json (toutes les questions avec leur id), lots/lot-XX.txt
// (texte compact pour relecture), doublons.txt (paires proches, tous sujets).
import { createClient } from '@supabase/supabase-js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir) throw new Error('dossier de travail manquant');
const NB_LOTS = 12;
const supabase = createClient(
  process.env.VITE_SUPABASE_URL || 'https://tppecozmygtjmbcdqgfc.supabase.co',
  process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_tVHWrjNRFN_RDTuD5PEdkA_uMaP7HXJ',
  { auth: { persistSession: false } },
);
const COLS = 'id,pool,subject,level,t,q,rep_a,rep_b,rep_c,rep_d,correcte,e,img,audio,render,rep_a_img,enabled';
const rows = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await supabase.from('quete_questions').select(COLS).order('id').range(from, from + 999);
  if (error) throw new Error(error.message);
  rows.push(...data);
  if (data.length < 1000) break;
}
const qs = rows.filter((r) => r.enabled !== false);
mkdirSync(join(dir, 'lots'), { recursive: true });
mkdirSync(join(dir, 'resultats'), { recursive: true });
writeFileSync(join(dir, 'questions.json'), JSON.stringify(qs));

const reps = (r) => ['a', 'b', 'c', 'd'].map((k) => r[`rep_${k}`] ?? '');
const bonne = (r) => reps(r)[(r.correcte || 1) - 1] || '';
const un = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const ligne = (r) => {
  const media = [r.img && 'image', r.audio && 'son', r.rep_a_img && 'réponses en images'].filter(Boolean).join('+');
  const choix = reps(r).map((x, i) => (x === '' ? null : `${i + 1 === r.correcte ? '*' : ''}${un(x)}`)).filter(Boolean).join(' / ');
  return `#${r.id}${r.level ? ` [${r.level}]` : ''}${media ? ` {${media}}` : ''} ${un(r.t)} :: ${un(r.q)} => ${choix} ;; ${un(r.e)}`;
};
// Lots équilibrés en caractères ; un sujet n'est coupé que s'il dépasse le lot.
const sujets = new Map();
for (const r of qs) {
  const k = `${r.pool === 'brevet' ? 'brevet' : 'cycle4'}/${r.subject}`;
  if (!sujets.has(k)) sujets.set(k, []);
  sujets.get(k).push(ligne(r));
}
const lots = Array.from({ length: NB_LOTS }, () => ({ n: 0, c: 0, parts: [] }));
const blocs = [...sujets].map(([k, l]) => ({ k, l, c: l.reduce((a, x) => a + x.length, 0) })).sort((a, b) => b.c - a.c);
for (const b of blocs) {
  const lot = lots.reduce((a, x) => (x.c < a.c ? x : a));
  lot.parts.push(b); lot.c += b.c; lot.n += b.l.length;
}
lots.forEach((lot, i) => {
  const nom = `lot-${String(i + 1).padStart(2, '0')}.txt`;
  writeFileSync(join(dir, 'lots', nom), lot.parts.map((b) => `\n### ${b.k} (${b.l.length} questions)\n${b.l.join('\n')}`).join('\n'));
  console.log(nom, lot.n, 'questions', lot.c, 'car.', lot.parts.map((b) => b.k).join(', '));
});

// Doublons : même bonne réponse et énoncés très proches (hors questions à média).
const VIDES = new Set('le la les un une des de du d l en et a au aux est sont quel quelle quels quelles qui que qu quoi ou dans par pour sur ce cette ces se s son sa ses il elle on nom appelle combien comment t n ne pas plus avec'.split(' '));
export const mots = (s) => new Set(un(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').split(' ').filter((m) => m && !VIDES.has(m)));
const parRep = new Map();
for (const r of qs) {
  if (r.img || r.audio || r.rep_a_img) continue;
  const k = [...mots(bonne(r))].sort().join(' ');
  if (!k) continue;
  if (!parRep.has(k)) parRep.set(k, []);
  parRep.get(k).push({ r, m: mots(r.q) });
}
const paires = [];
for (const l of parRep.values()) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
  let inter = 0; for (const m of l[i].m) if (l[j].m.has(m)) inter++;
  const s = inter / (Math.min(l[i].m.size, l[j].m.size) || 1);
  if (s >= 0.6 && inter >= 2) paires.push([s, l[i].r, l[j].r]);
}
paires.sort((a, b) => b[0] - a[0]);
writeFileSync(join(dir, 'doublons.txt'), paires.map(([s, a, b]) => `${s.toFixed(2)} | #${a.id} ${a.pool}/${a.subject} : ${un(a.q)} | #${b.id} ${b.pool}/${b.subject} : ${un(b.q)} | => ${un(bonne(a))}`).join('\n'));
console.log(qs.length, 'questions ;', paires.length, 'paires proches');
