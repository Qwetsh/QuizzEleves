// Compare la version anglaise des modèles à la française, tirage par tirage :
//   node scripts/audit-questions/tester-anglais.mjs [fichier modelesEnX.js …] [--ex]
// Chaque fichier exporte `anglais` = { identifiant: (rnd) => ({ q, a, e }) }.
import { pathToFileURL } from 'node:url';
import { generateurs } from '../../src/data/questions/modeles.js';
const args = process.argv.slice(2), ex = args.includes('--ex');
const F = new Map(generateurs.map((g) => [g.id, g]));
const graine = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Suite des nombres d'un texte, ramenée à une écriture commune.
const nbFr = (s) => (s.replace(/(\d)[\u00a0\u202f](?=\d{3}(?!\d))/g, '$1').match(/\d+(?:,\d+)?/g) || []).map((x) => +x.replace(',', '.')).sort((a, b) => a - b).join(' ');
const nbEn = (s) => (s.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').match(/\d+(?:\.\d+)?/g) || []).map(Number).sort((a, b) => a - b).join(' ');
let ko = 0, n = 0;
for (const f of args.filter((a) => !a.startsWith('--'))) {
  const { anglais } = await import(pathToFileURL(f).href);
  for (const [id, gen] of Object.entries(anglais)) {
    n++;
    const g = F.get(id), err = new Map(), note = (m) => err.set(m.split('|')[0], err.get(m.split('|')[0]) || m);
    if (!g) { console.log(`KO ${id} : modèle inconnu`); ko++; continue; }
    const vus = [];
    for (let i = 0; i < 600; i++) {
      let na = 0, nb = 0; const ra = graine(i * 7919 + 13), rb = graine(i * 7919 + 13);
      const fr = g.generer(() => { na++; return ra(); });
      let en; try { en = gen(() => { nb++; return rb(); }); } catch (x) { note(`plante|${x.message}`); continue; }
      if (na !== nb) note(`nombre de tirages différent|${na} contre ${nb}`);
      if (en.a?.length !== 4 || new Set(en.a.map((x) => x.replace(/\s/g, ''))).size !== 4) note(`réponses en double|${en.a}`);
      if (/undefined|NaN|\[object/.test([en.q, en.e, ...(en.a || [])].join())) note(`texte cassé|${en.q} ${en.a} ${en.e}`);
      if (nbFr(fr.q) !== nbEn(en.q)) note(`NOMBRES énoncé (à justifier)|${fr.q} <> ${en.q}`);
      fr.a.forEach((x, k) => { if (nbFr(x) !== nbEn(en.a[k] ?? '')) note(`NOMBRES réponse ${k} (à justifier)|${x} <> ${en.a[k]}`); });
      if (nbFr(fr.e) !== nbEn(en.e)) note(`NOMBRES explication (à justifier)|${fr.e} <> ${en.e}`);
      if (/[«»éèêàçùœ]|\b(le|les|des|est|quel|quelle|combien|donc|avec|pour)\b/i.test([en.q, en.e, ...en.a].join(' '))) note(`reste de français ?|${en.q} ${en.e}`);
      if (i % 200 === 7) vus.push([fr, en]);
    }
    if (err.size) { ko++; console.log(`À VOIR ${id}`); for (const m of err.values()) console.log(`   ${m}`); }
    if (ex) for (const [a, b] of vus) console.log(`${id}\n   FR ${a.q} => ${a.a.join(' / ')} | ${a.e}\n   EN ${b.q} => ${b.a.join(' / ')} | ${b.e}`);
  }
}
console.log(`${n} modèles anglais, ${ko} à voir`);
