// Deuxième contrôle (1er janvier 2027), LECTURE SEULE sur la base :
//   node scripts/audit-questions/preparer-controle2.mjs <dossier de travail>
// 1. lots/texte-XX.txt : les questions ajoutées le 30 décembre (ord >= 5000), jamais relues par un tiers ;
// 2. planches/<sujet>-XX.jpg + .txt : les images des questions, par planches de 12, avec leur question.
import { createClient } from '@supabase/supabase-js';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { cleSupabase } from '../lib/cle-supabase.mjs';

const dir = process.argv[2];
if (!dir) throw new Error('dossier de travail manquant');
for (const d of ['lots', 'images', 'planches', 'resultats']) mkdirSync(join(dir, d), { recursive: true });
const sb = createClient('https://tppecozmygtjmbcdqgfc.supabase.co', cleSupabase({ ecriture: false }), { auth: { persistSession: false } });
const COLS = 'id,subject,t,q,rep_a,rep_b,rep_c,rep_d,correcte,e,img,rep_a_img,rep_b_img,rep_c_img,rep_d_img,render,ord,difficulte';
const rows = [];
for (let id = 0; ;) {
  const { data, error } = await sb.from('quete_questions').select(COLS).eq('enabled', true).gt('id', id).order('id').limit(1000);
  if (error) throw new Error(error.message);
  if (!data.length) break;
  rows.push(...data); id = data.at(-1).id;
}
writeFileSync(join(dir, 'questions.json'), JSON.stringify(rows));
const un = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const reps = (r) => [r.rep_a, r.rep_b, r.rep_c, r.rep_d];
const choix = (r) => reps(r).map((x, i) => `${i + 1 === r.correcte ? '*' : ''}${un(x)}`).join(' / ');

/* ---- 1. textes ---- */
const MAX = 46000; // caractères par lot
const neuves = rows.filter((r) => r.ord >= 5000 && !r.img);
const parSujet = Map.groupBy(neuves, (r) => r.subject);
const lots = []; let cur = { c: 0, n: 0, l: [], s: [] };
for (const [s, l] of [...parSujet].sort((a, b) => a[0].localeCompare(b[0]))) {
  const txt = l.map((r) => `#${r.id} (diff ${r.difficulte ?? '?'}) ${un(r.q)} => ${choix(r)} ;; ${un(r.e)}`);
  const c = txt.reduce((a, x) => a + x.length, 0);
  if (cur.c && cur.c + c > MAX) { lots.push(cur); cur = { c: 0, n: 0, l: [], s: [] }; }
  cur.l.push(`\n### ${s} (${l.length})`, ...txt); cur.c += c; cur.n += l.length; cur.s.push(s);
}
if (cur.n) lots.push(cur);
lots.forEach((lot, i) => { const nom = `texte-${String(i + 1).padStart(2, '0')}`; writeFileSync(join(dir, 'lots', `${nom}.txt`), lot.l.join('\n')); console.log(nom, lot.n, 'questions', lot.c, 'car.', lot.s.join(', ')); });
console.log(neuves.length, 'questions récentes,', lots.length, 'lots');

/* ---- 2. images ---- */
const URL_OK = /^https:\/\/tppecozmygtjmbcdqgfc\.supabase\.co\/storage\/v1\/object\/public\/quete-questions\/([\w.-]+)$/;
const fichier = async (url) => {
  const m = URL_OK.exec(url ?? ''); if (!m) return null;
  const f = join(dir, 'images', m[1]);
  if (!existsSync(f)) { const r = await fetch(url); if (!r.ok) return null; writeFileSync(f, Buffer.from(await r.arrayBuffer())); }
  return f;
};
const L = 380; const H = 300; const T = 26;
const vignette = async (f, l = L, h = H) => {
  try { return await sharp(f, { density: 150 }).flatten({ background: '#dcdcdc' }).resize(l - 8, h - T - 6, { fit: 'contain', background: '#dcdcdc' }).toBuffer(); } catch { return null; }
};
const etiq = (t, l) => Buffer.from(`<svg width="${l}" height="${T}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#222"/><text x="6" y="19" font-family="Arial" font-size="17" fill="#fff">${t}</text></svg>`);
const manquantes = []; let nb = 0;
const avecImg = Map.groupBy(rows.filter((r) => r.img || r.rep_a_img), (r) => r.subject + (r.rep_a_img ? '_choix' : ''));
for (const [s, l] of avecImg) {
  const choixImg = s.endsWith('_choix'); const par = choixImg ? 6 : 12; const cols = 4; const larg = L * cols;
  for (let d = 0; d < l.length; d += par) {
    const lot = l.slice(d, d + par); const pose = [];
    const h = choixImg ? 210 : H;
    await Promise.all(lot.map(async (r, i) => {
      const cases = choixImg ? [r.rep_a_img, r.rep_b_img, r.rep_c_img, r.rep_d_img].map((u, k) => ({ u, x: k, y: i, nom: `#${r.id} choix ${k + 1}` })) : [{ u: r.img, x: i % cols, y: Math.floor(i / cols), nom: `#${r.id}` }];
      for (const c of cases) {
        const f = await fichier(c.u); const v = f && await vignette(f, L, h);
        if (!v) manquantes.push(`${c.nom} ${c.u}`); else pose.push({ input: v, left: c.x * L + 4, top: c.y * h + T + 2 });
        pose.push({ input: etiq(c.nom + (v ? '' : ' ILLISIBLE'), L - 8), left: c.x * L + 4, top: c.y * h });
      }
    }));
    const lignes = choixImg ? lot.length : Math.ceil(lot.length / cols);
    const nom = `${s}-${String(d / par + 1).padStart(2, '0')}`;
    await sharp({ create: { width: larg, height: lignes * h, channels: 3, background: '#888' } }).composite(pose).jpeg({ quality: 84 }).toFile(join(dir, 'planches', `${nom}.jpg`));
    writeFileSync(join(dir, 'planches', `${nom}.txt`), lot.map((r) => `#${r.id}${r.render ? ` {${r.render}}` : ''} ${un(r.q)} => ${choix(r)} ;; ${un(r.e)} [fichier ${(r.img || '').split('/').pop()}]`).join('\n'));
    nb++;
  }
  console.log(s, l.length, 'questions');
}
writeFileSync(join(dir, 'images-manquantes.txt'), manquantes.join('\n'));
console.log(nb, 'planches ;', manquantes.length, 'images illisibles');
