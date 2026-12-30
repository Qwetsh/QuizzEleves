// Contrôle des questions d'un ou plusieurs sous-thèmes, lues en base (clé publique, lecture seule).
//   node scripts/sous-themes/verifier.mjs friends star_wars     contrôle le lot de brouillons (ord >= 5000)
//   node scripts/sous-themes/verifier.mjs --liste moyen_age     énoncés et réponses déjà en base, pour ne pas les refaire
//   node scripts/sous-themes/verifier.mjs --relire friends      le lot en clair : énoncé => bonne (mauvaises) ; --relire-tout ajoute l'explication
//   node scripts/sous-themes/verifier.mjs --croiser            brouillons proches d'une question de n'importe quel sujet (même réponse, énoncé voisin)
//   node scripts/sous-themes/verifier.mjs --exporter friends…   écrit scripts/generated/pool/<sujet>.json
import { createClient } from '@supabase/supabase-js';
import { writeFileSync } from 'node:fs';
import { cleSupabase } from '../lib/cle-supabase.mjs';

const sb = createClient('https://tppecozmygtjmbcdqgfc.supabase.co', cleSupabase({ ecriture: false }), { auth: { persistSession: false } });
const args = process.argv.slice(2); const mode = args[0]?.startsWith('--') ? args.shift() : '';
const LOT = 5000;
async function lire(sujet) {
  const { data, error } = await sb.from('quete_questions').select('id,subject,q,rep_a,rep_b,rep_c,rep_d,correcte,e,t,enabled,ord,difficulte,generalite').eq('subject', sujet).order('ord').order('id').range(0, 999);
  if (error) throw new Error(error.message);
  return data.map((r) => { const a = [r.rep_a, r.rep_b, r.rep_c, r.rep_d]; return { ...r, a, bonne: a[r.correcte - 1] }; });
}
const mots = (s) => new Set(s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((m) => m.length > 3));
const proche = (x, y) => { let n = 0; for (const m of x) if (y.has(m)) n++; return n / Math.max(1, Math.min(x.size, y.size)); };

if (mode === '--croiser') {
  const plat = (x) => (x ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(les?|la|l['’]|une?|des?|du|en|au|aux|a) ?/, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const tout = [];
  for (let id = 0; ;) {
    const { data, error } = await sb.from('quete_questions').select('id,subject,q,rep_a,rep_b,rep_c,rep_d,correcte,enabled,ord').gt('id', id).order('id').limit(1000);
    if (error) throw new Error(error.message);
    if (!data.length) break;
    tout.push(...data); id = data.at(-1).id;
  }
  const vides = new Set('quel quelle quels quelles dans pour avec sans sous comment pourquoi appelle nomme nom porte pays ville premier premiere fait font sont etait ses leur leurs entre apres avant depuis lequel laquelle parmi theory bang siecle film films serie acteur actrice joue incarne personnage'.split(' '));
  const parReponse = new Map();
  for (const r of tout) { r.bonne = [r.rep_a, r.rep_b, r.rep_c, r.rep_d][r.correcte - 1]; r.m = new Set([...mots(r.q)].filter((m) => !vides.has(m) && !/^(1|2)[0-9]{3}$/.test(m))); const k = plat(r.bonne); if (!parReponse.has(k)) parReponse.set(k, []); parReponse.get(k).push(r); }
  let n = 0;
  for (const r of tout) {
    if (r.enabled || r.ord < LOT) continue;
    for (const s of parReponse.get(plat(r.bonne))) {
      if (s.id === r.id || (!s.enabled && s.ord >= LOT && s.id > r.id) || (!s.enabled && s.ord < LOT)) continue;
      const p = proche(r.m, s.m); if (p < 0.4 || [...r.m].filter((m) => s.m.has(m)).length < 2) continue;
      n++; console.log(`${p.toFixed(2)} [${r.bonne}] #${r.id} ${r.subject} : ${r.q}\n       ${s.enabled ? 'ACTIVE' : 'brouillon'} #${s.id} ${s.subject} : ${s.q}`);
    }
  }
  console.log(`${tout.length} questions lues, ${n} paire(s) à regarder`);
}

for (const sujet of args) {
  const tout = await lire(sujet); const lot = tout.filter((r) => r.ord >= LOT);
  if (mode === '--liste') { for (const r of tout) console.log(`- ${r.q} => ${r.bonne}`); continue; }
  if (mode.startsWith('--relire')) { for (const r of lot) console.log(`${r.id} ${r.q} => ${r.bonne} (${r.a.filter((_, i) => i !== r.correcte - 1).join(' / ')})${mode === '--relire-tout' ? ` ${r.e}` : ''}`); continue; }
  if (mode === '--exporter') {
    writeFileSync(new URL(`../generated/pool/${sujet}${tout.length > lot.length ? '_suite' : ''}.json`, import.meta.url),
      `[\n${lot.map((r) => JSON.stringify({ t: r.t, q: r.q, a: [r.bonne, ...r.a.filter((_, i) => i !== r.correcte - 1)], correct: 0, e: r.e, difficulte: r.difficulte, generalite: r.generalite })).join(',\n')}\n]\n`);
    console.log(`${sujet} : ${lot.length} exportées`); continue;
  }
  const pb = []; const note = (r, m) => pb.push(`  #${r.id} ${m} : ${r.q}`);
  for (const r of lot) {
    if (new Set(r.a.map((x) => x?.trim().toLowerCase())).size !== 4 || r.a.some((x) => !x?.trim())) note(r, 'réponses vides ou en double');
    if (!r.e?.trim()) note(r, 'explication absente');
    if (r.q.length > 220) note(r, `énoncé long (${r.q.length})`);
    if (r.a.some((x) => x?.length > 70)) note(r, 'réponse trop longue');
    if (!(r.difficulte >= 1 && r.difficulte <= 5 && r.generalite >= 1 && r.generalite <= 5)) note(r, 'difficulté ou généralité hors barème');
    if (r.a.some((x) => /toutes les réponses|aucune (des|de ces)/i.test(x ?? ''))) note(r, 'réponse interdite');
    if (r.bonne?.length > 5 && r.q.toLowerCase().includes(r.bonne.toLowerCase())) note(r, 'la réponse est dans l\'énoncé');
    const l = r.a.map((x) => x.length); const b = r.bonne.length; const autres = l.filter((_, i) => i !== r.correcte - 1);
    if (b > 1.5 * Math.max(...autres) && b - Math.max(...autres) > 6) note(r, `bonne réponse bien plus longue (${b} contre ${Math.max(...autres)})`);
  }
  const m = tout.map((r) => mots(r.q));
  tout.forEach((r, i) => { if (r.ord < LOT) return; tout.forEach((s, j) => { if ((s.ord >= LOT && j >= i) || i === j) return; const p = proche(m[i], m[j]); if (p >= 0.8 && r.bonne.toLowerCase() === s.bonne.toLowerCase()) note(r, `quasi-doublon de #${s.id} « ${s.q} »`); }); });
  const longue = lot.filter((r) => r.a.every((x, i) => i === r.correcte - 1 || x.length < r.bonne.length)).length;
  const palier = [0, 0, 0]; for (const r of lot) palier[r.difficulte <= 2 ? 0 : r.difficulte === 3 ? 1 : 2]++;
  const pos = [1, 2, 3, 4].map((k) => lot.filter((r) => r.correcte === k).length);
  console.log(`${sujet} : ${lot.length} brouillons (${tout.length} en tout) | amateur/connaisseur/expert ${palier.join('/')} | positions ${pos.join('/')} | bonne réponse la plus longue ${lot.length ? Math.round(100 * longue / lot.length) : 0} % (viser < 35 %) | ${pb.length} remarque(s)`);
  if (pb.length) console.log(pb.join('\n'));
}
