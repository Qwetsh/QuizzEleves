// Réunit les verdicts des contre-vérificateurs en une seule liste de corrections à valider.
// Usage : node scripts/audit-questions/fusionner-verdicts.mjs <dossier du contrôle>
// Lit questions.json et verdicts-*.jsonl ; écrit corrections-janvier.json et 8-CORRECTIONS-JANVIER.md.
// Ne touche jamais à la base.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ICI = path.dirname(fileURLToPath(import.meta.url))
const dossier = process.argv[2]
if (!dossier) { console.error('Donner le dossier du contrôle.'); process.exit(1) }
const questions = new Map(Object.values(JSON.parse(fs.readFileSync(path.join(dossier, 'questions.json'), 'utf8'))).map(q => [q.id, q]))
const lignes = f => fs.readFileSync(path.join(dossier, f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))
const verdicts = fs.readdirSync(dossier).filter(f => /^verdicts-\d\.jsonl$/.test(f)).flatMap(lignes)

const CHAMPS = ['q', 'rep_a', 'rep_b', 'rep_c', 'rep_d', 'correcte', 'e']
const NOMS = { q: 'Question', rep_a: 'Réponse A', rep_b: 'Réponse B', rep_c: 'Réponse C', rep_d: 'Réponse D', correcte: 'Bonne réponse', e: 'Explication' }
const corrections = [], images = [], rejets = []
for (const v of verdicts) {
  const q = questions.get(v.id)
  if (!q) throw new Error(`question ${v.id} inconnue`)
  if (v.verdict === 'rejet') { rejets.push(v); continue }
  const change = Object.fromEntries(CHAMPS.filter(k => v.correction && k in v.correction && v.correction[k] !== q[k]).map(k => [k, v.correction[k]]))
  if (v.verdict === 'image_a_changer') images.push({ id: v.id, sujet: q.subject, img: q.img, note: v.note })
  if (Object.keys(change).length) corrections.push({ id: v.id, sujet: q.subject, avant: Object.fromEntries(Object.keys(change).map(k => [k, q[k]])), apres: change, note: v.note, source: v.source })
}
// Doublons dans un même sujet : une seule question reste, les autres sont désactivées (jamais supprimées).
const fd = path.join(dossier, 'doublons-tries.jsonl')
const coupes = !fs.existsSync(fd) ? [] : lignes('doublons-tries.jsonl').filter(g => g.couper?.length && !/cas limite/.test(g.raison || ''))
  .flatMap(g => g.couper.map(id => ({ id, sujet: questions.get(id).subject, garde: g.groupe.find(i => !g.couper.includes(i) && questions.get(i).subject === questions.get(id).subject) })))
for (const c of coupes) if (!c.garde || coupes.some(x => x.id === c.garde)) throw new Error(`doublon ${c.id} sans question gardée`)
corrections.sort((a, b) => a.sujet.localeCompare(b.sujet) || a.id - b.id)
fs.writeFileSync(path.join(ICI, 'corrections-janvier.json'), JSON.stringify({ corrections, images, rejets, doublons: coupes }, null, 1))

const md = [`# Corrections proposées, janvier 2027`, '', `${corrections.length} questions à corriger, ${coupes.length} doublons à désactiver, ${images.length} images à remplacer, ${rejets.length} remarques écartées. Rien n'est encore écrit en base.`, '']
let sujet = null
for (const c of corrections) {
  if (c.sujet !== sujet) { sujet = c.sujet; md.push(`## ${sujet}`, '') }
  const q = questions.get(c.id)
  md.push(`**#${c.id}** ${q.q}`)
  for (const k of Object.keys(c.apres)) md.push(`- ${NOMS[k]} : ~~${c.avant[k]}~~ → ${c.apres[k]}`)
  md.push(`- _${c.note}_${c.source ? ` ([source](${String(c.source).split(/[\s,;]+/)[0]}))` : ''}`, '')
}
md.push('## Doublons à désactiver', '', ...coupes.map(c => `- #${c.id} (${c.sujet}) ${questions.get(c.id).q} — reste #${c.garde} ${questions.get(c.garde).q}`), '', '## Images à remplacer', '', ...images.map(i => `- #${i.id} (${i.sujet}) : ${i.note}`), '', '## Remarques écartées', '', ...rejets.map(r => `- #${r.id} : ${r.note}`), '')
fs.writeFileSync(path.join(ICI, '8-CORRECTIONS-JANVIER.md'), md.join('\n'))
const parChamp = {}; for (const c of corrections) for (const k of Object.keys(c.apres)) parChamp[k] = (parChamp[k] || 0) + 1
console.log(corrections.length, 'corrections', parChamp, coupes.length, 'doublons', images.length, 'images', rejets.length, 'rejets')
console.log('bonne réponse changée :', corrections.filter(c => 'correcte' in c.apres || ('rep_' + 'abcd'[questions.get(c.id).correcte - 1]) in c.apres).map(c => c.id).join(' '))
