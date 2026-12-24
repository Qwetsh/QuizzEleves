// Générateurs de questions à valeurs variables (« rejouabilité »).
//
// Chaque générateur rend, à chaque appel de generer(rnd), une question complète :
//   { q: énoncé, a: [bonne, fausse1, fausse2, fausse3], e: explication }
// La bonne réponse est toujours la première : le jeu mélange lui-même.
// rnd() rend un nombre entre 0 et 1 : c'est la seule source de hasard, donc une
// même graine redonne la même question. Aucune dépendance, aucune image.
//
// Champs : id, titre, sujets, niveau ('6e'…'3e', ou null pour les thèmes sans
// niveau), genre ('calcul' | 'langue' | 'table'), questions (ids actuels que le
// modèle remplace ou couvre), liees (ids voisins à garder : définition, formule…).
//
// Branchement dans le jeu : src/logic/questionsVariables.js.
// Contrôle : node scripts/audit-questions/tester-generateurs.mjs 3000

// ---------------------------------------------------------------- outils communs

const NB = '\u00a0'; // espace insécable : milliers, unités, guillemets
const ent = (rnd, min, max) => min + Math.floor(rnd() * (max - min + 1));
const pris = (rnd, t) => t[Math.floor(rnd() * t.length)];
const melange = (rnd, t) => {
  const c = [...t];
  for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
  return c;
};
// Tire jusqu'à ce que la condition soit remplie (les cas rejetés sont rares).
const jusqua = (tire, ok) => { for (let i = 0; i < 500; i++) { const v = tire(); if (ok(v)) return v; } throw new Error('tirage impossible'); };
const arr = (x) => Math.round(x * 1e6) / 1e6;
const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a));
const ppcm = (a, b) => (a * b) / pgcd(a, b);
const maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const cit = (s) => `«${NB}${s}${NB}»`;
const pl = (n, mot, pluriel = `${mot}s`) => `${nf(n)}${NB}${Math.abs(n) >= 2 ? pluriel : mot}`;

// Nombre à la française : virgule, espace des milliers, vrai signe moins.
function nf(x) {
  const [e, d] = String(Math.abs(arr(x))).split('.');
  return (arr(x) < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+$)/g, NB) + (d ? `,${d}` : '');
}
const nfs = (x) => (x > 0 ? `+${nf(x)}` : nf(x)); // avec signe : +7, −3, 0
const par = (x) => (x < 0 ? `(${nf(x)})` : nf(x)); // négatif entre parenthèses
const fixe = (x, n) => { const [e, d] = Math.abs(x).toFixed(n).split('.'); return `${x < 0 ? '−' : ''}${e},${d}`; };
const euro = (x) => (Number.isInteger(arr(x)) ? `${nf(x)}${NB}€` : `${fixe(x, 2)}${NB}€`);
const u = (unite, f = nf) => (x) => `${f(x)}${NB}${unite}`;
const EXPO = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (n) => String(n).split('').map((c) => EXPO[c]).join('');

// Quatre réponses numériques : la bonne puis trois fausses, toutes de valeurs
// différentes. `faux` = erreurs typiques, par ordre de préférence ; si elles se
// confondent, on complète par des valeurs voisines (bonne ± k × pas).
function num(rnd, bonne, faux, f = nf, o = {}) {
  const signe = o.signe ?? bonne < 0;
  const out = [bonne];
  const vus = new Set([f(bonne)]);
  const ajoute = (x) => {
    if (out.length === 4 || !Number.isFinite(x) || vus.has(f(x))) return;
    if (!signe && (bonne === 0 ? x < 0 : x <= 0)) return;
    if (o.max !== undefined && x > o.max) return;
    if (o.entier && !Number.isInteger(arr(x))) return;
    if (Math.abs(arr(x) * 1e4 - Math.round(arr(x) * 1e4)) > 1e-3) return; // pas plus de 4 décimales
    vus.add(f(x)); out.push(arr(x));
  };
  faux.forEach(ajoute);
  const pas = o.pas ?? (Number.isInteger(arr(bonne)) ? Math.max(1, 10 ** (Math.floor(Math.log10(Math.abs(bonne) || 1)) - 1)) : 0.1);
  const s = rnd() < 0.5 ? 1 : -1;
  for (let k = 1; out.length < 4 && k < 40; k++) { ajoute(bonne + s * k * pas); ajoute(bonne - s * k * pas); }
  if (out.length < 4) throw new Error('pas assez de mauvaises réponses');
  return out.map(f);
}

// Quatre réponses en texte : la bonne puis les trois premières fausses distinctes.
function txt(bonne, faux) {
  const out = [bonne];
  for (const x of faux) if (out.length < 4 && x && !out.includes(x)) out.push(x);
  if (out.length < 4) throw new Error(`pas assez de mauvaises réponses pour ${bonne}`);
  return out;
}

// Fractions, sous la forme [numérateur, dénominateur].
const red = ([n, d]) => { const g = pgcd(n, d) * (d < 0 ? -1 : 1); return [n / g, d / g]; };
const fr = ([n, d]) => (d === 1 ? nf(n) : `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`);
function frac(bonne, faux) { // jamais deux fractions de même valeur
  const out = [bonne];
  const secours = [[bonne[0] + 1, bonne[1]], [bonne[0], bonne[1] + 1], [bonne[0] + 1, bonne[1] + 2], [bonne[0] + 2, bonne[1]], [bonne[0], bonne[1] + 2], [bonne[0] + 3, bonne[1] + 1]];
  for (const f of [...faux, ...secours]) {
    if (out.length < 4 && f[0] > 0 && f[1] > 0 && Number.isInteger(f[0]) && Number.isInteger(f[1]) && !out.some((g) => g[0] * f[1] === f[0] * g[1])) out.push(f);
  }
  if (out.length < 4) throw new Error('pas assez de fractions');
  return out.map(fr);
}
const simpl = (f) => (pgcd(f[0], f[1]) > 1 ? `${f[0]}/${f[1]} = ${fr(red(f))}` : fr(f));

// Calcul littéral : ax + b, x² + sx + p.
const mono = (c, x = 'x') => (c === 1 ? x : c === -1 ? `−${x}` : `${nf(c)}${x}`);
const plus = (c, suite = '') => (c === 0 ? '' : ` ${c < 0 ? '−' : '+'} ${suite && Math.abs(c) === 1 ? '' : nf(Math.abs(c))}${suite}`);
const aff = (a, b, x = 'x') => (a === 0 ? nf(b) : mono(a, x) + plus(b));
const tri = (s, p) => `x²${plus(s, 'x')}${plus(p)}`;

export const generateurs = [];
const G = (id, titre, sujets, niveau, genre, questions, generer, liees = []) =>
  generateurs.push({ id, titre, sujets, niveau, genre, questions, liees, generer });
const M = ['maths', 'maths_logique'];

// ---------------------------------------------------------------- maths : nombres et calcul

G('tables-multiplication', 'Tables de multiplication', M, '6e', 'calcul', [1832, 15745, 15755, 15756], (rnd) => {
  const a = ent(rnd, 3, 12), b = ent(rnd, 3, 9), r = a * b;
  return {
    q: `Combien font ${a} × ${b}${NB}?`,
    a: num(rnd, r, melange(rnd, [r + a, r - a, r + b, r - b])),
    e: `${a} × ${b} = ${a} × ${b - 1} + ${a} = ${r - a} + ${a} = ${r}.`,
  };
});

G('multiplication-mentale', 'Multiplier un nombre à deux chiffres', M, '6e', 'calcul', [1892, 1910, 15853], (rnd) => {
  const a = pris(rnd, [11, 12, 13, 14, 15, 16, 18, 21, 22, 24, 25, 32, 35, 45]), b = ent(rnd, 3, 9);
  const d = Math.floor(a / 10) * 10, v = a - d, r = a * b;
  return {
    q: `Combien font ${a} × ${b}${NB}?`,
    a: num(rnd, r, [d * b + v, ...melange(rnd, [r + 10, r - 10, r + a, r - b])]),
    e: `${a} × ${b} = ${d} × ${b} + ${v} × ${b} = ${d * b} + ${v * b} = ${r}.`,
  };
});

G('division-exacte', 'Division qui tombe juste', M, '6e', 'calcul', [1893, 15751, 15854], (rnd) => {
  const b = ent(rnd, 3, 12), q = ent(rnd, 4, 15), n = b * q;
  return {
    q: `Combien font ${n} ÷ ${b}${NB}?`,
    a: num(rnd, q, melange(rnd, [q + 1, q - 1, q + 2, q + 10, q - 2])),
    e: `${n} ÷ ${b} = ${q}, car ${b} × ${q} = ${n}.`,
  };
});

G('addition-entiers', 'Addition de deux nombres', M, '6e', 'calcul', [15746], (rnd) => {
  const [a, b] = jusqua(() => [ent(rnd, 12, 89), ent(rnd, 12, 89)], ([x, y]) => x % 10 && y % 10);
  const r = a + b, d = b - (b % 10);
  return {
    q: `Combien font ${a} + ${b}${NB}?`,
    a: num(rnd, r, [(a % 10) + (b % 10) >= 10 ? r - 10 : r + 10, ...melange(rnd, [r + 1, r - 1, r + 2])]),
    e: `${a} + ${b} = ${a} + ${d} + ${b % 10} = ${a + d} + ${b % 10} = ${r}.`,
  };
});

G('soustraction-complement', 'Soustraire à partir d’un millier', M, '6e', 'calcul', [1899, 15787], (rnd) => {
  const N = 1000 * ent(rnd, 1, 4), n = jusqua(() => ent(rnd, 101, 899), (x) => x % 10 && x % 100 > 10), r = N - n;
  const c = Math.ceil(n / 100) * 100;
  return {
    q: `Combien font ${nf(N)} − ${n}${NB}?`,
    a: num(rnd, r, melange(rnd, [r + 10, r + 100, r + 110, r - 10])),
    e: `De ${n} à ${c} il y a ${c - n}, puis de ${c} à ${nf(N)} il y a ${nf(N - c)}${NB}: ${c - n} + ${nf(N - c)} = ${nf(r)}.`,
  };
});

G('double-moitie', 'Double et moitié', M, '6e', 'calcul', [1903, 1905, 15749, 15750], (rnd) => {
  const x = rnd() < 0.5 ? ent(rnd, 12, 95) : ent(rnd, 11, 99) / 10;
  if (rnd() < 0.5) {
    const r = 2 * x, i = Math.floor(x);
    return {
      q: `Quel est le double de ${nf(x)}${NB}?`,
      a: num(rnd, r, [2 * i + (x - i), x + 2, r + 1, r - 1, r + 10]),
      e: `Le double de ${nf(x)}, c’est 2 × ${nf(x)} = ${nf(x)} + ${nf(x)} = ${nf(r)}.`,
    };
  }
  const n = 2 * x;
  return {
    q: `Quelle est la moitié de ${nf(n)}${NB}?`,
    a: num(rnd, x, [n - 2, 2 * n, x + 1, x - 1, x + 5]),
    e: `La moitié de ${nf(n)}, c’est ${nf(n)} ÷ 2 = ${nf(x)}, car ${nf(x)} + ${nf(x)} = ${nf(n)}.`,
  };
});

G('entier-voisin', 'Entier juste avant, juste après', M, '6e', 'calcul', [1900, 15752, 15829], (rnd) => {
  const apres = rnd() < 0.5;
  if (rnd() < 0.3) {
    const n = -ent(rnd, 1, 15), r = apres ? n + 1 : n - 1;
    return {
      q: `Quel nombre entier vient juste ${apres ? 'après' : 'avant'} ${nf(n)}${NB}?`,
      a: num(rnd, r, [apres ? n - 1 : n + 1, -r, -n, n + (apres ? 2 : -2)], nf, { signe: true }),
      e: `${nf(n)} ${apres ? '+' : '−'} 1 = ${nf(r)}. Sur la droite graduée, ${nf(r)} est juste à ${apres ? 'droite' : 'gauche'} de ${nf(n)}.`,
    };
  }
  const p = pris(rnd, [100, 1000, 10000]), k = ent(rnd, 1, 10) * p;
  const n = apres ? k - 1 : k, r = apres ? k : k - 1;
  return {
    q: `Quel nombre entier vient juste ${apres ? 'après' : 'avant'} ${nf(n)}${NB}?`,
    a: num(rnd, r, apres ? [k - 10, k + 1, k * 10, k - 2] : [k + 1, k - 10, k - p / 10, k - 2]),
    e: `${nf(n)} ${apres ? '+' : '−'} 1 = ${nf(r)}.`,
  };
});

const RANGS = [['millier', 1000], ['centaine', 100], ['dizaine', 10], ['unité', 1]];
G('valeur-chiffre', 'Ce que représente un chiffre', M, '6e', 'calcul', [1894], (rnd) => {
  const c = melange(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
  const i = jusqua(() => ent(rnd, 0, 3), (k) => c[k] > 1), n = Number(c.join(''));
  const dit = (k) => `${c[i]}${NB}${RANGS[k][0]}s`;
  return {
    q: `Que représente le chiffre ${c[i]} dans le nombre ${nf(n)}${NB}?`,
    a: [dit(i), ...melange(rnd, [0, 1, 2, 3].filter((k) => k !== i)).map(dit)],
    e: `${nf(n)} = ${c.map((x, k) => pl(x, RANGS[k][0])).join(' + ')}.`,
  };
});

G('chiffre-rang', 'Chiffre des dizaines, des dixièmes…', M, '6e', 'calcul', [15782], (rnd) => {
  const c = melange(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), i = ent(rnd, 0, 3), dec = rnd() < 0.5;
  const n = dec ? `${c[0]}${c[1]},${c[2]}${c[3]}` : nf(Number(c.join('')));
  const r = (dec ? ['dizaines', 'unités', 'dixièmes', 'centièmes'] : ['milliers', 'centaines', 'dizaines', 'unités']);
  return {
    q: `Quel est le chiffre des ${r[i]} dans ${n}${NB}?`,
    a: [c[i], ...melange(rnd, c.filter((x) => x !== c[i]))].map(String),
    e: `Dans ${n}, on lit de gauche à droite${NB}: ${c.map((x, k) => `${x} pour les ${r[k]}`).join(', ')}.`,
  };
});

G('fraction-decimale', 'Fraction décimale et écriture à virgule', M, '6e', 'calcul', [1895, 2217], (rnd) => {
  const d = pris(rnd, [10, 100, 1000]), n = jusqua(() => ent(rnd, 1, 99), (x) => x % 10), r = n / d;
  return {
    q: `Quelle est l’écriture décimale de la fraction ${n}/${nf(d)}${NB}?`,
    a: num(rnd, r, [r * 10, r / 10, r * 100, r * 1000]),
    e: `${n}/${nf(d)}, c’est ${n} ÷ ${nf(d)} = ${nf(r)}${NB}: le dernier chiffre est au rang des ${{ 10: 'dixièmes', 100: 'centièmes', 1000: 'millièmes' }[d]}.`,
  };
});

G('fraction-usuelle', 'Fraction simple et écriture à virgule', M, '6e', 'calcul', [15783, 15784], (rnd) => {
  const [n, d] = pris(rnd, [[1, 2], [3, 2], [5, 2], [7, 2], [1, 4], [3, 4], [5, 4], [7, 4], [9, 4], [1, 5], [2, 5], [3, 5], [4, 5], [6, 5], [7, 5], [8, 5], [9, 5], [1, 20], [3, 20], [1, 25], [1, 8], [3, 8]]);
  const r = n / d;
  return {
    q: `Comment écrit-on ${n}/${d} avec une virgule${NB}?`,
    a: num(rnd, r, [Number(`${n}.${d}`), Number(`0.${n}${d}`), Number(`0.${d}`), r + 0.1, r + 0.2]),
    e: `${n}/${d} = ${n} ÷ ${d} = ${nf(r)}, car ${nf(r)} × ${d} = ${n}.`,
  };
});

G('duree-minutes', 'Heures et minutes', M, '6e', 'calcul', [1896], (rnd) => {
  const h = ent(rnd, 1, 5), m = pris(rnd, [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]), r = 60 * h + m;
  const hm = (x) => `${Math.floor(x / 60)}${NB}h ${String(x % 60).padStart(2, '0')}${NB}min`;
  if (rnd() < 0.5) {
    return {
      q: `Combien de minutes y a-t-il dans ${hm(r)}${NB}?`,
      a: num(rnd, r, [100 * h + m, r + 10, r - 10, 60 * h], u('min')),
      e: `Une heure vaut 60 minutes${NB}: ${h} × 60 + ${m} = ${60 * h} + ${m} = ${r} minutes.`,
    };
  }
  const faux = [Math.floor(r / 100) * 60 + (r % 100), r + 10, r + 60, r - 10, r - 60].filter((x) => x > 59);
  return {
    q: `${r} minutes, combien cela fait-il en heures et minutes${NB}?`,
    a: txt(hm(r), [r >= 100 && r % 100 < 60 ? hm(faux[0]) : '', ...faux.slice(1).map(hm), hm(r + 120)]),
    e: `${r} = ${h} × 60 + ${m}, donc ${r} minutes font ${hm(r)}.`,
  };
});

G('fraction-heure', 'Fraction d’heure', M, '6e', 'calcul', [1908], (rnd) => {
  if (rnd() < 0.5) {
    const [n, d] = pris(rnd, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [1, 10], [3, 10], [7, 10], [1, 12]]);
    const r = (60 * n) / d;
    return {
      q: `Combien valent ${n}/${d} d’heure en minutes${NB}?`.replace('Combien valent 1/', 'Combien vaut 1/'),
      a: num(rnd, r, [60 / d, 10 * n + d, 60 - r, r + 5, r - 5, (100 * n) / d], u('min'), { entier: true }),
      e: n === 1 ? `Une heure vaut 60 minutes${NB}: 60 ÷ ${d} = ${r} minutes.` : `60 ÷ ${d} = ${60 / d}, puis ${60 / d} × ${n} = ${r} minutes.`,
    };
  }
  const x = pris(rnd, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.75, 1.1, 1.2, 1.25, 1.5, 1.75, 2.25, 2.5, 2.75, 3.5]), r = arr(60 * x);
  return {
    q: `Combien de minutes y a-t-il dans ${nf(x)}${NB}h${NB}?`,
    a: num(rnd, r, [100 * x, Math.floor(x) * 60 + arr((x % 1) * 100), r + 10, r - 5], u('min'), { entier: true }),
    e: `${nf(x)}${NB}h, c’est ${nf(x)} × 60 = ${r} minutes (une heure a 60 minutes, pas 100).`,
  };
});

const DUREES = [ // [grande unité, petite unité au pluriel, rapport, nombre maximal, genre]
  ['jour', 'heures', 24, 7, 'un'], ['heure', 'minutes', 60, 12, 'une'], ['minute', 'secondes', 60, 12, 'une'],
  ['semaine', 'jours', 7, 12, 'une'], ['année', 'mois', 12, 10, 'une'], ['siècle', 'années', 100, 9, 'un'],
  ['semaine', 'heures', 168, 1, 'une'], ['journée', 'minutes', 1440, 1, 'une'], ['heure', 'secondes', 3600, 2, 'une'], ['millénaire', 'années', 1000, 5, 'un'],
];
G('duree-unites', 'Unités de durée', M, '6e', 'calcul', [15753, 15754, 15862, 15863], (rnd) => {
  const [g, p, k, max, un] = pris(rnd, DUREES), n = ent(rnd, 1, max), r = n * k;
  const de = /^[aeiouéh]/.test(p) ? `d’${p}` : `de ${p}`;
  return {
    q: `Combien ${de} y a-t-il dans ${n === 1 ? `${un} ${g}` : `${n} ${g}s`}${NB}?`,
    a: num(rnd, r, [...(k === 60 ? [100 * n] : k === 24 ? [12 * n] : k === 168 ? [124] : k === 1440 ? [2400] : k === 3600 ? [60 * n] : []), r + k / (n > 1 ? 1 : 4), n > 1 ? r - k : r * 2, r + 10, r * 10], nf, { entier: true }),
    e: k === 168 ? `7 jours de 24 heures${NB}: 7 × 24 = 168 heures.` : k === 1440 ? `24 heures de 60 minutes${NB}: 24 × 60 = ${nf(1440)} minutes.`
      : k === 3600 ? `Une heure a 60 minutes de 60 secondes${NB}: ${n > 1 ? `${n} × ` : ''}60 × 60 = ${nf(r)} secondes.`
        : `${maj(un)} ${g} compte ${nf(k)} ${p}${NB}: ${n} × ${nf(k)} = ${nf(r)} ${p}.`,
  };
});

G('decimaux-somme', 'Additionner et soustraire des décimaux', M, '6e', 'calcul', [1902, 15786], (rnd) => {
  const a = ent(rnd, 5, 95) / 10, b = jusqua(() => ent(rnd, 11, 495) / 100, (x) => Math.round(x * 100) % 10 && x !== a);
  const add = rnd() < 0.6 || a <= b, r = add ? a + b : a - b;
  const mal = Math.floor(a) + Math.floor(b) + (Math.round((a % 1) * 10) + Math.round((b % 1) * 100)) / 100; // 0,5 + 0,25 = 0,30
  return {
    q: `Combien font ${nf(a)} ${add ? '+' : '−'} ${nf(b)}${NB}?`,
    a: num(rnd, r, add ? [mal, r + 0.1, r - 0.1, r + 1] : [r + 0.1, r + 1, r - 0.1, r + 0.01]),
    e: `On aligne les virgules${NB}: ${fixe(a, 2)} ${add ? '+' : '−'} ${fixe(b, 2)} = ${fixe(r, 2)}${Math.round(r * 100) % 10 ? '' : `, soit ${nf(r)}`}.`,
  };
});

G('priorites', 'Priorités opératoires', M, '6e', 'calcul', [1906, 2216, 1482, 1483], (rnd) => {
  const a = ent(rnd, 2, 9), b = ent(rnd, 2, 9), c = ent(rnd, 2, 9), t = ent(rnd, 0, 3);
  if (t === 0) return { q: `Combien font ${a} + ${b} × ${c}${NB}?`, a: num(rnd, a + b * c, [(a + b) * c, a + b + c, a * b + c, a + b * c + 1]), e: `La multiplication d’abord${NB}: ${b} × ${c} = ${b * c}, puis ${a} + ${b * c} = ${a + b * c}.` };
  if (t === 1) return { q: `Combien font ${a} × ${b} + ${c}${NB}?`, a: num(rnd, a * b + c, [a * (b + c), a * b, a + b + c, a * b + c - 2]), e: `La multiplication d’abord${NB}: ${a} × ${b} = ${a * b}, puis ${a * b} + ${c} = ${a * b + c}.` };
  if (t === 2) return { q: `Combien font ${a} × (${b} + ${c})${NB}?`, a: num(rnd, a * (b + c), [a * b + c, a + b + c, a * b * c, a * (b + c) + a]), e: `Les parenthèses d’abord${NB}: ${b} + ${c} = ${b + c}, puis ${a} × ${b + c} = ${a * (b + c)}.` };
  const n = b * c + ent(rnd, 3, 20), r = n - b * c;
  return { q: `Combien font ${n} − ${b} × ${c}${NB}?`, a: num(rnd, r, [(n - b) * c, n - b - c, r + b, r + 1]), e: `La multiplication d’abord${NB}: ${b} × ${c} = ${b * c}, puis ${n} − ${b * c} = ${r}.` };
});

G('decimal-encadre', 'Nombre compris entre deux autres', M, '6e', 'calcul', [1911], (rnd) => {
  const n = ent(rnd, 1, 20), c = ent(rnd, 1, 9);
  if (rnd() < 0.5) {
    const r = n + c / 10;
    return { q: `Quel nombre est compris entre ${n} et ${n + 1}${NB}?`, a: num(rnd, r, melange(rnd, [r + 1, r - 1, r * 10, r + 2])), e: `${n} < ${nf(r)} < ${n + 1}.` };
  }
  const t = ent(rnd, 1, 8), g = n + t / 10, r = g + c / 100;
  return { q: `Quel nombre est compris entre ${nf(g)} et ${nf(g + 0.1)}${NB}?`, a: num(rnd, r, melange(rnd, [r + 0.1, r - 0.1, r + 0.2, n + c / 100])), e: `${fixe(g, 2)} < ${nf(r)} < ${fixe(g + 0.1, 2)}.` };
});

G('milieu-graduation', 'Milieu de deux points d’une droite graduée', M, '6e', 'calcul', [2213], (rnd) => {
  const a = ent(rnd, 0, 20), b = a + pris(rnd, [1, 1, 2, 3, 4, 5, 6, 7, 10]), r = (a + b) / 2;
  return {
    q: `Sur une droite graduée, quelle est l’abscisse du point situé juste au milieu entre ${a} et ${b}${NB}?`,
    a: num(rnd, r, [a + 0.1, r + 1, r - 0.5, b - a, r + 0.5]),
    e: `Le milieu, c’est la moyenne${NB}: (${a} + ${b}) ÷ 2 = ${a + b} ÷ 2 = ${nf(r)}.`,
  };
});

G('echelle-trouver', 'Trouver l’échelle d’une carte', M, '6e', 'calcul', [2194], (rnd) => {
  const km = rnd() < 0.6, v = km ? pris(rnd, [0.5, 1, 2, 2.5, 3, 4, 5, 10, 20]) : pris(rnd, [1, 2, 5, 10, 20, 50, 100, 250]), d = v * (km ? 100000 : 100);
  return {
    q: `Sur une carte, 1${NB}cm représente ${nf(v)}${NB}${km ? 'km' : 'm'} dans la réalité. Quelle est l’échelle${NB}?`,
    a: num(rnd, d, [d / 10, d * 10, d / 100, d * 100], (x) => `1/${nf(x)}`, { entier: true }),
    e: `On met tout en centimètres${NB}: ${nf(v)}${NB}${km ? 'km' : 'm'} = ${nf(d)}${NB}cm, donc l’échelle est 1/${nf(d)}.`,
  };
});

G('echelle-longueur', 'Longueur réelle à partir d’une échelle', M, '6e', 'calcul', [1503], (rnd) => {
  const [s, un, f] = pris(rnd, [[50, 'm', 100], [100, 'm', 100], [200, 'm', 100], [500, 'm', 100], [1000, 'm', 100], [25000, 'km', 1e5], [50000, 'km', 1e5], [100000, 'km', 1e5], [200000, 'km', 1e5]]);
  const l = ent(rnd, 2, 12), r = (l * s) / f;
  return {
    q: `Sur ${un === 'm' ? 'un plan' : 'une carte'} à l’échelle 1/${nf(s)}, une longueur mesure ${l}${NB}cm. Combien mesure-t-elle en réalité${NB}?`,
    a: num(rnd, r, [r * 10, r / 10, r * 100, r * 2], u(un)),
    e: `${l} × ${nf(s)} = ${nf(l * s)}${NB}cm, soit ${nf(r)}${NB}${un}.`,
  };
});

G('pourcentage-nombre', 'Pourcentage d’un nombre', M, '6e', 'calcul', [2195, 15763, 15764, 15765, 1499, 1500], (rnd) => {
  const p = pris(rnd, [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80, 90]), n = 20 * ent(rnd, 1, 20), r = (p * n) / 100;
  const faux = [p, n - r, r * 10, r / 10, n / 10, r + n / 20];
  const e = `${p}${NB}% de ${n} = ${n} × ${p} ÷ 100 = ${nf(n * p)} ÷ 100 = ${nf(r)}.`;
  if (rnd() < 0.6 || n < 60 || r < 2) return { q: `Combien font ${p}${NB}% de ${n}${NB}?`, a: num(rnd, r, faux, nf, { entier: true }), e };
  const quoi = pris(rnd, ['mangent à la cantine', 'viennent à vélo', 'étudient l’allemand', 'jouent d’un instrument', 'font du sport en club']);
  return { q: `Dans un collège de ${n} élèves, ${p}${NB}% ${quoi}. Combien d’élèves cela fait-il${NB}?`, a: num(rnd, r, faux, nf, { entier: true }), e };
});

G('prix-remise', 'Prix après une baisse ou une hausse', M, '4e', 'calcul', [15766, 1501, 1502], (rnd) => {
  const p = pris(rnd, [5, 10, 20, 25, 30, 40, 50]), n = 20 * ent(rnd, 1, 15), d = (p * n) / 100, baisse = rnd() < 0.6, r = baisse ? n - d : n + d;
  return {
    q: baisse ? `Un article à ${n}${NB}€ est soldé à −${p}${NB}%. Quel est son nouveau prix${NB}?` : `Un article à ${n}${NB}€ augmente de ${p}${NB}%. Quel est son nouveau prix${NB}?`,
    a: num(rnd, r, [baisse ? n - p : n + p, d, baisse ? n + d : n - d, r + 5, r - 5], euro),
    e: `${p}${NB}% de ${n}${NB}€ = ${nf(d)}${NB}€, donc le nouveau prix est ${n} ${baisse ? '−' : '+'} ${nf(d)} = ${nf(r)}${NB}€.`,
  };
});

G('proportion-pourcentage', 'Exprimer une proportion en pourcentage', M, '5e', 'calcul', [1509, 1552], (rnd) => {
  const [n, k] = jusqua(() => { const t = pris(rnd, [10, 20, 25, 30, 40, 50, 60, 80, 200]); return [t, ent(rnd, 2, t - 1)]; }, ([t, x]) => ((100 * x) / t) % 5 === 0);
  const r = (100 * k) / n, quoi = pris(rnd, ['portent des lunettes', 'sont gauchers', 'ont un animal', 'font du judo', 'viennent en bus']);
  return {
    q: `Sur ${n} élèves, ${k} ${quoi}. Quel pourcentage cela représente-t-il${NB}?`,
    a: num(rnd, r, [k, 100 - r, r + 10, r - 10], u('%'), { max: 100, entier: true }),
    e: `${k} ÷ ${n} = ${nf(k / n)}, soit ${r}${NB}%.`,
  };
});

const ACHATS = [['stylo', 'un'], ['cahier', 'un'], ['carnet', 'un'], ['sandwich', 'un', 'sandwichs'], ['crayon', 'un'], ['ticket de tram', 'un', 'tickets de tram'], ['glace', 'une'], ['carte postale', 'une', 'cartes postales']];
G('prix-unitaire', 'Prix de plusieurs objets identiques', M, '6e', 'calcul', [2196], (rnd) => {
  const [o, un, os = `${o}s`] = pris(rnd, ACHATS), p = pris(rnd, [1.5, 2, 2.5, 3, 3.5, 4]), n = ent(rnd, 3, 15), r = p * n;
  return {
    q: `${maj(un)} ${o} coûte ${euro(p)}. Combien coûtent ${n} ${os} identiques${NB}?`,
    a: num(rnd, r, [p + n, r + p, r - p, r + 10], euro),
    e: `${n} × ${euro(p)} = ${euro(r)}.`,
  };
});

G('proportionnalite', 'Proportionnalité (règle de trois)', M, '5e', 'calcul', [1024, 1498], (rnd) => {
  const [o, un, os = `${o}s`] = pris(rnd, ACHATS), p = pris(rnd, [0.5, 1, 1.5, 2, 2.5, 3, 4]), [n, m] = jusqua(() => [ent(rnd, 2, 8), ent(rnd, 3, 12)], ([x, y]) => x !== y && Number.isInteger(x * p));
  const A = n * p, r = m * p;
  return {
    q: `${n} ${os} coûtent ${euro(A)}. Combien coûtent ${m} ${os} au même prix${NB}?`,
    a: num(rnd, r, [A + (m - n), r + p, r - p, r + 2 * p], euro),
    e: `${maj(un)} ${o} coûte ${nf(A)} ÷ ${n} = ${euro(p)}, donc ${m} coûtent ${m} × ${euro(p)} = ${euro(r)}.`,
  };
});

// Conversions : [grande unité, petite unité, rapport]
const conversion = (id, titre, unites, questions) => G(id, titre, M, '6e', 'calcul', questions, (rnd) => {
  const [g, p, k] = pris(rnd, unites), x = jusqua(() => ent(rnd, 2, 95) / pris(rnd, [1, 10]), (v) => v < 40), y = x * k;
  if (rnd() < 0.65) {
    return { q: `${nf(x)}${NB}${g}, combien cela fait-il en ${p}${NB}?`, a: num(rnd, y, melange(rnd, [y * 10, y / 10, y / 100, y * 100]), u(p)), e: `1${NB}${g} = ${nf(k)}${NB}${p}, donc ${nf(x)}${NB}${g} = ${nf(x)} × ${nf(k)} = ${nf(y)}${NB}${p}.` };
  }
  return { q: `${nf(y)}${NB}${p}, combien cela fait-il en ${g}${NB}?`, a: num(rnd, x, melange(rnd, [x * 10, x / 10, x * 100, x / 100]), u(g)), e: `1${NB}${g} = ${nf(k)}${NB}${p}, donc ${nf(y)}${NB}${p} = ${nf(y)} ÷ ${nf(k)} = ${nf(x)}${NB}${g}.` };
});
conversion('conversion-longueur', 'Convertir des longueurs', [['km', 'm', 1000], ['m', 'cm', 100], ['cm', 'mm', 10], ['m', 'mm', 1000], ['m', 'dm', 10]], [1528]);
conversion('conversion-masse', 'Convertir des masses', [['kg', 'g', 1000], ['t', 'kg', 1000], ['g', 'mg', 1000]], [2197]);
conversion('conversion-contenance', 'Convertir des contenances et des volumes', [['L', 'mL', 1000], ['L', 'cL', 100], ['cL', 'mL', 10], ['m³', 'L', 1000], ['L', 'dL', 10], ['L', 'cm³', 1000]], [2198, 1527]);

G('comparer-decimaux', 'Comparer des décimaux', M, '6e', 'calcul', [2199, 15802], (rnd) => {
  const n = ent(rnd, 0, 12), t = ent(rnd, 4, 9), grand = rnd() < 0.6;
  // Pièges : plus de chiffres après la virgule ne veut pas dire plus grand.
  const v = [n + t / 10, n + (t - 1) / 10, n + (t - 2) / 10 + ent(rnd, 1, 9) / 100, n + (t - 3) / 10 + ent(rnd, 11, 99) / 1000];
  if (Number.isInteger(arr(v[3] * 100))) v[3] += 0.001;
  const o = [...v].sort((a, b) => a - b), r = grand ? o[3] : o[0];
  return {
    q: `Quel est le plus ${grand ? 'grand' : 'petit'} de ces nombres${NB}?`,
    a: [r, ...melange(rnd, v.filter((x) => x !== r))].map(nf),
    e: `On compare chiffre par chiffre à partir des dixièmes${NB}: ${o.map(nf).join(' < ')}.`,
  };
});

G('signe-comparaison', 'Choisir le bon signe', M, '6e', 'calcul', [2200], (rnd) => {
  const n = ent(rnd, 0, 15), d = ent(rnd, 1, 9), t = ent(rnd, 0, 2);
  const a = `${n},${d}`;
  const c = t === 0 ? `${d}0` : t === 1 ? `${d - 1}${ent(rnd, 1, 9)}` : `${d}${ent(rnd, 1, 9)}`, b = `${n},${c}`;
  const s = t === 0 ? '=' : t === 1 ? '>' : '<';
  return {
    q: `Quel signe complète${NB}: ${a} … ${b}${NB}?`,
    a: txt(s, [...['<', '>', '='].filter((x) => x !== s), 'On ne peut pas savoir']),
    e: `${a} s’écrit aussi ${a}0. Les deux nombres ont alors deux chiffres après la virgule${NB}: ${a}0 ${s} ${b}.`,
  };
});

G('fraction-quantite', 'Fraction d’une quantité', M, '6e', 'calcul', [2201, 999, 15857], (rnd) => {
  const [n, d, nom] = pris(rnd, [[1, 2, 'la moitié'], [1, 3, 'le tiers'], [1, 4, 'le quart'], [1, 5, 'le cinquième'], [2, 3, 'les deux tiers'], [3, 4, 'les trois quarts'], [2, 5, 'les deux cinquièmes'], [3, 5, 'les trois cinquièmes']]);
  const N = d * ent(rnd, 2, 15), r = (N / d) * n;
  return {
    q: rnd() < 0.6 ? `Combien ${n > 1 ? 'valent' : 'vaut'} ${nom} de ${N}${NB}?` : `${n}/${d} × ${N} =${NB}?`,
    a: num(rnd, r, [n > 1 ? N / d : N - d, N - r, N * n, r + d, r + 1], nf, { entier: true }),
    e: `${N} ÷ ${d} = ${N / d}${n > 1 ? `, puis ${N / d} × ${n} = ${r}` : ''}.`,
  };
});

G('reconnaitre-multiple', 'Reconnaître un multiple', M, '6e', 'calcul', [2202], (rnd) => {
  const d = pris(rnd, [3, 4, 6, 7, 8, 9, 11, 12]), k = ent(rnd, 4, 12), r = d * k;
  const f = melange(rnd, [r + 1, r - 1, r + 2, r - 2, r + 10, r - 10].filter((x) => x > 0 && x % d));
  return { q: `Lequel de ces nombres est un multiple de ${d}${NB}?`, a: num(rnd, r, f), e: `${r} = ${d} × ${k}. Les autres ne sont pas dans la table de ${d}.` };
});

const CRITERES = { 2: 'il se termine par un chiffre pair', 3: 'la somme de ses chiffres est un multiple de 3', 5: 'il se termine par 0 ou 5', 9: 'la somme de ses chiffres est un multiple de 9' };
G('double-divisibilite', 'Divisible à la fois par deux nombres', M, '6e', 'calcul', [2203], (rnd) => {
  const [a, b] = pris(rnd, [[2, 5], [2, 3], [3, 5], [2, 9], [5, 9]]), m = a * b, r = m * ent(rnd, 1, Math.floor(190 / m));
  const seul = (x, y) => jusqua(() => x * ent(rnd, 3, Math.floor(190 / x)), (v) => v % y);
  const f = [seul(a, b), seul(b, a), jusqua(() => ent(rnd, 11, 190), (v) => v % a && v % b)];
  return { q: `Quel nombre est divisible à la fois par ${a} et par ${b}${NB}?`, a: num(rnd, r, [...f, r + 1]), e: `${r}${NB}: ${CRITERES[a]} (divisible par ${a}) et ${CRITERES[b]} (divisible par ${b}).` };
});

G('trouver-diviseur', 'Trouver un diviseur', M, '5e', 'calcul', [1496], (rnd) => {
  const cand = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const n = jusqua(() => ent(rnd, 12, 150), (x) => { const k = cand.filter((d) => x % d === 0).length; return k >= 1 && k <= 6; });
  const r = pris(rnd, cand.filter((d) => n % d === 0));
  return { q: `Par lequel de ces nombres ${n} est-il divisible${NB}?`, a: [r, ...melange(rnd, cand.filter((d) => n % d)).slice(0, 3)].map(String), e: `${n} = ${r} × ${n / r}${NB}: la division par ${r} tombe juste.` };
});

const premier = (n) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return n > 1; };
G('nombre-premier', 'Reconnaître un nombre premier', M, '5e', 'calcul', [15778, 1495], (rnd) => {
  const r = jusqua(() => ent(rnd, 5, 97), premier);
  const f = melange(rnd, [9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 75, 77, 81, 85, 87, 91, 93, 95]).slice(0, 3);
  const dec = (n) => { let d = 2; while (n % d) d++; return `${n} = ${d} × ${n / d}`; };
  return { q: `Lequel de ces nombres est premier${NB}?`, a: [r, ...f].map(String), e: `${r} n’est divisible que par 1 et par ${r}. Mais ${f.map(dec).join(', ')}.` };
});

G('decomposition-premiers', 'Décomposer en facteurs premiers', M, '3e', 'calcul', [1066], (rnd) => {
  const P = [2, 3, 5, 7], ex = jusqua(() => [ent(rnd, 0, 4), ent(rnd, 0, 3), ent(rnd, 0, 2), ent(rnd, 0, 1)], (e) => { const n = P.reduce((s, p, i) => s * p ** e[i], 1); return n >= 12 && n <= 200 && e.filter(Boolean).length >= 2; });
  const val = (e) => P.reduce((s, p, i) => s * p ** e[i], 1);
  const dit = (e) => P.map((p, i) => (e[i] ? p + (e[i] > 1 ? sup(e[i]) : '') : '')).filter(Boolean).join(' × ');
  const n = val(ex), f = [];
  for (const i of melange(rnd, [0, 1, 2])) for (const s of [1, -1]) { const g = [...ex]; g[i] += s; if (g[i] >= 0 && g.filter(Boolean).length >= 2) f.push(g); }
  return { q: `Quelle est la décomposition de ${n} en facteurs premiers${NB}?`, a: txt(dit(ex), f.map(dit)), e: `${P.flatMap((p, i) => Array(ex[i]).fill(p)).join(' × ')} = ${n}${ex.some((x) => x > 1) ? `, soit ${dit(ex)}` : ''}.` };
});

G('pgcd', 'Plus grand diviseur commun', M, '3e', 'calcul', [1067, 1497, 15813], (rnd) => {
  const g = ent(rnd, 2, 15), [m, n] = jusqua(() => [ent(rnd, 2, 7), ent(rnd, 2, 7)], ([x, y]) => x < y && pgcd(x, y) === 1), a = g * m, b = g * n;
  const div = [2, 3, 4, 5, 6, 7].filter((d) => g % d === 0 && g / d > 1).map((d) => g / d);
  return { q: `Quel est le PGCD de ${a} et ${b}${NB}?`, a: num(rnd, g, [...div.slice(0, 1), a, ppcm(a, b), b - a, g * 2, g + 1]), e: `${a} = ${g} × ${m} et ${b} = ${g} × ${n}${NB}; ${m} et ${n} n’ont aucun diviseur commun autre que 1, donc le PGCD est ${g}.` };
});

G('ppcm', 'Plus petit commun multiple', M, '3e', 'calcul', [15814], (rnd) => {
  const [a, b] = jusqua(() => [ent(rnd, 3, 12), ent(rnd, 4, 15)], ([x, y]) => x < y && y % x), r = ppcm(a, b);
  return { q: `Quel est le plus petit multiple commun (non nul) de ${a} et ${b}${NB}?`, a: num(rnd, r, [a * b, a + b, 2 * r, r + a, r + b]), e: `${r} = ${a} × ${r / a} = ${b} × ${r / b}, et aucun multiple commun plus petit n’existe (sauf 0).` };
});

G('reste-division', 'Reste d’une division', M, '6e', 'calcul', [15812], (rnd) => {
  const d = ent(rnd, 4, 9), q = ent(rnd, 2, 11), r = ent(rnd, 1, d - 1), n = d * q + r;
  return { q: `Quel est le reste de la division euclidienne de ${n} par ${d}${NB}?`, a: num(rnd, r, [d - r, r + 1, r - 1, q], nf, { signe: false }), e: `${n} = ${d} × ${q} + ${r}${NB}: le reste est ${r}, plus petit que ${d}.` };
});

G('suite-logique', 'Suite logique de nombres', M, null, 'calcul', [15815, 15816, 15817, 15818], (rnd) => {
  const t = ent(rnd, 0, 4);
  let s, r, regle, f;
  if (t === 0) { const a = ent(rnd, 1, 20), d = ent(rnd, 2, 12); s = [0, 1, 2, 3].map((i) => a + i * d); r = a + 4 * d; regle = `on ajoute ${d} à chaque fois${NB}: ${s[3]} + ${d} = ${r}`; f = [r + 1, r - 1, r + d, s[3] + 1]; }
  else if (t === 1) { const d = ent(rnd, 3, 9), a = ent(rnd, 5 * d, 90); s = [0, 1, 2, 3].map((i) => a - i * d); r = a - 4 * d; regle = `on enlève ${d} à chaque fois${NB}: ${s[3]} − ${d} = ${r}`; f = [r + 1, r - 1, r - d, r + 2]; }
  else if (t === 2) { const k = pris(rnd, [2, 2, 3]), a = ent(rnd, 1, k === 2 ? 7 : 4); s = [0, 1, 2, 3].map((i) => a * k ** i); r = a * k ** 4; regle = `on multiplie par ${k} à chaque fois${NB}: ${s[3]} × ${k} = ${r}`; f = [s[3] + (s[3] - s[2]), s[3] + k, r + k, r - a]; }
  else if (t === 3) { const a = ent(rnd, 1, 9); s = [0, 1, 2, 3].map((i) => (a + i) ** 2); r = (a + 4) ** 2; regle = `ce sont les carrés de ${a}, ${a + 1}, ${a + 2}, ${a + 3}, puis ${a + 4}${NB}: ${a + 4} × ${a + 4} = ${r}`; f = [2 * s[3] - s[2], r + 1, r - 2, r + 2]; }
  else { s = [ent(rnd, 1, 4), ent(rnd, 1, 5)]; while (s.length < 6) s.push(s.at(-1) + s.at(-2)); r = s[5] + s[4]; regle = `chaque nombre est la somme des deux précédents${NB}: ${s[4]} + ${s[5]} = ${r}`; f = [2 * s[5], r + 1, r - 1, r + 2]; }
  return { q: `Quel nombre vient ensuite${NB}: ${s.join(', ')}, …${NB}?`, a: num(rnd, r, f), e: `${maj(regle)}.` };
});

G('factorielle', 'Factorielle', ['maths_logique', 'hardcore'], null, 'calcul', [15788, 15789, 2110], (rnd) => {
  const n = ent(rnd, 3, 8), F = (k) => (k < 2 ? 1 : k * F(k - 1)), r = F(n);
  return { q: `Combien vaut la factorielle de ${n}, notée ${n}!${NB}?`, a: num(rnd, r, melange(rnd, [n * n, F(n - 1), (n * (n + 1)) / 2, F(n + 1), n * (n - 1), r / 2 === n * n ? 0 : r / 2])), e: `${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(' × ')} = ${nf(r)}.` };
}, [15790]);

G('zeros-grand-nombre', 'Nombre de zéros d’un grand nombre', M, null, 'calcul', [15803, 15804], (rnd) => {
  const [nom, z] = pris(rnd, [['mille', 3], ['dix mille', 4], ['cent mille', 5], ['un million', 6], ['dix millions', 7], ['cent millions', 8], ['un milliard', 9], ['dix milliards', 10], ['cent milliards', 11], ['mille milliards', 12]]);
  return { q: `Combien de zéros faut-il pour écrire ${cit(nom)} en chiffres${NB}?`, a: num(rnd, z, melange(rnd, [z + 1, z - 1, z + 3, z - 3, z + 2])), e: `${maj(nom)} s’écrit ${nf(10 ** z)}${NB}: ${z} zéros.` };
});

const ROM = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const romain = (n) => { let s = ''; for (const [v, c] of ROM) while (n >= v) { s += c; n -= v; } return s; };
G('chiffres-romains', 'Chiffres romains', ['maths_logique', 'histoire', 'prehistoire_antiquite'], null, 'calcul', [15805, 15806, 15807], (rnd) => {
  const n = pris(rnd, [() => ent(rnd, 4, 30), () => ent(rnd, 31, 199), () => pris(rnd, [50, 100, 500, 1000]), () => ent(rnd, 1400, 2030)])(), R = romain(n);
  const f = melange(rnd, [n + 1, n - 1, n + 10, n - 10, n + 2, n < 40 ? n + 5 : n + 50, n < 40 ? n + 20 : n + 100]).filter((x) => x > 0);
  let reste = n; const parts = [];
  for (const [v, c] of ROM) while (reste >= v) { parts.push([v, c]); reste -= v; }
  const e = `${parts.map(([v, c]) => `${c} (${nf(v)})`).join(' + ')}${NB}: ${R} = ${nf(n)}.`;
  return rnd() < 0.6 ? { q: `Quel nombre s’écrit ${R} en chiffres romains${NB}?`, a: num(rnd, n, f), e } : { q: `Comment écrit-on ${nf(n)} en chiffres romains${NB}?`, a: txt(R, f.map(romain)), e };
});

G('binaire', 'Binaire et décimal', ['maths_logique', 'informatique_numerique'], null, 'calcul', [15844, 15845, 14501, 14502], (rnd) => {
  const n = ent(rnd, 2, 31), b = n.toString(2);
  const parts = b.split('').map((c, i) => (c === '1' ? 2 ** (b.length - 1 - i) : 0)).filter(Boolean);
  const e = `En binaire, les rangs valent 1, 2, 4, 8, 16…${NB}: ${b} vaut ${parts.join(' + ')}${parts.length > 1 ? ` = ${n}` : ''}.`;
  const f = melange(rnd, [n + 1, n - 1, n + 2, n * 2, n - 2]).filter((x) => x > 0);
  return rnd() < 0.5 ? { q: `Que vaut le nombre binaire ${b} en écriture décimale${NB}?`, a: num(rnd, n, f), e } : { q: `Comment écrit-on ${n} en binaire${NB}?`, a: txt(b, f.map((x) => x.toString(2))), e };
}, [15843]);

G('douzaines', 'Douzaines', M, null, 'calcul', [15871, 15872], (rnd) => {
  const n = ent(rnd, 1, 12), r = 12 * n, o = pris(rnd, ['œufs', 'huîtres', 'roses', 'crayons']);
  return { q: n === 12 ? `Une grosse, c’est douze douzaines. Combien cela fait-il d’unités${NB}?` : `Combien y a-t-il ${o === 'œufs' ? 'd’œufs' : o === 'huîtres' ? 'd’huîtres' : `de ${o}`} dans ${n === 1 ? 'une douzaine' : `${n} douzaines`}${NB}?`, a: num(rnd, r, [10 * n, r + 12, r - 12, r + 2, r + 6, 20 * n]), e: `Une douzaine, c’est 12${NB}: ${n} × 12 = ${r}.` };
});

// ---------------------------------------------------------------- maths : relatifs

const rel = (rnd, m) => ent(rnd, 1, m) * (rnd() < 0.5 ? -1 : 1);
G('relatifs-addition', 'Additionner deux nombres relatifs', M, '5e', 'calcul', [990, 991], (rnd) => {
  const [a, b] = jusqua(() => [rel(rnd, 12), rel(rnd, 12)], ([x, y]) => x + y !== 0 && (x < 0 || y < 0)), r = a + b, A = Math.abs(a), B = Math.abs(b);
  return {
    q: `(${nfs(a)}) + (${nfs(b)}) =${NB}?`, a: num(rnd, r, [-r, A + B, -(A + B), A - B, B - A], nfs, { signe: true }),
    e: a * b > 0 ? `Même signe${NB}: on ajoute ${A} + ${B} = ${A + B} et on garde le signe. Résultat${NB}: ${nfs(r)}.`
      : `Signes contraires${NB}: on calcule ${Math.max(A, B)} − ${Math.min(A, B)} = ${Math.abs(r)} et on garde le signe du plus éloigné de zéro, ${nfs(A > B ? a : b)}. Résultat${NB}: ${nfs(r)}.`,
  };
});
G('relatifs-soustraction', 'Soustraire deux nombres relatifs', M, '5e', 'calcul', [992], (rnd) => {
  const [a, b] = jusqua(() => [rel(rnd, 12), rel(rnd, 12)], ([x, y]) => x !== y && x + y !== 0 && (x < 0 || y < 0)), r = a - b;
  return { q: `(${nfs(a)}) − (${nfs(b)}) =${NB}?`, a: num(rnd, r, [a + b, -r, -(a + b)], nfs, { signe: true }), e: `Soustraire un nombre, c’est ajouter son opposé${NB}: (${nfs(a)}) + (${nfs(-b)}) = ${nfs(r)}.` };
});
G('relatifs-simplifies', 'Calculer avec des relatifs sans parenthèses', M, '4e', 'calcul', [1480, 1551, 15830], (rnd) => {
  const a = -ent(rnd, 1, 15), b = jusqua(() => rel(rnd, 15), (x) => x + a !== 0), r = a + b;
  return { q: `Combien font ${nf(a)}${plus(b)}${NB}?`, a: num(rnd, r, [-r, a - b, b - a], nf, { signe: true }), e: `On part de ${nf(a)} et on ${b > 0 ? 'avance' : 'recule'} de ${Math.abs(b)} sur la droite graduée${NB}: on arrive à ${nf(r)}.` };
});
G('relatifs-comparer', 'Comparer des nombres relatifs', M, '5e', 'calcul', [993, 996], (rnd) => {
  const a = ent(rnd, 5, 20), b = ent(rnd, 1, a - 1), c = ent(rnd, 1, 9), petit = rnd() < 0.5;
  const v = petit || rnd() < 0.5 ? [-a, -b, 0, c] : [-a, -b, -a - ent(rnd, 1, 9), -a - ent(rnd, 10, 20)], o = [...v].sort((x, y) => x - y), r = petit ? o[0] : o[3];
  return { q: `Quel est le plus ${petit ? 'petit' : 'grand'} de ces nombres${NB}?`, a: [r, ...melange(rnd, v.filter((x) => x !== r))].map(nf), e: `Sur la droite graduée, de gauche à droite${NB}: ${o.map(nf).join(' < ')}.` };
});
G('oppose-valeur-absolue', 'Opposé et valeur absolue', M, '5e', 'calcul', [994, 15832], (rnd) => {
  const n = jusqua(() => rel(rnd, 25), (x) => Math.abs(x) > 1), A = Math.abs(n);
  if (rnd() < 0.6) return { q: `Quel est l’opposé de ${nf(n)}${NB}?`, a: txt(nf(-n), [nf(n), `${n < 0 ? '' : '−'}1/${A}`, '0']), e: `Deux nombres opposés ont une somme égale à zéro${NB}: ${nf(n)} + ${par(-n)} = 0.` };
  return { q: `Quelle est la valeur absolue de ${nf(n)}${NB}?`, a: num(rnd, A, [-A, 2 * A, 0], nf, { signe: true }), e: `La valeur absolue est la distance à zéro${NB}: entre ${nf(n)} et 0, il y a ${A}.` };
});
G('distance-droite', 'Distance entre deux points d’une droite graduée', M, '5e', 'calcul', [995], (rnd) => {
  const [a, b] = jusqua(() => [-ent(rnd, 1, 12), rnd() < 0.7 ? ent(rnd, 1, 12) : -ent(rnd, 1, 12)], ([x, y]) => x < y && x + y !== 0), r = b - a;
  return { q: `Sur une droite graduée, A a pour abscisse ${nf(a)} et B a pour abscisse ${nf(b)}. Quelle est la distance AB${NB}?`, a: num(rnd, r, [Math.abs(a + b), -r, r + 1, Math.abs(a * b)], nf, { signe: true }), e: `Plus grande abscisse moins plus petite${NB}: ${nf(b)} − (${nf(a)}) = ${r}. Une distance est toujours positive.` };
});
G('temperature', 'Variation de température', M, '5e', 'calcul', [997], (rnd) => {
  const monte = rnd() < 0.5, [t, d] = jusqua(() => [monte ? -ent(rnd, 1, 12) : ent(rnd, -5, 8), ent(rnd, 2, 15)], ([x, y]) => x !== 0 && x + (monte ? y : -y) !== 0), r = t + (monte ? d : -d);
  return { q: `Il fait ${nf(t)}${NB}°C. La température ${monte ? 'monte' : 'baisse'} de ${d}${NB}°C. Combien fait-il maintenant${NB}?`, a: num(rnd, r, [-r, monte ? t - d : t + d, Math.abs(t) + d, -d], u('°C'), { signe: true }), e: `${nf(t)} ${monte ? '+' : '−'} ${d} = ${nf(r)}${NB}: il fait ${nf(r)}${NB}°C.` };
});
G('relatifs-produit', 'Multiplier et diviser des relatifs', M, '4e', 'calcul', [1010, 1011, 1481, 15831], (rnd) => {
  const [a, b] = jusqua(() => [ent(rnd, 2, 12) * (rnd() < 0.7 ? -1 : 1), ent(rnd, 2, 9) * (rnd() < 0.6 ? -1 : 1)], ([x, y]) => x < 0 || y < 0), p = a * b;
  const regle = (x, y) => (x * y > 0 ? 'Deux nombres de même signe donnent un résultat positif' : 'Deux nombres de signes contraires donnent un résultat négatif');
  if (rnd() < 0.6) return { q: `${par(a)} × ${par(b)} =${NB}?`, a: num(rnd, p, [-p, a + b, -(a + b), a - b], nf, { signe: true }), e: `${regle(a, b)}, et ${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(p)}. Résultat${NB}: ${nf(p)}.` };
  return { q: `${par(p)} ÷ ${par(b)} =${NB}?`, a: num(rnd, a, [-a, p - b, p + b, a + 1], nf, { signe: true }), e: `${regle(p, b)}, et ${Math.abs(p)} ÷ ${Math.abs(b)} = ${Math.abs(a)}. Résultat${NB}: ${nf(a)}.` };
});

// ---------------------------------------------------------------- maths : fractions

G('fractions-meme-denominateur', 'Fractions de même dénominateur', M, '5e', 'calcul', [998, 1002, 1549, 15855, 15856], (rnd) => {
  const add = rnd() < 0.5;
  const [a, b, d] = jusqua(() => [ent(rnd, 1, 11), ent(rnd, 1, 11), ent(rnd, 3, 12)], ([x, y, z]) => { const s = add ? x + y : x - y; return x < 2 * z && y < z && s > 0 && (s === z || pgcd(s, z) === 1) && (add || s !== z); });
  const s = add ? a + b : a - b;
  return { q: `${a}/${d} ${add ? '+' : '−'} ${b}/${d} =${NB}?`, a: frac(red([s, d]), add ? [[s, 2 * d], [a * b, d], [s + 1, d]] : [[a + b, d], [s, 2 * d], [s + 1, d]]), e: `Même dénominateur${NB}: on ${add ? 'ajoute' : 'soustrait'} les numérateurs et on garde ${d}. ${a} ${add ? '+' : '−'} ${b} = ${s}, donc ${s === d ? `${s}/${d} = 1` : `${s}/${d}`}.` };
});
G('fractions-denominateurs-differents', 'Fractions de dénominateurs différents', M, '4e', 'calcul', [1014, 1472], (rnd) => {
  const [b, d] = pris(rnd, [[2, 3], [2, 4], [2, 5], [2, 6], [3, 4], [3, 5], [3, 6], [4, 8], [2, 8], [3, 9], [5, 10], [2, 10], [4, 6], [4, 5]]), D = ppcm(b, d), add = rnd() < 0.6;
  const [a, c] = jusqua(() => [ent(rnd, 1, b), ent(rnd, 1, d - 1)], ([x, y]) => x < b + 1 && pgcd(x, b) === 1 && pgcd(y, d) === 1 && (add || (x * D) / b > (y * D) / d));
  const x = (a * D) / b, y = (c * D) / d, s = add ? x + y : x - y;
  return { q: `${a}/${b} ${add ? '+' : '−'} ${c}/${d} =${NB}?`, a: frac(red([s, D]), add ? [[a + c, b + d], [a + c, b * d], [a + c, D]] : [[Math.abs(a - c), Math.abs(b - d)], [Math.abs(a - c), D], [a, b * d], [s + 1, D]]), e: `On met au même dénominateur (${D})${NB}: ${x}/${D} ${add ? '+' : '−'} ${y}/${D} = ${simpl([s, D])}.` };
});
G('fraction-simplifier', 'Rendre une fraction irréductible', M, '5e', 'calcul', [1000, 1068, 1475], (rnd) => {
  const [n, d] = jusqua(() => [ent(rnd, 1, 9), ent(rnd, 2, 10)], ([x, y]) => x < y && pgcd(x, y) === 1), k = ent(rnd, 2, 12);
  return { q: `Quelle est la forme irréductible de ${n * k}/${d * k}${NB}?`, a: frac([n, d], [red([n + 1, d + 1]), red([n, d + 1]), n > 1 ? red([n - 1, d]) : red([n + 1, d]), red([n + 2, d + 3])]), e: `On divise en haut et en bas par ${k}${NB}: ${n * k} ÷ ${k} = ${n} et ${d * k} ÷ ${k} = ${d}, donc ${n}/${d}.` };
});
G('fractions-comparer', 'Comparer des fractions', M, '5e', 'calcul', [1001], (rnd) => {
  const F = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [1, 8], [3, 8], [5, 8], [7, 8], [1, 10], [3, 10], [7, 10], [9, 10]];
  const v = jusqua(() => melange(rnd, F).slice(0, 4).sort((a, b) => a[0] / a[1] - b[0] / b[1]), (t) => t.every((f, i) => !i || f[0] / f[1] - t[i - 1][0] / t[i - 1][1] >= 0.06)), grand = rnd() < 0.6, r = grand ? v[3] : v[0];
  const val = (f) => { const x = f[0] / f[1], y = Math.round(x * 100) / 100; return `${fr(f)} ${Math.abs(x - y) < 1e-9 ? '=' : '≈'} ${nf(y)}`; };
  return { q: `Quelle est la plus ${grand ? 'grande' : 'petite'} de ces fractions${NB}?`, a: [r, ...melange(rnd, v.filter((f) => f !== r))].map(fr), e: `En écriture décimale${NB}: ${v.map(val).join(`${NB}; `)}.` };
});
G('fractions-egales', 'Fractions égales', M, '6e', 'calcul', [1833, 15785], (rnd) => {
  const [n, d] = jusqua(() => [ent(rnd, 1, 7), ent(rnd, 2, 9)], ([x, y]) => x < y && pgcd(x, y) === 1), k = ent(rnd, 2, 8);
  return { q: `Quelle fraction est égale à ${n}/${d}${NB}?`, a: frac([n * k, d * k], [[n + k, d + k], [n * k, d * k + 1], [n * k, d * (k + 1)], [n * k + 1, d * k]]), e: `On multiplie en haut et en bas par ${k}${NB}: ${n} × ${k} = ${n * k} et ${d} × ${k} = ${d * k}.` };
});
G('fraction-egale-entier', 'Fraction égale à un nombre entier', M, '5e', 'calcul', [1003], (rnd) => {
  const n = ent(rnd, 1, 6), d = ent(rnd, 2, 9), r = [n * d, d];
  return { q: `Quelle fraction est égale à ${n}${NB}?`, a: [r, ...[[d, n * d + (n === 1 ? 1 : 0)], [n + d, d], [n * d + 1, d], [n * d, d + 1], [1, d]].filter((f, i, t) => f[0] !== n * f[1] && t.findIndex((g) => g[0] * f[1] === f[0] * g[1]) === i).slice(0, 3)].map(([a, b]) => `${a}/${b}`), e: `${n * d}/${d} = ${n * d} ÷ ${d} = ${n}.` };
});
G('fractions-produit', 'Multiplier deux fractions', M, '4e', 'calcul', [1015, 1473], (rnd) => {
  const [a, b, c, d] = jusqua(() => [ent(rnd, 1, 7), ent(rnd, 2, 9), ent(rnd, 1, 7), ent(rnd, 2, 9)], ([w, x, y, z]) => pgcd(w, x) === 1 && pgcd(y, z) === 1 && w * y !== x * z && w < x + 3 && y < z + 3), p = [a * c, b * d];
  return { q: `${a}/${b} × ${c}/${d} =${NB}?`, a: frac(red(p), [red([a * d, b * c]), red([a + c, b + d]), red([a * c, b + d]), red([a + c, b * d])]), e: `On multiplie les numérateurs entre eux et les dénominateurs entre eux${NB}: (${a} × ${c})/(${b} × ${d}) = ${simpl(p)}.` };
});
G('fractions-quotient', 'Diviser deux fractions', M, '4e', 'calcul', [1016, 1474], (rnd) => {
  const [a, b, c, d] = jusqua(() => [ent(rnd, 1, 7), ent(rnd, 2, 8), ent(rnd, 1, 5), ent(rnd, 2, 7)], ([w, x, y, z]) => w < x && y < z && pgcd(w, x) === 1 && pgcd(y, z) === 1 && w * z !== x * y), p = [a * d, b * c];
  return { q: `(${a}/${b}) ÷ (${c}/${d}) =${NB}?`, a: frac(red(p), [red([a * c, b * d]), red([b * c, a * d]), red([a + d, b + c])]), e: `Diviser par ${c}/${d}, c’est multiplier par son inverse ${d}/${c}${NB}: (${a} × ${d})/(${b} × ${c}) = ${simpl(p)}.` };
});
G('fraction-de-fraction', 'Moitié, tiers, quart d’une fraction', M, '5e', 'calcul', [1901], (rnd) => {
  const [k, nom] = pris(rnd, [[2, 'la moitié'], [3, 'le tiers'], [4, 'le quart'], [5, 'le cinquième']]), [n, d] = jusqua(() => [ent(rnd, 1, 7), ent(rnd, 2, 9)], ([x, y]) => x < y && pgcd(x, y) === 1 && pgcd(x, k) === 1);
  return { q: `Quelle fraction représente ${nom} de ${n}/${d}${NB}?`, a: frac([n, d * k], [red([n * k, d]), red([n, d + k]), red([n + 1, d * k])]), e: `${maj(nom)}, c’est multiplier par 1/${k}${NB}: ${n}/${d} × 1/${k} = ${n}/${d * k}.` };
});

// ---------------------------------------------------------------- maths : calcul littéral et équations

G('reduire', 'Réduire une expression', M, '5e', 'calcul', [1004, 1005, 1486], (rnd) => {
  const x = pris(rnd, ['x', 'a', 'y']), a = ent(rnd, 2, 9), b = ent(rnd, 2, 9);
  if (rnd() < 0.5) return { q: `Réduire${NB}: ${mono(a, x)} + ${mono(b, x)} =${NB}?`, a: txt(mono(a + b, x), [`${a + b}${x}²`, mono(a * b, x), `${a * b}${x}²`, mono(a + b + 1, x), mono(a + b - 1, x)]), e: `${a} fois ${x} plus ${b} fois ${x}, cela fait ${a} + ${b} = ${a + b} fois ${x}${NB}: ${mono(a + b, x)}.` };
  const [A, B, c] = jusqua(() => [ent(rnd, 4, 12), ent(rnd, 2, 9), ent(rnd, 1, 5)], ([m, n]) => m > n), r = A - B + c;
  return { q: `Réduire${NB}: ${mono(A, x)} − ${mono(B, x)} + ${mono(c, x)} =${NB}?`, a: txt(mono(r, x), [mono(A - B, x), mono(A + B + c, x), A - B - c > 0 ? mono(A - B - c, x) : '', mono(r + 1, x), mono(r + 2, x)]), e: `${A} − ${B} + ${c} = ${r}, donc ${mono(r, x)}.${c === 1 ? ` (${x}, c’est 1${x}.)` : ''}` };
});
G('reduire-affine', 'Réduire une expression avec des nombres', M, '4e', 'calcul', [1487], (rnd) => {
  const [a, b, c, d] = jusqua(() => [ent(rnd, 2, 9), ent(rnd, 1, 9), rel(rnd, 6), rel(rnd, 9)], ([w, x, y, z]) => w + y > 1 && x + z !== 0), s = a + c, t = b + d;
  return { q: `Réduire${NB}: ${mono(a)} + ${b}${plus(c, 'x')}${plus(d)} =${NB}?`, a: txt(aff(s, t), [aff(a - c, t), aff(s, b - d), s + t ? mono(s + t) : '', aff(a - c, b - d), aff(s + 1, t)]), e: `On regroupe les x (${mono(a)}${plus(c, 'x')} = ${mono(s)}) et les nombres (${b}${plus(d)} = ${nf(t)})${NB}: ${aff(s, t)}.` };
});
G('developper', 'Développer avec la distributivité', M, '5e', 'calcul', [1006, 1007, 1020, 1484, 1485], (rnd) => {
  const k = ent(rnd, 2, 9), a = rnd() < 0.6 ? 1 : ent(rnd, 2, 5), b = rel(rnd, 9), s = aff(a, b);
  return { q: `Développer${NB}: ${k}(${s}) =${NB}?`, a: txt(aff(k * a, k * b), [aff(k * a, b), aff(k * a, -k * b), aff(k * a, k + b), aff(a, k * b), aff(k + a, k * b), aff(k * a, k * b + k)]), e: `On multiplie chaque terme par ${k}${NB}: ${k} × ${mono(a)} = ${mono(k * a)} et ${k} × ${par(b)} = ${nf(k * b)}, donc ${aff(k * a, k * b)}.` };
});
G('double-distributivite', 'Développer un produit de deux parenthèses', M, '3e', 'calcul', [1032, 1490], (rnd) => {
  const [a, b] = jusqua(() => [rel(rnd, 7), rel(rnd, 7)], ([x, y]) => x + y !== 0 && x !== y), s = a + b, p = a * b;
  return { q: `Développer${NB}: (${aff(1, a)})(${aff(1, b)}) =${NB}?`, a: txt(tri(s, p), [tri(0, p), tri(-s, p), tri(s, -p), tri(p, s), tri(s, s)]), e: `x × x = x², puis ${nf(b)} × x et ${nf(a)} × x donnent ${mono(s)}, et ${par(a)} × ${par(b)} = ${nf(p)}${NB}: ${tri(s, p)}.` };
});
G('identites-remarquables', 'Identités remarquables', M, '3e', 'calcul', [], (rnd) => {
  const n = ent(rnd, 2, 12), t = ent(rnd, 0, 2), c = n * n;
  if (t === 2) return { q: `Développer${NB}: (x + ${n})(x − ${n}) =${NB}?`, a: txt(tri(0, -c), [tri(0, c), tri(-2 * n, c), tri(2 * n, c), tri(2 * n, -c)]), e: `(a + b)(a − b) = a² − b², donc x² − ${n}² = x² − ${c}.` };
  const s = t ? -1 : 1;
  return { q: `Développer${NB}: (${aff(1, s * n)})² =${NB}?`, a: txt(tri(2 * s * n, c), [tri(0, s * c), tri(s * n, c), tri(-2 * s * n, c), tri(2 * s * n, -c)]), e: `(a ${t ? '−' : '+'} b)² = a² ${t ? '−' : '+'} 2ab + b², avec 2 × x × ${n} = ${2 * n}x et ${n}² = ${c}.` };
}, [1034]);
G('factoriser', 'Factoriser', M, '3e', 'calcul', [1033, 1488, 1489], (rnd) => {
  const k = ent(rnd, 2, 9);
  if (rnd() < 0.2) { const [x, y] = pris(rnd, [['x', 'y'], ['a', 'b']]); return { q: `Factoriser${NB}: ${k}${x} + ${k}${y} =${NB}?`, a: [`${k}(${x} + ${y})`, `${k}${x} + ${y}`, `${2 * k}${x}${y}`, `${k}${x}${y}`], e: `${k} est en facteur dans les deux termes${NB}: ${k} × ${x} + ${k} × ${y} = ${k}(${x} + ${y}).` }; }
  const b = jusqua(() => rel(rnd, 9), (x) => Math.abs(x) > 1);
  return { q: `Factoriser${NB}: ${mono(k)}${plus(k * b)} =${NB}?`, a: txt(`${k}(${aff(1, b)})`, [`${k}(${aff(1, k * b)})`, `${k}(${aff(1, -b)})`, mono(k + k * b === 0 ? k : k + k * b), aff(k, b)]), e: `${nf(k * b)} = ${k} × ${par(b)}, donc ${k} est en facteur${NB}: ${k}(${aff(1, b)}).` };
});
G('substitution', 'Remplacer x par sa valeur', M, '5e', 'calcul', [1008, 1009], (rnd) => {
  const [a, b, v] = jusqua(() => [ent(rnd, 2, 9), rel(rnd, 9), ent(rnd, 2, 9)], ([x, y, z]) => x * z + y > 0), x = pris(rnd, ['x', 'a', 'n']), r = a * v + b;
  return { q: `Si ${x} = ${v}, combien vaut ${aff(a, b, x)}${NB}?`, a: num(rnd, r, [a * v, 10 * a + v + b, a + v + b, a * v - b]), e: `${mono(a, x)}, c’est ${a} × ${x}${NB}: ${a} × ${v}${plus(b)} = ${a * v}${plus(b)} = ${r}.` };
});

const X = (v) => `x = ${nf(v)}`;
G('equation-une-etape', 'Équation en une étape', M, '4e', 'calcul', [1022, 1491, 1492], (rnd) => {
  const t = ent(rnd, 0, 3), a = ent(rnd, 2, 12), x = jusqua(() => ent(rnd, 2, 15), (v) => v !== a);
  if (t === 0) return { q: `Résoudre${NB}: x + ${a} = ${x + a}`, a: num(rnd, x, [x + 2 * a, -x, a], X, { signe: true }), e: `On enlève ${a} des deux côtés${NB}: x = ${x + a} − ${a} = ${x}.` };
  if (t === 1) return { q: `Résoudre${NB}: x − ${a} = ${x}`, a: num(rnd, x + a, [x - a, a - x, x, x + a + 1], X, { signe: true }), e: `On ajoute ${a} des deux côtés${NB}: x = ${x} + ${a} = ${x + a}.` };
  if (t === 2) return { q: `Résoudre${NB}: ${a}x = ${a * x}`, a: num(rnd, x, [a * x - a, a * x + a, a * a * x], X), e: `On divise les deux côtés par ${a}${NB}: x = ${a * x} ÷ ${a} = ${x}.` };
  return { q: `Résoudre${NB}: x/${a} = ${x}`, a: num(rnd, a * x, [a + x, Math.abs(x - a), a * x + a], X), e: `On multiplie les deux côtés par ${a}${NB}: x = ${x} × ${a} = ${a * x}.` };
});
G('equation-deux-etapes', 'Équation du type ax + b = c', M, '4e', 'calcul', [1021, 1030, 1493, 1494], (rnd) => {
  const a = ent(rnd, 2, 9), b = rel(rnd, 12), x = jusqua(() => ent(rnd, -5, 12), (v) => v !== 0 && v !== 1), c = a * x + b;
  return { q: `Résoudre${NB}: ${aff(a, b)} = ${nf(c)}`, a: num(rnd, x, [c - b, (c + b) % a === 0 ? (c + b) / a : x + 1, -x, x - 1, x + 2], X, { signe: true }), e: `${mono(a)} = ${nf(c)} ${b > 0 ? '−' : '+'} ${Math.abs(b)} = ${nf(c - b)}, puis x = ${nf(c - b)} ÷ ${a} = ${nf(x)}.` };
});
G('equation-x-des-deux-cotes', 'Équation avec des x des deux côtés', M, '3e', 'calcul', [1031], (rnd) => {
  const [a, c] = jusqua(() => [ent(rnd, 3, 9), ent(rnd, 1, 7)], ([m, n]) => m > n), b = rel(rnd, 12), x = jusqua(() => ent(rnd, -4, 9), (v) => v !== 0), d = (a - c) * x + b, k = a - c;
  if (d === 0) return { q: `Résoudre${NB}: ${aff(a, b)} = ${mono(c)}`, a: num(rnd, x, [-x, x + 1, x - 1], X, { signe: true }), e: `On regroupe les x${NB}: ${mono(k)} = ${nf(-b)}${k > 1 ? `, puis x = ${nf(-b)} ÷ ${k} = ${nf(x)}` : ''}.` };
  return { q: `Résoudre${NB}: ${aff(a, b)} = ${aff(c, d)}`, a: num(rnd, x, [d - b, (d + b) % k === 0 ? (d + b) / k : -x, -x, x + 1, x - 1], X, { signe: true }), e: `On regroupe les x${NB}: ${mono(a)} − ${mono(c)} = ${nf(d)} ${b > 0 ? '−' : '+'} ${Math.abs(b)}, donc ${mono(k)} = ${nf(d - b)}${k > 1 ? `, puis x = ${nf(d - b)} ÷ ${k} = ${nf(x)}` : ''}.` };
});
G('equation-produit', 'Équation produit', M, '3e', 'calcul', [1035], (rnd) => {
  const [r, s] = jusqua(() => [rel(rnd, 9), rel(rnd, 9)], ([x, y]) => Math.abs(x) !== Math.abs(y)), d = (m, n) => `x = ${nf(m)} ou x = ${nf(n)}`;
  return { q: `Résoudre${NB}: (${aff(1, -r)})(${aff(1, -s)}) = 0`, a: [d(r, s), d(-r, -s), d(r, -s), d(-r, s)], e: `Un produit vaut 0 si l’un des facteurs vaut 0${NB}: ${aff(1, -r)} = 0 donne x = ${nf(r)}, et ${aff(1, -s)} = 0 donne x = ${nf(s)}.` };
});
G('inequation', 'Inéquation', M, '3e', 'calcul', [1036], (rnd) => {
  const neg = rnd() < 0.3, a = (neg ? -1 : 1) * ent(rnd, 2, 7), b = rel(rnd, 9), x = jusqua(() => ent(rnd, -5, 9), (v) => v !== 0), c = a * x + b, inf = rnd() < 0.5, S = inf ? '<' : '>', O = inf ? '>' : '<';
  const bon = neg ? O : S, mau = neg ? S : O;
  return { q: `Résoudre${NB}: ${aff(a, b)} ${S} ${nf(c)}`, a: txt(`x ${bon} ${nf(x)}`, [`x ${mau} ${nf(x)}`, `x ${bon} ${nf(neg ? -x : x + 1)}`, `x ${mau} ${nf(neg ? -x : x - 1)}`]), e: `${mono(a)} ${S} ${nf(c - b)}. On divise par ${par(a)}${neg ? ', un nombre négatif, donc le sens change' : ''}${NB}: x ${bon} ${nf(x)}.` };
});
G('entiers-consecutifs', 'Entiers consécutifs', M, '3e', 'calcul', [1037], (rnd) => {
  const k = pris(rnd, [2, 3]), n = ent(rnd, 4, 60), S = k === 2 ? 2 * n + 1 : 3 * n + 3;
  return { q: `La somme de ${k === 2 ? 'deux' : 'trois'} entiers consécutifs vaut ${S}. Quel est le plus petit${NB}?`, a: num(rnd, n, [n + 1, n - 1, n + 2]), e: `n + (n + 1)${k === 3 ? ' + (n + 2)' : ''} = ${S}, donc ${k}n = ${S} − ${k === 2 ? 1 : 3} = ${k * n} et n = ${n}. Vérification${NB}: ${n} + ${n + 1}${k === 3 ? ` + ${n + 2}` : ''} = ${S}.` };
});

G('fonction-image', 'Image par une fonction', M, '3e', 'calcul', [1040, 1514, 1515, 1516], (rnd) => {
  const [a, b, x] = jusqua(() => [ent(rnd, 2, 7) * (rnd() < 0.25 ? -1 : 1), ent(rnd, -9, 9), jusqua(() => ent(rnd, -4, 8), (v) => v !== 0 && v !== 1)], ([m, n, v]) => m * v + n !== 0), r = a * x + b;
  return { q: `Soit f(x) = ${aff(a, b)}. Quelle est l’image de ${nf(x)} par f${NB}?`, a: num(rnd, r, [a + x + b, b ? a * x : a * x + a, a * x - b, -r], nf, { signe: true }), e: `On remplace x par ${nf(x)}${NB}: f(${nf(x)}) = ${nf(a)} × ${par(x)}${plus(b)} = ${nf(r)}.` };
});
G('fonction-antecedent', 'Antécédent par une fonction', M, '3e', 'calcul', [1041, 1517], (rnd) => {
  const a = ent(rnd, 2, 7), b = ent(rnd, -9, 9), x = jusqua(() => ent(rnd, -4, 9), (v) => v !== 0 && v !== 1), y = a * x + b;
  return { q: `Soit f(x) = ${aff(a, b)}. Quel est l’antécédent de ${nf(y)} par f${NB}?`, a: num(rnd, x, [a * y + b, b ? y - b : y - a, x + 1, x - 1], nf, { signe: true }), e: `On cherche x tel que ${aff(a, b)} = ${nf(y)}${NB}: ${b ? `${mono(a)} = ${nf(y - b)}, donc ` : ''}x = ${nf(y - b)} ÷ ${a} = ${nf(x)}.` };
});
G('coefficient-directeur', 'Coefficient directeur et ordonnée à l’origine', M, '3e', 'calcul', [1043], (rnd) => {
  const [a, b] = jusqua(() => [rel(rnd, 9), rel(rnd, 9)], ([x, y]) => Math.abs(x) !== Math.abs(y)), dir = rnd() < 0.6, r = dir ? a : b;
  return { q: `${dir ? 'Quel est le coefficient directeur' : 'Quelle est l’ordonnée à l’origine'} de la droite d’équation y = ${aff(a, b)}${NB}?`, a: num(rnd, r, [dir ? b : a, -r, a + b], nf, { signe: true }), e: `Dans y = ax + b, a est le coefficient directeur et b l’ordonnée à l’origine${NB}: ici a = ${nf(a)} et b = ${nf(b)}.` };
});
G('sens-variation', 'Fonction croissante ou décroissante', M, '3e', 'calcul', [1044], (rnd) => {
  const a = rnd() < 0.15 ? 0 : rel(rnd, 9), b = rel(rnd, 9), C = ['Croissante', 'Décroissante', 'Constante', 'Croissante puis décroissante'], i = a > 0 ? 0 : a < 0 ? 1 : 2;
  return { q: `La fonction f(x) = ${aff(a, b)} est${NB}:`, a: [C[i], ...C.filter((_, k) => k !== i)], e: a ? `Le nombre devant x vaut ${nf(a)}${NB}: il est ${a > 0 ? 'positif, la droite monte' : 'négatif, la droite descend'}.` : `f(x) vaut toujours ${nf(b)}, quel que soit x${NB}: la droite est horizontale.` };
});

// ---------------------------------------------------------------- maths : puissances

G('carre', 'Carré d’un nombre', M, '4e', 'calcul', [15757, 15873, 15866, 15867], (rnd) => {
  const n = pris(rnd, [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20, 25, 30, 40]), r = n * n;
  return { q: pris(rnd, [`Quel est le carré de ${n}${NB}?`, `Combien font ${n} × ${n}${NB}?`, `Combien vaut ${n}²${NB}?`]), a: num(rnd, r, [2 * n, (n - 1) ** 2, (n + 1) ** 2, r + 10]), e: `${n}² = ${n} × ${n} = ${nf(r)}.` };
});
G('racine-carree', 'Racine carrée d’un carré parfait', M, '4e', 'calcul', [15758, 15759], (rnd) => {
  const n = pris(rnd, [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 20, 25, 30, 40, 50]), N = n * n;
  return { q: `Quelle est la racine carrée de ${nf(N)}${NB}?`, a: num(rnd, n, [N / 2, n + 1, n - 1, n + 2], nf, { entier: true }), e: `√${nf(N)} = ${n}, car ${n} × ${n} = ${nf(N)}.` };
});
G('puissance', 'Calculer une puissance', M, '4e', 'calcul', [1017, 1477, 15760, 15761, 15762, 15874], (rnd) => {
  const [b, n] = pris(rnd, [[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [2, 9], [2, 10], [3, 2], [3, 3], [3, 4], [4, 3], [5, 3], [6, 3], [10, 3], [10, 4], [20, 2], [1, 7], [4, 4], [5, 4]]), r = b ** n;
  return { q: pris(rnd, [`Combien vaut ${b}${sup(n)}${NB}?`, `Combien vaut ${b} puissance ${n}${NB}?`]), a: num(rnd, r, [b * n, b ** (n - 1), b ** (n + 1), n ** b, b + n], nf, { max: 1e6 }), e: `${b}${sup(n)} = ${Array(n).fill(b).join(' × ')} = ${nf(r)}.` };
});
G('puissance-relatif', 'Puissance d’un nombre négatif', M, '4e', 'calcul', [1012, 1013], (rnd) => {
  const [b, n] = pris(rnd, [[2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2], [5, 3], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [10, 3], [1, 5], [1, 6], [1, 8], [1, 9], [11, 2], [12, 2]]), r = (-b) ** n;
  return { q: `Combien vaut (−${b})${sup(n)}${NB}?`, a: num(rnd, r, [-r, -b * n, b * n], nf, { signe: true }), e: `${Array(n).fill(`(−${b})`).join(' × ')} = ${nf(r)}. Avec un nombre ${n % 2 ? 'impair' : 'pair'} de facteurs négatifs, le résultat est ${n % 2 ? 'négatif' : 'positif'}.` };
});
G('puissance-de-dix', 'Puissances de 10', M, '4e', 'calcul', [1018, 1061, 1062, 1476], (rnd) => {
  const n = jusqua(() => ent(rnd, -3, 7), (x) => x !== 0 && x !== 1), r = 10 ** n;
  return { q: `Combien vaut 10${sup(n)}${NB}?`, a: num(rnd, r, n > 0 ? [10 * n, r / 10, r * 10] : [-(10 ** -n), r * 10, 10 ** -n, -r], nf, { signe: true }), e: n > 0 ? `10${sup(n)}, c’est 1 suivi de ${n} zéros${NB}: ${nf(r)}.` : `10${sup(n)} = 1/10${sup(-n)} = 1/${nf(10 ** -n)} = ${nf(r)}. L’exposant négatif donne un nombre plus petit que 1, pas un nombre négatif.` };
});
G('regles-puissances', 'Produit et quotient de puissances', M, '4e', 'calcul', [1019, 1064], (rnd) => {
  const b = pris(rnd, [2, 3, 5, 7, 10]), t = ent(rnd, 0, 2), [m, n] = jusqua(() => [ent(rnd, 2, 9), ent(rnd, 2, 6)], ([x, y]) => (t === 1 ? x > y + 1 : t === 2 ? x < 6 && x + y !== x * y : x + y !== x * y));
  const P = (x) => `${b}${sup(x)}`, uniq = (bonne, f) => { const vus = new Set([bonne]); return [P(bonne), ...f.filter((x) => x > 1 && !vus.has(x) && vus.add(x)).slice(0, 3).map(P)]; };
  if (t === 0) return { q: `${P(m)} × ${P(n)} =${NB}?`, a: uniq(m + n, [m * n, m + n + 1, Math.abs(m - n), m + n - 1, m + n + 2]), e: `On ajoute les exposants${NB}: ${m} + ${n} = ${m + n}, donc ${P(m + n)}.` };
  if (t === 1) return { q: `${P(m)} ÷ ${P(n)} =${NB}?`, a: uniq(m - n, [m + n, m * n, m - n + 1, m - n + 2, m - n + 3]), e: `On soustrait les exposants${NB}: ${m} − ${n} = ${m - n}, donc ${P(m - n)}.` };
  return { q: `(${P(m)})${sup(n)} =${NB}?`, a: uniq(m * n, [m + n, m * n + n, m * n - m, m * n + 1, m * n + 2]), e: `On multiplie les exposants${NB}: ${m} × ${n} = ${m * n}, donc ${P(m * n)}.` };
});
G('somme-de-carres', 'Somme ou différence de carrés', M, '4e', 'calcul', [1550], (rnd) => {
  const [a, b] = jusqua(() => [ent(rnd, 2, 10), ent(rnd, 2, 9)], ([x, y]) => x > y), add = rnd() < 0.6, r = add ? a * a + b * b : a * a - b * b;
  return { q: `Combien vaut ${a}² ${add ? '+' : '−'} ${b}²${NB}?`, a: num(rnd, r, add ? [(a + b) ** 2, 2 * a + 2 * b, r + 2] : [(a - b) ** 2, 2 * a - 2 * b, a * a + b * b]), e: `Les carrés d’abord${NB}: ${a * a} ${add ? '+' : '−'} ${b * b} = ${r}.` };
});
G('ecriture-scientifique', 'Écriture scientifique', M, '4e', 'calcul', [1063, 1478, 1479], (rnd) => {
  const grand = rnd() < 0.65, n = grand ? ent(rnd, 2, 8) : -ent(rnd, 1, 3), m = grand && n > 2 && rnd() < 0.4 ? jusqua(() => ent(rnd, 101, 999), (x) => x % 10) / 100 : jusqua(() => ent(rnd, 11, 99), (x) => x % 10) / 10, N = arr(m * 10 ** n), S = (k) => `${nf(m)} × 10${sup(k)}`;
  return { q: `Quelle est l’écriture scientifique de ${nf(N)}${NB}?`, a: txt(S(n), melange(rnd, [S(n + 1 || 2), S(n - 1), S(-n)]).concat(S(n + 2 || 3))), e: `Pour passer de ${nf(m)} à ${nf(N)}, la virgule avance de ${pl(Math.abs(n), 'rang')} vers la ${grand ? 'droite' : 'gauche'}${NB}: ${S(n)}.` };
});

// ---------------------------------------------------------------- maths : données et hasard

G('moyenne', 'Moyenne d’une série', M, '5e', 'calcul', [1029, 1504, 1505, 15836], (rnd) => {
  const k = ent(rnd, 3, 5), v = jusqua(() => Array.from({ length: k }, () => ent(rnd, 4, 20)), (t) => t.reduce((a, b) => a + b, 0) % k === 0 && new Set(t).size === k), S = v.reduce((a, b) => a + b, 0), r = S / k, o = [...v].sort((a, b) => a - b);
  return { q: `Quelle est la moyenne de ${v.slice(0, -1).join(', ')} et ${v.at(-1)}${NB}?`, a: num(rnd, r, [k % 2 ? o[(k - 1) / 2] : (o[1] + o[2]) / 2, S, r + 1, r - 1, (o[0] + o.at(-1)) / 2]), e: `${v.join(' + ')} = ${S}, et ${S} ÷ ${k} = ${r}.` };
});
G('mediane', 'Médiane d’une série', M, '4e', 'calcul', [1056, 1506, 1507], (rnd) => {
  const k = pris(rnd, [4, 5, 5, 6, 7]), o = jusqua(() => [...new Set(Array.from({ length: k }, () => ent(rnd, 1, 25)))].sort((a, b) => a - b), (t) => t.length === k), v = rnd() < 0.5 ? o : melange(rnd, o);
  const h = Math.floor(k / 2), r = k % 2 ? o[h] : (o[h - 1] + o[h]) / 2, S = o.reduce((a, b) => a + b, 0);
  return { q: `Quelle est la médiane de la série ${v.join(`${NB}; `)}${NB}?`, a: num(rnd, r, [k % 2 ? v[h] : o[h], k % 2 ? o[h + 1] : o[h - 1], Math.round((S / k) * 10) / 10, o[k - 1] - o[0]]), e: `Dans l’ordre${NB}: ${o.join(`${NB}; `)}. ${k % 2 ? `La valeur du milieu est ${r}.` : `Il y a un nombre pair de valeurs${NB}: (${o[h - 1]} + ${o[h]}) ÷ 2 = ${nf(r)}.`}` };
});
G('etendue', 'Étendue d’une série', M, '4e', 'calcul', [1508], (rnd) => {
  const v = jusqua(() => Array.from({ length: 5 }, () => ent(rnd, 2, 40)), (t) => new Set(t).size === 5 && Math.max(...t) - Math.min(...t) > 5), a = Math.max(...v), b = Math.min(...v), r = a - b;
  return { q: `Quelle est l’étendue de la série ${v.join(`${NB}; `)}${NB}?`, a: num(rnd, r, [a, b, Math.abs(v[4] - v[0]), a + b]), e: `Plus grande valeur moins plus petite${NB}: ${a} − ${b} = ${r}.` };
}, [1057]);
G('valeur-frequente', 'Valeur la plus fréquente (mode)', M, null, 'calcul', [], (rnd) => {
  const [a, b, c, d] = melange(rnd, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 4), s = melange(rnd, [a, a, a, b, b, c, d]);
  return { q: `Quel est le mode (la valeur la plus fréquente) de la série ${s.join(`${NB}; `)}${NB}?`, a: [a, b, c, d].map(String), e: `${a} apparaît 3 fois, plus que toutes les autres valeurs.` };
}, [15837]);
const leC = (c) => (c === 'orange' ? 'l’orange' : `le ${c}`);
G('lire-tableau', 'Lire un tableau de résultats', M, '6e', 'calcul', [2214], (rnd) => {
  const n = melange(rnd, ['bleu', 'rouge', 'vert', 'jaune', 'violet', 'orange']).slice(0, 4), v = melange(rnd, Array.from({ length: 16 }, (_, i) => i + 3)).slice(0, 4), S = v.reduce((a, b) => a + b, 0);
  const t = `Couleurs préférées d’un groupe${NB}: ${n.map((c, i) => `${c} ${v[i]}`).join(', ')}.`, o = [0, 1, 2, 3].sort((i, j) => v[i] - v[j]), k = ent(rnd, 0, 2);
  if (k === 2) return { q: `${t} Combien d’élèves ont répondu${NB}?`, a: num(rnd, S, [S - Math.min(...v), S + 10, S - 1, S + 1]), e: `${v.join(' + ')} = ${S}.` };
  const r = k ? o[0] : o[3];
  return { q: `${t} Quelle couleur a été la ${k ? 'moins' : 'plus'} choisie${NB}?`, a: [r, ...o.filter((i) => i !== r)].map((i) => maj(leC(n[i]))), e: `Le plus ${k ? 'petit' : 'grand'} nombre est ${v[r]}${NB}: c’est ${leC(n[r])}.` };
});

G('probabilite-de', 'Probabilité avec un dé', M, '5e', 'calcul', [1058, 1510, 1511, 15840], (rnd) => {
  const N = pris(rnd, [6, 6, 6, 8, 10, 12, 20]), k = ent(rnd, 2, N - 1);
  const [ev, bon] = pris(rnd, [[`obtenir un ${k}`, 1], ['obtenir un nombre pair', N / 2], ['obtenir un nombre impair', N / 2], ['obtenir un multiple de 3', Math.floor(N / 3)], [`obtenir un nombre strictement plus petit que ${k}`, k - 1], [`obtenir un nombre strictement plus grand que ${k}`, N - k], [`obtenir un 1 ou un ${k}`, 2]]);
  const r = red([bon, N]);
  return { q: `On lance un dé équilibré à ${N} faces, numérotées de 1 à ${N}. Quelle est la probabilité d’${ev}${NB}?`, a: frac(r, [red([bon + 1, N]), bon > 1 ? [1, N] : [1, 2], bon > 1 ? red([bon - 1, N]) : [1, 3], red([N - bon, N]), [1, bon + 1]].filter((f) => f[0] < f[1])), e: `${bon > 1 ? `Il y a ${bon} faces favorables` : 'Il y a une seule face favorable'} sur ${N}${NB}: ${simpl([bon, N])}.` };
});
G('probabilite-urne', 'Probabilité avec une urne', M, '5e', 'calcul', [1059, 1553], (rnd) => {
  const [c, d] = melange(rnd, ['rouge', 'bleue', 'verte', 'jaune', 'noire']), [a, b] = jusqua(() => [ent(rnd, 1, 9), ent(rnd, 1, 9)], ([x, y]) => x !== y && pgcd(x, y) === 1), t = a + b;
  return { q: `Une urne contient ${pl(a, `boule ${c}`, `boules ${c}s`)} et ${pl(b, `boule ${d}`, `boules ${d}s`)}. Quelle est la probabilité de tirer une boule ${c}${NB}?`, a: frac([a, t], [[b, t], [a, b], [1, t], [1, 2], [a + 1, t]]), e: `${pl(a, `boule ${c}`, `boules ${c}s`)} sur ${a} + ${b} = ${t} boules${NB}: ${a}/${t}.` };
});
G('probabilite-contraire', 'Probabilité de l’événement contraire', M, '4e', 'calcul', [1060], (rnd) => {
  const p = jusqua(() => ent(rnd, 1, 19), (x) => x !== 10) / 20, r = arr(1 - p);
  return { q: `La probabilité qu’il pleuve demain est ${nf(p)}. Quelle est la probabilité qu’il ne pleuve pas${NB}?`, a: num(rnd, r, [p, 1 + p, r + 0.1, r - 0.1, 0.5], nf, { max: 1.95 }), e: `La somme des deux probabilités vaut 1${NB}: 1 − ${nf(p)} = ${nf(r)}.` };
});
G('probabilite-cartes', 'Probabilité avec un jeu de cartes', M, '4e', 'calcul', [1512], (rnd) => {
  const N = pris(rnd, [52, 32]), k = N / 4;
  const [ev, bon] = pris(rnd, [['un cœur', k], ['un pique', k], ['une carte rouge', 2 * k], ['un roi', 4], ['un as', 4], ['le roi de cœur', 1], ['un as noir', 2], ['une figure (valet, dame ou roi)', 12], ['une dame rouge', 2], ['un trèfle ou un carreau', 2 * k]]);
  return { q: `On tire une carte au hasard dans un jeu de ${N} cartes. Quelle est la probabilité de tirer ${ev}${NB}?`, a: frac(red([bon, N]), melange(rnd, [[1, N], [1, 4], [1, 2], red([4, N]), red([bon + 1, N]), [1, 3]])), e: `${bon > 1 ? `${bon} cartes conviennent` : 'Une seule carte convient'} sur ${N}${NB}: ${simpl([bon, N])}.` };
});
G('probabilite-pieces', 'Lancer plusieurs pièces', ['maths_logique', 'hardcore'], null, 'calcul', [15839, 2103], (rnd) => {
  const n = ent(rnd, 1, 4), k = ent(rnd, 0, n), F = (x) => (x < 2 ? 1 : x * F(x - 1)), c = F(n) / F(k) / F(n - k), T = 2 ** n;
  if (n === 1) return { q: `On lance une pièce équilibrée. Quelle est la probabilité d’obtenir ${k ? 'pile' : 'face'}${NB}?`, a: frac([1, 2], melange(rnd, [[1, 3], [1, 4], [1, 6], [1, 1]])), e: 'Deux résultats possibles, aussi probables l’un que l’autre : 1/2.'.replace(' :', `${NB}:`) };
  return { q: `On lance ${n} pièces équilibrées. Quelle est la probabilité ${k === 0 ? 'de n’obtenir aucun pile' : k === n ? 'de n’obtenir que des piles' : `d’obtenir exactement ${k} pile${k > 1 ? 's' : ''}`}${NB}?`, a: frac(red([c, T]), [red([k || 1, n]), [1, n + 1], [1, T], [1, 2], red([c + 1, T])].filter((f) => f[0] < f[1])), e: `Il y a ${T} résultats possibles${NB}; ${c > 1 ? `${c} conviennent` : 'un seul convient'}${NB}: ${simpl([c, T])}.` };
});

// ---------------------------------------------------------------- maths : géométrie et mesures

const cm = u('cm'), cm2 = u('cm²'), cm3 = u('cm³');
const Lx = (rnd, a = 3, b = 15) => jusqua(() => [ent(rnd, a, b), ent(rnd, 2, 9)], ([L, l]) => L > l);
G('rayon-diametre', 'Rayon et diamètre', M, '6e', 'calcul', [2208, 15769], (rnd) => {
  const r = rnd() < 0.7 ? ent(rnd, 2, 25) : ent(rnd, 5, 49) / 2, d = 2 * r;
  return rnd() < 0.5 ? { q: `Le diamètre d’un cercle mesure ${cm(d)}. Combien mesure son rayon${NB}?`, a: num(rnd, r, [2 * d, d, r + 1, r - 1], cm), e: `Le rayon est la moitié du diamètre${NB}: ${nf(d)} ÷ 2 = ${nf(r)}${NB}cm.` } : { q: `Le rayon d’un cercle mesure ${cm(r)}. Combien mesure son diamètre${NB}?`, a: num(rnd, d, [r / 2, r, d + 2, 3 * r], cm), e: `Le diamètre est le double du rayon${NB}: 2 × ${nf(r)} = ${nf(d)}${NB}cm.` };
});
G('nature-angle', 'Nature d’un angle', M, '6e', 'calcul', [2211, 2212, 15819, 15820], (rnd) => {
  const x = rnd(), m = x < 0.06 ? 90 : x < 0.12 ? 180 : x < 0.56 ? ent(rnd, 5, 89) : ent(rnd, 91, 178), T = ['Aigu', 'Droit', 'Obtus', 'Plat'], i = m < 90 ? 0 : m === 90 ? 1 : m < 180 ? 2 : 3;
  return { q: `Un angle de ${m}° est un angle${NB}:`, a: [T[i], ...T.filter((_, k) => k !== i)], e: [`${m}° est plus petit que 90°${NB}: l’angle est aigu.`, 'Un angle droit mesure exactement 90°.', `${m}° est compris entre 90° et 180°${NB}: l’angle est obtus.`, 'Un angle plat mesure exactement 180°.'][i] };
}, [15773, 15821, 2206]);
G('perimetre', 'Périmètre d’un rectangle ou d’un carré', M, '6e', 'calcul', [1834, 1897, 1521], (rnd) => {
  if (rnd() < 0.35) { const c = ent(rnd, 3, 25); return { q: `Quel est le périmètre d’un carré de côté ${cm(c)}${NB}?`, a: num(rnd, 4 * c, [c * c, 2 * c, 3 * c], cm), e: `4 côtés égaux${NB}: 4 × ${c} = ${4 * c}${NB}cm.` }; }
  const [L, l] = Lx(rnd);
  return { q: `Quel est le périmètre d’un rectangle de ${cm(L)} sur ${cm(l)}${NB}?`, a: num(rnd, 2 * (L + l), [L * l, L + l, 2 * L + l], cm), e: `2 × (${L} + ${l}) = 2 × ${L + l} = ${2 * (L + l)}${NB}cm.` };
}, [15771]);
G('aire-rectangle', 'Aire d’un rectangle ou d’un carré', M, '6e', 'calcul', [1898, 1520, 2215], (rnd) => {
  if (rnd() < 0.35) { const c = ent(rnd, 3, 15); return { q: `Quelle est l’aire d’un carré de côté ${cm(c)}${NB}?`, a: num(rnd, c * c, [4 * c, 2 * c, c * c + c], cm2), e: `côté × côté = ${c} × ${c} = ${c * c}${NB}cm².` }; }
  const [L, l] = Lx(rnd);
  return { q: `Quelle est l’aire d’un rectangle de longueur ${cm(L)} et de largeur ${cm(l)}${NB}?`, a: num(rnd, L * l, [2 * (L + l), L + l, 2 * L * l], cm2), e: `longueur × largeur = ${L} × ${l} = ${L * l}${NB}cm².` };
}, [15770]);
G('aire-triangle', 'Aire d’un triangle', M, '5e', 'calcul', [1522], (rnd) => {
  const [b, h] = jusqua(() => [ent(rnd, 3, 14), ent(rnd, 2, 12)], ([x, y]) => (x * y) % 2 === 0), r = (b * h) / 2;
  return { q: `Quelle est l’aire d’un triangle de base ${cm(b)} et de hauteur ${cm(h)}${NB}?`, a: num(rnd, r, [b * h, b + h, 2 * b * h, r + b], cm2), e: `(base × hauteur) ÷ 2 = ${b} × ${h} ÷ 2 = ${b * h} ÷ 2 = ${r}${NB}cm².` };
}, [15825]);
G('aire-disque', 'Aire d’un disque', M, '5e', 'calcul', [1523], (rnd) => {
  const r = ent(rnd, 3, 20), f = (x) => `${nf(x)}π${NB}cm²`;
  return { q: `Quelle est l’aire d’un disque de rayon ${cm(r)}${NB}?`, a: num(rnd, r * r, [2 * r, r, 4 * r * r], f), e: `π × rayon² = π × ${r}² = ${r * r}π${NB}cm².` };
}, [15824]);
G('perimetre-cercle', 'Périmètre d’un cercle', M, '6e', 'calcul', [1524], (rnd) => {
  const r = ent(rnd, 3, 15), d = rnd() < 0.35, f = (x) => `${nf(x)}π${NB}cm`;
  return { q: `Quel est le périmètre d’un cercle de ${d ? 'diamètre' : 'rayon'} ${cm(d ? 2 * r : r)}${NB}?`, a: num(rnd, 2 * r, [r * r, d ? 4 * r : r, 3 * r], f), e: d ? `π × diamètre = ${2 * r}π${NB}cm.` : `2 × π × rayon = 2 × π × ${r} = ${2 * r}π${NB}cm.` };
}, [15823]);
G('volume-pave', 'Volume d’un cube ou d’un pavé droit', M, '6e', 'calcul', [1525, 1526], (rnd) => {
  if (rnd() < 0.35) { const c = pris(rnd, [2, 3, 4, 5, 6, 10, 20]); return { q: `Quel est le volume d’un cube d’arête ${cm(c)}${NB}?`, a: num(rnd, c ** 3, [6 * c * c, c * c, 3 * c, 12 * c], cm3), e: `${c} × ${c} × ${c} = ${nf(c ** 3)}${NB}cm³.` }; }
  const [a, b, c] = [ent(rnd, 2, 5), ent(rnd, 2, 6), ent(rnd, 2, 10)], v = a * b * c;
  return { q: `Quel est le volume d’un pavé droit de ${a}${NB}cm sur ${b}${NB}cm sur ${c}${NB}cm${NB}?`, a: num(rnd, v, [a + b + c, 2 * (a * b + b * c + a * c), 2 * v, a * b + c], cm3), e: `${a} × ${b} × ${c} = ${a * b} × ${c} = ${v}${NB}cm³.` };
});

const TRIPLETS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [18, 24, 30], [30, 40, 50], [16, 30, 34], [9, 40, 41], [12, 35, 37]];
G('pythagore-hypotenuse', 'Pythagore : calculer l’hypoténuse', M, '4e', 'calcul', [1025, 1046, 1534, 1535, 15776], (rnd) => {
  const [a, b, c] = pris(rnd, TRIPLETS), [x, y] = melange(rnd, [a, b]);
  return { q: `Dans un triangle rectangle, les côtés de l’angle droit mesurent ${cm(x)} et ${cm(y)}. Combien mesure l’hypoténuse${NB}?`, a: num(rnd, c, [a + b, c + 2, b + 1 === c ? c + 1 : b + 1, c - 1], cm), e: `${x}² + ${y}² = ${x * x} + ${y * y} = ${nf(c * c)}, et √${nf(c * c)} = ${c}.` };
});
G('pythagore-cote', 'Pythagore : calculer un côté de l’angle droit', M, '4e', 'calcul', [1536], (rnd) => {
  const [a, b, c] = pris(rnd, TRIPLETS), [x, y] = melange(rnd, [a, b]);
  return { q: `Un triangle rectangle a une hypoténuse de ${cm(c)} et un côté de ${cm(x)}. Combien mesure l’autre côté${NB}?`, a: num(rnd, y, [c - x, c + x, y + 1, y - 1], cm), e: `${c}² − ${x}² = ${nf(c * c)} − ${nf(x * x)} = ${nf(y * y)}, et √${nf(y * y)} = ${y}.` };
});
G('pythagore-reciproque', 'Reconnaître un triangle rectangle', M, '4e', 'calcul', [1537], (rnd) => {
  const t = pris(rnd, TRIPLETS.slice(0, 10)), d = (v) => `${v[0]}${NB}cm, ${v[1]}${NB}cm et ${v[2]}${NB}cm`;
  const f = melange(rnd, [[t[0], t[1], t[2] - 1], [t[0], t[1], t[2] + 1], [t[0] + 1, t[1], t[2]], [t[0], t[1] - 1, t[2]], [t[0] + 1, t[1], t[2] + 1]]).filter((v) => v[0] ** 2 + v[1] ** 2 !== v[2] ** 2 && v[0] <= v[1] && v[1] < v[2] && v[0] + v[1] > v[2]);
  return { q: `Lequel de ces triangles est rectangle${NB}?`, a: txt(d(t), f.map(d)), e: `${t[0]}² + ${t[1]}² = ${t[0] ** 2} + ${t[1] ** 2} = ${t[2] ** 2} = ${t[2]}². L’égalité est fausse pour les trois autres.` };
}, [1047]);
G('thales', 'Théorème de Thalès', M, '4e', 'calcul', [1027], (rnd) => {
  const [m, n, k] = jusqua(() => [ent(rnd, 2, 7), ent(rnd, 2, 9), ent(rnd, 2, 5)], ([x, y]) => x !== y), par2 = rnd() < 0.6;
  const [s, g] = par2 ? ['AN', 'AC'] : ['MN', 'BC'];
  return { q: `Dans le triangle ABC, M est sur [AB], N est sur [AC] et (MN) est parallèle à (BC). AM = ${cm(m)}, AB = ${cm(k * m)}, ${s} = ${cm(n)}. Combien mesure ${g}${NB}?`, a: num(rnd, k * n, [n + (k * m - m), k * n + k, k * n - n, k * m], cm), e: `AB est ${k} fois plus grand que AM (${k * m} ÷ ${m} = ${k}), donc ${g} = ${k} × ${n} = ${k * n}${NB}cm.` };
});
G('trigonometrie-rapport', 'Calculer un cosinus, un sinus, une tangente', M, '3e', 'calcul', [1028, 1053], (rnd) => {
  const [a, o, h] = (() => { const [x, y, z] = pris(rnd, [[3, 4, 5], [6, 8, 10], [12, 16, 20], [15, 20, 25], [30, 40, 50], [7, 24, 25], [14, 48, 50]]); return rnd() < 0.5 ? [x, y, z] : [y, x, z]; })();
  const l = pris(rnd, ['cos', 'cos', 'sin', ...(Number.isInteger((o / a) * 100) ? ['tan'] : [])]), [x, y, nx, ny] = l === 'cos' ? [a, h, 'adjacent', 'hypoténuse'] : l === 'sin' ? [o, h, 'opposé', 'hypoténuse'] : [o, a, 'opposé', 'adjacent'], r = x / y;
  const f = [a / h, o / h, o / a, a / o, y / x, r + 0.1, r - 0.1].map((v) => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? v : NaN));
  return { q: `Triangle rectangle, angle Â${NB}: côté adjacent ${cm(a)}, côté opposé ${cm(o)}, hypoténuse ${cm(h)}. Combien vaut ${l}(Â)${NB}?`, a: num(rnd, r, f), e: `${l} = ${nx} ÷ ${ny} = ${x} ÷ ${y} = ${nf(r)}.` };
}, [1050, 1051, 1052, 1538, 1539, 1540]);
const TRIGO = { cos: { 0: '1', 30: '√3/2', 45: '√2/2', 60: '1/2', 90: '0' }, sin: { 0: '0', 30: '1/2', 45: '√2/2', 60: '√3/2', 90: '1' }, tan: { 0: '0', 30: '√3/3', 45: '1', 60: '√3' } };
G('trigonometrie-usuelle', 'Valeurs trigonométriques à connaître', ['hardcore', 'maths'], null, 'table', [1867, 2096, 2097, 2100, 2112, 1054], (rnd) => {
  const l = pris(rnd, ['cos', 'sin', 'tan']), T = TRIGO[l], a = pris(rnd, Object.keys(T)), v = T[a];
  if (rnd() < 0.65) return { q: `Que vaut ${l}(${a}°)${NB}?`, a: txt(v, melange(rnd, ['0', '1/2', '√2/2', '√3/2', '1', ...(l === 'tan' ? ['√3', '√3/3'] : [])])), e: `Valeur à connaître${NB}: ${l}(${a}°) = ${v}. Suite complète${NB}: ${Object.entries(T).map(([k, x]) => `${l} ${k}° = ${x}`).join(', ')}.` };
  return { q: `x est un angle compris entre 0° et 90°, et ${l}(x) = ${v}. Combien vaut x${NB}?`, a: txt(`${a}°`, melange(rnd, ['0°', '30°', '45°', '60°', '90°'])), e: `${l}(${a}°) = ${v}. Suite complète${NB}: ${Object.entries(T).map(([k, x]) => `${l} ${k}° = ${x}`).join(', ')}.` };
});
G('angle-triangle', 'Troisième angle d’un triangle', M, '5e', 'calcul', [1543], (rnd) => {
  const t = ent(rnd, 0, 2), deg = (x) => `${nf(x)}°`;
  if (t === 1) { const s = 2 * ent(rnd, 10, 75), r = (180 - s) / 2; return { q: `Un triangle isocèle a un angle au sommet principal de ${s}°. Combien mesure chacun des deux autres angles${NB}?`, a: num(rnd, r, [180 - s, s, r + 10, r - 10], deg), e: `Les trois angles font 180°${NB}: (180 − ${s}) ÷ 2 = ${180 - s} ÷ 2 = ${r}°.` }; }
  if (t === 2) { const a = jusqua(() => ent(rnd, 12, 78), (x) => x !== 45), r = 90 - a; return { q: `Dans un triangle rectangle, un angle aigu mesure ${a}°. Combien mesure l’autre angle aigu${NB}?`, a: num(rnd, r, [180 - a, r + 10, a, r - 10], deg), e: `90 + ${a} = ${90 + a}, puis 180 − ${90 + a} = ${r}°.` }; }
  const [a, b] = jusqua(() => [5 * ent(rnd, 4, 22), 5 * ent(rnd, 4, 22)], ([x, y]) => x + y < 160 && x !== y), r = 180 - a - b;
  return { q: `Dans un triangle, deux angles mesurent ${a}° et ${b}°. Combien mesure le troisième${NB}?`, a: num(rnd, r, [a + b, 360 - a - b, r + 10, r - 10], deg), e: `La somme des angles vaut 180°${NB}: 180 − ${a} − ${b} = ${r}°.` };
});

const POLY = [['triangle', 3], ['quadrilatère', 4], ['pentagone', 5], ['hexagone', 6], ['heptagone', 7], ['octogone', 8], ['ennéagone', 9], ['décagone', 10], ['hendécagone', 11], ['dodécagone', 12]];
const de = (n) => (/^[aeiouyhéèêâîœ]/i.test(n) ? `d’${n}` : `de ${n}`);
G('polygone-cotes', 'Nom et nombre de côtés des polygones', M, null, 'table', [1904, 15747, 15748, 15826, 15827, 15828], (rnd) => {
  const [n, k] = pris(rnd, POLY), f = melange(rnd, POLY.filter((p) => p[1] !== k && Math.abs(p[1] - k) <= 3)), e = `Un ${n} a ${k} côtés.`;
  return rnd() < 0.5 ? { q: `Combien de côtés possède un ${n}${NB}?`, a: txt(String(k), f.map((p) => String(p[1]))), e } : { q: `Comment s’appelle un polygone à ${k} côtés${NB}?`, a: txt(`Un ${n}`, f.map((p) => `Un ${p[0]}`)), e };
});
G('somme-angles-polygone', 'Somme des angles d’un polygone', M, null, 'calcul', [1542, 1907, 15772, 15774, 15796], (rnd) => {
  const deg = (x) => `${nf(x)}°`;
  if (rnd() < 0.5) { const [n, k] = pris(rnd, POLY.slice(0, 8)), r = (k - 2) * 180; return { q: `Combien mesure la somme des angles d’un ${n}${k > 3 ? ' (convexe)' : ''}${NB}?`, a: num(rnd, r, [k * 180, 360, r + 180, r - 180, 90], deg), e: k === 3 ? 'La somme des trois angles d’un triangle vaut toujours 180°.' : `On le découpe en ${k} − 2 = ${k - 2} triangles${NB}: ${k - 2} × 180 = ${nf(r)}°.` }; }
  const [n, k, S] = pris(rnd, [['triangle équilatéral', 3], ['carré', 4], ['pentagone régulier', 5], ['hexagone régulier', 6], ['octogone régulier', 8], ['ennéagone régulier', 9], ['décagone régulier', 10], ['dodécagone régulier', 12]].map((p) => [...p, (p[1] - 2) * 180])), r = S / k;
  return { q: `Combien mesure chaque angle d’un ${n}${NB}?`, a: num(rnd, r, [360 / k, r + 15, r - 15, r + 30, 180 / k], deg), e: `La somme des ${k} angles vaut ${nf(S)}°, donc chacun mesure ${nf(S)} ÷ ${k} = ${nf(r)}°.` };
});
G('diagonales-polygone', 'Nombre de diagonales d’un polygone', ['hardcore', 'maths_logique'], null, 'calcul', [2113], (rnd) => {
  const [n, k] = pris(rnd, POLY.slice(1)), r = (k * (k - 3)) / 2;
  return { q: `Combien de diagonales possède un ${n} convexe${NB}?`, a: num(rnd, r, [k, k * (k - 3), (k * (k - 1)) / 2, r + k]), e: `Chaque sommet est relié à ${k} − 3 = ${pl(k - 3, 'autre')} par une diagonale${NB}: ${k} × ${k - 3} ÷ 2 = ${r}.` };
});
const BASES = [['triangulaire', 3], ['carrée', 4], ['pentagonale', 5], ['hexagonale', 6], ['octogonale', 8]];
G('solides', 'Faces, arêtes et sommets d’un solide', M, null, 'calcul', [1546, 1547, 15791, 15792, 15793], (rnd) => {
  const [adj, n] = pris(rnd, BASES), t = rnd() < 0.3 ? 'cube' : rnd() < 0.5 ? 'pyramide' : 'prisme';
  const [nom, F, A, S] = t === 'cube' ? ['un cube', 6, 12, 8] : t === 'pyramide' ? [`une pyramide à base ${adj}`, n + 1, 2 * n, n + 1] : [`un prisme droit à base ${adj}`, n + 2, 3 * n, 2 * n];
  const [quoi, r] = pris(rnd, [['de faces', F], ['d’arêtes', A], ['de sommets', S]]);
  return { q: `Combien ${quoi} possède ${nom}${NB}?`, a: num(rnd, r, melange(rnd, [F, A, S, r + 2, r - 1, r + 1])), e: `${maj(nom)} a ${F} faces, ${A} arêtes et ${S} sommets.` };
});
G('agrandissement', 'Agrandir une figure : longueurs, aires, volumes', M, '3e', 'calcul', [1530, 1531, 1545], (rnd) => {
  const k = pris(rnd, [2, 3, 4, 5, 6, 10]), [quoi, p] = pris(rnd, [['ses longueurs sont-elles multipliées', 1], ['son aire est-elle multipliée', 2], ['son aire est-elle multipliée', 2], ['son volume est-il multiplié', 3], ['son volume est-il multiplié', 3]]), r = k ** p;
  return { q: `On agrandit ${p === 3 ? 'un solide' : 'une figure'} avec un rapport ${k}. Par combien ${quoi}${NB}?`, a: num(rnd, r, [k, k ** 2, k ** 3, 2 * k, 3 * k].filter((x) => x !== r)), e: p === 1 ? `Dans un agrandissement de rapport ${k}, toutes les longueurs sont multipliées par ${k}.` : `Pour ${p === 2 ? 'une aire' : 'un volume'}, on multiplie par ${k}${sup(p)} = ${nf(r)}.` };
});
G('script-polygone', 'Tracer un polygone avec un script', ['maths', 'informatique_numerique'], '4e', 'calcul', [1556, 1559], (rnd) => {
  const [n, k] = pris(rnd, [['triangle équilatéral', 3], ['carré', 4], ['pentagone régulier', 5], ['hexagone régulier', 6], ['octogone régulier', 8], ['ennéagone régulier', 9], ['décagone régulier', 10], ['dodécagone régulier', 12]]), a = 360 / k, L = 10 * ent(rnd, 3, 12);
  if (rnd() < 0.5) return { q: `Quelle figure trace ce script${NB}: ${cit(`répéter ${k} fois [avancer de ${L}${NB}; tourner de ${a}°]`)}${NB}?`, a: txt(`Un ${n}`, melange(rnd, ['Un triangle équilatéral', 'Un carré', 'Un pentagone régulier', 'Un hexagone régulier', 'Un octogone régulier', 'Un cercle parfait'])), e: `${k} côtés de même longueur et ${k} × ${a}° = 360°${NB}: la figure se referme, c’est un ${n}.` };
  return { q: `Pour tracer un ${n}, on écrit ${cit(`répéter ${k} fois [avancer de ${L}${NB}; tourner de …]`)}. De combien faut-il tourner${NB}?`, a: num(rnd, a, [180 - a, 180 / k, 180, 90, 2 * a], (x) => `${nf(x)}°`), e: `Le lutin fait un tour complet en ${k} fois${NB}: 360 ÷ ${k} = ${a}°.` };
});
G('nombre-de-cases', 'Nombre de cases d’une grille', ['jeux_de_societe', 'maths_logique'], null, 'calcul', [14721, 14731, 14859, 14908], (rnd) => {
  const [q, n] = pris(rnd, [['un échiquier (8 cases de côté)', 8], ['un damier de jeu de dames international (10 cases de côté)', 10], ['une grille de sudoku (9 cases de côté)', 9], ['une grille de morpion (3 cases de côté)', 3], ...[4, 5, 6, 7, 11, 12, 15, 19, 20].map((k) => [`un plateau carré de ${k} cases de côté`, k])]), r = n * n;
  return { q: `Combien de cases compte ${q} en tout${NB}?`, a: num(rnd, r, [4 * n, (n - 1) ** 2, (n + 1) ** 2, 2 * n]), e: `${n} rangées de ${n} cases${NB}: ${n} × ${n} = ${r}.` };
}, [14849, 14803, 1861]);
G('de-faces-opposees', 'Faces opposées d’un dé', ['jeux_de_societe'], null, 'calcul', [14726], (rnd) => {
  const a = ent(rnd, 1, 6), b = ent(rnd, 1, 6);
  if (rnd() < 0.35) return { q: `Un dé classique montre ${a} sur le dessus. Quel nombre se trouve sur la face du dessous${NB}?`, a: num(rnd, 7 - a, [a, a % 6 + 1, 6 - a, 8 - a], nf, { max: 6 }), e: `Deux faces opposées font toujours 7${NB}: 7 − ${a} = ${7 - a}.` };
  return { q: `Deux dés classiques montrent ${a} et ${b} sur le dessus. Combien font les deux faces du dessous additionnées${NB}?`, a: num(rnd, 14 - a - b, [a + b, 12 - a - b, 7, 13 - a - b, 15 - a - b]), e: `Deux faces opposées font toujours 7${NB}: (7 − ${a}) + (7 − ${b}) = ${7 - a} + ${7 - b} = ${14 - a - b}.` };
});

// ---------------------------------------------------------------- niveau lycée (thème « hardcore »)

G('somme-entiers', 'Somme des premiers entiers', ['hardcore'], null, 'calcul', [], (rnd) => {
  const n = pris(rnd, [6, 7, 8, 9, 10, 11, 12, 15, 20, 30, 40, 50, 60, 80, 100]), r = (n * (n + 1)) / 2;
  return { q: `Que vaut la somme 1 + 2 + 3 + … + ${n}${NB}?`, a: num(rnd, r, [(n * n) / 2, (n * (n - 1)) / 2, n * (n + 1), r + n], nf, { entier: true }), e: `n(n + 1)/2 = ${n} × ${n + 1} ÷ 2 = ${nf(r)}.` };
}, [2104]);
G('discriminant', 'Discriminant d’un trinôme', ['hardcore'], null, 'calcul', [2109], (rnd) => {
  const a = pris(rnd, [1, 1, 1, 2, 3]), b = rel(rnd, 9), c = rel(rnd, 9), D = b * b - 4 * a * c;
  return { q: `Quel est le discriminant de ${mono(a)}²${plus(b, 'x')}${plus(c)}${NB}?`, a: num(rnd, D, [b * b + 4 * a * c, b * b, b * b - a * c, b - 4 * a * c], nf, { signe: true }), e: `b² − 4ac = ${par(b)}² − 4 × ${a} × ${par(c)} = ${b * b} ${a * c > 0 ? '−' : '+'} ${Math.abs(4 * a * c)} = ${nf(D)}.` };
});
G('equation-puissance', 'Trouver un exposant', ['hardcore'], null, 'calcul', [2107, 2115, 2102, 2106], (rnd) => {
  const t = ent(rnd, 0, 3), n = ent(rnd, 2, 7);
  if (t === 0) { const b = pris(rnd, [2, 3, 5, 10]), k = b === 2 ? ent(rnd, 3, 10) : ent(rnd, 2, 4); return { q: `Quelle est la solution de ${b}ˣ = ${nf(b ** k)}${NB}?`, a: num(rnd, k, [b ** (k - 1), k + 1, k - 1]), e: `${Array(k).fill(b).join(' × ')} = ${nf(b ** k)}, donc x = ${k}.` }; }
  if (t === 1) { const k = jusqua(() => ent(rnd, -3, 7), (x) => x !== 0 && x !== 1); return { q: `Que vaut log₁₀(${nf(10 ** k)})${NB}?`, a: num(rnd, k, [k + 1, k - 1, -k], nf, { signe: true }), e: `${nf(10 ** k)} = 10${sup(k)}, donc log₁₀(${nf(10 ** k)}) = ${nf(k)}.` }; }
  if (t === 2) return { q: `Que vaut ln(e${sup(n)})${NB}?`, a: [String(n), `e${sup(n)}`, `1/${n}`, `${n}e`], e: `ln et l’exponentielle sont inverses l’une de l’autre${NB}: ln(e${sup(n)}) = ${n}.` };
  return { q: `Que vaut e^(ln ${n})${NB}?`, a: [String(n), `ln ${n}`, `e${sup(n)}`, `1/${n}`], e: `ln et l’exponentielle sont inverses l’une de l’autre${NB}: e^(ln ${n}) = ${n}.` };
});
G('nombres-complexes', 'Module et partie réelle d’un complexe', ['hardcore'], null, 'calcul', [2116, 2117], (rnd) => {
  if (rnd() < 0.4) { const [x, y, h] = pris(rnd, TRIPLETS.slice(0, 10)), [a, b] = rnd() < 0.5 ? [x, y] : [y, -x], A = Math.abs(a), B = Math.abs(b); return { q: `Quel est le module du nombre complexe ${nf(a)}${plus(b)}i${NB}?`, a: num(rnd, h, [A + B, h * h, Math.abs(A - B)]), e: `√(${A}² + ${B}²) = √${nf(h * h)} = ${h}.` }; }
  const [a, b, c, d] = jusqua(() => [ent(rnd, 1, 6), rel(rnd, 5), ent(rnd, 1, 6), rel(rnd, 5)], ([w, x, y, z]) => w * y - x * z !== 0), r = a * c - b * d;
  return { q: `Quelle est la partie réelle de (${a}${plus(b, 'i')})(${c}${plus(d, 'i')})${NB}?`, a: num(rnd, r, [a * c, a * c + b * d, a * d + b * c], nf, { signe: true }), e: `i² = −1, donc la partie réelle est ${a} × ${c} − ${par(b)} × ${par(d)} = ${a * c} ${b * d > 0 ? '−' : '+'} ${Math.abs(b * d)} = ${nf(r)}.` };
});
G('derivee-composee', 'Dériver e^(ax), cos(ax), sin(ax)', ['hardcore'], null, 'calcul', [2111, 2118], (rnd) => {
  const a = ent(rnd, 2, 9), t = ent(rnd, 0, 2);
  if (t === 0) return { q: `Quelle est la dérivée de e^(${a}x)${NB}?`, a: [`${a}e^(${a}x)`, `e^(${a}x)`, `${a}x·e^(${a}x)`, `e^(${a}x)/${a}`], e: `La dérivée de e^(ax) est a·e^(ax), ici avec a = ${a}.` };
  if (t === 1) return { q: `Quelle est la dérivée de cos(${a}x)${NB}?`, a: [`−${a}sin(${a}x)`, `${a}sin(${a}x)`, `−sin(${a}x)`, `−${a}cos(${a}x)`], e: `La dérivée de cos(ax) est −a·sin(ax), ici avec a = ${a}.` };
  return { q: `Quelle est la dérivée de sin(${a}x)${NB}?`, a: [`${a}cos(${a}x)`, `−${a}cos(${a}x)`, `cos(${a}x)`, `${a}sin(${a}x)`], e: `La dérivée de sin(ax) est a·cos(ax), ici avec a = ${a}.` };
});
G('derivee-polynome', 'Dériver un polynôme', ['hardcore'], null, 'calcul', [], (rnd) => {
  const a = ent(rnd, 2, 9), n = ent(rnd, 2, 5), b = rel(rnd, 9), c = ent(rnd, 1, 9), P = (k, m) => `${nf(k)}x${m > 1 ? sup(m) : ''}`;
  return { q: `Quelle est la dérivée de ${P(a, n)}${plus(b, 'x')} + ${c}${NB}?`, a: txt(`${P(a * n, n - 1)}${plus(b)}`, [`${P(a * n, n - 1)}${plus(b)} + ${c}`, `${P(a, n - 1)}${plus(b)}`, `${P(a * n, n)}${plus(b)}`]), e: `La dérivée de ${P(a, n)} est ${n} × ${P(a, n - 1)} = ${P(a * n, n - 1)}, celle de ${mono(b)} est ${nf(b)}, celle de ${c} est 0.` };
}, [2094, 2105]);

// ---------------------------------------------------------------- physique et chimie

const PH = ['physique', 'svt']; // les questions de physique du brevet sont rangées dans « svt »
const MOBILES = [['Un cycliste roule', 12, 30, 2], ['Une voiture roule', 50, 130, 10], ['Un train roule', 100, 320, 20], ['Un marcheur avance', 3, 6, 1], ['Un bateau navigue', 15, 40, 5]];
const mobile = (rnd) => { const [s, a, b, p] = pris(rnd, MOBILES); return [s, a + p * ent(rnd, 0, Math.floor((b - a) / p))]; };
const heures = (t) => `${nf(t)}${NB}h`;
G('vitesse-distance', 'Distance parcourue', ['maths', ...PH], '5e', 'calcul', [1023], (rnd) => {
  const [s, v] = mobile(rnd), t = pris(rnd, [0.5, 1.5, 2, 2.5, 3, 4, 5]), r = v * t;
  return { q: `${s} à ${v}${NB}km/h pendant ${heures(t)}. Quelle distance parcourt-${s.startsWith('Une') ? 'elle' : 'il'}${NB}?`, a: num(rnd, r, [v + t, v / t, v * (t + 1), r + 10], u('km')), e: `distance = vitesse × durée = ${v} × ${nf(t)} = ${nf(r)}${NB}km.` };
});
G('vitesse-moyenne', 'Vitesse moyenne', ['maths', ...PH], '5e', 'calcul', [1529, 1760, 1554], (rnd) => {
  if (rnd() < 0.3) { const v = ent(rnd, 2, 7), t = pris(rnd, [10, 20, 25, 30, 50, 60, 100]); return { q: `Un coureur parcourt ${nf(v * t)}${NB}m en ${t}${NB}s. Quelle est sa vitesse moyenne${NB}?`, a: num(rnd, v, [v * 10, v * t - t, v * t * t, 1 / v, v + 1], u('m/s')), e: `vitesse = distance ÷ durée = ${nf(v * t)} ÷ ${t} = ${v}${NB}m/s.` }; }
  const [s, v] = mobile(rnd), t = pris(rnd, [0.5, 1.5, 2, 2.5, 3, 4]), d = v * t;
  return { q: `${s.replace(/ (roule|avance|navigue)$/, '')} parcourt ${nf(d)}${NB}km en ${heures(t)}. Quelle est sa vitesse moyenne${NB}?`, a: num(rnd, v, [d * t, d, d - t, v + 10], u('km/h')), e: `vitesse = distance ÷ durée = ${nf(d)} ÷ ${nf(t)} = ${v}${NB}km/h.` };
});
G('vitesse-duree', 'Durée d’un trajet', ['maths', ...PH], '4e', 'calcul', [], (rnd) => {
  const [s, v] = mobile(rnd), t = pris(rnd, [0.5, 1.5, 2, 2.5, 3, 4, 5]), d = v * t;
  return { q: `${s} à ${v}${NB}km/h. Combien de temps faut-il pour parcourir ${nf(d)}${NB}km${NB}?`, a: num(rnd, t, [t + 1, 2 * t, t + 0.5, d - v], heures), e: `durée = distance ÷ vitesse = ${nf(d)} ÷ ${v} = ${heures(t)}${Number.isInteger(t) ? '' : `, soit ${t > 1 ? `${Math.floor(t)}${NB}h${NB}30` : `30${NB}min`}`}.` };
}, [1819]);
G('kmh-ms', 'Convertir km/h et m/s', ['maths', ...PH], '4e', 'calcul', [1762], (rnd) => {
  const m = pris(rnd, [2, 3, 4, 5, 10, 15, 20, 25, 30, 35, 40, 50, 100]), k = arr(3.6 * m);
  if (rnd() < 0.6) return { q: `${nf(k)}${NB}km/h, combien cela fait-il en m/s${NB}?`, a: num(rnd, m, [k, k / 10, m * 10, k * 3.6], u('m/s')), e: `On divise par 3,6${NB}: ${nf(k)} ÷ 3,6 = ${m}${NB}m/s.` };
  return { q: `${m}${NB}m/s, combien cela fait-il en km/h${NB}?`, a: num(rnd, k, [m / 3.6, m, m * 10, 6 * m, 60 * m], u('km/h')), e: `On multiplie par 3,6${NB}: ${m} × 3,6 = ${nf(k)}${NB}km/h.` };
});
G('distance-orage', 'À quelle distance est l’orage ?', PH, '5e', 'calcul', [1806], (rnd) => {
  const t = ent(rnd, 2, 15), r = 340 * t;
  return { q: `Le tonnerre s’entend ${t}${NB}s après l’éclair. Le son parcourt environ 340${NB}m par seconde. À quelle distance est l’orage${NB}?`, a: num(rnd, r, [340, 340 + t, 100 * t, r * 10, r / 2], u('m')), e: `340 × ${t} = ${nf(r)}${NB}m. L’éclair, lui, se voit presque aussitôt.` };
}, [17346, 17460]);
G('distance-lumiere', 'Distance parcourue par la lumière', ['physique', 'astronomie_espace', 'svt'], '4e', 'calcul', [], (rnd) => {
  const t = ent(rnd, 2, 12), r = 300000 * t;
  return { q: `La lumière parcourt environ ${nf(300000)}${NB}km par seconde. Quelle distance parcourt-elle en ${t}${NB}s${NB}?`, a: num(rnd, r, [r / 10, r * 10, 300000 + t, r + 300000], u('km')), e: `${nf(300000)} × ${t} = ${nf(r)}${NB}km.` };
}, [17263, 11793, 2124]);
G('masse-volumique', 'Masse volumique', ['physique', 'svt'], '4e', 'calcul', [1743], (rnd) => {
  const p = pris(rnd, [0.5, 0.8, 0.9, 1.5, 2, 2.5, 3, 4, 5, 8]), V = pris(rnd, [10, 20, 40, 50, 100, 200]), m = p * V;
  return { q: `Un objet a une masse de ${nf(m)}${NB}g et un volume de ${V}${NB}cm³. Quelle est sa masse volumique${NB}?`, a: num(rnd, p, [V / m, p * 10, m, m + V, p + 1], u('g/cm³')), e: `masse volumique = masse ÷ volume = ${nf(m)} ÷ ${V} = ${nf(p)}${NB}g/cm³.` };
}, [17274]);
G('flotte-ou-coule', 'Flotte ou coule ?', ['physique', 'svt'], '4e', 'calcul', [1744], (rnd) => {
  const V = pris(rnd, [50, 100, 200, 500]), p = pris(rnd, [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.2, 1.5, 2, 2.5, 4]), m = arr(p * V), i = arr(1 / p), k = Math.abs(i - Math.round(i * 100) / 100) < 1e-6 ? i : arr(p < 1 ? p + 1 : p - 1 || 0.5);
  const d = (c, x) => `Il ${c}${NB}: ${nf(x)}${NB}g/cm³`, b = p < 1;
  return { q: `Un objet de masse ${nf(m)}${NB}g et de volume ${V}${NB}cm³ est plongé dans l’eau (1${NB}g/cm³). Que se passe-t-il${NB}?`, a: txt(d(b ? 'flotte' : 'coule', p), [d(b ? 'coule' : 'flotte', p), d(b ? 'coule' : 'flotte', k), d(b ? 'flotte' : 'coule', k)]), e: `${nf(m)} ÷ ${V} = ${nf(p)}${NB}g/cm³, ${b ? 'moins que l’eau, donc il flotte' : 'plus que l’eau, donc il coule'}.` };
});
const ASTRES = [['la Terre', 10], ['la Lune', 1.6], ['Mars', 3.7], ['Jupiter', 25]];
G('poids', 'Poids d’un objet', PH, '4e', 'calcul', [1770], (rnd) => {
  const [n, g] = rnd() < 0.4 ? ASTRES[0] : pris(rnd, ASTRES.slice(1)), m = pris(rnd, [2, 3, 4, 5, 6, 8, 10, 20, 30, 50, 60, 80, 100]), r = m * g;
  return { q: `Sur ${n}, la pesanteur vaut environ ${nf(g)}${NB}N/kg. Quel est le poids d’un objet de ${m}${NB}kg${NB}?`, a: num(rnd, r, [m, m / g, r * 10, m + g], u('N')), e: `P = m × g = ${m} × ${nf(g)} = ${nf(r)}${NB}N.` };
}, [17294]);
G('masse-et-poids-lune', 'Masse et poids sur la Lune', PH, '4e', 'calcul', [1820], (rnd) => {
  const m = 6 * ent(rnd, 15, 28), masse = rnd() < 0.5;
  if (masse) return { q: `Un astronaute équipé a une masse de ${m}${NB}kg sur Terre. Quelle est sa masse sur la Lune, où la pesanteur est 6 fois plus faible${NB}?`, a: num(rnd, m, [m / 6, 6 * m, m / 2], u('kg')), e: `La masse ne change pas${NB}: ${m}${NB}kg. C’est le poids qui devient 6 fois plus petit.` };
  const P = 10 * m;
  return { q: `Le poids d’un astronaute équipé est de ${nf(P)}${NB}N sur Terre. Quel est son poids sur la Lune, où la pesanteur est 6 fois plus faible${NB}?`, a: num(rnd, P / 6, [P, 6 * P, P - 6, P / 2], u('N')), e: `${nf(P)} ÷ 6 = ${nf(P / 6)}${NB}N. Sa masse, elle, ne change pas.` };
}, [17328, 1771]);
G('loi-ohm', 'Loi d’Ohm', PH, '3e', 'calcul', [1785], (rnd) => {
  const [R, I] = jusqua(() => [pris(rnd, [5, 10, 15, 20, 30, 40, 50, 60, 100, 200]), pris(rnd, [0.1, 0.2, 0.3, 0.4, 0.5, 1.5, 2, 3])], ([x, y]) => x * y <= 60), U = arr(R * I), t = ent(rnd, 0, 2);
  if (t === 0) return { q: `Une résistance de ${R}${NB}Ω est traversée par un courant de ${nf(I)}${NB}A. Quelle est la tension à ses bornes${NB}?`, a: num(rnd, U, [R / I, R, U * 10, U / 10], u('V')), e: `U = R × I = ${R} × ${nf(I)} = ${nf(U)}${NB}V.` };
  if (t === 1) return { q: `La tension aux bornes d’une résistance de ${R}${NB}Ω est de ${nf(U)}${NB}V. Quelle est l’intensité du courant${NB}?`, a: num(rnd, I, [U * R, I * 10, I * 2, I / 10], u('A')), e: `I = U ÷ R = ${nf(U)} ÷ ${R} = ${nf(I)}${NB}A.` };
  return { q: `Un courant de ${nf(I)}${NB}A traverse un conducteur, avec une tension de ${nf(U)}${NB}V. Quelle est sa résistance${NB}?`, a: num(rnd, R, [U * I, R * 10, R / 10, R * 2], u('Ω')), e: `R = U ÷ I = ${nf(U)} ÷ ${nf(I)} = ${R}${NB}Ω.` };
}, [17282, 1784]);
G('puissance-electrique', 'Puissance électrique', PH, '3e', 'calcul', [1788], (rnd) => {
  const U = pris(rnd, [5, 6, 12, 24, 230]), I = U === 230 ? pris(rnd, [0.5, 1, 2, 3, 4, 5, 10]) : pris(rnd, [0.5, 1.5, 2, 2.5, 3, 4, 5]), P = U * I;
  return { q: `Un appareil branché sous ${U}${NB}V est parcouru par un courant de ${nf(I)}${NB}A. Quelle est sa puissance${NB}?`, a: num(rnd, P, [U + I, U / I, 10 * P, 2 * P], u('W')), e: `P = U × I = ${U} × ${nf(I)} = ${nf(P)}${NB}W.` };
}, [1787]);
G('energie-electrique', 'Énergie consommée', PH, '3e', 'calcul', [1790], (rnd) => {
  const [n, P] = pris(rnd, [['Un radiateur', 1500], ['Un radiateur', 2000], ['Un four', 2500], ['Un aspirateur', 1000], ['Une télévision', 100], ['Un ordinateur', 200], ['Un fer à repasser', 2000], ['Un réfrigérateur', 150], ['Un sèche-linge', 3000]]), t = ent(rnd, 2, /four|aspirateur|fer|linge/.test(n) ? 4 : 10), E = P * t;
  return { q: `${n} de ${nf(P)}${NB}W fonctionne pendant ${t}${NB}h. Quelle énergie consomme-t-${n.startsWith('Une') ? 'elle' : 'il'}${NB}?`, a: num(rnd, E / 1000, [E / 100, E / 10000, P / 1000 / t, (P + t) / 1000, E / 500], u('kWh')), e: `E = P × t = ${nf(P)} × ${t} = ${nf(E)}${NB}Wh, soit ${nf(E / 1000)}${NB}kWh.` };
}, [17362]);
G('puissance-energie-duree', 'Puissance = énergie ÷ durée', PH, '3e', 'calcul', [], (rnd) => {
  const P = pris(rnd, [5, 10, 20, 25, 40, 50, 60, 100, 150, 200]), t = pris(rnd, [2, 5, 10, 20, 30, 60]), E = P * t;
  return { q: `Une machine fournit une énergie de ${nf(E)}${NB}J en ${t}${NB}s. Quelle est sa puissance${NB}?`, a: num(rnd, P, [E * t, E + t, E - t, P * 10], u('W')), e: `P = E ÷ t = ${nf(E)} ÷ ${t} = ${P}${NB}W.` };
}, [17479]);
G('lois-circuits', 'Tensions et intensités dans un circuit', PH, '4e', 'calcul', [], (rnd) => {
  const a = ent(rnd, 2, 24) / 2, b = jusqua(() => ent(rnd, 2, 24) / 2, (x) => x !== a);
  if (rnd() < 0.5) { const A = arr(a / 10), B = arr(b / 10); return { q: `Dans un circuit en dérivation, deux branches sont traversées par ${nf(A)}${NB}A et ${nf(B)}${NB}A. Quelle est l’intensité dans la branche principale${NB}?`, a: num(rnd, A + B, [Math.abs(A - B), Math.max(A, B), (A + B) / 2, A * B], u('A'), { pas: 0.1 }), e: `Au nœud, les intensités s’ajoutent${NB}: ${nf(A)} + ${nf(B)} = ${nf(A + B)}${NB}A.` }; }
  return { q: `Un générateur de ${nf(a + b)}${NB}V alimente deux lampes en série. La tension aux bornes de la première est de ${nf(a)}${NB}V. Quelle est la tension aux bornes de la seconde${NB}?`, a: num(rnd, b, [2 * a + b, a + b, a, (a + b) / 2], u('V')), e: `En série, les tensions s’ajoutent${NB}: ${nf(a + b)} − ${nf(a)} = ${nf(b)}${NB}V.` };
}, [17442]);
G('energie-cinetique', 'Énergie cinétique', PH, '3e', 'calcul', [], (rnd) => {
  const [m, v] = jusqua(() => [pris(rnd, [2, 4, 6, 8, 10, 20, 50, 60, 100, 1000]), ent(rnd, 2, 10)], ([x, y]) => x * y * y <= 100000), r = (m * v * v) / 2;
  return { q: `Quelle est l’énergie cinétique d’un objet de ${nf(m)}${NB}kg lancé à ${v}${NB}m/s${NB}?`, a: num(rnd, r, [m * v * v, (m * v) / 2, m * v, r * 10], u('J')), e: `Ec = ½ × m × v² = ½ × ${nf(m)} × ${v * v} = ${nf(r)}${NB}J.` };
}, [1865, 17317]);
G('force-acceleration', 'Force, masse, accélération', ['hardcore', 'physique'], null, 'calcul', [], (rnd) => {
  const m = pris(rnd, [2, 3, 4, 5, 10, 20, 50, 100]), a = ent(rnd, 2, 9), F = m * a;
  return rnd() < 0.5 ? { q: `Quelle force faut-il pour donner à un objet de ${m}${NB}kg une accélération de ${a}${NB}m/s²${NB}?`, a: num(rnd, F, [m / a, m + a, m * a * a, F * 10], u('N')), e: `F = m × a = ${m} × ${a} = ${F}${NB}N.` } : { q: `Une force de ${F}${NB}N s’exerce sur un objet de ${m}${NB}kg. Quelle est son accélération${NB}?`, a: num(rnd, a, [F * m, F - m, a + 1, a * 2], u('m/s²')), e: `a = F ÷ m = ${F} ÷ ${m} = ${a}${NB}m/s².` };
}, [2133]);
G('periode-frequence', 'Période et fréquence', ['physique'], null, 'calcul', [], (rnd) => {
  const f = pris(rnd, [2, 4, 5, 10, 20, 25, 50, 100, 200, 500]), T = 1 / f;
  return rnd() < 0.5 ? { q: `Une onde a une fréquence de ${f}${NB}Hz. Quelle est sa période${NB}?`, a: num(rnd, T, [f, T * 10, T / 10, T * 2], u('s')), e: `T = 1 ÷ f = 1 ÷ ${f} = ${nf(T)}${NB}s.` } : { q: `Une onde a une période de ${nf(T)}${NB}s. Quelle est sa fréquence${NB}?`, a: num(rnd, f, [T, f * 10, f / 10, f * 2], u('Hz')), e: `f = 1 ÷ T = 1 ÷ ${nf(T)} = ${f}${NB}Hz.` };
}, [17313]);
G('celsius-kelvin', 'Convertir degrés Celsius et kelvins', ['physique', 'chimie'], null, 'calcul', [], (rnd) => {
  const c = ent(rnd, -10, 40) * 5, k = c + 273;
  return rnd() < 0.5 ? { q: `${nf(c)}${NB}°C, combien cela fait-il en kelvins (à l’unité près)${NB}?`, a: num(rnd, k, [c - 273, k + 100, k - 100, 273 - c], u('K'), { signe: true }), e: `On ajoute 273${NB}: ${nf(c)} + 273 = ${k}${NB}K.` } : { q: `${k}${NB}K, combien cela fait-il en degrés Celsius (à l’unité près)${NB}?`, a: num(rnd, c, [k + 273, -c, c + 100, c - 10], u('°C'), { signe: true }), e: `On enlève 273${NB}: ${k} − 273 = ${nf(c)}${NB}°C.` };
}, [17310, 12574]);
G('boyle-mariotte', 'Pression et volume d’un gaz', ['physique', 'svt'], null, 'calcul', [], (rnd) => {
  const k = pris(rnd, [2, 3, 4, 5]), P = ent(rnd, 1, 5), V = k * ent(rnd, 2, 12);
  return { q: `Un gaz occupe ${V}${NB}L à la pression de ${P}${NB}bar. On le comprime à ${P * k}${NB}bar sans changer la température. Quel est son nouveau volume${NB}?`, a: num(rnd, V / k, [V * k, V, V - k, V / 2], u('L')), e: `Pression × ${k}, donc volume ÷ ${k}${NB}: ${V} ÷ ${k} = ${V / k}${NB}L (P × V reste égal à ${P * V}).` };
}, [17486]);
G('demi-vie', 'Demi-vie d’un élément radioactif', ['physique'], null, 'calcul', [], (rnd) => {
  const [n, T] = pris(rnd, [['L’iode 131', 8], ['Le radon 222', 4], ['Le cobalt 60', 5], ['Le césium 137', 30]]), un = T === 8 || T === 4 ? 'jours' : 'ans', k = ent(rnd, 2, 4), N = 2 ** k * pris(rnd, [5, 10, 20, 25, 50, 100]), r = N / 2 ** k;
  return { q: `${n} a une demi-vie d’environ ${T} ${un}. On part de ${N}${NB}mg. Combien en reste-t-il après ${k * T} ${un}${NB}?`, a: num(rnd, r, [N / 2, N / k, N / 2 ** (k + 1), N - k * T, r * 2], u('mg')), e: `${k * T} ${un}, c’est ${k} demi-vies${NB}: on divise ${k} fois par 2, soit ${N} ÷ ${2 ** k} = ${r}${NB}mg.` };
}, [17425]);

G('ph', 'Acide, neutre ou basique', ['chimie', 'svt'], '4e', 'calcul', [12445, 1755, 1756], (rnd) => {
  const t = ent(rnd, 0, 2);
  if (t === 0) { const x = rnd() < 0.2 ? 7 : jusqua(() => ent(rnd, 2, 26) / 2, (v) => v !== 7), T = ['Acide', 'Neutre', 'Basique', 'Saturée'], i = x < 7 ? 0 : x === 7 ? 1 : 2; return { q: `Une solution a un pH de ${nf(x)}. Elle est${NB}:`, a: [T[i], ...T.filter((_, k) => k !== i)], e: `${x === 7 ? 'pH = 7' : `${nf(x)} est ${x < 7 ? 'plus petit' : 'plus grand'} que 7`}${NB}: la solution est ${T[i].toLowerCase()}.` }; }
  if (t === 1) { const ac = rnd() < 0.5, g = melange(rnd, [1, 2, 3, 4, 5, 6]), h = melange(rnd, [8, 9, 10, 11, 12, 13]), r = (ac ? g : h)[0], f = [...(ac ? h : g).slice(0, 2), 7], d = (x) => `Celle de pH ${x}`; return { q: `Laquelle de ces solutions est ${ac ? 'acide' : 'basique'}${NB}?`, a: [r, ...f].map(d), e: `Une solution est ${ac ? 'acide si son pH est plus petit que 7' : 'basique si son pH est plus grand que 7'}${NB}: c’est le cas de pH ${r}.` }; }
  const v = melange(rnd, [1, 2, 3, 4, 5, 6]).slice(0, 4), r = Math.min(...v);
  return { q: `Laquelle de ces solutions est la plus acide${NB}?`, a: [r, ...v.filter((x) => x !== r)].map((x) => `Celle de pH ${x}`), e: `Plus le pH est petit, plus la solution est acide${NB}: ici pH ${r}.` };
});
const MOLEC = [ // [nom avec article, formule, composition]
  ['de dioxyde de carbone', 'CO₂', { C: 1, O: 2 }], ['d’eau', 'H₂O', { H: 2, O: 1 }], ['de méthane', 'CH₄', { C: 1, H: 4 }], ['d’ammoniac', 'NH₃', { N: 1, H: 3 }], ['d’ozone', 'O₃', { O: 3 }], ['de propane', 'C₃H₈', { C: 3, H: 8 }], ['de butane', 'C₄H₁₀', { C: 4, H: 10 }], ['d’éthanol', 'C₂H₆O', { C: 2, H: 6, O: 1 }], ['de glucose', 'C₆H₁₂O₆', { C: 6, H: 12, O: 6 }], ['d’acide sulfurique', 'H₂SO₄', { H: 2, S: 1, O: 4 }], ['de dioxyde de soufre', 'SO₂', { S: 1, O: 2 }], ['d’eau oxygénée', 'H₂O₂', { H: 2, O: 2 }], ['d’acide nitrique', 'HNO₃', { H: 1, N: 1, O: 3 }], ['de saccharose', 'C₁₂H₂₂O₁₁', { C: 12, H: 22, O: 11 }], ['de benzène', 'C₆H₆', { C: 6, H: 6 }], ['d’éthane', 'C₂H₆', { C: 2, H: 6 }],
];
const ATOMES = { C: 'de carbone', H: 'd’hydrogène', O: 'd’oxygène', N: 'd’azote', S: 'de soufre' };
G('atomes-molecule', 'Compter les atomes d’une molécule', ['chimie', 'svt'], '4e', 'calcul', [1737], (rnd) => {
  const [n, f, c] = pris(rnd, MOLEC), ks = Object.keys(c), S = ks.reduce((s, k) => s + c[k], 0), tot = ks.length > 1 && rnd() < 0.4, k = pris(rnd, ks), r = tot ? S : c[k];
  return { q: `La molécule ${n} a pour formule ${f}. Combien d’atomes ${tot ? '' : `${ATOMES[k]} `}contient-elle${tot ? ' en tout' : ''}${NB}?`, a: num(rnd, r, [...ks.filter((x) => x !== k).map((x) => c[x]), tot ? c[k] : S, ks.length, r + 1, r + 2]), e: `${f}${NB}: ${ks.map((x) => pl(c[x], `atome ${ATOMES[x]}`, `atomes ${ATOMES[x]}`)).join(', ')}${ks.length > 1 ? `, soit ${S} atomes en tout` : ''}.` };
});
const NOYAUX = [['l’hélium 4', 2, 4], ['le carbone 12', 6, 12], ['le carbone 14', 6, 14], ['l’azote 14', 7, 14], ['l’oxygène 16', 8, 16], ['le fluor 19', 9, 19], ['le sodium 23', 11, 23], ['l’aluminium 27', 13, 27], ['le phosphore 31', 15, 31], ['le chlore 35', 17, 35], ['le fer 56', 26, 56], ['le cuivre 63', 29, 63], ['l’or 197', 79, 197], ['l’uranium 235', 92, 235], ['l’uranium 238', 92, 238]];
G('neutrons-noyau', 'Protons, neutrons, électrons', ['chimie', 'physique'], '3e', 'calcul', [], (rnd) => {
  const [n, Z, A] = pris(rnd, NOYAUX), N = A - Z, nom = n.replace(/^l’/, 'd’').replace(/^le /, 'de ');
  if (rnd() < 0.7) return { q: `Un noyau ${nom} contient ${A} nucléons, dont ${Z} protons. Combien de neutrons contient-il${NB}?`, a: num(rnd, N, [A + Z, Z, A, N + 1, N - 1]), e: `Nucléons = protons + neutrons, donc ${A} − ${Z} = ${N} neutrons.` };
  return { q: `Un atome ${nom} (neutre) a ${Z} protons et ${N} neutrons. Combien a-t-il d’électrons${NB}?`, a: num(rnd, Z, [N, A, A + Z, Z + 1, Z - 1]), e: `Un atome neutre a autant d’électrons que de protons${NB}: ${Z}.` };
}, [12588, 12480, 17365]);
const IONS = [['sodium Na⁺', 11, 1], ['lithium Li⁺', 3, 1], ['potassium K⁺', 19, 1], ['magnésium Mg²⁺', 12, 2], ['calcium Ca²⁺', 20, 2], ['zinc Zn²⁺', 30, 2], ['cuivre Cu²⁺', 29, 2], ['fer Fe²⁺', 26, 2], ['fer Fe³⁺', 26, 3], ['aluminium Al³⁺', 13, 3], ['argent Ag⁺', 47, 1], ['chlorure Cl⁻', 17, -1], ['fluorure F⁻', 9, -1], ['bromure Br⁻', 35, -1], ['oxyde O²⁻', 8, -2], ['sulfure S²⁻', 16, -2]];
G('electrons-ion', 'Nombre d’électrons d’un ion', ['chimie', 'physique'], '3e', 'calcul', [], (rnd) => {
  const [n, Z, c] = pris(rnd, IONS), r = Z - c, k = Math.abs(c);
  return { q: `L’ion ${n} possède ${Z} protons. Combien a-t-il d’électrons${NB}?`, a: num(rnd, r, [Z, Z + c, r + (c > 0 ? -1 : 1), Z + 2 * c, Z - 2 * c]), e: `Il a ${c > 0 ? 'perdu' : 'gagné'} ${pl(k, 'électron')}${NB}: ${Z} ${c > 0 ? '−' : '+'} ${k} = ${r}.` };
}, [12471, 17366]);
G('conservation-masse', 'Conservation de la masse', ['chimie', 'svt'], '4e', 'calcul', [], (rnd) => {
  const k = ent(rnd, 2, 12), [a, b, x, y, z] = pris(rnd, [['du carbone', 'du dioxygène', 3, 8, 'du dioxyde de carbone'], ['du fer', 'du soufre', 7, 4, 'du sulfure de fer'], ['du dihydrogène', 'du dioxygène', 1, 8, 'de l’eau']]), m = k * x, n = k * y, S = m + n;
  const sans = (s) => s.replace(/^du /, 'de ').replace(/^de l’/, 'd’');
  if (rnd() < 0.5) return { q: `${m}${NB}g ${sans(a)} réagissent complètement avec ${n}${NB}g ${sans(b)} pour former ${z}. Quelle masse obtient-on${NB}?`, a: num(rnd, S, [Math.abs(n - m), Math.max(m, n), m * n, S / 2, S + 1], u('g')), e: `La masse se conserve${NB}: ${m} + ${n} = ${S}${NB}g.` };
  return { q: `En faisant réagir ${m}${NB}g ${sans(a)} avec ${b}, on obtient ${S}${NB}g ${sans(z)}, sans reste. Quelle masse ${sans(b)} a réagi${NB}?`, a: num(rnd, n, [S, S + m, m, n + 1], u('g')), e: `La masse se conserve${NB}: ${S} − ${m} = ${n}${NB}g.` };
}, [12521, 1751]);

// ---------------------------------------------------------------- SVT et corps humain

const ESPECES = [['chien', 78], ['chat', 38], ['cheval', 64], ['bœuf', 60], ['porc', 38], ['lapin', 44], ['mouton', 54], ['chimpanzé', 48], ['être humain', 46], ['petit pois', 14], ['maïs', 20]];
const deL = (n) => (/^[aeiouêéh]/.test(n) ? `de l’${n}` : `du ${n}`);
G('chromosomes-gamete', 'Chromosomes des cellules et des gamètes', ['svt', 'corps_humain_sante'], '3e', 'calcul', [1272, 1655], (rnd) => {
  const [n, c] = pris(rnd, ESPECES), t = ent(rnd, 0, 2);
  if (t === 0) return { q: `Les cellules du corps ${deL(n)} ont ${c} chromosomes. Combien en a une cellule reproductrice (gamète)${NB}?`.replace('du corps du petit pois', 'du petit pois').replace('du corps du maïs', 'du maïs'), a: num(rnd, c / 2, [c, 2 * c, c / 2 + 1, c / 2 - 1]), e: `La méiose divise par deux le nombre de chromosomes${NB}: ${c} ÷ 2 = ${c / 2}.` };
  if (t === 1) return { q: `Une cellule reproductrice ${deL(n)} a ${c / 2} chromosomes. Combien en a la cellule-œuf après la fécondation${NB}?`, a: num(rnd, c, [c / 2, 2 * c, c + 2, c - 2]), e: `La cellule-œuf réunit deux gamètes${NB}: ${c / 2} + ${c / 2} = ${c} chromosomes.` };
  return { q: `Une cellule ${deL(n)} à ${c} chromosomes se divise par mitose. Combien de chromosomes a chaque cellule fille${NB}?`, a: num(rnd, c, [c / 2, 2 * c, c + 2, c - 2]), e: `La mitose donne deux cellules qui gardent le même nombre de chromosomes${NB}: ${c}.` };
}, [1266, 1270, 1271, 1649, 2140]);
G('adn-complementaire', 'Brin d’ADN complémentaire', ['svt', 'hardcore'], '3e', 'calcul', [], (rnd) => {
  const C = { A: 'T', T: 'A', C: 'G', G: 'C' }, b = jusqua(() => Array.from({ length: 6 }, () => pris(rnd, ['A', 'T', 'C', 'G'])).join(''), (s) => new Set(s).size >= 3), t = (m) => b.split('').map((x) => m[x]).join('');
  const r = t(C), al = (i) => r.slice(0, i) + pris(rnd, ['A', 'T', 'C', 'G'].filter((x) => x !== r[i])) + r.slice(i + 1);
  return { q: `Dans l’ADN, quel brin est complémentaire de ${b}${NB}?`, a: txt(r, [t({ A: 'C', T: 'G', C: 'A', G: 'T' }), b, t({ A: 'G', T: 'C', C: 'T', G: 'A' }), al(2), al(4), al(1)]), e: `A s’associe toujours à T, et C à G${NB}: en face de ${b}, on lit ${r}.` };
}, [2142]);
G('bacteries', 'Multiplication des bactéries', ['svt', 'corps_humain_sante'], '3e', 'calcul', [], (rnd) => {
  const [T, k] = pris(rnd, [[20, 3], [20, 6], [30, 2], [30, 4], [30, 6], [30, 8], [60, 3], [60, 4], [60, 5], [15, 4]]), n = pris(rnd, [1, 2, 5, 10, 100]), r = n * 2 ** k, H = (T * k) / 60;
  return { q: `Une population de bactéries double toutes les ${T} minutes. On part de ${pl(n, 'bactérie')}. Combien y en a-t-il au bout de ${H}${NB}h${NB}?`, a: num(rnd, r, [2 * n * k, r / 2, 2 * r, n * k, n * (k + 1)]), e: `${H}${NB}h, c’est ${k} doublements${NB}: ${n} × 2${sup(k)} = ${n} × ${2 ** k} = ${nf(r)}.` };
});
G('frequence-cardiaque', 'Fréquence cardiaque', ['svt', 'corps_humain_sante'], '5e', 'calcul', [], (rnd) => {
  const [s, m] = pris(rnd, [[15, 4], [30, 2], [20, 3], [10, 6]]), f = m * ent(rnd, Math.ceil(56 / m), Math.floor(160 / m)), n = f / m;
  return { q: `On compte ${n} battements du cœur en ${s} secondes. Quelle est la fréquence cardiaque${NB}?`, a: num(rnd, f, [n, n * (m + 1), n * (m - 1), n + 60, f + 10], u('battements/min')), e: `Une minute, c’est ${m} fois ${s} secondes${NB}: ${n} × ${m} = ${f} battements par minute.` };
}, [12762]);
G('groupes-sanguins', 'Compatibilité des groupes sanguins', ['corps_humain_sante', 'svt'], null, 'calcul', [], (rnd) => {
  const G8 = ['O−', 'O+', 'A−', 'A+', 'B−', 'B+', 'AB−', 'AB+'], ag = (g) => new Set([...g.replace('O', '').replace('−', '')]), ok = (d, r) => [...ag(d)].every((x) => ag(r).has(x));
  const donne = rnd() < 0.5, g = jusqua(() => pris(rnd, G8), (x) => G8.filter((y) => !(donne ? ok(x, y) : ok(y, x))).length >= 3), bons = G8.filter((y) => (donne ? ok(g, y) : ok(y, g))), non = G8.filter((y) => !bons.includes(y));
  const r = jusqua(() => pris(rnd, bons), (x) => x !== g || bons.length === 1 || rnd() < 0.3), dit = [...ag(g)].map((x) => (x === '+' ? 'Rh+' : x)).join(', ') || 'aucun';
  return { q: donne ? `Une personne du groupe ${g} donne ses globules rouges. Quel receveur peut les recevoir${NB}?` : `Un patient du groupe ${g} a besoin de globules rouges. Quel donneur lui convient${NB}?`, a: [r, ...melange(rnd, non).slice(0, 3)].map((x) => `Groupe ${x}`), e: `Le receveur doit déjà posséder tous les marqueurs du donneur (A, B, Rh+). Marqueurs du groupe ${g}${NB}: ${dit}. ${donne ? 'Il peut donner à' : 'Il peut recevoir de'} ${bons.join(', ')}.` };
}, [2143]);

// ---------------------------------------------------------------- histoire, géographie, vie civique

const ordSiecle = (s) => `${romain(s)}${s === 1 ? 'er' : 'e'} siècle`;
G('annee-siecle', 'De l’année au siècle', ['histoire', 'moyen_age', 'epoque_moderne'], '5e', 'calcul', [], (rnd) => {
  const an = rnd() < 0.15 ? 100 * ent(rnd, 5, 20) : ent(rnd, 401, 2020), s = Math.ceil(an / 100);
  if (rnd() < 0.7) return { q: `À quel siècle appartient l’année ${an}${NB}?`, a: [s, s - 1, s + 1, s + 2].map(ordSiecle), e: `Le ${ordSiecle(s)} va de ${(s - 1) * 100 + 1} à ${s * 100}${NB}: ${an} en fait partie.` };
  const y = (k) => (k - 1) * 100 + ent(rnd, 2, 99);
  const r = y(s), f = [y(s + 1), y(s - 1), y(s + 2)];
  return { q: `Quelle année appartient au ${ordSiecle(s)}${NB}?`, a: [r, ...f].map(String), e: `Le ${ordSiecle(s)} va de ${(s - 1) * 100 + 1} à ${s * 100}${NB}: ${r} en fait partie.` };
});
const PERIODES = [['Le règne de Louis XIV', 1643, 1715], ['Le règne de Louis XV', 1715, 1774], ['Le règne de François Iᵉʳ', 1515, 1547], ['Le règne de Louis XIII', 1610, 1643], ['Le règne d’Henri IV', 1589, 1610], ['La guerre de Cent Ans', 1337, 1453], ['La Première Guerre mondiale', 1914, 1918], ['La Seconde Guerre mondiale', 1939, 1945], ['Le règne de Victoria au Royaume-Uni', 1837, 1901], ['Le règne d’Élisabeth II au Royaume-Uni', 1952, 2022], ['La guerre de Trente Ans', 1618, 1648], ['La monarchie de Juillet', 1830, 1848], ['Le Second Empire', 1852, 1870], ['La IIIᵉ République', 1870, 1940], ['La IVᵉ République', 1946, 1958], ['La division de Berlin par le Mur', 1961, 1989]];
G('duree-periode', 'Durée d’une période historique', ['histoire', 'cultureG'], '4e', 'table', [], (rnd) => {
  const [n, a, b] = pris(rnd, PERIODES), r = b - a;
  return { q: `${n} va de ${a} à ${b}. Combien d’années cela fait-il environ${NB}?`, a: num(rnd, r, [r + 10, r > 12 ? r - 10 : r + 2, r + 20, r + 5], u('ans')), e: `${b} − ${a} = ${r} ans.` };
});
G('densite-population', 'Densité de population', ['geographie', 'maths'], '5e', 'calcul', [], (rnd) => {
  const S = pris(rnd, [10, 20, 40, 50, 100, 200, 500]), d = pris(rnd, [20, 30, 50, 80, 100, 120, 150, 200, 300, 400]), P = S * d;
  return { q: `Un territoire de ${S}${NB}km² compte ${nf(P)} habitants. Quelle est sa densité de population${NB}?`, a: num(rnd, d, [d * 10, d / 10, P - S, S], u('hab./km²')), e: `habitants ÷ surface = ${nf(P)} ÷ ${S} = ${d} habitants par km².` };
}, [2281]);
G('taux-natalite', 'Taux de natalité', ['geographie'], '5e', 'calcul', [], (rnd) => {
  const t = ent(rnd, 8, 45), P = pris(rnd, [1000, 2000, 5000, 10000, 20000, 50000]), n = (t * P) / 1000;
  return { q: `Une ville de ${nf(P)} habitants compte ${nf(n)} naissances dans l’année. Quel est son taux de natalité${NB}?`, a: num(rnd, t, [t * 10, t / 10, n, t + 5, t + 10], u('‰')), e: `${nf(n)} ÷ ${nf(P)} × ${nf(1000)} = ${t} naissances pour ${nf(1000)} habitants, soit ${t}${NB}‰.` };
}, [1150]);
const FUSEAUX = [['Tokyo', 8], ['Pékin', 7], ['New York', -6], ['Los Angeles', -9], ['Londres', -1], ['Dubaï', 3], ['Bangkok', 6], ['Moscou', 2], ['Montréal', -6], ['Dakar', -1], ['Séoul', 8], ['Mexico', -7]];
G('fuseaux-horaires', 'Décalage horaire', ['geographie', 'cultureG'], '5e', 'calcul', [], (rnd) => {
  const [v, d] = pris(rnd, FUSEAUX), h = ent(rnd, 0, 23), m = (x) => ((x % 24) + 24) % 24, r = m(h + d), H = (x) => `${m(x)}${NB}h`, k = Math.abs(d), jour = h + d >= 24 ? ' le lendemain' : h + d < 0 ? ' la veille' : '';
  return { q: `En hiver, ${v} a ${pl(k, 'heure')} ${d > 0 ? 'd’avance' : 'de retard'} sur Paris. S’il est ${h}${NB}h à Paris, quelle heure est-il à ${v}${NB}?`, a: txt(H(r), [H(h - d), H(r + 1), H(r - 1), H(r + 2)]), e: `${h} ${d > 0 ? '+' : '−'} ${k} = ${nf(h + d)}${jour ? `, soit ${r}${NB}h${jour}` : `${NB}: il est ${r}${NB}h`}.` };
});
G('majorite-absolue', 'Majorité absolue', ['politique_institutions'], null, 'calcul', [], (rnd) => {
  const N = pris(rnd, [() => ent(rnd, 11, 99), () => 2 * ent(rnd, 50, 300), () => 2 * ent(rnd, 50, 300) + 1, () => 577])(), r = Math.floor(N / 2) + 1;
  return { q: `${N} voix sont exprimées lors d’un vote. Combien en faut-il, au minimum, pour obtenir la majorité absolue${NB}?`, a: num(rnd, r, [r - 1, Math.round((2 * N) / 3), Math.round(N / 3), r + 1]), e: `Il faut plus de la moitié des voix${NB}: ${N} ÷ 2 = ${nf(N / 2)}, donc au moins ${r} voix.` };
}, [17855, 17856]);
G('scrutin-proportionnel', 'Sièges à la proportionnelle', ['politique_institutions'], null, 'calcul', [], (rnd) => {
  const S = pris(rnd, [20, 40, 50, 60, 80, 100, 200]), p = jusqua(() => 5 * ent(rnd, 2, 12), (x) => (x * S) % 100 === 0 && x !== 50), r = (p * S) / 100;
  return { q: `Une assemblée de ${S} sièges est élue à la proportionnelle. Un parti obtient ${p}${NB}% des voix. Combien de sièges reçoit-il${NB}?`, a: num(rnd, r, [p, S / 2 + 1, S - r, r + 2, r - 1], nf, { entier: true, max: S }), e: `${p}${NB}% de ${S} = ${S} × ${p} ÷ 100 = ${r} sièges.` };
}, [17725]);

// ---------------------------------------------------------------- sport

G('tours-de-piste', 'Tours de piste', ['athletisme_jo'], null, 'calcul', [12011, 12078, 12090, 12091], (rnd) => {
  const t = pris(rnd, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10, 12.5, 20, 25]), d = 400 * t;
  if (rnd() < 0.6) return { q: `Une piste d’athlétisme mesure 400${NB}m. Combien de tours fait-on en courant ${nf(d)}${NB}m${NB}?`, a: num(rnd, t, [2 * t, t / 2, d / 1000, t + 2.5, t + 1], (x) => `${nf(x)} tour${x >= 2 ? 's' : ''}`), e: `${nf(d)} ÷ 400 = ${nf(t)} tour${t >= 2 ? 's' : ''}.` };
  return { q: `Une piste d’athlétisme mesure 400${NB}m. Quelle distance court-on en ${nf(t)} tour${t >= 2 ? 's' : ''}${NB}?`, a: num(rnd, d, [d * 2, d / 2, 1000 * t, d + 200], u('m')), e: `${nf(t)} × 400 = ${nf(d)}${NB}m.` };
});
G('score-rugby', 'Calculer un score de rugby', ['sports_collectifs'], null, 'calcul', [18693], (rnd) => {
  const [e, p] = [ent(rnd, 1, 5), ent(rnd, 0, 4)], t = ent(rnd, 0, e), r = 5 * e + 2 * t + 3 * p;
  return { q: `Au rugby à XV, une équipe marque ${pl(e, 'essai')}${t ? `, ${t === 1 ? 'une transformation' : `${t} transformations`}` : ' non transformé' + (e > 1 ? 's' : '')}${p ? ` et ${pl(p, 'pénalité')}` : ''}. Quel est son score${NB}?`, a: num(rnd, r, [7 * e + 3 * p, 5 * e + 3 * t + 3 * p, r + 2, r - 2, r + 3], u('points')), e: `Essai 5, transformation 2, pénalité 3${NB}: ${[`${e} × 5`, t && `${t} × 2`, p && `${p} × 3`].filter(Boolean).join(' + ')} = ${r} points.` };
}, [18565, 18566, 18567]);
G('score-basket', 'Calculer un score de basket', ['sports_collectifs'], null, 'calcul', [], (rnd) => {
  const [a, b, c] = [ent(rnd, 2, 9), ent(rnd, 1, 6), ent(rnd, 1, 8)], r = 2 * a + 3 * b + c;
  return { q: `Au basket, une joueuse réussit ${a} paniers à deux points, ${pl(b, 'panier')} à trois points et ${pl(c, 'lancer franc', 'lancers francs')}. Combien de points marque-t-elle${NB}?`, a: num(rnd, r, [a + b + c, 2 * a + 3 * b, 2 * a + 3 * b + 2 * c, r + 1, r - 1], u('points')), e: `${a} × 2 + ${b} × 3 + ${c} × 1 = ${2 * a} + ${3 * b} + ${c} = ${r} points.` };
}, [18560, 18564, 18619]);
G('points-championnat', 'Points au classement de football', ['football', 'sports_collectifs'], null, 'calcul', [13829, 13830], (rnd) => {
  const [v, n, d] = [ent(rnd, 1, 15), ent(rnd, 0, 9), ent(rnd, 0, 9)], r = 3 * v + n;
  return { q: `En championnat de football, une équipe compte ${pl(v, 'victoire')}, ${pl(n, 'match nul', 'matchs nuls')} et ${pl(d, 'défaite')}. Combien a-t-elle de points${NB}?`, a: num(rnd, r, [2 * v + n, 3 * v, v + n, 3 * (v + n), r + 1, r + 2], (x) => pl(x, 'point')), e: `Victoire 3 points, match nul 1 point, défaite 0${NB}: ${v} × 3 + ${n} = ${r}.` };
});
const MATCHS = [['Un match de rugby à XV', 2, 40, 'mi-temps'], ['Un match de football', 2, 45, 'mi-temps'], ['Un match de handball adulte', 2, 30, 'mi-temps'], ['Un match de basket FIBA', 4, 10, 'quarts-temps'], ['Un match de basket NBA', 4, 12, 'quarts-temps'], ['Un match de hockey sur glace', 3, 20, 'périodes'], ['Un match de futsal', 2, 20, 'mi-temps'], ['Un match de football américain (NFL)', 4, 15, 'quarts-temps'], ['Un match de hockey sur gazon', 4, 15, 'quarts-temps']];
G('duree-match', 'Durée d’un match', ['sports_collectifs'], null, 'table', [18652], (rnd) => {
  const [n, k, m, p] = pris(rnd, MATCHS), r = k * m, t = `(${k} ${p} de ${m} minutes)`;
  return rnd() < 0.5 ? { q: `Combien de temps dure ${n.replace('Un', 'un')}, sans les pauses ni les prolongations ${t}${NB}?`, a: num(rnd, r, [r + 10, r - 10, m, r + 20], u('minutes')), e: `${k} × ${m} = ${r} minutes.` } : { q: `${n} dure ${r} minutes, en ${k} ${p} égales. Combien de minutes dure chacune${NB}?`.replace(/quarts-temps égales\. (.*) chacune/, 'quarts-temps égaux. $1 chacun'), a: num(rnd, m, [m + 5, r / (k + 1), m * 2, m - 5], u('minutes')), e: `${r} ÷ ${k} = ${m} minutes.` };
}, [18651, 18653, 18654, 18655, 18569, 13816]);
G('score-tennis', 'Compter les points au tennis', ['tennis_raquettes'], null, 'calcul', [19124, 19125, 19171], (rnd) => {
  const P = [0, 15, 30, 40], [s, r] = jusqua(() => [ent(rnd, 0, 3), ent(rnd, 0, 3)], () => true), sert = rnd() < 0.5;
  const nom = (a, b) => (a === 3 && b === 3 ? 'Égalité (40-40)' : a > 3 ? (b === 3 ? 'Avantage au serveur' : 'Jeu pour le serveur') : b > 3 ? (a === 3 ? 'Avantage au relanceur' : 'Jeu pour le relanceur') : `${P[a]}-${P[b]}`);
  const g = sert ? [s + 1, r] : [s, r + 1], f = [sert ? [s, r + 1] : [s + 1, r], [Math.min(3, g[0] + 1), Math.min(3, g[1])], [Math.min(3, g[0]), Math.min(3, g[1] + 1)]].map(([a, b]) => nom(a, b));
  return { q: `Au tennis, le score du jeu est ${s === 3 && r === 3 ? '40-40 (égalité)' : `${P[s]}-${P[r]}`} (le serveur d’abord). Le ${sert ? 'serveur' : 'relanceur'} gagne le point. Quel est le nouveau score${NB}?`, a: txt(nom(...g), [...f, ...melange(rnd, ['Égalité (40-40)', '30-15', '15-30', '40-15', 'Avantage au serveur', 'Avantage au relanceur'])].filter((x) => x !== `${P[s]}-${P[r]}`)), e: `Dans un jeu, on compte 0, 15, 30, 40, puis le jeu. À 40-40, il faut deux points d’écart${NB}: on passe par l’avantage. Ici${NB}: ${nom(...g)}.` };
});

// ---------------------------------------------------------------- informatique, cuisine, photographie

G('octets', 'Unités informatiques', ['informatique_numerique'], null, 'calcul', [14465, 14529, 14589], (rnd) => {
  const U = [['kilo-octet', 'ko'], ['mégaoctet', 'Mo'], ['gigaoctet', 'Go'], ['téraoctet', 'To'], ['pétaoctet', 'Po']], t = ent(rnd, 0, 2);
  if (t === 0) { const n = pris(rnd, [1, 2, 3, 4, 5, 6, 8, 10, 16, 32]); return { q: `Combien de bits y a-t-il dans ${pl(n, 'octet')}${NB}?`, a: num(rnd, 8 * n, [4 * n, 10 * n, 16 * n, 1000 * n], u('bits')), e: `Un octet, c’est 8 bits${NB}: ${n} × 8 = ${8 * n} bits.` }; }
  if (t === 1) { const i = ent(rnd, 1, 4), n = pris(rnd, [1, 2, 3, 4, 5, 8, 16, 0.5, 1.5, 2.5]); return { q: `${nf(n)}${NB}${U[i][1]}, combien cela fait-il en ${U[i - 1][1]} (unités du Système international)${NB}?`, a: num(rnd, 1000 * n, [100 * n, 10 * n, 1e6 * n], u(U[i - 1][1])), e: `1 ${U[i][0]} = ${nf(1000)} ${U[i - 1][0]}s${NB}: ${nf(n)} × ${nf(1000)} = ${nf(1000 * n)}${NB}${U[i - 1][1]}.` }; }
  const o = [['octet', 'o'], ...U], k = melange(rnd, [0, 1, 2, 3, 4, 5]).slice(0, 4).sort((a, b) => a - b), g = rnd() < 0.6, r = g ? k[3] : k[0];
  return { q: `Quelle est la plus ${g ? 'grande' : 'petite'} de ces unités${NB}?`, a: [r, ...melange(rnd, k.filter((x) => x !== r))].map((i) => `Le ${o[i][0]}`.replace('Le octet', 'L’octet')), e: `Du plus petit au plus grand${NB}: ${k.map((i) => o[i][1]).join(' < ')}. Chaque unité (octet, ko, Mo, Go, To, Po) vaut mille fois la précédente.` };
}, [14482]);
G('cuilleres', 'Mesurer avec des cuillères', ['gastronomie_cuisine'], null, 'calcul', [14048], (rnd) => {
  const s = rnd() < 0.6, k = s ? 15 : 5, n = ent(rnd, 1, 8), r = k * n;
  return { q: `Une recette demande ${n} cuillère${n > 1 ? 's' : ''} à ${s ? 'soupe' : 'café'} d’huile (mesure${n > 1 ? 's' : ''} rase${n > 1 ? 's' : ''}). Combien de millilitres environ${NB}?`, a: num(rnd, r, [(s ? 5 : 15) * n, 10 * n, 50 * n, 100 * n, r + 10], u('mL')), e: `Une cuillère à ${s ? 'soupe' : 'café'} contient environ ${k}${NB}mL${NB}: ${n} × ${k} = ${r}${NB}mL.` };
});
G('recette-proportion', 'Adapter une recette', ['gastronomie_cuisine', 'maths'], '6e', 'calcul', [], (rnd) => {
  const [i, q1, un] = pris(rnd, [['de farine', 50, 'g'], ['de sucre', 25, 'g'], ['de lait', 100, 'mL'], ['de beurre', 20, 'g'], ['de riz', 60, 'g'], ['de pâtes', 100, 'g'], ['de crème', 30, 'mL']]), [n, m] = jusqua(() => [pris(rnd, [2, 4, 6]), pris(rnd, [2, 3, 5, 6, 8, 10, 12])], ([x, y]) => x !== y), A = q1 * n, r = q1 * m;
  return { q: `Une recette pour ${n} personnes demande ${nf(A)}${NB}${un} ${i}. Combien en faut-il pour ${m} personnes${NB}?`, a: num(rnd, r, [A + (m - n), A * m, r + q1, r - q1, A * 2], u(un)), e: `Pour une personne${NB}: ${nf(A)} ÷ ${n} = ${q1}${NB}${un}. Pour ${m} personnes${NB}: ${q1} × ${m} = ${nf(r)}${NB}${un}.` };
});
G('photo-obturation', 'Comparer des temps de pose', ['photographie_arts_visuels'], null, 'calcul', [17084], (rnd) => {
  const o = melange(rnd, [15, 30, 60, 125, 250, 500, 1000, 2000, 4000]).slice(0, 4).sort((a, b) => a - b), rapide = rnd() < 0.6, r = rapide ? o[3] : o[0], f = (x) => `1/${nf(x)}${NB}s`;
  return { q: `Quelle est la vitesse d’obturation la plus ${rapide ? 'rapide' : 'lente'}${NB}?`, a: [r, ...melange(rnd, o.filter((x) => x !== r))].map(f), e: `Plus le nombre du bas est grand, plus le temps de pose est court${NB}: ${[...o].reverse().map(f).join(' < ')}.` };
});
G('photo-ouverture', 'Comparer des ouvertures', ['photographie_arts_visuels'], null, 'calcul', [17085], (rnd) => {
  const o = melange(rnd, [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22]).slice(0, 4).sort((a, b) => a - b), plus1 = rnd() < 0.6, r = plus1 ? o[0] : o[3], f = (x) => `f/${nf(x)}`;
  return { q: `Quelle ouverture laisse entrer le ${plus1 ? 'plus' : 'moins'} de lumière${NB}?`, a: [r, ...melange(rnd, o.filter((x) => x !== r))].map(f), e: `Plus le nombre f est petit, plus le diaphragme est ouvert. De la plus grande ouverture à la plus petite${NB}: ${o.map(f).join(', ')}.` };
});
G('photo-sunny16', 'Règle « Sunny 16 »', ['photographie_arts_visuels'], null, 'calcul', [17177], (rnd) => {
  const i = pris(rnd, [100, 200, 400, 800]), f = (x) => `1/${nf(x)}${NB}s`;
  return { q: `Règle ${cit('Sunny 16')}${NB}: en plein soleil, à f/16, quel temps de pose choisir à ${i} ISO${NB}?`, a: txt(f(i), melange(rnd, [i / 10, 10 * i, i / 2, i * 4]).map(f)), e: `À f/16 en plein soleil, le temps de pose est l’inverse de la sensibilité${NB}: ${i} ISO, donc environ ${f(i)}.` };
});

// ---------------------------------------------------------------- français : conjugaison

const FR = ['francais'], FL = ['francais', 'langues_expressions'];
const PERS = ['1re personne du singulier', '2e personne du singulier', '3e personne du singulier', '1re personne du pluriel', '2e personne du pluriel', '3e personne du pluriel'];
const PRON = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
const TEMPS = { pr: 'présent', im: 'imparfait', fu: 'futur simple', ps: 'passé simple', co: 'conditionnel présent' };
const AU = { pr: 'au présent', im: 'à l’imparfait', fu: 'au futur simple', ps: 'au passé simple', co: 'au conditionnel présent' };
const IMP = ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'], FUT = ['ai', 'as', 'a', 'ons', 'ez', 'ont'];
const PSF = { a: ['ai', 'as', 'a', 'âmes', 'âtes', 'èrent'], i: ['is', 'is', 'it', 'îmes', 'îtes', 'irent'], u: ['us', 'us', 'ut', 'ûmes', 'ûtes', 'urent'], in: ['ins', 'ins', 'int', 'înmes', 'întes', 'inrent'] };
const dit = (p, f) => (p === 0 && /^[aeiouéèêâîœ]/.test(f) ? `j’${f}` : `${PRON[p]} ${f}`); // je / j’
const verbe = (inf, pr, im, fu, ps) => ({ inf, pr, im: IMP.map((t) => im + t), fu: FUT.map((t) => fu + t), co: IMP.map((t) => fu + t), ps });
const g1 = (inf) => { const r = inf.slice(0, -2); return verbe(inf, ['e', 'es', 'e', 'ons', 'ez', 'ent'].map((t) => r + t), r, inf, PSF.a.map((t) => r + t)); };
const g2 = (inf) => { const r = inf.slice(0, -1); return verbe(inf, ['s', 's', 't', 'ssons', 'ssez', 'ssent'].map((t) => r + t), `${r}ss`, inf, PSF.i.map((t) => inf.slice(0, -2) + t)); };
const g3 = (inf, pr, im, fu, r, k) => verbe(inf, pr.split(' '), im, fu, PSF[k].map((t) => r + t));
const V1 = ['chanter', 'parler', 'jouer', 'marcher', 'regarder', 'danser', 'sauter', 'donner', 'trouver', 'dessiner', 'rêver', 'aimer', 'écouter', 'monter', 'laver'].map(g1);
const V2 = ['finir', 'choisir', 'grandir', 'réussir', 'remplir', 'rougir', 'obéir', 'bâtir', 'ralentir', 'réfléchir'].map(g2);
const V3 = [
  g3('être', 'suis es est sommes êtes sont', 'ét', 'ser', 'f', 'u'), g3('avoir', 'ai as a avons avez ont', 'av', 'aur', 'e', 'u'),
  g3('aller', 'vais vas va allons allez vont', 'all', 'ir', 'all', 'a'), g3('faire', 'fais fais fait faisons faites font', 'fais', 'fer', 'f', 'i'),
  g3('venir', 'viens viens vient venons venez viennent', 'ven', 'viendr', 'v', 'in'), g3('prendre', 'prends prends prend prenons prenez prennent', 'pren', 'prendr', 'pr', 'i'),
  g3('pouvoir', 'peux peux peut pouvons pouvez peuvent', 'pouv', 'pourr', 'p', 'u'), g3('vouloir', 'veux veux veut voulons voulez veulent', 'voul', 'voudr', 'voul', 'u'),
  g3('dire', 'dis dis dit disons dites disent', 'dis', 'dir', 'd', 'i'), g3('voir', 'vois vois voit voyons voyez voient', 'voy', 'verr', 'v', 'i'),
  g3('devoir', 'dois dois doit devons devez doivent', 'dev', 'devr', 'd', 'u'), g3('savoir', 'sais sais sait savons savez savent', 'sav', 'saur', 's', 'u'),
  g3('mettre', 'mets mets met mettons mettez mettent', 'mett', 'mettr', 'm', 'i'), g3('partir', 'pars pars part partons partez partent', 'part', 'partir', 'part', 'i'),
  g3('écrire', 'écris écris écrit écrivons écrivez écrivent', 'écriv', 'écrir', 'écriv', 'i'),
];
// Fausses formes : autres personnes au même temps, puis même personne à d’autres temps.
const conjuguer = (id, titre, niveau, verbes, questions, regle, liees) => G(id, titre, FR, niveau, 'langue', questions, (rnd) => {
  const v = pris(rnd, verbes), t = pris(rnd, Object.keys(TEMPS)), p = ent(rnd, 0, 5), r = dit(p, v[t][p]);
  const autres = melange(rnd, [0, 1, 2, 3, 4, 5].filter((k) => k !== p)).map((k) => dit(p, v[t][k])), temps = melange(rnd, Object.keys(TEMPS).filter((k) => k !== t)).map((k) => dit(p, v[k][p]));
  return { q: `Conjugue ${cit(v.inf)} ${AU[t]}, à la ${PERS[p]}.`, a: txt(r, [temps[0], autres.find((x) => x !== r), temps[1], ...temps, ...autres]), e: `${maj(AU[t])}${NB}: ${[0, 1, 2, 3, 4, 5].map((k) => dit(k, v[t][k])).join(', ')}.${regle}` };
}, liees);
conjuguer('conjugaison-1er-groupe', 'Conjuguer un verbe en -er', '6e', V1, [1406], '');
conjuguer('conjugaison-2e-groupe', 'Conjuguer un verbe du 2e groupe', '6e', V2, [1835], '');
conjuguer('conjugaison-3e-groupe', 'Conjuguer un verbe irrégulier', '5e', V3, [944, 1407, 1459, 1927, 2226], '');

const COMPOSES = [['passé composé', FUT.map((_, i) => ['ai', 'as', 'a', 'avons', 'avez', 'ont'][i])], ['plus-que-parfait', IMP.map((t) => `av${t}`)], ['futur antérieur', FUT.map((t) => `aur${t}`)], ['conditionnel passé', IMP.map((t) => `aur${t}`)]];
const PPA = [['manger', 'mangé'], ['chanter', 'chanté'], ['finir', 'fini'], ['prendre', 'pris'], ['voir', 'vu'], ['faire', 'fait'], ['écrire', 'écrit'], ['lire', 'lu'], ['dormir', 'dormi'], ['gagner', 'gagné'], ['choisir', 'choisi'], ['boire', 'bu'], ['attendre', 'attendu'], ['ouvrir', 'ouvert']];
const REGLE_COMPOSE = ['auxiliaire au présent', 'auxiliaire à l’imparfait', 'auxiliaire au futur', 'auxiliaire au conditionnel présent'];
G('temps-composes', 'Former et reconnaître les temps composés', FR, '4e', 'langue', [942, 971, 1400, 1458, 2225], (rnd) => {
  const [inf, pp] = pris(rnd, PPA), i = ent(rnd, 0, 3), p = ent(rnd, 0, 5), f = (k) => dit(p, `${COMPOSES[k][1][p]} ${pp}`), aut = melange(rnd, [0, 1, 2, 3].filter((k) => k !== i));
  const e = `${cit(f(i))}${NB}: ${REGLE_COMPOSE[i]} + participe passé, c’est le ${COMPOSES[i][0]}.`;
  return rnd() < 0.5 ? { q: `À quel temps est ${cit(f(i))}${NB}?`, a: [i, ...aut].map((k) => maj(COMPOSES[k][0])), e } : { q: `Conjugue ${cit(inf)} au ${COMPOSES[i][0]}, à la ${PERS[p]}.`, a: [i, ...aut].map(f), e };
}, [972]);
G('reconnaitre-temps', 'Reconnaître le temps d’un verbe', FL, '6e', 'langue', [1399, 1401, 1403, 1914, 2224, 15295], (rnd) => {
  const v = rnd() < 0.6 ? pris(rnd, V1) : pris(rnd, V3), t = pris(rnd, Object.keys(TEMPS)), p = ent(rnd, 0, 5), f = v[t][p];
  const autres = Object.keys(TEMPS).filter((k) => k !== t && v[k][p] !== f);
  if (autres.length < 4) { const w = V1[p]; return { q: `À quel temps est conjugué ${cit(dit(p, w[t][p]))}${NB}?`, a: [t, ...melange(rnd, Object.keys(TEMPS).filter((k) => k !== t)).slice(0, 3)].map((k) => maj(TEMPS[k])), e: `${maj(w.inf)} ${AU[t]}${NB}: ${dit(p, w[t][p])}.` }; }
  return { q: `À quel temps est conjugué ${cit(dit(p, f))}${NB}?`, a: [t, ...melange(rnd, autres).slice(0, 3)].map((k) => maj(TEMPS[k])), e: `${maj(v.inf)} ${AU[t]}${NB}: ${[0, 2, 3].map((k) => dit(k, v[t][k])).join(', ')}…` };
});
const SUBJ = [['être', 'soit', 'soyons', 'soient'], ['avoir', 'ait', 'ayons', 'aient'], ['aller', 'aille', 'allions', 'aillent'], ['faire', 'fasse', 'fassions', 'fassent'], ['venir', 'vienne', 'venions', 'viennent'], ['prendre', 'prenne', 'prenions', 'prennent'], ['pouvoir', 'puisse', 'puissions', 'puissent'], ['savoir', 'sache', 'sachions', 'sachent'], ['partir', 'parte', 'partions', 'partent'], ['mettre', 'mette', 'mettions', 'mettent'], ['écrire', 'écrive', 'écrivions', 'écrivent'], ['dire', 'dise', 'disions', 'disent']];
G('subjonctif-present', 'Subjonctif présent', FR, '4e', 'langue', [970], (rnd) => {
  const s = pris(rnd, SUBJ), v = V3.find((x) => x.inf === s[0]), k = ent(rnd, 0, 2), p = [2, 3, 5][k], r = s[k + 1], deb = pris(rnd, ['Il faut', 'Je veux', 'Il est possible', 'Je doute']), que = ['qu’il', 'que nous', 'qu’ils'][k];
  return { q: `Complète${NB}: ${cit(`${deb} ${que} ___.`)} (${s[0]})`, a: txt(r, [v.pr[p], v.fu[p], v.co[p], v.ps[p], v.pr[2]]), e: `Après ${cit(`${deb.toLowerCase()} que`)}, on emploie le subjonctif${NB}: ${que} ${r}.` };
}, [969, 962, 1402]);
const INFIN = [['nous finissons', 'finir', 'finisser', 'finer', 'finissoir'], ['ils vont', 'aller', 'voir', 'venir', 'vouloir'], ['tu dois', 'devoir', 'doiver', 'doire', 'devenir'], ['ils peuvent', 'pouvoir', 'peuver', 'pleuvoir', 'peupler'], ['nous voyons', 'voir', 'voyer', 'vouloir', 'voyager'], ['il vient', 'venir', 'vienner', 'vendre', 'voir'], ['je sais', 'savoir', 'saisir', 'saver', 'saire'], ['ils veulent', 'vouloir', 'veuler', 'voler', 'voir'], ['nous faisons', 'faire', 'faiser', 'fausser', 'falloir'], ['il aura', 'avoir', 'aurer', 'être', 'oser'], ['ils seront', 'être', 'serrer', 'servir', 'savoir'], ['nous irons', 'aller', 'irer', 'errer', 'être'], ['ils prirent', 'prendre', 'prier', 'priver', 'prirer'], ['il mit', 'mettre', 'miter', 'mimer', 'mentir'], ['nous buvons', 'boire', 'buver', 'bouillir', 'bouger'], ['ils lisent', 'lire', 'liser', 'lisser', 'lier'], ['vous dites', 'dire', 'diter', 'dicter', 'devoir'], ['il craint', 'craindre', 'crainer', 'craquer', 'crier'], ['ils eurent', 'avoir', 'être', 'heurter', 'eurer'], ['nous connaissons', 'connaître', 'connaisser', 'connir', 'connecter'], ['tu cours', 'courir', 'courer', 'couvrir', 'coudre'], ['il peint', 'peindre', 'peiner', 'peinter', 'peigner'], ['ils naquirent', 'naître', 'nager', 'naquer', 'nacrer'], ['je tiens', 'tenir', 'tiendre', 'tinter', 'tendre']];
G('infinitif', 'Retrouver l’infinitif', FL, '6e', 'table', [1920, 15378], (rnd) => {
  const [f, r, ...x] = pris(rnd, INFIN);
  return { q: `Quel est l’infinitif du verbe dans ${cit(f)}${NB}?`, a: [r, ...x], e: `${cit(f)} est une forme du verbe ${r}.` };
});
const GROUPES = [['chanter', 1], ['jouer', 1], ['manger', 1], ['appeler', 1], ['envoyer', 1], ['crier', 1], ['nettoyer', 1], ['lancer', 1], ['tirer', 1], ['finir', 2, 'finissons'], ['choisir', 2, 'choisissons'], ['grandir', 2, 'grandissons'], ['rougir', 2, 'rougissons'], ['réussir', 2, 'réussissons'], ['obéir', 2, 'obéissons'], ['bâtir', 2, 'bâtissons'], ['réfléchir', 2, 'réfléchissons'], ['applaudir', 2, 'applaudissons'], ['aller', 3], ['partir', 3, 'partons'], ['venir', 3, 'venons'], ['courir', 3, 'courons'], ['dormir', 3, 'dormons'], ['ouvrir', 3, 'ouvrons'], ['offrir', 3, 'offrons'], ['tenir', 3, 'tenons'], ['servir', 3, 'servons'], ['sentir', 3, 'sentons'], ['prendre', 3], ['faire', 3], ['voir', 3], ['boire', 3], ['mettre', 3], ['écrire', 3]];
G('groupe-verbe', 'Groupe d’un verbe', FL, '6e', 'table', [1405, 15377], (rnd) => {
  const [v, g, n] = pris(rnd, GROUPES), T = ['1er groupe', '2e groupe', '3e groupe', 'Aucun groupe'];
  return { q: `À quel groupe appartient le verbe ${cit(v)}${NB}?`, a: [T[g - 1], ...T.filter((_, i) => i !== g - 1)], e: g === 1 ? `${maj(v)} se termine par -er et se conjugue régulièrement${NB}: 1er groupe.` : g === 2 ? `Infinitif en -ir et ${cit(`nous ${n}`)} avec -issons${NB}: 2e groupe.` : v === 'aller' ? 'Aller est irrégulier (je vais, nous allons) : malgré son -er, il est du 3e groupe.'.replace(' :', `${NB}:`) : n ? `On dit ${cit(`nous ${n}`)}, sans -issons${NB}: 3e groupe.` : `Son infinitif ne se termine ni par -er ni par -ir${NB}: 3e groupe.` };
});
const PARTICIPES = [['prendre', 'pris', 'prendu', 'prit', 'prendé'], ['mettre', 'mis', 'metté', 'mit', 'mettu'], ['faire', 'fait', 'faisé', 'fais', 'faisu'], ['écrire', 'écrit', 'écris', 'écrivé', 'écrivu'], ['dire', 'dit', 'dis', 'disé', 'disu'], ['voir', 'vu', 'voyu', 'vit', 'voyé'], ['boire', 'bu', 'boivu', 'but', 'buvé'], ['lire', 'lu', 'lis', 'lisé', 'lut'], ['savoir', 'su', 'savu', 'sut', 'savé'], ['pouvoir', 'pu', 'pouvu', 'put', 'pouvé'], ['vouloir', 'voulu', 'voulé', 'voulut', 'veulu'], ['devoir', 'dû', 'devu', 'dut', 'devé'], ['venir', 'venu', 'veni', 'vint', 'vené'], ['tenir', 'tenu', 'teni', 'tint', 'tené'], ['ouvrir', 'ouvert', 'ouvri', 'ouvru', 'ouvré'], ['offrir', 'offert', 'offri', 'offru', 'offré'], ['mourir', 'mort', 'mouru', 'mouri', 'mourut'], ['naître', 'né', 'naîtré', 'naqui', 'naissu'], ['courir', 'couru', 'couri', 'courut', 'couré'], ['vivre', 'vécu', 'vivu', 'vivé', 'vit'], ['peindre', 'peint', 'peindu', 'peins', 'peigné'], ['recevoir', 'reçu', 'recevu', 'reçut', 'recevé'], ['craindre', 'craint', 'craindu', 'crains', 'craigné'], ['rendre', 'rendu', 'rendé', 'rends', 'rendit'], ['partir', 'parti', 'partu', 'partit', 'parté'], ['croire', 'cru', 'croyu', 'crut', 'croyé'], ['avoir', 'eu', 'avu', 'eut', 'avé'], ['être', 'été', 'êtu', 'fut', 'était']];
G('participe-passe', 'Participe passé d’un verbe', FL, '6e', 'table', [1929, 15297], (rnd) => {
  const [v, r, ...x] = pris(rnd, PARTICIPES);
  return { q: `Quel est le participe passé du verbe ${cit(v)}${NB}?`, a: [r, ...x], e: ['né', 'mort', 'venu', 'parti'].includes(r) ? `On dit${NB}: il est ${r}.` : `On dit${NB}: il a ${r}.` };
});

// ---------------------------------------------------------------- français : accords

const terms = (m) => [m, `${m}e`, `${m}s`, `${m}es`]; // ms, fs, mp, fp
G('participe-etre', 'Accord du participe passé avec être', FR, '5e', 'langue', [1424, 1426], (rnd) => {
  const [s, i, aux] = pris(rnd, [['Elle', 1, 'est'], ['Elles', 3, 'sont'], ['Ils', 2, 'sont'], ['Il', 0, 'est'], ['Ma sœur', 1, 'est'], ['Mes parents', 2, 'sont'], ['Mes cousines', 3, 'sont'], ['Mon voisin', 0, 'est'], ['Les filles', 3, 'sont'], ['Les garçons', 2, 'sont']]), g = ['masculin singulier', 'féminin singulier', 'masculin pluriel', 'féminin pluriel'];
  const [v, m] = pris(rnd, [['partir', 'parti'], ['arriver', 'arrivé'], ['sortir', 'sorti'], ['venir', 'venu'], ['rentrer', 'rentré'], ['tomber', 'tombé'], ['se laver', 'lavé'], ['se lever', 'levé'], ['se réveiller', 'réveillé']]), se = v.startsWith('se '), T = terms(m);
  return { q: `Complète${NB}: ${cit(`${s} ${se ? (aux === 'est' ? 's’est' : 'se sont') : aux} ___ ${se ? 'tôt' : 'hier'}.`)} (${v})`, a: [T[i], ...T.filter((_, k) => k !== i)], e: `Avec être, le participe s’accorde avec le sujet${NB}: ${cit(s)} est au ${g[i]}, donc ${cit(T[i])}.` };
});
G('participe-avoir', 'Accord du participe passé avec avoir', FL, '4e', 'langue', [1425, 15302], (rnd) => {
  const [n, i, v, m] = pris(rnd, [['pommes', 3, 'manger', 'mangé'], ['fleurs', 3, 'cueillir', 'cueilli'], ['livres', 2, 'acheter', 'acheté'], ['chansons', 3, 'écouter', 'écouté'], ['films', 2, 'regarder', 'regardé'], ['photos', 3, 'perdre', 'perdu'], ['gâteaux', 2, 'manger', 'mangé'], ['lettre', 1, 'envoyer', 'envoyé'], ['robe', 1, 'choisir', 'choisi'], ['vélo', 0, 'réparer', 'réparé'], ['histoire', 1, 'raconter', 'raconté'], ['exercice', 0, 'finir', 'fini'], ['clés', 3, 'trouver', 'trouvé'], ['cahiers', 2, 'ranger', 'rangé']]), T = terms(m), avant = rnd() < 0.65;
  const det = i > 1 ? 'les' : /^[aeiouhé]/.test(n) ? 'l’' : i === 1 ? 'la' : 'le', gn = det === 'l’' ? `l’${n}` : `${det} ${n}`, suj = pris(rnd, ['j’ai', 'tu as', 'Paul a', 'nous avons']), j = avant ? i : 0;
  return { q: avant ? `Complète${NB}: ${cit(`Voici ${gn} que ${suj} ___.`)} (${v})` : `Complète${NB}: ${cit(`${maj(suj)} ___ ${gn}.`)} (${v})`, a: [T[j], ...T.filter((_, k) => k !== j)], e: avant ? `Le complément ${cit(gn)} est placé avant le verbe${NB}: avec avoir, le participe s’accorde avec lui, donc ${cit(T[i])}.` : `Le complément ${cit(gn)} est placé après le verbe${NB}: avec avoir, le participe ne s’accorde pas, donc ${cit(T[0])}.` };
}, [974, 15301]);
G('accord-sujet-verbe', 'Accord du verbe avec le sujet', FR, '6e', 'langue', [1422, 1462], (rnd) => {
  if (rnd() < 0.5) {
    const [s, p] = pris(rnd, [['Les enfants', 1], ['Le fils de mes voisins', 0], ['Les chats du voisin', 1], ['Mes amis et moi', 2], ['La sœur de mes amis', 0], ['Paul et Léa', 1], ['Le chien des voisines', 0], ['Les élèves de cette classe', 1], ['Toi et ton frère', 3]]), v = pris(rnd, V1.filter((x) => ['jouer', 'marcher', 'danser', 'sauter', 'chanter', 'dessiner', 'rêver'].includes(x.inf))), k = [2, 5, 3, 4][p];
    return { q: `Complète${NB}: ${cit(`${s} ___ dans le jardin.`)} (${v.inf}, présent)`, a: txt(v.pr[k], melange(rnd, [v.pr[1], v.inf, v.pr[5], v.pr[2], v.pr[4]])), e: `Le sujet est ${cit(s)}, on peut le remplacer par ${cit(PRON[k])}${NB}: ${PRON[k]} ${v.pr[k]}.` };
  }
  const [s, noyau, p] = pris(rnd, [['La boîte de chocolats', 'boîte', 0], ['Les clés de la voiture', 'clés', 1], ['La liste des courses', 'liste', 0], ['Le sac de billes', 'sac', 0], ['Les pages du livre', 'pages', 1], ['Le panier de cerises', 'panier', 0], ['Les roues du vélo', 'roues', 1], ['La pile de cahiers', 'pile', 0], ['Les lunettes de Papi', 'lunettes', 1], ['Le bouquet de fleurs', 'bouquet', 0]]);
  const [inf, f] = pris(rnd, [['être', ['est', 'sont', 'es', 'ait']], ['rester', ['reste', 'restent', 'restes', 'rester']], ['traîner', ['traîne', 'traînent', 'traînes', 'traîner']]]);
  return { q: `Complète${NB}: ${cit(`${s} ___ sur la table.`)} (${inf}, présent)`, a: [f[p], ...f.filter((x) => x !== f[p])], e: `Le verbe s’accorde avec le nom principal, ${cit(noyau)}, au ${p ? 'pluriel' : 'singulier'}${NB}: ${cit(f[p])}.` };
});
G('accord-adjectif', 'Accord de l’adjectif', FR, '6e', 'langue', [1423], (rnd) => {
  const [n, i] = pris(rnd, [['des fleurs', 3], ['des murs', 2], ['une porte', 1], ['un mur', 0], ['des portes', 3], ['une chemise', 1], ['des vélos', 2], ['des tables', 3], ['un sac', 0], ['une jupe', 1], ['des cahiers', 2], ['des assiettes', 3]]);
  const T = pris(rnd, [['blanc', 'blanche', 'blancs', 'blanches'], ['vert', 'verte', 'verts', 'vertes'], ['léger', 'légère', 'légers', 'légères'], ['neuf', 'neuve', 'neufs', 'neuves'], ['noir', 'noire', 'noirs', 'noires'], ['brillant', 'brillante', 'brillants', 'brillantes'], ['violet', 'violette', 'violets', 'violettes'], ['sec', 'sèche', 'secs', 'sèches'], ['bleu', 'bleue', 'bleus', 'bleues']]);
  return { q: `Complète avec l’adjectif ${cit(T[0])} bien accordé${NB}: ${cit(`${n} ___`)}.`, a: [T[i], ...melange(rnd, T.filter((_, k) => k !== i))], e: `${maj(n)}${NB}: ${['masculin singulier', 'féminin singulier', 'masculin pluriel', 'féminin pluriel'][i]}, donc ${cit(T[i])}.` };
});
const PLURIELS = [['un cheval', 'chevaux'], ['un journal', 'journaux'], ['un animal', 'animaux'], ['un hôpital', 'hôpitaux'], ['un canal', 'canaux'], ['un bocal', 'bocaux'], ['un signal', 'signaux'], ['un bal', 'bals'], ['un carnaval', 'carnavals'], ['un festival', 'festivals'], ['un récital', 'récitals'], ['un chacal', 'chacals'], ['un travail', 'travaux'], ['un vitrail', 'vitraux'], ['un corail', 'coraux'], ['un détail', 'détails'], ['un portail', 'portails'], ['un éventail', 'éventails'], ['un bijou', 'bijoux'], ['un caillou', 'cailloux'], ['un chou', 'choux'], ['un genou', 'genoux'], ['un hibou', 'hiboux'], ['un joujou', 'joujoux'], ['un pou', 'poux'], ['un clou', 'clous'], ['un trou', 'trous'], ['un kangourou', 'kangourous'], ['un verrou', 'verrous'], ['un cou', 'cous'], ['un bateau', 'bateaux'], ['un gâteau', 'gâteaux'], ['un oiseau', 'oiseaux'], ['un château', 'châteaux'], ['un feu', 'feux'], ['un jeu', 'jeux'], ['un cheveu', 'cheveux'], ['un neveu', 'neveux'], ['un pneu', 'pneus'], ['un œil', 'yeux'], ['un nez', 'nez'], ['une souris', 'souris'], ['une noix', 'noix'], ['un prix', 'prix']];
const REGLE_PLURIEL = (s, p) => (s === p ? 'les noms en -s, -x ou -z ne changent pas au pluriel' : /al$/.test(s) ? (p.endsWith('aux') ? 'les noms en -al font leur pluriel en -aux, sauf quelques exceptions comme bal ou festival' : 'c’est une exception aux noms en -al, comme bal, carnaval ou festival') : /ail$/.test(s) ? (p.endsWith('aux') ? 'quelques noms en -ail font leur pluriel en -aux, comme travail, vitrail et corail' : 'la plupart des noms en -ail prennent simplement un -s') : /ou$/.test(s) ? (p.endsWith('x') ? 'sept noms en -ou prennent un -x : bijou, caillou, chou, genou, hibou, joujou, pou'.replace(' :', `${NB}:`) : 'les noms en -ou prennent un -s, sauf sept exceptions (bijou, caillou, chou, genou, hibou, joujou, pou)') : /eu$/.test(s) ? (p.endsWith('x') ? 'les noms en -eu prennent un -x, sauf pneu et bleu' : 'pneu est une exception aux noms en -eu') : /eau$/.test(s) ? 'les noms en -eau prennent un -x' : 'ce pluriel est irrégulier');
G('pluriel-noms', 'Pluriel des noms', FL, '6e', 'table', [1915, 1926, 15288, 15289, 15290], (rnd) => {
  const [n, p] = pris(rnd, PLURIELS), s = n.split(' ')[1];
  const f = s === p ? [`${s.slice(0, -1)}s`, `${s.slice(0, -1)}x`, `${s}es`, `${s}s`, `${s}x`] : s === 'œil' ? ['œils', 'œux', 'yeuxs'] : [/ai?l$/.test(s) && p.endsWith('s') ? s.replace(/ai?l$/, 'aux') : `${s}s`, /ai?l$/.test(s) ? s.replace(/ai?l$/, 'eaux') : `${s}x`, s, `${s}es`, `${s}s`];
  return { q: `Quel est le pluriel de ${cit(n)}${NB}?`, a: txt(`des ${p}`, melange(rnd, f.filter((x) => x !== p).slice(0, 4)).map((x) => `des ${x}`)), e: `${maj(`des ${p}`)}${NB}: ${REGLE_PLURIEL(s, p)}.` };
});
const FEMININS = [['heureux', 'heureuse', 'heureuxe', 'heureusse', 'heureue'], ['frais', 'fraîche', 'fraise', 'fraisse', 'frêche'], ['blanc', 'blanche', 'blance', 'blanque', 'blansse'], ['sec', 'sèche', 'sèque', 'sece', 'sesse'], ['long', 'longue', 'longe', 'lonque', 'longeuse'], ['neuf', 'neuve', 'neuffe', 'neufe', 'neuvre'], ['doux', 'douce', 'douse', 'douxe', 'dousse'], ['roux', 'rousse', 'rouxe', 'rouse', 'rouce'], ['faux', 'fausse', 'fauxe', 'fause', 'fauce'], ['vieux', 'vieille', 'vieuse', 'vieuxe', 'viele'], ['beau', 'belle', 'beaue', 'bele', 'beause'], ['nouveau', 'nouvelle', 'nouveaue', 'nouvele', 'nouveause'], ['fou', 'folle', 'foue', 'fole', 'fouse'], ['gentil', 'gentille', 'gentilse', 'gentie', 'gentilice'], ['bon', 'bonne', 'bone', 'bonse', 'bonte'], ['public', 'publique', 'publice', 'publicque', 'publiche'], ['grec', 'grecque', 'grèque', 'grece', 'grèche'], ['favori', 'favorite', 'favorie', 'favorise', 'favorisse'], ['léger', 'légère', 'légere', 'légerre', 'légeuse'], ['actif', 'active', 'actife', 'actiffe', 'activre'], ['jaloux', 'jalouse', 'jalouxe', 'jalousse', 'jalouce'], ['menteur', 'menteuse', 'menteure', 'mentrice', 'menteusse'], ['créateur', 'créatrice', 'créateure', 'créateuse', 'créatrisse'], ['secret', 'secrète', 'secrette', 'secrese', 'secretesse'], ['gros', 'grosse', 'grose', 'groce', 'grosche'], ['épais', 'épaisse', 'épaise', 'épaiche', 'épaice'], ['muet', 'muette', 'muète', 'muete', 'muesse'], ['cruel', 'cruelle', 'cruele', 'cruèle', 'crueuse'], ['ancien', 'ancienne', 'anciene', 'anciène', 'ancieuse'], ['franc', 'franche', 'france', 'franque', 'fransse'].filter((x) => x !== 'franque')].filter((t) => t.length === 5);
G('feminin-adjectif', 'Féminin des adjectifs', FL, '6e', 'table', [1922, 15291], (rnd) => {
  const [m, f, ...x] = pris(rnd, FEMININS);
  return { q: `Quel est le féminin de l’adjectif ${cit(m)}${NB}?`, a: [f, ...x], e: `On dit${NB}: ${m} au masculin, ${f} au féminin.` };
});

// ---------------------------------------------------------------- français : homophones

const trou = (id, titre, sujets, niveau, questions, choix, cas) => G(id, titre, sujets, niveau, 'langue', questions, (rnd) => {
  const [bon, phrases, aide] = pris(rnd, cas), p = pris(rnd, phrases), s = Array.isArray(p) ? p.map((m) => (Array.isArray(m) ? pris(rnd, m) : m)).join(' ') : p;
  const debut = s.startsWith('___'), M2 = (x) => (debut ? maj(x) : x);
  return { q: `Complète${NB}: ${cit(s)}`, a: [M2(bon), ...melange(rnd, choix.filter((x) => x !== bon)).slice(0, 3).map(M2)], e: `${aide} ${cit(s.replace('___', M2(bon)).replace(/ \(.*\)$/, ''))}.`.replace(/([.!?…])\u00a0»\.$/, `$1${NB}»`) };
});
const QUI = ['Il', 'Elle', 'Léa', 'Hugo', 'Ma sœur', 'Le voisin', 'Mon ami'], EUX = ['Ils', 'Les élèves', 'Mes parents', 'Mes amis', 'Les voisins'];
trou('homophones-a', 'Homophones a / à', FR, '6e', [1411, 1412], ['a', 'à', 'as', 'ah'], [
  ['a', [[QUI, '___', ['mangé toute la tarte.', 'oublié son cahier.', 'un chat noir.', 'terminé son exercice.', 'raison.', 'très faim.']]], `On peut dire ${cit('avait')}${NB}: c’est le verbe avoir, sans accent.`],
  ['à', [[['Je vais', 'Nous allons', 'Elle retourne', 'Ils arrivent'], '___', ['Paris demain.', 'la piscine.', 'l’école.', 'la gare.', 'Lyon ce soir.', 'la plage.']]], `On ne peut pas dire ${cit('avait')}${NB}: c’est la préposition, avec un accent.`],
]);
trou('homophones-et', 'Homophones et / est', FR, '6e', [1413, 2231], ['et', 'est', 'es', 'ai'], [
  ['est', [[['Mon frère', 'Le chat', 'Paul', 'Ce livre', 'Mon cousin'], '___', ['très grand.', 'sous la table.', 'dans le salon.', 'encore là.']], [['Mon frère', 'Paul', 'Le train'], '___ déjà parti.']], `On peut dire ${cit('était')}${NB}: c’est le verbe être.`],
  ['et', [[['Le chien', 'Paul', 'Mon père'], '___', ['le chat jouent.', 'Léa arrivent.', 'ma mère discutent.']], [['Il prend du pain', 'J’achète du lait'], '___', ['du beurre.', 'du fromage.', 'des œufs.']]], `On peut dire ${cit('et puis')}${NB}: c’est le mot qui relie.`],
]);
trou('homophones-on', 'Homophones on / ont', FR, '6e', [1415, 2232], ['on', 'ont', 'sont', 'vont'], [
  ['ont', [[EUX, '___', ['terminé l’exercice.', 'trouvé la solution.', 'mangé une pizza.', 'un nouveau chien.', 'gagné le match.']]], `On peut dire ${cit('avaient')}${NB}: c’est le verbe avoir.`],
  ['on', ['___ frappe à la porte.', '___ part en vacances demain.', '___ entend la pluie.', 'Quand ___ travaille, le temps passe vite.', 'Ce soir, ___ va au cinéma.', 'Ici, ___ parle français.'], `On peut dire ${cit('il')}${NB}: c’est le pronom.`],
]);
trou('homophones-ou', 'Homophones ou / où', FR, '6e', [1416, 2233], ['ou', 'où', 'houx', 'août'], [
  ['où', ['___ vas-tu cet été ?', '___ as-tu rangé mes clés ?', 'Je ne sais pas ___ il habite.', 'Voici la ville ___ je suis né.', 'Le jour ___ il est parti, il pleuvait.', 'Dis-moi ___ tu vas.'], `Il indique le lieu ou le moment${NB}: avec un accent.`],
  ['ou', [['Veux-tu', ['du thé', 'de l’eau', 'du pain'], '___', ['du café ?', 'du jus ?', 'des céréales ?']], [['Tu viens', 'Il part'], ['lundi', 'demain'], '___', ['mardi ?', 'jeudi ?']]], `On peut dire ${cit('ou bien')}${NB}: sans accent.`],
].map((c) => [c[0], c[1].map((p) => (Array.isArray(p) ? p.map((m) => (Array.isArray(m) ? m.map((x) => x.replace(' ?', `${NB}?`)) : m)) : p.replace(' ?', `${NB}?`))), c[2]]));
trou('homophones-son', 'Homophones son / sont', FR, '6e', [1417], ['son', 'sont', 'ont', 's’ont'], [
  ['sont', [[EUX, '___', ['en retard.', 'dans le salon.', 'à la maison.', 'en vacances.', 'très contents.', 'partis hier.']]], `On peut dire ${cit('étaient')}${NB}: c’est le verbe être.`],
  ['son', [[QUI.slice(0, 5), ['a perdu', 'cherche', 'range', 'prête'], '___', ['cartable.', 'vélo.', 'livre.', 'manteau.', 'stylo.']]], `On peut dire ${cit('mon')}${NB}: c’est le déterminant possessif.`],
]);
trou('homophones-ses', 'Homophones ses / ces / c’est / s’est', FR, '6e', [1414, 1418, 2234], ['ses', 'ces', 'c’est', 's’est'], [
  ['ses', [[QUI, ['a oublié', 'cherche', 'range'], '___', ['affaires (les siennes).', 'cahiers (les siens).', 'chaussures (les siennes).']]], `On peut dire ${cit('mes')}${NB}: c’est le possessif.`],
  ['ces', [[['Regarde', 'Donne-moi', 'Je voudrais'], '___', ['fleurs (celles-là).', 'livres (ceux-là).', 'photos (celles-là).']]], `On montre quelque chose${NB}: c’est le démonstratif.`],
  ['c’est', ['___ une très bonne idée.', '___ mon meilleur ami.', 'Je crois que ___ la bonne réponse.', '___ aujourd’hui la rentrée.', 'Écoute, ___ ma chanson préférée.'], `On peut dire ${cit('cela est')}.`],
  ['s’est', [[QUI, '___', ['trompé d’heure.', 'levé tôt.', 'endormi vite.', 'caché derrière l’arbre.']].map((m, i) => (i === 0 ? ['Il', 'Hugo', 'Le voisin', 'Mon ami'] : m))], `C’est un verbe pronominal (se tromper, se lever…)${NB}: on peut dire ${cit('je me suis')}.`],
]);
trou('homophones-se', 'Homophones se / ce', FR, '6e', [1461], ['se', 'ce', 'ceux', 'ses'], [
  ['se', [[QUI, '___', ['lève tôt chaque matin.', 'promène dans le parc.', 'cache derrière la porte.', 'prépare pour le match.', 'brosse les dents.']]], `Il est devant un verbe (se lever, se promener…)${NB}: on peut dire ${cit('je me')}.`],
  ['ce', [[['J’aime', 'Je connais', 'Regarde', 'Prends'], '___', ['film.', 'livre.', 'garçon.', 'chemin.', 'jeu.']], ['___', ['chien', 'garçon', 'vélo'], 'est à mon voisin.'].map((x, i) => (i === 1 ? ['chien', 'vélo', 'ballon'] : x))], `Il est devant un nom et sert à montrer${NB}: c’est le démonstratif.`],
]);
trou('homophones-la', 'Homophones la / là / l’a', FR, '6e', [1419], ['la', 'là', 'l’a', 'l’as'], [
  ['l’a', [[['Ce film,', 'Ce livre,', 'Ce jeu,', 'Mon stylo,'], ['il', 'elle', 'Paul'], '___', ['déjà vu.', 'oublié chez lui.', 'perdu hier.', 'prêté à un ami.']]], `On peut dire ${cit('l’avait')}${NB}: c’est le verbe avoir.`],
  ['la', [[['Ferme', 'Ouvre', 'Regarde', 'Je vois'], '___', ['porte.', 'fenêtre.', 'boîte.', 'voiture.']]], `Il est devant un nom féminin, on peut dire ${cit('une')}${NB}: c’est l’article.`],
  ['là', ['Pose ton sac ___, près de la porte.', 'Ne bouge pas, reste ___.', 'Assieds-toi ___, sur cette chaise.', 'Qui est ___, derrière le mur ?'.replace(' ?', `${NB}?`)], `On peut dire ${cit('ici')}${NB}: il indique le lieu, avec un accent.`],
]);
trou('homophones-peu', 'Homophones peu / peut / peux', FR, '6e', [1420], ['peu', 'peut', 'peux', 'peuvent'], [
  ['peut', [[QUI, '___', ['venir avec nous.', 'sortir ce soir.', 'gagner la course.', 'nous aider.']]], `Verbe pouvoir avec il ou elle${NB}: ${cit('il peut')}, avec un -t.`],
  ['peux', [[['Je', 'Tu'], '___', ['venir avec nous.', 'sortir ce soir.', 'gagner la course.', 'fermer la porte.']]], `Verbe pouvoir avec je ou tu${NB}: ${cit('je peux, tu peux')}, avec un -x.`],
  ['peu', [[['Il mange', 'Elle dort', 'Nous parlons', 'Il travaille'], ['très', 'trop'], '___.'], [['Il reste', 'Ajoute'], 'un ___ de', ['sel.', 'lait.', 'pain.']]], `C’est le contraire de ${cit('beaucoup')}${NB}: il s’écrit peu.`],
]);
trou('homophones-leur', 'Homophones leur / leurs', FR, '5e', [1421], ['leur', 'leurs', 'l’heure', 'leurre'], [
  ['leur', [[['Je', 'Tu', 'Paul', 'Le professeur'], '___', ['parle souvent.', 'donne un livre.', 'prête un ballon.']].map((m, i) => (i === 0 ? ['Il', 'Elle', 'Paul', 'Le professeur'] : m))], `Devant un verbe, on peut dire ${cit('lui')}${NB}: leur ne prend jamais de -s.`],
  ['leur', [[['Ils adorent', 'Mes voisins cherchent', 'Les enfants dessinent'], '___', ['chien.', 'chat.', 'maison.']]], `Devant un nom singulier, leur reste au singulier.`],
  ['leurs', [[['Ils rangent', 'Mes voisins cherchent', 'Les enfants oublient'], '___', ['affaires.', 'cahiers.', 'chaussures.', 'clés.']]], `Devant un nom pluriel, leurs prend un -s.`],
]);
G('homophones-quel', 'Quel, quelle, quels, quelles ou qu’elle', FR, '6e', 'langue', [1460], (rnd) => {
  const F = ['Quel', 'Quelle', 'Quels', 'Quelles'];
  if (rnd() < 0.2) { const s = pris(rnd, ['Je crois ___ a raison.', 'Il faut ___ parte tout de suite.', 'Voici le livre ___ préfère.', 'On dit ___ chante très bien.']); return { q: `Complète${NB}: ${cit(s)}`, a: ['qu’elle', ...melange(rnd, F).slice(0, 3).map((x) => x.toLowerCase())], e: `On peut dire ${cit('qu’il')}${NB}: c’est que + elle, donc ${cit('qu’elle')}.` }; }
  const [n, i] = pris(rnd, [['heure est-il', 1], ['jour sommes-nous', 0], ['livres préfères-tu', 2], ['chansons connais-tu', 3], ['âge as-tu', 0], ['couleur choisis-tu', 1], ['sports pratiques-tu', 2], ['chaussures mets-tu', 3], ['route faut-il prendre', 1], ['fruits aimes-tu', 2], ['langues parles-tu', 3], ['film regardes-tu', 0]]), nom = n.split(' ')[0];
  return { q: `Complète${NB}: ${cit(`___ ${n}${NB}?`)}`, a: [F[i], ...melange(rnd, [...F.filter((_, k) => k !== i), 'Qu’elle']).slice(0, 3)], e: `${maj(nom)} est au ${['masculin singulier', 'féminin singulier', 'masculin pluriel', 'féminin pluriel'][i]}, donc ${cit(F[i].toLowerCase())}.` };
});

// ---------------------------------------------------------------- français : grammaire et vocabulaire

const phraseGN = (rnd) => {
  const m = rnd() < 0.5, det = pris(rnd, m ? ['Le', 'Un', 'Ce', 'Mon', 'Notre'] : ['La', 'Une', 'Cette', 'Ma', 'Notre']), adj = pris(rnd, m ? ['petit', 'gros', 'joli', 'gentil'] : ['petite', 'grosse', 'jolie', 'gentille']);
  const nom = pris(rnd, m ? ['chat', 'chien', 'cheval', 'garçon', 'lapin'] : ['chatte', 'souris', 'fille', 'vache', 'tortue']), v = pris(rnd, ['dort', 'court', 'joue', 'mange', 'marche', 'saute']), adv = pris(rnd, ['souvent', 'toujours', 'tranquillement', 'rarement', 'beaucoup', 'lentement']);
  const prep = pris(rnd, ['dans', 'devant', 'derrière', 'près de', 'avec']), n2 = prep === 'avec' ? pris(rnd, ['Paul', 'Léa']) : pris(rnd, prep === 'près de' ? ['la maison', 'la rivière'] : ['le jardin', 'la maison', 'le garage']);
  return { s: `${det} ${adj} ${nom} ${v} ${adv} ${prep} ${n2}.`, 'Un déterminant': det, 'Un adjectif': adj, 'Un nom': nom, 'Un verbe': v, 'Un adverbe': adv, 'Une préposition': prep === 'près de' ? '' : prep };
};
const AIDE_NATURE = { 'Un déterminant': 'il est placé devant le nom et l’introduit', 'Un adjectif': 'il précise le nom et s’accorde avec lui', 'Un nom': 'il désigne un être ou une chose, avec un déterminant devant', 'Un verbe': 'il se conjugue', 'Un adverbe': 'il est invariable et précise le verbe', 'Une préposition': 'elle est invariable et introduit un complément', 'Un pronom': 'il remplace un nom' };
G('nature-mot', 'Nature d’un mot dans une phrase', FL, '6e', 'langue', [939, 1384, 1387, 1390, 1391, 1456, 1912, 1916, 15293], (rnd) => {
  const p = phraseGN(rnd), N = ['Un déterminant', 'Un adjectif', 'Un nom', 'Un verbe', 'Un adverbe', 'Une préposition'];
  if (rnd() < 0.15) { const pr = pris(rnd, ['Il', 'Elle']), mots = p.s.split(' ').slice(3).join(' '); return { q: `Quelle est la nature du mot ${cit(pr)} dans ${cit(`${pr} ${mots}`)}${NB}?`, a: ['Un pronom', ...melange(rnd, N).slice(0, 3)], e: `${pr}${NB}: ${AIDE_NATURE['Un pronom']}.` }; }
  const n = jusqua(() => pris(rnd, N), (x) => p[x]);
  return { q: `Quelle est la nature du mot ${cit(p[n])} dans ${cit(p.s)}${NB}?`, a: [n, ...melange(rnd, [...N.filter((x) => x !== n), 'Un pronom']).slice(0, 3)], e: `${cit(p[n])} est ${n.toLowerCase()}${NB}: ${AIDE_NATURE[n]}.` };
}, [1385, 1386, 1388, 1389, 15294, 15379, 15380, 15381, 15382]);
G('reperer-nature', 'Repérer un mot d’une nature donnée', FR, '6e', 'langue', [1837, 1923, 1924, 2240], (rnd) => {
  const p = jusqua(() => phraseGN(rnd), (x) => x['Une préposition']), N = ['Un déterminant', 'Un adjectif', 'Un nom', 'Un verbe', 'Un adverbe', 'Une préposition'], n = pris(rnd, N), quoi = { 'Un déterminant': 'un déterminant', 'Un adjectif': 'un adjectif', 'Un nom': 'un nom commun', 'Un verbe': 'un verbe conjugué', 'Un adverbe': 'un adverbe', 'Une préposition': 'une préposition' };
  return { q: `Dans ${cit(p.s)}, quel mot est ${quoi[n]}${NB}?`, a: [p[n], ...melange(rnd, N.filter((x) => x !== n)).slice(0, 3).map((x) => p[x])], e: `${cit(p[n])} est ${quoi[n]}${NB}: ${AIDE_NATURE[n]}.` };
}, [927, 2241]);
G('fonction-groupe', 'Fonction d’un groupe dans la phrase', FL, '6e', 'langue', [920, 928, 934, 989, 1392, 1393, 1394, 1397, 1398, 1469, 1913, 2227, 2228, 2230, 15292, 15383], (rnd) => {
  const S = pris(rnd, ['Léa', 'Hugo', 'mon frère', 'la voisine', 'le professeur', 'ma tante', 'Karim']), T = pris(rnd, ['Chaque matin', 'Le dimanche', 'Après le repas', 'Tous les jours', 'Le soir']), L = pris(rnd, ['dans le jardin', 'dans la cuisine', 'devant la maison', 'dans la cour', 'sur le balcon']);
  const [v, cod, coi] = pris(rnd, [['donne', 'des graines', 'aux oiseaux'], ['montre', 'un dessin', 'à sa sœur'], ['offre', 'des fleurs', 'à sa mère'], ['prête', 'un livre', 'à son ami'], ['raconte', 'une histoire', 'à son cousin'], ['lance', 'une balle', 'au chien'], ['lit', 'un poème', 'à sa grand-mère']]);
  const F = { Sujet: S, 'Complément d’objet direct (COD)': cod, 'Complément d’objet indirect (COI)': coi, 'Complément circonstanciel de temps': T, 'Complément circonstanciel de lieu': L }, k = Object.keys(F), f = pris(rnd, k), s = `${T}, ${S} ${v} ${cod} ${coi} ${L}.`;
  const aide = { Sujet: `qui ${v}${NB}?`, 'Complément d’objet direct (COD)': `${S} ${v} quoi${NB}?`, 'Complément d’objet indirect (COI)': `${S} ${v} ${cod} à qui${NB}?`, 'Complément circonstanciel de temps': `quand${NB}?`, 'Complément circonstanciel de lieu': `où${NB}?` };
  if (rnd() < 0.3) return { q: `Dans ${cit(s)}, quel groupe est ${f === 'Sujet' ? 'le sujet' : `le ${f.charAt(0).toLowerCase()}${f.slice(1)}`}${NB}?`, a: [F[f], ...melange(rnd, k.filter((x) => x !== f)).slice(0, 3).map((x) => F[x])].map(maj), e: `Il répond à la question ${cit(maj(aide[f]))}${NB}: ${F[f]}.` };
  return { q: `Dans ${cit(s)}, quelle est la fonction de ${cit(F[f])}${NB}?`, a: [f, ...melange(rnd, k.filter((x) => x !== f)).slice(0, 3)], e: `Il répond à la question ${cit(maj(aide[f]))}${NB}: ${f.charAt(0).toLowerCase()}${f.slice(1)}.` };
}, [1457]);
G('attribut-epithete', 'Attribut ou épithète', FL, '5e', 'langue', [921, 1395, 1396, 1918, 2229, 15298], (rnd) => {
  const [n, m, t] = pris(rnd, [['voiture', 0, 'roule vite'], ['maison', 0, 'domine la rue'], ['chat', 1, 'dort au soleil'], ['jardin', 1, 'attire les abeilles'], ['fille', 0, 'chante bien'], ['gâteau', 1, 'sort du four'], ['élève', 0, 'lève la main'], ['chien', 1, 'court dehors']]);
  const [am, af] = pris(rnd, ['élève', 'fille'].includes(n) ? [['studieux', 'studieuse'], ['bavard', 'bavarde'], ['souriant', 'souriante']] : ['chat', 'chien'].includes(n) ? [['noir', 'noire'], ['blanc', 'blanche'], ['affectueux', 'affectueuse']] : n === 'gâteau' ? [['délicieux', ''], ['doré', ''], ['moelleux', '']] : [['magnifique', 'magnifique'], ['minuscule', 'minuscule'], ['élégant', 'élégante']]), a = m ? am : af, ce = m ? 'Ce' : 'Cette', att = rnd() < 0.5, v = pris(rnd, ['est', 'semble', 'paraît', 'reste']);
  const F = ['Attribut du sujet', 'Épithète du nom', 'Complément d’objet direct (COD)', 'Complément circonstanciel', 'Sujet'];
  return { q: `Dans ${cit(att ? `${ce} ${n} ${v} ${a}.` : `${ce} ${n} ${a} ${t}.`)}, quelle est la fonction de ${cit(a)}${NB}?`, a: [F[att ? 0 : 1], F[att ? 1 : 0], ...melange(rnd, F.slice(2)).slice(0, 2)], e: att ? `${maj(a)} est relié au sujet par le verbe ${cit(v)}, un verbe d’état${NB}: c’est un attribut du sujet.` : `${maj(a)} est placé directement à côté du nom ${cit(n)}${NB}: c’est une épithète.` };
});
const dem = (s) => s.replace(/ ([?!])$/, `${NB}$1`);
G('type-phrase', 'Type de phrase', FR, '6e', 'langue', [986, 1427, 1428, 1429, 2238], (rnd) => {
  const [n, g] = pris(rnd, [['spectacle', 0], ['histoire', 1], ['film', 0], ['chanson', 1], ['paysage', 0], ['idée', 1], ['voyage', 0], ['surprise', 1]]), adj = pris(rnd, [['beau', 'belle'], ['magnifique', 'magnifique'], ['incroyable', 'incroyable']])[g];
  const v = pris(rnd, [['fermer la porte', 'Ferme la porte', 'fermes la porte'], ['ranger ta chambre', 'Range ta chambre', 'ranges ta chambre'], ['écouter la consigne', 'Écoute la consigne', 'écoutes la consigne'], ['finir ton travail', 'Finis ton travail', 'finis ton travail'], ['prendre ton cahier', 'Prends ton cahier', 'prends ton cahier'], ['attendre le bus', 'Attends le bus', 'attends le bus']]), quand = pris(rnd, ['ce soir', 'maintenant', 'avant midi']);
  const [T, s, e] = pris(rnd, [
    ['Exclamative', pris(rnd, [`Quel${g ? 'le' : ''} ${adj} ${n} !`, `Comme ${g ? 'cette' : 'ce'} ${n} est ${adj} !`, `Que ${g ? 'cette' : 'ce'} ${n} est ${adj} !`]), 'elle exprime une émotion et se termine par un point d’exclamation'],
    ['Interrogative', pris(rnd, [`Est-ce que tu ${v[2]} ${quand} ?`, `Pourquoi ${v[2].replace(' ', '-tu ')} ${quand} ?`, `Quand ${v[2].replace(' ', '-tu ')} ?`]), 'elle pose une question'],
    ['Impérative (injonctive)', `${v[1]} ${quand}${pris(rnd, ['.', ' !'])}`, 'elle donne un ordre ou un conseil, avec un verbe à l’impératif'],
    ['Déclarative', pris(rnd, [`Tu ${v[2]} ${quand}.`, `${g ? 'Cette' : 'Ce'} ${n} est ${adj}.`, `C’est ${g ? 'une' : 'un'} ${adj} ${n}.`]), 'elle donne une information et se termine par un point'],
  ]);
  return { q: `${cit(dem(s))} est une phrase${NB}:`, a: [T, ...['Déclarative', 'Interrogative', 'Impérative (injonctive)', 'Exclamative'].filter((x) => x !== T)], e: `Phrase ${T.toLowerCase()}${NB}: ${e}.` };
});
G('forme-negative', 'Reconnaître la forme négative', FR, '6e', 'langue', [1430, 2239], (rnd) => {
  const [a, b, c, d] = melange(rnd, [['mange', 'de la viande', 'de viande', 'Mange', 'manges'], ['regarde', 'la télévision', 'la télévision', 'Regarde', 'regardes'], ['bois', 'du lait', 'de lait', 'Bois', 'bois'], ['prends', 'le bus', 'le bus', 'Prends', 'prends'], ['connais', 'ce chanteur', 'ce chanteur', '', 'connais'], ['fais', 'du vélo', 'de vélo', 'Fais', 'fais'], ['lis', 'des romans', 'de romans', 'Lis', 'lis'], ['chante', 'cette chanson', 'cette chanson', 'Chante', 'chantes']]), im = [b, c, d].find((x) => x[3]), [x, y] = [b, c, d].filter((z) => z !== im), ne = pris(rnd, a[0] === 'connais' ? ['pas', 'plus'] : ['pas', 'jamais', 'plus']);
  const r = `Je ne ${a[0]} ${ne} ${a[2]}.`;
  return { q: `Quelle phrase est à la forme négative${NB}?`, a: [r, `Je ${x[0]} ${x[1]}.`, `Est-ce que tu ${y[4]} ${y[1]}${NB}?`, `${im[3]} ${im[1]}${NB}!`], e: `La négation a deux parties qui encadrent le verbe${NB}: ${cit(`ne… ${ne}`)}.` };
});
// [agent, passif « par… », présent, imparfait, futur, participe accordé, patient, pluriel ?, participe au masculin]
const VOIX = [['le chat', 'mange', 'mangeait', 'mangera', 'mangée', 'la souris', 0], ['le boulanger', 'prépare', 'préparait', 'préparera', 'préparé', 'le pain', 0], ['Marie', 'ouvre', 'ouvrait', 'ouvrira', 'ouverte', 'la porte', 0], ['le jardinier', 'arrose', 'arrosait', 'arrosera', 'arrosées', 'les fleurs', 1], ['le facteur', 'distribue', 'distribuait', 'distribuera', 'distribué', 'le courrier', 0], ['la maîtresse', 'corrige', 'corrigeait', 'corrigera', 'corrigés', 'les cahiers', 1], ['le vent', 'pousse', 'poussait', 'poussera', 'poussés', 'les nuages', 1], ['l’orage', 'détruit', 'détruisait', 'détruira', 'détruite', 'la cabane', 0], ['le mécanicien', 'répare', 'réparait', 'réparera', 'réparée', 'la voiture', 0], ['l’artiste', 'peint', 'peignait', 'peindra', 'peint', 'le portrait', 0], ['la police', 'arrête', 'arrêtait', 'arrêtera', 'arrêtés', 'les voleurs', 1], ['le gardien', 'ferme', 'fermait', 'fermera', 'fermée', 'la grille', 0], ['le chien', 'garde', 'gardait', 'gardera', 'gardée', 'la maison', 0], ['la neige', 'recouvre', 'recouvrait', 'recouvrira', 'recouverts', 'les toits', 1], ['le vétérinaire', 'soigne', 'soignait', 'soignera', 'soignés', 'les chiots', 1]];
const ETRE = [['est', 'sont'], ['était', 'étaient'], ['sera', 'seront']];
G('voix-passive', 'Transformer à la voix passive', FR, '5e', 'langue', [926, 966, 1432], (rnd) => {
  const v = pris(rnd, VOIX), t = ent(rnd, 0, 2), [A, , , , pp, P, k] = v, pas = (i) => `${maj(P)} ${ETRE[i][k]} ${pp} par ${A}.`;
  const actif = v[1 + t], inv = k ? { mange: 'mangent' }[actif] ?? (t === 2 ? actif.replace(/a$/, 'ont') : t === 1 ? actif.replace(/ait$/, 'aient') : `${actif}nt`) : actif;
  return { q: `Quelle est la transformation passive de ${cit(`${maj(A)} ${actif} ${P}.`)}${NB}?`, a: [pas(t), `${maj(P)} ${inv} ${A}.`, ...melange(rnd, [0, 1, 2].filter((i) => i !== t)).map(pas)], e: `Le COD ${cit(P)} devient sujet, et être se met au même temps que ${cit(actif)} (${['présent', 'imparfait', 'futur'][t]})${NB}: ${cit(pas(t))}`, };
});
G('reconnaitre-voix', 'Reconnaître la voix active ou passive', FR, '5e', 'langue', [925, 1431], (rnd) => {
  const v = pris(rnd, VOIX), t = ent(rnd, 0, 2), [A, , , , pp, P, k] = v, c = ent(rnd, 0, 3);
  const [s, r, e] = c === 0 ? [`${maj(P)} ${ETRE[t][k]} ${pp} par ${A}.`, 'Passive', `Le sujet ${cit(P)} subit l’action, faite par ${A}`] : c === 1 ? [`${maj(A)} ${v[1 + t]} ${P}.`, 'Active', `Le sujet ${cit(A)} fait lui-même l’action`]
    : c === 2 ? [`${pris(rnd, ['Paul', 'Hugo', 'Karim'])} est ${pris(rnd, ['parti', 'arrivé', 'venu', 'sorti', 'rentré'])} ${pris(rnd, ['tôt', 'hier', 'avant midi'])}.`, 'Active', 'C’est un passé composé avec être, et le sujet fait lui-même l’action'] : [`${pris(rnd, ['Paul', 'Léa', 'Le chat', 'Ma sœur'])} ${pris(rnd, ['se lave', 'se cache', 'se repose', 'se réveille', 'se prépare'])} ${pris(rnd, ['souvent', 'tous les jours', 'maintenant'])}.`, 'Pronominale', `Le verbe est précédé de ${cit('se')}`];
  return { q: `${cit(s)} est à la voix${NB}:`, a: [r, ...['Active', 'Passive', 'Pronominale', 'Impersonnelle'].filter((x) => x !== r)], e: `${e}${NB}: voix ${r.toLowerCase()}.` };
});
G('proposition', 'Nature d’une proposition', FR, '4e', 'langue', [922, 924, 929, 937, 940, 1435, 1437, 1463], (rnd) => {
  const T = ['Subordonnée relative', 'Subordonnée conjonctive complétive', 'Subordonnée circonstancielle', 'Indépendante'], i = ent(rnd, 0, 3);
  let s, p, e;
  if (i === 0) { const [a, b, c] = pris(rnd, [['Le livre', 'que je lis', 'est passionnant'], ['Le film', 'que nous regardons', 'est très drôle'], ['La fille', 'qui chante', 'est ma sœur'], ['Le gâteau', 'que tu as fait', 'est délicieux'], ['La maison', 'où j’habite', 'est ancienne'], ['Le garçon', 'dont je parle', 'est mon cousin'], ['Le chien', 'qui aboie', 'appartient au voisin']]); s = `${a} ${b} ${c}.`; p = b; e = `Elle complète le nom ${cit(a)}`; }
  else if (i === 1) { p = pris(rnd, ['que tu as raison', 'que le train est en retard', 'que Paul viendra', 'que la pièce commence', 'que nous gagnerons']); const d = pris(rnd, ['Je pense', 'Je crois', 'Elle dit', 'Nous savons', 'Il répète']); s = `${d} ${p}.`; e = `Elle complète un verbe (${cit(`${d.toLowerCase()} quoi${NB}?`)}), comme un COD`; }
  else if (i === 2) { p = pris(rnd, ['quand il pleut', 'dès que la cloche sonne', 'parce qu’il fait froid', 'pendant que tu dors', 'puisque le bus est parti']); const d = pris(rnd, ['nous restons à la maison', 'je rentre chez moi', 'les enfants jouent au salon']); s = `${maj(d)} ${p}.`; e = `Elle indique ${/parce|puisque/.test(p) ? 'la cause' : 'le temps'} de l’action`; }
  else { p = pris(rnd, ['le soleil brille', 'mon frère joue du piano', 'les oiseaux chantent', 'nous partons demain', 'le chat dort']); s = `${maj(p)}.`; e = 'Elle est seule dans la phrase et ne dépend d’aucune autre'; }
  return { q: i === 3 ? `${cit(s)} est une proposition${NB}:` : `Dans ${cit(s)}, ${cit(p)} est une proposition${NB}:`, a: [T[i], ...T.filter((_, k) => k !== i)], e: `${e}${NB}: ${T[i].toLowerCase()}.` };
}, [936, 962]);
trou('pronom-relatif', 'Choisir le pronom relatif', FR, '5e', [923], ['qui', 'que', 'dont', 'où'], [
  ['qui', [[['Le garçon', 'La fille', 'L’élève'], '___', ['chante est mon ami.', 'arrive habite ici.', 'joue du piano a douze ans.']]], `Il est sujet du verbe${NB}:`],
  ['que', [[['Le livre', 'Le film', 'Le jeu'], '___', ['je préfère est ancien.', 'tu cherches est ici.', 'nous choisissons est drôle.']]], `Il est COD du verbe${NB}:`],
  ['dont', [[['Le livre', 'La ville', 'Le film'], '___', ['je parle est célèbre.', 'il rêve est introuvable.', 'nous avons besoin est ici.']]].map((c) => [['Le livre', 'L’outil', 'Le jeu'], '___', c[2]]), `On parle de, on rêve de, on a besoin de${NB}:`],
  ['où', [[['La ville', 'La maison', 'Le village'], '___', ['je suis né est petite.', 'nous vivons est calme.']]].map((c) => [['La ville', 'La maison', 'La rue'], '___', c[2]]), `Il remplace un lieu${NB}:`],
]);
// [je…, imparfait, futur, complément pour je, complément pour il]
const INDIRECT = [['suis', 'était', 'sera', 'fatigué'], ['ai', 'avait', 'aura', 'faim'], ['pars', 'partait', 'partira', 'en vacances'], ['vais', 'allait', 'ira', 'au stade'], ['finis', 'finissait', 'finira', 'mon travail', 'son travail'], ['cherche', 'cherchait', 'cherchera', 'mes clés', 'ses clés'], ['connais', 'connaissait', 'connaîtra', 'la réponse'], ['prends', 'prenait', 'prendra', 'le train'], ['veux', 'voulait', 'voudra', 'dormir'], ['peux', 'pouvait', 'pourra', 'aider'], ['attends', 'attendait', 'attendra', 'le bus'], ['lis', 'lisait', 'lira', 'un roman'], ['fais', 'faisait', 'fera', 'mon lit', 'son lit']];
G('discours-indirect', 'Passer au discours indirect', FR, '3e', 'langue', [961], (rnd) => {
  const [je, im, fu, c, c2 = c] = pris(rnd, INDIRECT), n = pris(rnd, ['Hugo', 'Paul', 'Karim', 'Mon voisin']), futur = rnd() < 0.35, J = (x) => (/^[aeiou]/.test(x) ? `j’${x}` : `je ${x}`), co = fu.replace(/a$/, 'ait'), d = (x) => `${n} a dit qu’il ${x} ${c2}.`;
  if (futur) return { q: `Mets au discours indirect${NB}: ${n} a dit${NB}: ${cit(`${maj(J(`${fu}i`))} ${c}.`)}`, a: [d(co), d(`${fu}i`), d(im), `${n} a dit que ${J(`${fu}i`)} ${c}.`], e: `Après un verbe au passé, le futur devient un conditionnel${NB}: ${co}. Et ${cit('je')} devient ${cit('il')}.` };
  return { q: `Mets au discours indirect${NB}: ${n} a dit${NB}: ${cit(`${maj(J(je))} ${c}.`)}`, a: [d(im), d(fu), d(co), `${n} a dit que ${J(je)} ${c}.`], e: `Après un verbe au passé, le présent devient un imparfait${NB}: ${im}. Et ${cit('je')} devient ${cit('il')}.` };
}, [935, 960, 1433]);
const FIGURES = {
  Comparaison: [['Il est fort comme un lion.', 'Ses yeux brillent comme des étoiles.', 'Elle nage comme un poisson.', 'Le lac est lisse comme un miroir.', 'Il court tel un guépard.', 'Sa voix est douce comme du miel.', 'Il ment comme il respire.', 'La neige tombe comme du coton.'], 'deux éléments sont rapprochés par un mot-outil (comme, tel)', ['Métaphore', 'Oxymore', 'Litote', 'Personnification']],
  Métaphore: [['Cet homme est un lion au combat.', 'Ses yeux sont des étoiles.', 'La vie est un long fleuve tranquille.', 'Cette classe est une ruche.', 'Le lac est un miroir.', 'Sa chambre est un champ de bataille.', 'Tu as un cœur de pierre.'], 'le rapprochement se fait sans mot-outil', ['Comparaison', 'Oxymore', 'Litote', 'Anaphore']],
  Personnification: [['Le vent murmure dans les arbres.', 'Le soleil nous sourit.', 'La lune veille sur les dormeurs.', 'Les arbres tendent leurs bras vers le ciel.', 'La forêt retient son souffle.', 'La mer se fâche.', 'Le vieux moteur tousse et se plaint.'], 'une chose agit comme un être humain', ['Comparaison', 'Oxymore', 'Litote', 'Hyperbole']],
  Hyperbole: [['Je meurs de faim !', 'Je te l’ai dit mille fois !', 'Ce sac pèse une tonne !', 'J’ai attendu une éternité.', 'Je suis mort de fatigue !', 'J’ai un milliard de choses à faire !', 'Tout le monde sur Terre connaît cette chanson !'], 'on exagère volontairement', ['Comparaison', 'Oxymore', 'Litote', 'Personnification']],
  Oxymore: [['une obscure clarté', 'un silence assourdissant', 'une douce violence', 'un soleil noir', 'une joyeuse tristesse', 'un illustre inconnu'], 'deux mots de sens opposés sont collés', ['Comparaison', 'Hyperbole', 'Litote', 'Personnification']],
  Litote: [['Va, je ne te hais point.', 'Ce n’est pas mauvais du tout. (= c’est très bon)', 'Il n’est pas bête. (= il est très intelligent)', 'Ce n’est pas la porte à côté. (= c’est très loin)'], 'on dit moins pour faire comprendre plus', ['Comparaison', 'Hyperbole', 'Oxymore', 'Personnification']],
};
G('figure-de-style', 'Reconnaître une figure de style', FR, '4e', 'table', [976, 977, 978, 979, 981, 1438, 1439, 1440, 1441, 1442], (rnd) => {
  const f = pris(rnd, Object.keys(FIGURES)), [ex, e, x] = FIGURES[f];
  return { q: `Quelle figure de style reconnaît-on dans ${cit(dem(pris(rnd, ex)))}${NB}?`, a: [f, ...melange(rnd, x).slice(0, 3)], e: `${f}${NB}: ${e}.` };
}, [983, 1444, 1445, 1464]);
const CONTRAIRES = [['rapide', 'lent', 'vif'], ['content', 'triste', 'joyeux'], ['grand', 'petit', 'immense'], ['chaud', 'froid', 'brûlant'], ['riche', 'pauvre', 'fortuné'], ['facile', 'difficile', 'simple'], ['courageux', 'lâche', 'brave'], ['propre', 'sale', 'net'], ['plein', 'vide', 'rempli'], ['ancien', 'récent', 'vieux'], ['généreux', 'avare', 'charitable'], ['lourd', 'léger', 'pesant'], ['poli', 'grossier', 'courtois'], ['sombre', 'clair', 'obscur'], ['calme', 'agité', 'paisible'], ['humide', 'sec', 'mouillé'], ['étroit', 'large', 'resserré'], ['éphémère', 'durable', 'passager'], ['interdit', 'autorisé', 'défendu'], ['sincère', 'hypocrite', 'franc'], ['célèbre', 'inconnu', 'renommé'], ['fatigué', 'reposé', 'épuisé'], ['laid', 'beau', 'affreux'], ['méchant', 'gentil', 'cruel']];
const que = (s) => (/^[aeiouhéèêœ]/.test(s) ? `qu’${s}` : `que ${s}`);
G('synonyme-contraire', 'Synonymes et contraires', FL, '6e', 'table', [1448, 1449, 1836, 1919, 15270], (rnd) => {
  const [t, x, y] = melange(rnd, CONTRAIRES), c = rnd() < 0.5;
  const proches = { méchant: ['affreux'], laid: ['grossier', 'cruel'], sincère: ['simple', 'net'], sombre: ['triste', 'affreux'], poli: ['charitable'], généreux: ['brave'] }; // sens trop voisins pour servir de fausse réponse
  const bloc = proches[t[0]] ?? [], pick = [x, y, ...melange(rnd, CONTRAIRES)].filter((z) => z !== t).map((z) => z[c ? 1 : 2]).filter((w) => !bloc.includes(w));
  return c ? { q: `Quel est le contraire de ${cit(t[0])}${NB}?`, a: txt(t[1], [t[2], ...pick]), e: `${maj(t[1])} est le contraire de ${cit(t[0])}, alors ${que(t[2])} a un sens proche.` } : { q: `Quel mot est un synonyme de ${cit(t[0])}${NB}?`, a: txt(t[2], [t[1], ...pick]), e: `${maj(t[2])} a un sens proche de ${cit(t[0])}, alors ${que(t[1])} est son contraire.` };
}, [1917]);
const RACINES = [['bio-', 'la vie', 'biologie'], ['géo-', 'la Terre', 'géographie'], ['hydro-', 'l’eau', 'hydrologie'], ['poly-', 'plusieurs', 'polygone'], ['anti-', 'contre', 'antivol'], ['-phobie', 'la peur', 'claustrophobie'], ['-logie', 'l’étude, la science', 'zoologie'], ['télé-', 'loin', 'téléphone'], ['micro-', 'petit', 'microscope'], ['chrono-', 'le temps', 'chronomètre'], ['thermo-', 'la chaleur', 'thermomètre'], ['photo-', 'la lumière', 'photographie'], ['philo-', 'aimer', 'philosophie'], ['-cide', 'tuer', 'insecticide'], ['zoo-', 'l’animal', 'zoologie'], ['péri-', 'autour', 'périmètre'], ['hémi-', 'la moitié', 'hémisphère'], ['tri-', 'trois', 'triangle'], ['déca-', 'dix', 'décagone'], ['penta-', 'cinq', 'pentagone'], ['cardio-', 'le cœur', 'cardiologue'], ['hémo-', 'le sang', 'hémorragie'], ['dermato-', 'la peau', 'dermatologue'], ['psycho-', 'l’esprit', 'psychologie'], ['archéo-', 'ancien', 'archéologie'], ['post-', 'après', 'postérieur'], ['pré-', 'avant', 'préhistoire'], ['démo-', 'le peuple', 'démocratie'], ['-graphie', 'l’écriture', 'orthographe'], ['mono-', 'un seul', 'monologue'], ['iso-', 'égal', 'isocèle'], ['re-', 'à nouveau', 'refaire'], ['im-', 'la négation', 'impossible'], ['-able', 'la possibilité', 'lavable'], ['aqua-', 'l’eau', 'aquarium'], ['équi-', 'égal', 'équilatéral'], ['pyro-', 'le feu', 'pyromane'], ['xéno-', 'l’étranger', 'xénophobie']];
G('racines-prefixes', 'Sens d’un préfixe ou d’un suffixe', ['francais', 'langues_expressions', 'hardcore'], '5e', 'table', [946, 947, 1450, 1451, 1455, 2192, 2237, 15368, 15369, 15370, 15371, 15372, 15373], (rnd) => {
  const [x, s, ex] = pris(rnd, RACINES), suf = x.startsWith('-'), evite = { 'anti-': ['la négation'], 'im-': ['contre'], 'archéo-': ['avant', 'le temps'], 'pyro-': ['la chaleur'], 'thermo-': ['le feu'], 'iso-': ['la moitié'] }[x] ?? [], f = melange(rnd, [...new Set(RACINES.map((r) => r[1]))].filter((y) => y !== s && !evite.includes(y)));
  return { q: `Que signifie le ${suf ? 'suffixe' : 'préfixe'} ${cit(x)}, comme dans ${cit(ex === 'orthographe' ? 'calligraphie' : ex)}${NB}?`, a: txt(maj(s), f.map(maj)), e: `${cit(x)} exprime l’idée de ${cit(s)}.` };
}, [15286, 15287, 1928, 15367]);
const REGISTRES = [['bagnole', 0, 'voiture'], ['bouquin', 0, 'livre'], ['gosse', 0, 'enfant'], ['fric', 0, 'argent'], ['bosser', 0, 'travailler'], ['boulot', 0, 'travail'], ['flotte', 0, 'eau'], ['baraque', 0, 'maison'], ['trouille', 0, 'peur'], ['godasse', 0, 'chaussure'], ['fringues', 0, 'vêtements'], ['se marrer', 0, 'rire'], ['voiture', 1], ['livre', 1], ['enfant', 1], ['travailler', 1], ['maison', 1], ['chaussure', 1], ['vêtement', 1], ['peur', 1], ['rire', 1], ['demeure', 2, 'maison'], ['labeur', 2, 'travail'], ['effroi', 2, 'peur'], ['courroux', 2, 'colère'], ['se vêtir', 2, 's’habiller'], ['choir', 2, 'tomber'], ['dérober', 2, 'voler'], ['trépas', 2, 'mort'], ['ouïr', 2, 'entendre']];
G('registre-langue', 'Registre de langue', FL, '6e', 'table', [945, 1446, 15442], (rnd) => {
  const i = ent(rnd, 0, 2), [m, , c] = pris(rnd, REGISTRES.filter((r) => r[1] === i)), T = ['Familier', 'Courant', 'Soutenu'];
  return { q: `À quel registre de langue appartient le mot ${cit(m)}${NB}?`, a: [T[i], ...T.filter((_, k) => k !== i), 'Scientifique'], e: c ? `Registre ${T[i].toLowerCase()}. En registre courant, on dit ${cit(c)}.` : `${maj(m)} s’emploie dans toutes les situations${NB}: registre courant.` };
}, [1447, 1468]);
const CONNECTEURS = [['donc', 'Conséquence'], ['par conséquent', 'Conséquence'], ['c’est pourquoi', 'Conséquence'], ['si bien que', 'Conséquence'], ['car', 'Cause'], ['parce que', 'Cause'], ['puisque', 'Cause'], ['en effet', 'Cause'], ['mais', 'Opposition'], ['cependant', 'Opposition'], ['pourtant', 'Opposition'], ['néanmoins', 'Opposition'], ['toutefois', 'Opposition'], ['lorsque', 'Temps'], ['dès que', 'Temps'], ['avant que', 'Temps'], ['pendant que', 'Temps'], ['de plus', 'Addition'], ['en outre', 'Addition'], ['également', 'Addition'], ['afin que', 'But'], ['pour que', 'But'], ['afin de', 'But'], ['à condition que', 'Condition'], ['pourvu que', 'Condition'], ['bien que', 'Concession'], ['quoique', 'Concession']];
G('connecteur-logique', 'Sens d’un connecteur logique', FR, '4e', 'table', [964, 965, 967, 1471], (rnd) => {
  const [c, s] = pris(rnd, CONNECTEURS), evite = { Opposition: ['Concession'], Concession: ['Opposition'], But: ['Conséquence'], Conséquence: ['But'] }[s] ?? [];
  return { q: `Que marque le mot de liaison ${cit(c)}${NB}?`, a: [s, ...melange(rnd, [...new Set(CONNECTEURS.map((x) => x[1]))].filter((x) => x !== s && !evite.includes(x))).slice(0, 3)], e: `${maj(cit(c))} exprime ${{ Conséquence: 'une conséquence', Cause: 'une cause', Opposition: 'une opposition', Temps: 'le temps', Addition: 'un ajout', But: 'un but', Condition: 'une condition', Concession: 'une concession' }[s]}, comme ${CONNECTEURS.filter((x) => x[1] === s && x[0] !== c).map((x) => cit(x[0])).slice(0, 2).join(' ou ')}.` };
});
const LEXIQUES = [['de la mer', ['vague', 'marée', 'écume', 'rivage', 'coquillage', 'houle']], ['de la guerre', ['soldat', 'bataille', 'armure', 'assaut', 'canon', 'ennemi']], ['de la montagne', ['sommet', 'alpiniste', 'versant', 'refuge', 'glacier', 'altitude']], ['de l’école', ['élève', 'cahier', 'leçon', 'tableau', 'récréation', 'professeur']], ['de la musique', ['mélodie', 'orchestre', 'partition', 'refrain', 'violon', 'concert']], ['de la cuisine', ['casserole', 'recette', 'four', 'mijoter', 'épice', 'louche']], ['de la peur', ['effroi', 'frisson', 'trembler', 'angoisse', 'terreur', 'cauchemar']], ['de la justice', ['tribunal', 'juge', 'avocat', 'procès', 'coupable', 'verdict']], ['du théâtre', ['scène', 'acteur', 'rideau', 'réplique', 'coulisses', 'costume']]];
G('champ-lexical', 'Champ lexical', FR, '6e', 'table', [1453], (rnd) => {
  const L = melange(rnd, LEXIQUES), [t, m] = L[0], w = melange(rnd, m).slice(0, 4);
  return { q: `À quel champ lexical appartiennent ${w.slice(0, 3).map(cit).join(', ')} et ${cit(w[3])}${NB}?`, a: L.slice(0, 4).map((x) => maj(`${x[0].replace(/^de la /, 'la ').replace(/^de l’/, 'l’').replace(/^du /, 'le ')}`)), e: `Ces quatre mots se rapportent tous au même thème${NB}: le champ lexical ${t}.` };
});
const FAMILLES = [['terre', ['terrestre', 'enterrer', 'terrain', 'souterrain', 'atterrir'], ['terrible', 'terreur']], ['dent', ['dentiste', 'dentifrice', 'dentaire', 'édenté'], ['identité', 'dentelle'].slice(0, 1)], ['fleur', ['fleuriste', 'fleurir', 'floral', 'floraison'], ['effleurer', 'fluor'].slice(1)], ['lait', ['laitier', 'laitage', 'laiterie', 'allaiter'], ['laiton', 'laideur']], ['jour', ['journal', 'journée', 'ajourner', 'séjour'].slice(0, 3), ['joue']], ['mer', ['marin', 'maritime', 'marée', 'amerrir'], ['merci', 'merle']], ['chaud', ['chaleur', 'réchauffer', 'chauffage', 'échauffement'], ['chaussure', 'chauve']], ['main', ['manuel', 'manucure', 'manipuler', 'manuscrit'], ['maintenant', 'maison'].slice(1)], ['pied', ['piéton', 'piétiner', 'trépied', 'pédestre'], ['piège', 'pierre']], ['long', ['longueur', 'allonger', 'longer', 'rallonge'], ['longeron', 'loge'].slice(1)], ['grand', ['grandeur', 'agrandir', 'grandiose', 'grandir'], ['grange', 'granit']], ['nombre', ['nombreux', 'dénombrer', 'surnombre', 'innombrable'], ['nombril', 'ombre']]];
G('famille-de-mots', 'Intrus dans une famille de mots', FR, '6e', 'table', [1454, 2236], (rnd) => {
  const [t, f, x] = pris(rnd, FAMILLES), i = pris(rnd, x);
  return { q: `Quel mot n’appartient PAS à la famille de ${cit(t)}${NB}?`, a: [i, ...melange(rnd, f).slice(0, 3)], e: `${maj(i)} ressemble à ${t}, mais son sens n’a pas de lien avec ce mot.` };
});

// ---------------------------------------------------------------- vocabulaire commun aux trois langues
// [français, anglais, allemand, espagnol], par thème : les mauvaises réponses viennent du même thème.

const VOCAB = {
  animaux: [['le chien', 'dog', 'der Hund', 'el perro'], ['le chat', 'cat', 'die Katze', 'el gato'], ['le cheval', 'horse', 'das Pferd', 'el caballo'], ['l’oiseau', 'bird', 'der Vogel', 'el pájaro'], ['la vache', 'cow', 'die Kuh', 'la vaca'], ['la souris', 'mouse', 'die Maus', 'el ratón'], ['le lapin', 'rabbit', 'das Kaninchen', 'el conejo'], ['le cochon', 'pig', 'das Schwein', 'el cerdo']],
  famille: [['la mère', 'mother', 'die Mutter', 'la madre'], ['le père', 'father', 'der Vater', 'el padre'], ['le frère', 'brother', 'der Bruder', 'el hermano'], ['la sœur', 'sister', 'die Schwester', 'la hermana'], ['la grand-mère', 'grandmother', 'die Großmutter', 'la abuela'], ['le grand-père', 'grandfather', 'der Großvater', 'el abuelo'], ['la tante', 'aunt', 'die Tante', 'la tía'], ['l’oncle', 'uncle', 'der Onkel', 'el tío']],
  nourriture: [['le pain', 'bread', 'das Brot', 'el pan'], ['le lait', 'milk', 'die Milch', 'la leche'], ['la pomme', 'apple', 'der Apfel', 'la manzana'], ['le fromage', 'cheese', 'der Käse', 'el queso'], ['l’œuf', 'egg', 'das Ei', 'el huevo'], ['l’eau', 'water', 'das Wasser', 'el agua'], ['le poulet', 'chicken', 'das Hähnchen', 'el pollo']],
  ecole: [['l’école', 'school', 'die Schule', 'la escuela'], ['le livre', 'book', 'das Buch', 'el libro'], ['la règle', 'ruler', 'das Lineal', 'la regla'], ['le stylo', 'pen', 'der Kugelschreiber', 'el bolígrafo'], ['le professeur (homme)', 'teacher', 'der Lehrer', 'el profesor'], ['la chaise', 'chair', 'der Stuhl', 'la silla'], ['la fenêtre', 'window', 'das Fenster', 'la ventana']],
  ville: [['la maison', 'house', 'das Haus', 'la casa'], ['la rue', 'street', 'die Straße', 'la calle'], ['la gare', 'station', 'der Bahnhof', 'la estación'], ['l’église', 'church', 'die Kirche', 'la iglesia'], ['la cuisine (la pièce)', 'kitchen', 'die Küche', 'la cocina'], ['le jardin', 'garden', 'der Garten', 'el jardín'], ['la porte', 'door', 'die Tür', 'la puerta']],
  vetements: [['le pantalon', 'trousers', 'die Hose', 'el pantalón'], ['la robe', 'dress', 'das Kleid', 'el vestido'], ['les chaussures', 'shoes', 'die Schuhe', 'los zapatos'], ['la veste', 'jacket', 'die Jacke', 'la chaqueta'], ['la chemise', 'shirt', 'das Hemd', 'la camisa'], ['le chapeau', 'hat', 'der Hut', 'el sombrero'], ['la jupe', 'skirt', 'der Rock', 'la falda']],
  couleurs: [['rouge', 'red', 'rot', 'rojo'], ['bleu', 'blue', 'blau', 'azul'], ['vert', 'green', 'grün', 'verde'], ['jaune', 'yellow', 'gelb', 'amarillo'], ['noir', 'black', 'schwarz', 'negro'], ['blanc', 'white', 'weiß', 'blanco'], ['marron', 'brown', 'braun', 'marrón'], ['rose', 'pink', 'rosa', 'rosa']],
  verbes: [['manger', 'to eat', 'essen', 'comer'], ['boire', 'to drink', 'trinken', 'beber'], ['lire', 'to read', 'lesen', 'leer'], ['écrire', 'to write', 'schreiben', 'escribir'], ['nager', 'to swim', 'schwimmen', 'nadar'], ['danser', 'to dance', 'tanzen', 'bailar'], ['chanter', 'to sing', 'singen', 'cantar'], ['acheter', 'to buy', 'kaufen', 'comprar']],
};
const vocabulaire = (id, titre, sujet, k, nom, questions, exclus = []) => G(id, titre, [sujet], '6e', 'table', questions, (rnd) => {
  const t = pris(rnd, Object.values(VOCAB)), m = melange(rnd, t.filter((x) => !exclus.includes(x[0]))).slice(0, 4).map((x) => (k === 1 ? [x[0].replace(' (homme)', ''), ...x.slice(1)] : x)), r = m[0], sens = rnd() < 0.55, e = `${cit(r[0])} se dit ${cit(r[k])} en ${nom}.`;
  return sens ? { q: `Comment dit-on ${cit(r[0])} en ${nom}${NB}?`, a: m.map((x) => x[k]), e } : { q: `Que signifie ${cit(r[k])} en français${NB}?`, a: m.map((x) => maj(x[0])), e: `${cit(r[k])} signifie ${cit(r[0])}.` };
});
vocabulaire('vocabulaire-anglais', 'Vocabulaire anglais', 'anglais', 1, 'anglais', [2330]);
vocabulaire('vocabulaire-allemand', 'Vocabulaire allemand', 'allemand', 2, 'allemand', [2345, 2346, 2347, 2348, 2360, 2361, 2362, 2363, 2364, 2365, 2366, 2367, 2368, 2369, 2370, 2371, 2387, 2388, 2389, 2390, 2391, 2392, 2393, 2414], ['la tante', 'l’oncle', 'rose']);
vocabulaire('vocabulaire-espagnol', 'Vocabulaire espagnol', 'espagnol', 3, 'espagnol', [2453, 2454, 2455, 2456, 2468, 2470, 2471, 2472, 2473, 2474, 2475, 2476, 2477, 2478, 2479, 2496, 2498, 2503, 2504, 2505, 2506, 2516], ['rose', 'marron']);

// ---------------------------------------------------------------- anglais

const EN = ['anglais'];
const angl = (s) => `«${NB}${s}${NB}»`;
// [base, prétérit, participe passé, sens, fausses formes régulières]
const IRR = [['go', 'went', 'gone', 'aller', 'goed'], ['see', 'saw', 'seen', 'voir', 'seed'], ['eat', 'ate', 'eaten', 'manger', 'eated'], ['take', 'took', 'taken', 'prendre', 'taked'], ['drink', 'drank', 'drunk', 'boire', 'drinked'], ['write', 'wrote', 'written', 'écrire', 'writed'], ['give', 'gave', 'given', 'donner', 'gived'], ['speak', 'spoke', 'spoken', 'parler', 'speaked'], ['do', 'did', 'done', 'faire', 'doed'], ['begin', 'began', 'begun', 'commencer', 'beginned'], ['break', 'broke', 'broken', 'casser', 'breaked'], ['choose', 'chose', 'chosen', 'choisir', 'choosed'], ['fall', 'fell', 'fallen', 'tomber', 'falled'], ['know', 'knew', 'known', 'savoir, connaître', 'knowed'], ['sing', 'sang', 'sung', 'chanter', 'singed'], ['swim', 'swam', 'swum', 'nager', 'swimmed'], ['drive', 'drove', 'driven', 'conduire', 'drived'], ['fly', 'flew', 'flown', 'voler dans les airs', 'flied'], ['throw', 'threw', 'thrown', 'lancer', 'throwed'], ['wear', 'wore', 'worn', 'porter un vêtement', 'weared'], ['ride', 'rode', 'ridden', 'monter à cheval ou à vélo', 'rided'], ['draw', 'drew', 'drawn', 'dessiner', 'drawed'], ['forget', 'forgot', 'forgotten', 'oublier', 'forgetted'], ['steal', 'stole', 'stolen', 'voler, dérober', 'stealed']];
// Variantes admises par certains dictionnaires (I sung, I have drank, I have forgot) : jamais proposées comme fausses.
const ADMIS = { 1: { sing: 'singing' }, 2: { drink: 'drinking', forget: 'forgetting' } };
const forme = (id, titre, niveau, k, nom, questions, liees) => G(id, titre, EN, niveau, 'table', questions, (rnd) => {
  const v = pris(rnd, IRR);
  return { q: `Quel est le ${nom} du verbe anglais ${angl(`to ${v[0]}`)} (${v[3]})${NB}?`, a: [v[k], ADMIS[k][v[0]] ?? v[3 - k], v[4], v[0]], e: `${maj(v[0])}, ${v[1]}, ${v[2]}${NB}: c’est un verbe irrégulier. Son ${nom} est ${angl(v[k])}.` };
}, liees);
forme('preterit-irregulier', 'Prétérit irrégulier', '5e', 1, 'prétérit', [1306, 1310, 1313], []);
forme('participe-passe-anglais', 'Participe passé irrégulier', '3e', 2, 'participe passé', [1350, 1351], []);
const PASSE = ['yesterday', 'last Monday', 'last week', 'two days ago', 'last month'], SUJ3 = ['He', 'She', 'Tom', 'My sister', 'My friend'], SUJP = ['They', 'We', 'My friends', 'Tom and Sue'];
const ACT = [['play', 'played', 'playing', 'plays', 'football'], ['watch', 'watched', 'watching', 'watches', 'TV'], ['visit', 'visited', 'visiting', 'visits', 'a museum'], ['clean', 'cleaned', 'cleaning', 'cleans', 'the house'], ['help', 'helped', 'helping', 'helps', 'Paul'], ['listen', 'listened', 'listening', 'listens', 'to music'], ['cook', 'cooked', 'cooking', 'cooks', 'dinner'], ['wash', 'washed', 'washing', 'washes', 'the car'], ['study', 'studied', 'studying', 'studies', 'history'], ['dance', 'danced', 'dancing', 'dances', 'in the street']];
const ACTI = [['go', 'went', 'gone', 'goes', 'to school'], ['eat', 'ate', 'eaten', 'eats', 'a pizza'], ['drink', 'drank', 'drunk', 'drinks', 'a milkshake'], ['see', 'saw', 'seen', 'sees', 'a film'], ['take', 'took', 'taken', 'takes', 'the bus'], ['write', 'wrote', 'written', 'writes', 'a letter'], ['give', 'gave', 'given', 'gives', 'a present to Emma'], ['break', 'broke', 'broken', 'breaks', 'a window'], ['speak', 'spoke', 'spoken', 'speaks', 'to Paul'], ['do', 'did', 'done', 'does', 'the shopping']];
G('preterit-phrase', 'Employer le prétérit', EN, '5e', 'langue', [1305, 1307, 1325, 1311, 1312, 1324, 1304], (rnd) => {
  const irr = rnd() < 0.5, v = pris(rnd, irr ? ACTI : ACT), s = pris(rnd, SUJ3), p = pris(rnd, PASSE);
  return { q: `Complète${NB}: ${angl(`${s} ___ ${v[4]} ${p}.`)} (${v[0]})`, a: irr ? [v[1], v[2], v[3], v[0]] : [v[1], v[3], v[2], v[0]], e: `${angl(maj(p))} indique une action terminée${NB}: on emploie le prétérit, ici ${angl(v[1])} (verbe ${irr ? 'irrégulier' : 'régulier, en -ed'}).` };
}, [1327]);
G('did-didnt', 'Question et négation au prétérit', EN, '5e', 'langue', [1308, 1309], (rnd) => {
  const v = pris(rnd, [...ACT, ...ACTI]), p = pris(rnd, PASSE), neg = rnd() < 0.5, s = pris(rnd, neg ? SUJ3 : ['you', 'they', 'he', 'she', 'Tom']);
  if (neg) return { q: `Complète${NB}: ${angl(`${s} ___ ${v[0]} ${v[4]} ${p}.`)}`, a: ['didn’t', 'doesn’t', 'wasn’t', 'hasn’t'], e: `Au prétérit, la négation se forme avec didn’t + base verbale${NB}: ${angl(`${s} didn’t ${v[0]} ${v[4]}`)}.` };
  return { q: `Complète${NB}: ${angl(`___ ${s} ${v[0]} ${v[4]} ${p}?`)}`, a: ['Did', ['you', 'they'].includes(s) ? 'Do' : 'Does', ['you', 'they'].includes(s) ? 'Were' : 'Was', ['you', 'they'].includes(s) ? 'Have' : 'Has'], e: `Au prétérit, la question se forme avec did + sujet + base verbale${NB}: ${angl(`Did ${s} ${v[0]}…?`)}` };
});
const ADJC = [['tall', 'taller', 'tallest', 'grand'], ['small', 'smaller', 'smallest', 'petit'], ['fast', 'faster', 'fastest', 'rapide'], ['old', 'older', 'oldest', 'vieux, âgé'], ['cheap', 'cheaper', 'cheapest', 'bon marché'], ['big', 'bigger', 'biggest', 'gros, grand'], ['hot', 'hotter', 'hottest', 'chaud'], ['happy', 'happier', 'happiest', 'heureux'], ['easy', 'easier', 'easiest', 'facile'], ['heavy', 'heavier', 'heaviest', 'lourd'], ['good', 'better', 'best', 'bon'], ['bad', 'worse', 'worst', 'mauvais'], ['interesting', 0, 0, 'intéressant'], ['expensive', 0, 0, 'cher'], ['beautiful', 0, 0, 'beau'], ['difficult', 0, 0, 'difficile'], ['dangerous', 0, 0, 'dangereux'], ['famous', 0, 0, 'célèbre']];
G('comparatif-superlatif', 'Comparatif et superlatif', EN, '5e', 'langue', [1320, 1321, 1322, 1323, 1337, 1338], (rnd) => {
  const [b, c, s, f] = pris(rnd, ADJC), long = !c, C = long ? `more ${b}` : c, S = long ? `the most ${b}` : `the ${s}`, comp = rnd() < 0.5, irr = b === 'good' || b === 'bad', reg = irr ? `${b === 'bad' ? 'badd' : b}er` : long ? `${b.replace(/e$/, '')}er` : /y$/.test(b) ? `${b}er` : `more ${b}`;
  const regle = irr ? `${maj(b)} est irrégulier${NB}: ${b}, ${c}, ${s}.` : long ? `${maj(b)} est un adjectif long${NB}: on emploie more et the most.` : `${maj(b)} est un adjectif court${NB}: on ajoute -er et -est${/y$/.test(b) ? ', et le -y devient -i' : ['big', 'hot'].includes(b) ? ', en doublant la consonne finale' : ''}.`;
  return comp ? { q: `Quel est le comparatif de supériorité de ${angl(b)} (${f})${NB}?`, a: [`${C} than`, `${S.replace('the ', '')} than`, `as ${b} than`, `${reg} than`], e: regle } : { q: `Quel est le superlatif de ${angl(b)} (${f})${NB}?`, a: [S, `the ${C}`, `the ${irr ? `${b === 'bad' ? 'badd' : b}est` : long ? `${b.replace(/e$/, '')}est` : /y$/.test(b) ? `${b}est` : `most ${b}`}`, `${C} than`], e: regle };
});
G('as-as', 'Comparatif d’égalité', EN, '4e', 'langue', [1339], (rnd) => {
  const [s, o, L] = pris(rnd, [['She is', 'her brother', ['tall', 'old', 'fast', 'happy']], ['Tom is', 'his sister', ['tall', 'old', 'famous', 'happy']], ['My house is', 'yours', ['small', 'old', 'big', 'beautiful']], ['This car is', 'that one', ['fast', 'old', 'cheap', 'expensive']], ['This book is', 'the film', ['interesting', 'good', 'beautiful', 'famous']]]), b = pris(rnd, L), f = ADJC.find((x) => x[0] === b)[3];
  return { q: `Complète pour exprimer l’égalité${NB}: ${angl(`${s} ___ ${b} ___ ${o}.`)} (${b} = ${f})`, a: ['as / as', 'so / than', 'as / than', 'more / as'], e: `L’égalité s’exprime avec as + adjectif + as${NB}: ${angl(`as ${b} as`)}.` };
});
G('much-many', 'How much ou how many', EN, '6e', 'langue', [1326, 2320], (rnd) => {
  const [n, m] = pris(rnd, [['apples', 1], ['books', 1], ['friends', 1], ['brothers', 1], ['chairs', 1], ['eggs', 1], ['pencils', 1], ['children', 1], ['water', 0], ['milk', 0], ['money', 0], ['bread', 0], ['sugar', 0], ['time', 0], ['rice', 0]]), f = pris(rnd, ['friends', 'brothers', 'children'].includes(n) ? ['do you have', 'do they have', 'have you got'] : ['do you have', 'do you need', 'do they want']);
  return { q: `Complète${NB}: ${angl(`___ ${n} ${f}?`)}`, a: [m ? 'How many' : 'How much', m ? 'How much' : 'How many', 'How old', 'How long'], e: m ? `${angl(n)} est un nom au pluriel, que l’on peut compter${NB}: how many.` : `${angl(n)} est un nom que l’on ne compte pas à l’unité${NB}: how much.` };
});
G('present-simple-continu', 'Présent simple ou présent en -ing', EN, '4e', 'langue', [1328, 1329, 2318], (rnd) => {
  const v = pris(rnd, ACT), s = pris(rnd, SUJ3), c = rnd() < 0.5, o = v[4];
  return c ? { q: `Complète${NB}: ${angl(`Look! ${s} ___ ${o}.`)} (action en cours)`, a: [`is ${v[2]}`, v[3], v[0], v[2]], e: `L’action se passe en ce moment${NB}: be + verbe en -ing, donc ${angl(`is ${v[2]}`)}.` } : { q: `Complète${NB}: ${angl(`${s} ___ ${o} every ${pris(rnd, ['Sunday', 'week', 'Saturday'])}.`)} (habitude)`, a: [v[3], `is ${v[2]}`, v[0], v[2]], e: `C’est une habitude${NB}: présent simple. À la 3e personne du singulier, ${v[0] === 'study' ? 'le -y devient -ies' : /(sh|ch)$/.test(v[0]) ? 'on ajoute -es' : 'on ajoute -s'}${NB}: ${angl(v[3])}.` };
});
G('since-for', 'Since ou for', EN, '3e', 'langue', [1348, 1349], (rnd) => {
  const d = rnd() < 0.5, n = ent(rnd, 2, 12), x = d ? pris(rnd, [`${n} years`, `${n} months`, 'a long time', `${n} days`]) : pris(rnd, [`${ent(rnd, 2005, 2022)}`, 'Monday', 'January', 'last year', 'last summer']), s = pris(rnd, ['She has lived here', 'I have known him', 'We have been here', 'They have worked here', 'He has had this bike']);
  return { q: `Complète${NB}: ${angl(`${s} ___ ${x}.`)}`, a: [d ? 'for' : 'since', d ? 'since' : 'for', 'ago', d ? 'during' : 'while'], e: d ? `${angl(x)} est une durée${NB}: for.` : `${angl(x)} est le point de départ${NB}: since.` };
});
const BE = [['I', 'am'], ['She', 'is'], ['He', 'is'], ['Tom', 'is'], ['They', 'are'], ['We', 'are'], ['You', 'are'], ['Tom and Sue', 'are']];
const autresBe = (r) => ['am', 'is', 'are', 'be'].filter((x) => x !== r);
G('going-to', 'Be going to', EN, '5e', 'langue', [1315, 1317, 1332, 1333], (rnd) => {
  const [s, b] = pris(rnd, BE), v = pris(rnd, [...ACT, ...ACTI.filter((x) => !['go', 'break'].includes(x[0]))]), p = pris(rnd, ['next week', 'next Sunday', 'tomorrow', 'this evening']);
  return { q: `Complète${NB}: ${angl(`${s} ___ going to ${v[0]} ${v[4]} ${p}.`)}`, a: [b, ...autresBe(b)], e: `Projet déjà prévu${NB}: be + going to + base verbale. Avec ${angl(s)}, be devient ${angl(b)}.` };
});
G('present-perfect-auxiliaire', 'Auxiliaire du present perfect', EN, '3e', 'langue', [1344, 1345, 1352], (rnd) => {
  const [s, h] = pris(rnd, [['I', 'have'], ['You', 'have'], ['We', 'have'], ['They', 'have'], ['She', 'has'], ['He', 'has'], ['My sister', 'has'], ['My friends', 'have']]), t = rnd() < 0.5, v = pris(rnd, ACTI.slice(1)), m = pris(rnd, ['just', 'already', 'never']);
  return t ? { q: `Complète${NB}: ${angl(`${s} ___ ${m} ${v[2]} ${v[4]}.`)}`, a: [h, h === 'has' ? 'have' : 'has', h === 'has' || s === 'I' ? 'is' : 'are', 'did'], e: `Present perfect${NB}: have ou has + participe passé. Avec ${angl(s)}, on dit ${angl(h)}.` } : { q: `Complète${NB}: ${angl(`${s} ${h} ${m} ___ ${v[4]}.`)} (${v[0]})`, a: [v[2], ADMIS[2][v[0]] ?? v[1], v[0], v[3]], e: `Après ${h}, on emploie le participe passé${NB}: ${v[0]}, ${v[1]}, ${v[2]}.` };
}, [1353]);
G('past-continuous', 'Prétérit en be + -ing', EN, '3e', 'langue', [1355, 1356], (rnd) => {
  const [s, b] = pris(rnd, BE), w = b === 'are' ? 'were' : 'was', v = pris(rnd, ACT), o = v[4];
  return { q: `Complète${NB}: ${angl(`${s} ___ ${v[2]} ${o} when it started to rain.`)}`, a: [w, w === 'was' ? 'were' : 'was', b, 'did'], e: `Action en cours dans le passé${NB}: was ou were + verbe en -ing. Avec ${angl(s)}, on dit ${angl(w)}.` };
});
G('pronoms-relatifs-anglais', 'Who, which, whose, where', EN, '3e', 'langue', [1357, 1358, 1359, 1360], (rnd) => {
  const [r, s, e] = pris(rnd, [['who', `The ${pris(rnd, ['girl', 'man', 'boy', 'teacher'])} ___ ${pris(rnd, ['lives here', 'is singing', 'called you'])} is my friend.`, 'une personne, sujet du verbe'], ['which', `The ${pris(rnd, ['car', 'book', 'film', 'house'])} ___ ${pris(rnd, ['I like', 'we saw', 'we chose'])} is very old.`, 'une chose'], ['whose', `The ${pris(rnd, ['girl', 'man', 'boy', 'woman'])} ___ ${pris(rnd, ['bag', 'hat', 'bike', 'jacket'])} is red is my neighbour.`, 'la possession (à qui appartient l’objet)'], ['where', `This is the ${pris(rnd, ['house', 'town', 'street', 'village'])} ___ ${pris(rnd, ['I was born', 'they live', 'we met'])}.`, 'un lieu']]);
  return { q: `Complète${NB}: ${angl(s)}`, a: [r, ...melange(rnd, ['who', 'which', 'whose', 'where'].filter((x) => x !== r))], e: `${maj(r)} s’emploie pour ${e}.` };
});
G('passif-anglais', 'Voix passive en anglais', EN, '3e', 'langue', [1367, 1368], (rnd) => {
  const [s, p, v, pr, , ing, compl] = pris(rnd, [['English', 0, 'spoken', 'speaks', 'spoke', 'speaking', 'in many countries'], ['These cars', 1, 'made', 'make', '', 'making', 'in Japan'], ['Coffee', 0, 'drunk', 'drinks', 'drank', 'drinking', 'all over the world'], ['Many books', 1, 'written', 'write', 'wrote', 'writing', 'in English'], ['Football', 0, 'played', 'plays', '', 'playing', 'all over the world'], ['The rooms', 1, 'cleaned', 'clean', '', 'cleaning', 'by the students'], ['Bread', 0, 'eaten', 'eats', '', 'eating', 'in many countries'], ['The windows', 1, 'washed', 'wash', '', 'washing', 'by hand']]);
  const passe = rnd() < 0.4 && !['English', 'Coffee', 'Bread', 'Football'].includes(s), be = passe ? (p ? 'were' : 'was') : p ? 'are' : 'is';
  const quand = passe ? pris(rnd, ['Last year', 'In 1990', 'A long time ago']) : pris(rnd, ['Today', 'Nowadays']), S = /^(English|Coffee|Football|Bread)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1), S2 = ['Coffee', 'Football', 'Bread'].includes(s) ? s.toLowerCase() : S;
  return { q: `Complète à la voix passive${NB}: ${angl(`${quand}, ${S2} ___ ${compl}.`)}`, a: [`${be} ${v}`, `${be} ${ing}`, `${p ? 'have' : 'has'} ${v}`, pr], e: `Passif${NB}: be + participe passé. ${passe ? 'Au passé' : 'Au présent'}, avec un sujet ${p ? 'pluriel' : 'singulier'}${NB}: ${angl(`${be} ${v}`)}.` };
}, [1366, 1369]);
G('verbe-be', 'Le verbe be au présent', EN, '6e', 'langue', [2309, 2329], (rnd) => {
  const [s, b] = pris(rnd, BE), c = pris(rnd, ['in the classroom', 'happy today', 'at home', 'very tired', 'in London', 'late for school']);
  return { q: `Complète${NB}: ${angl(`${s} ___ ${c}.`)}`, a: [b, ...autresBe(b)], e: `Be au présent${NB}: I am, you are, he/she/it is, we are, they are.` };
});
G('verbe-have-got', 'Le verbe have got', EN, '6e', 'langue', [2310], (rnd) => {
  const [s, b] = pris(rnd, BE), h = b === 'is' ? 'has got' : 'have got', c = pris(rnd, ['a brother', 'a new bike', 'two sisters', 'a black dog', 'blue eyes', 'a big house']);
  return { q: `Complète${NB}: ${angl(`${s} ___ ${c}.`)}`, a: [h, h === 'has got' ? 'have got' : 'has got', `${b} got`, `${b} have`], e: `Have got au présent${NB}: I/you/we/they have got, he/she/it has got.` };
});
const POSS = [['I', 'My', 'je'], ['He', 'His', 'il'], ['She', 'Her', 'elle'], ['We', 'Our', 'nous'], ['They', 'Their', 'ils']];
G('possessifs-anglais', 'Déterminants possessifs', EN, '6e', 'langue', [2308, 2331], (rnd) => {
  const [s, p] = pris(rnd, POSS), [n, v] = [pris(rnd, ['a dog', 'a cat', 'a car', 'a bike', 'a house']), s === 'He' || s === 'She' ? 'has' : 'have'], c = pris(rnd, ['white', 'small', 'old', 'nice']);
  return { q: `Complète${NB}: ${angl(`${s} ${v} got ${n}. ___ ${n.slice(2)} is ${c}.`)}`, a: [p, ...melange(rnd, POSS.map((x) => x[1]).filter((x) => x !== p)).filter((x) => !(['My', 'Our'].includes(p) && ['My', 'Our'].includes(x))).slice(0, 3)], e: `Le possesseur est ${angl(s)}, donc ${angl(p.toLowerCase())}. En anglais, on accorde avec le possesseur.` };
});
G('pronoms-sujets-anglais', 'Pronoms sujets', EN, '6e', 'langue', [2327, 2328], (rnd) => {
  const [a, r, e] = pris(rnd, [['This is my bike.', 'It', 'une chose'], ['Look at the car.', 'It', 'une chose'], ['This is my brother.', 'He', 'un garçon'], ['This is Mr Smith.', 'He', 'un homme'], ['This is my sister.', 'She', 'une fille'], ['This is Mrs Brown.', 'She', 'une femme'], ['These are my parents.', 'They', 'plusieurs personnes'], ['Look at the birds.', 'They', 'plusieurs animaux'], ['Tom and I are friends.', 'We', 'Tom et moi']]), pl2 = r === 'They' || r === 'We';
  return { q: `Complète${NB}: ${angl(`${a} ___ ${pl2 ? 'are' : 'is'} ${pris(rnd, ['very nice', 'in the garden', 'here'])}.`)}`, a: [r, ...melange(rnd, ['It', 'He', 'She', 'They', 'We'].filter((x) => x !== r)).filter((x) => !pl2 || !['They', 'We'].includes(x)).slice(0, 3)], e: `On remplace ${e}${NB}: ${angl(r.toLowerCase())}.` };
});
const PLUR = [['child', 'children', 'enfant', 'childs', 'childrens', 'childes'], ['man', 'men', 'homme', 'mans', 'mens', 'manes'], ['woman', 'women', 'femme', 'womans', 'womens', 'womanes'], ['foot', 'feet', 'pied', 'foots', 'feets', 'footes'], ['tooth', 'teeth', 'dent', 'tooths', 'teeths', 'toothes'], ['mouse', 'mice', 'souris, l’animal', 'mouses', 'mices', 'mouse'], ['goose', 'geese', 'oie', 'gooses', 'geeses', 'goose'], ['baby', 'babies', 'bébé', 'babys', 'babyes', 'babie'], ['city', 'cities', 'ville', 'citys', 'cityes', 'citie'], ['box', 'boxes', 'boîte', 'boxs', 'boxies', 'boxen'], ['watch', 'watches', 'montre', 'watchs', 'watchies', 'watchen'], ['knife', 'knives', 'couteau', 'knifes', 'knifs', 'knive'], ['leaf', 'leaves', 'feuille d’arbre', 'leafes', 'leafies', 'leave'], ['wolf', 'wolves', 'loup', 'wolfs', 'wolfes', 'wolve'], ['book', 'books', 'livre', 'bookes', 'book', 'bookies'], ['key', 'keys', 'clé', 'keies', 'keyes', 'key'], ['potato', 'potatoes', 'pomme de terre', 'potatos', 'potaties', 'potato']];
G('pluriel-anglais', 'Pluriel des noms anglais', EN, '6e', 'table', [2312, 2313], (rnd) => {
  const [s, p, f, ...x] = pris(rnd, PLUR);
  return { q: `Quel est le pluriel de ${angl(s)} (${f}) en anglais${NB}?`, a: [p, ...x], e: `One ${s}, two ${p}.` };
});
G('article-a-an', 'A ou an', EN, '6e', 'langue', [2314], (rnd) => {
  const [n, r] = pris(rnd, [['orange', 'an'], ['apple', 'an'], ['egg', 'an'], ['umbrella', 'an'], ['old car', 'an'], ['elephant', 'an'], ['ice cream', 'an'], ['hour to wait', 'an'], ['uniform', 'a'], ['dog', 'a'], ['book', 'a'], ['red apple', 'a'], ['house', 'a'], ['small egg', 'a'], ['banana', 'a'], ['new umbrella', 'a']]), s = pris(rnd, ['I have', 'She has', 'We have']);
  return { q: `Complète avec l’article indéfini${NB}: ${angl(`${s} ___ ${n}.`)}`, a: [r, r === 'a' ? 'an' : 'a', 'any', 'many'], e: r === 'an' ? `${maj(n.split(' ')[0])} commence par un son voyelle${n.startsWith('hour') ? ' (le h ne se prononce pas)' : ''}${NB}: an.` : `${maj(n.split(' ')[0])} commence par un son consonne${n === 'uniform' ? ' (on prononce « you »)' : ''}${NB}: a.` };
});
G('prepositions-lieu-anglais', 'Prépositions de lieu', EN, '6e', 'langue', [2315], (rnd) => {
  const [r, f] = pris(rnd, [['under', 'sous'], ['on', 'sur'], ['in', 'dans'], ['behind', 'derrière'], ['in front of', 'devant'], ['next to', 'à côté de'], ['between', 'entre']]), [a, af] = pris(rnd, [['cat', 'le chat'], ['ball', 'le ballon'], ['book', 'le livre'], ['dog', 'le chien']]), [o, of] = r === 'between' ? ['the two chairs', 'les deux chaises'] : pris(rnd, r === 'in' ? [['the box', 'la boîte'], ['the car', 'la voiture']] : [['the table', 'la table'], ['the box', 'la boîte'], ['the chair', 'la chaise']]);
  return { q: `Complète${NB}: ${angl(`The ${a} is ___ ${o}.`)} (${af} est ${f} ${of})`, a: [r, ...melange(rnd, ['under', 'on', 'in', 'behind', 'in front of', 'next to', 'between'].filter((x) => x !== r)).slice(0, 3)], e: `${maj(f)} se dit ${angl(r)}.` };
});
G('mots-interrogatifs-anglais', 'Mots interrogatifs', EN, '6e', 'langue', [2311, 2319], (rnd) => {
  const [r, q, a, e] = pris(rnd, [['Where', 'do you live', 'In London.', 'un lieu'], ['Where', 'is my book', 'On the table.', 'un lieu'], ['When', 'is your birthday', 'In May.', 'un moment'], ['When', 'do you play tennis', 'On Mondays.', 'un moment'], ['Who', 'is that girl', 'She’s my sister.', 'une personne'], ['Who', 'is your teacher', 'Mrs Brown.', 'une personne'], ['Why', 'are you late', 'Because I missed the bus.', 'une raison'], ['Why', 'is she happy', 'Because it’s her birthday.', 'une raison'], ['How', 'are you', 'I’m fine, thank you.', 'la manière ou l’état'], ['How', 'do you go to school', 'By bus.', 'la manière ou l’état'], ['What', 'is your name', 'Tom.', 'une chose, une information'], ['What', 'is this', 'It’s a pencil.', 'une chose, une information']]);
  return { q: `Complète${NB}: ${angl(`___ ${q}? — ${a}`)}`, a: [r, ...melange(rnd, ['Where', 'When', 'Who', 'Why', 'How', 'What'].filter((x) => x !== r)).slice(0, 3)], e: `La réponse donne ${e}${NB}: ${angl(r)}.` };
});
G('conditionnel-anglais', 'Phrases avec if', EN, '3e', 'langue', [1370, 1371, 1372], (rnd) => {
  const [c, c3, cp, o] = pris(rnd, [['rain', 'rains', 'rained', ''], ['snow', 'snows', 'snowed', '']]), t = ent(rnd, 0, 2);
  if (t === 0) { const s = pris(rnd, ['I will stay at home', 'we will take the bus', 'they will watch a film', 'she will read a book']); return { q: `Complète${NB}: ${angl(`If it ___ tomorrow, ${s}.`)} (${c})`, a: [c3, `will ${c}`, cp, `would ${c}`], e: `Condition possible${NB}: if + présent simple, puis will. On ne met pas will après if.` }; }
  const [s, a, b] = pris(rnd, [['she', 'studied more', 'pass the exam'], ['I', 'had more time', 'learn Chinese'], ['they', 'lived in Spain', 'speak Spanish'], ['he', 'trained every day', 'win the race'], ['we', 'had a car', 'travel more'], ['you', 'got up early', 'catch the bus']]), Sj = s === 'I' ? 'I' : s;
  if (t === 1) return { q: `Complète${NB}: ${angl(`If ${Sj} ${a}, ${Sj} ___ ${b}.`)} (situation imaginaire)`, a: ['would', 'will', 'did', 'had'], e: `Condition imaginaire${NB}: if + prétérit, puis would + base verbale.` };
  const [x, xp, y] = pris(rnd, [['have', 'had', 'more money'], ['live', 'lived', 'near the sea'], ['know', 'knew', 'the answer'], ['speak', 'spoke', 'Japanese']]);
  return { q: `Complète${NB}: ${angl(`If I ___ ${y}, I would be happy.`)} (${x})`, a: [xp, x, `will ${x}`, `would ${x}`], e: `Condition imaginaire${NB}: if + prétérit (${xp}), puis would + base verbale.` };
});

// ---------------------------------------------------------------- nombres, heures, jours et mois

const EN_N = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], EN_D = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const DE_N = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'], DE_D = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
const ES_N = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'], ES_D = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const enN = (n) => (n < 20 ? EN_N[n] : EN_D[Math.floor(n / 10)] + (n % 10 ? `-${EN_N[n % 10]}` : ''));
const deN = (n) => (n < 20 ? DE_N[n] : (n % 10 ? `${n % 10 === 1 ? 'ein' : DE_N[n % 10]}und` : '') + DE_D[Math.floor(n / 10)]);
const esN = (n) => (n < 30 ? ES_N[n] : ES_D[Math.floor(n / 10)] + (n % 10 ? ` y ${ES_N[n % 10]}` : ''));
const nombres = (id, sujet, nom, f, questions, regle) => G(id, `Les nombres en ${nom}`, [sujet], '6e', 'langue', questions, (rnd) => {
  const n = rnd() < 0.4 ? ent(rnd, 1, 20) : ent(rnd, 21, 99), inv = (n % 10) * 10 + Math.floor(n / 10), prox = [n < 10 ? n + 10 : inv, n > 12 && n < 20 ? (n - 10) * 10 : n + 10, n - 10, n + 1, n - 1, n + 2, n - 2, n - 20].filter((x) => x > 0 && x < 100 && x !== n);
  return rnd() < 0.5 ? { q: `Comment écrit-on le nombre ${n} en ${nom}${NB}?`, a: txt(f(n), prox.map(f)), e: `${n} s’écrit ${angl(f(n))}.${n > 20 && n % 10 ? regle(n) : ''}` } : { q: `Quel nombre s’écrit ${angl(f(n))} en ${nom}${NB}?`, a: txt(String(n), prox.map(String)), e: `${angl(f(n))}, c’est ${n}.${n > 20 && n % 10 ? regle(n) : ''}` };
});
nombres('nombres-anglais', 'anglais', 'anglais', enN, [1979, 1984, 1989, 2325], (n) => ` On met un tiret entre la dizaine et l’unité.`);
nombres('nombres-allemand', 'allemand', 'allemand', deN, [2341, 2342, 2343, 2344], (n) => ` En allemand, on dit l’unité avant la dizaine.`);
nombres('nombres-espagnol', 'espagnol', 'espagnol', esN, [2449, 2450, 2451, 2452, 2467], (n) => (n < 30 ? ' De 21 à 29, le nombre s’écrit en un seul mot.' : ` On relie la dizaine et l’unité avec ${angl('y')}.`));
G('ordinaux-anglais', 'Nombres ordinaux en anglais', EN, '6e', 'langue', [2326], (rnd) => {
  const n = ent(rnd, 1, 31), u10 = n % 10, d = n > 10 && n < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][u10] ?? 'th';
  return { q: `Comment abrège-t-on ${cit(n === 1 ? '1er' : `${n}e`)} en anglais${NB}?`, a: [`${n}${d}`, ...['st', 'nd', 'rd', 'th'].filter((x) => x !== d).map((x) => `${n}${x}`)], e: d === 'th' ? `On ajoute -th${n > 10 && n < 14 ? ', car 11, 12 et 13 sont des exceptions' : ''}${NB}: ${n}th.` : `${n}${d}${NB}: les nombres finissant par ${u10} prennent -${d} (${['', 'first', 'second', 'third'][u10]}), sauf ${10 + u10}.` };
});
const heure = (rnd) => ({ h: ent(rnd, 1, 12), m: pris(rnd, [0, 15, 30, 45]) }), suiv = (h) => (h % 12) + 1, prec = (h) => ((h + 10) % 12) + 1, aff2 = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
G('heure-anglais', 'L’heure en anglais', EN, '6e', 'langue', [2324], (rnd) => {
  const { h, m } = heure(rnd), D = (x, y) => (y === 0 ? `${EN_N[x]} o’clock` : y === 45 ? `quarter to ${EN_N[suiv(x)]}` : `${y === 15 ? 'quarter' : 'half'} past ${EN_N[x]}`);
  const f = m === 0 ? [[suiv(h), 0], [h, 30], [prec(h), 0]] : m === 15 ? [[prec(h), 45], [h, 30], [suiv(h), 15]] : m === 30 ? [[suiv(h), 30], [prec(h), 30], [h, 15]] : [[h, 15], [prec(h), 45], [suiv(h), 45]];
  return { q: `Comment lit-on l’heure ${cit(aff2(h, m))} en anglais${NB}?`, a: [D(h, m), ...f.map((x) => D(...x))], e: m === 0 ? `Heure pile${NB}: ${D(h, m)}.` : m === 45 ? `Il manque un quart d’heure avant ${suiv(h)} h${NB}: ${D(h, m)}.`.replace(' h', `${NB}h`) : `${m === 15 ? 'Un quart d’heure' : 'Une demi-heure'} après ${h}${NB}h${NB}: ${D(h, m)}.` };
});
G('heure-allemand', 'L’heure en allemand', ['allemand'], '4e', 'langue', [2397], (rnd) => {
  const { h, m } = heure(rnd), D = (x, y) => (y === 0 ? `Es ist ${x === 1 ? 'ein' : DE_N[x]} Uhr` : y === 15 ? `Es ist Viertel nach ${DE_N[x]}` : y === 30 ? `Es ist halb ${DE_N[suiv(x)]}` : `Es ist Viertel vor ${DE_N[suiv(x)]}`);
  const f = m === 0 ? [[suiv(h), 0], [prec(h), 0], [h, 30]] : m === 30 ? [[prec(h), 30], [suiv(h), 30], [h, 15]] : m === 15 ? [[prec(h), 45], [suiv(h), 15], [h, 30]] : [[prec(h), 45], [suiv(h), 15], [suiv(h), 45]], F = (x, y) => `Il est ${aff2(x, y).replace(':', `${NB}h${NB}`).replace(`${NB}00`, '')}`, e = m === 30 ? `Attention, ${angl(`halb ${DE_N[suiv(h)]}`)} veut dire ${cit(`à la moitié de l’heure qui mène à ${suiv(h)}${NB}h`)}, donc ${F(h, 30).toLowerCase()}.` : `${D(h, m)}${NB}: ${F(h, m).toLowerCase()}. ${m === 15 ? 'Nach signifie après.' : m === 45 ? 'Vor signifie avant.' : ''}`.trim();
  return rnd() < 0.5 ? { q: `Que signifie ${angl(D(h, m))}${NB}?`, a: [[h, m], ...f].map((x) => F(...x)), e } : { q: `Comment dit-on ${cit(F(h, m))} en allemand${NB}?`, a: [[h, m], ...f].map((x) => D(...x)), e };
});
G('heure-espagnol', 'L’heure en espagnol', ['espagnol'], '4e', 'langue', [2499, 2500, 2523], (rnd) => {
  const { h, m } = heure(rnd), H = (x) => (x === 1 ? 'Es la una' : `Son las ${ES_N[x]}`), D = (x, y) => (y === 45 ? `${H(suiv(x))} menos cuarto` : `${H(x)}${y === 15 ? ' y cuarto' : y === 30 ? ' y media' : ''}`), F = `Il est ${aff2(h, m).replace(':', `${NB}h${NB}`).replace(`${NB}00`, '')}`;
  const f = [m === 0 ? H(suiv(h)) : D(h, 0), D(suiv(h), m), m === 30 ? D(h, 15) : D(h, 30), D(prec(h), m)];
  return { q: `Comment dit-on ${cit(F)} en espagnol${NB}?`, a: txt(D(h, m), f), e: `${m === 45 ? `${h}${NB}h${NB}45, c’est ${suiv(h)}${NB}h moins le quart` : m === 30 ? `Y media signifie ${cit('et demie')}` : m === 15 ? `Y cuarto signifie ${cit('et quart')}` : 'On dit l’heure avec le verbe ser'}${NB}: ${angl(D(h, m))}. On dit ${angl('es la')} pour une heure, ${angl('son las')} pour les autres.` };
});
const JF = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], MF = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const calendrier = (id, sujet, nom, J, Mo, niveau, questions, liste) => G(id, `Jours et mois en ${nom}`, [sujet], niveau, 'langue', questions, (rnd) => {
  const j = rnd() < 0.5, F = j ? JF : MF, L = j ? J : Mo, n = F.length, i = ent(rnd, 0, n - 1), o = melange(rnd, F.map((_, k) => k).filter((k) => k !== i)), t = ent(rnd, 0, 2), e = `${maj(F[i])} se dit ${angl(L[i])} en ${nom}.`;
  if (t === 0) return { q: `Comment dit-on ${cit(F[i])} en ${nom}${NB}?`, a: [i, ...o.slice(0, 3)].map((k) => L[k]), e };
  if (t === 1) return { q: `Que signifie ${angl(L[i])} en français${NB}?`, a: [i, ...o.slice(0, 3)].map((k) => maj(F[k])), e };
  const p = (i + n - 1) % n, s = (i + 1) % n, x = o.filter((k) => ![p, s].includes(k));
  return { q: `En ${nom}, quel ${j ? 'jour' : 'mois'} vient juste après ${angl(L[i])}${NB}?`, a: [s, p, ...x.slice(0, 2)].map((k) => L[k]), e: `${maj(F[i])}, puis ${F[s]}${NB}: ${angl(L[i])}, puis ${angl(L[s])}.` };
}, liste);
calendrier('calendrier-anglais', 'anglais', 'anglais', ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], '6e', [2321], []);
calendrier('calendrier-allemand', 'allemand', 'allemand', ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'], ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'], '5e', [2372, 2373, 2374], []);
calendrier('calendrier-espagnol', 'espagnol', 'espagnol', ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'], ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], '5e', [2480, 2481, 2482, 2497], []);

// ---------------------------------------------------------------- allemand

const DE = ['allemand'];
// [article, nom, pluriel, sens, fausses formes de pluriel]
const NOMS_DE = [['das', 'Haus', 'Häuser', 'maison', 'Hause', 'Hausen', 'Hauser'], ['das', 'Kind', 'Kinder', 'enfant', 'Kinde', 'Kinds', 'Kinden'], ['das', 'Buch', 'Bücher', 'livre', 'Buche', 'Buchs', 'Bucher'], ['das', 'Auto', 'Autos', 'voiture', 'Autoen', 'Autoer', 'Äuto'], ['das', 'Pferd', 'Pferde', 'cheval', 'Pferden', 'Pferder', 'Pferds'], ['das', 'Fenster', 'Fenster', 'fenêtre', 'Fensters', 'Fenstern', 'Fensteren'], ['das', 'Brot', 'Brote', 'pain', 'Bröter', 'Brots', 'Broten'], ['der', 'Hund', 'Hunde', 'chien', 'Hünde', 'Hunden', 'Hunds'], ['der', 'Apfel', 'Äpfel', 'pomme', 'Apfels', 'Apfeln', 'Apfele'], ['der', 'Mann', 'Männer', 'homme', 'Manne', 'Manner', 'Manns'], ['der', 'Tisch', 'Tische', 'table', 'Tischer', 'Tischen', 'Tischs'], ['der', 'Stuhl', 'Stühle', 'chaise', 'Stuhle', 'Stuhlen', 'Stuhls'], ['der', 'Bruder', 'Brüder', 'frère', 'Bruders', 'Brudern', 'Brudere'], ['der', 'Freund', 'Freunde', 'ami', 'Freunden', 'Freunds', 'Freunder'], ['der', 'Baum', 'Bäume', 'arbre', 'Baume', 'Baumen', 'Baums'], ['die', 'Frau', 'Frauen', 'femme', 'Fraue', 'Fräuer', 'Fraus'], ['die', 'Katze', 'Katzen', 'chat', 'Kätze', 'Katzes', 'Katzer'], ['die', 'Schwester', 'Schwestern', 'sœur', 'Schwesters', 'Schwesteren', 'Schwestere'], ['die', 'Blume', 'Blumen', 'fleur', 'Blumes', 'Blümer', 'Blumer'], ['die', 'Schule', 'Schulen', 'école', 'Schüle', 'Schules', 'Schuler'], ['die', 'Stadt', 'Städte', 'ville', 'Stadten', 'Stadts', 'Stadter'], ['die', 'Tür', 'Türen', 'porte', 'Turen', 'Türs', 'Türer'], ['die', 'Lampe', 'Lampen', 'lampe', 'Lämpe', 'Lampes', 'Lamper']];
const GENRE = { der: 'masculin', die: 'féminin', das: 'neutre' };
G('articles-allemand', 'Article défini allemand', DE, '5e', 'table', [2375, 2376, 2377], (rnd) => {
  const [a, n, , f] = pris(rnd, NOMS_DE);
  return { q: `Quel est l’article défini de ${angl(n)} (${f}) au nominatif singulier${NB}?`, a: [a, ...['der', 'die', 'das', 'den'].filter((x) => x !== a)], e: `${n} est un nom ${GENRE[a]}${NB}: ${angl(`${a} ${n}`)}.` };
});
G('pluriel-allemand', 'Pluriel des noms allemands', DE, '4e', 'table', [2405, 2406, 2407], (rnd) => {
  const [a, n, p, f, ...x] = pris(rnd, NOMS_DE);
  return { q: `Quel est le pluriel de ${angl(`${a} ${n}`)} (${f})${NB}?`, a: [p, ...x].map((y) => `die ${y}`), e: `Le pluriel s’apprend avec le nom${NB}: ${angl(`${a} ${n}, die ${p}`)}. Au nominatif pluriel, l’article est toujours die.` };
});
const PDE = [['Ich', 0], ['Du', 1], ['Er', 2], ['Sie (elle)', 2], ['Wir', 3], ['Ihr', 4], ['Sie (ils, elles)', 5]];
const VDE = [['sein', 'être', 'bin bist ist sind seid sind', 'zu Hause'], ['haben', 'avoir', 'habe hast hat haben habt haben', 'einen Hund'], ['spielen', 'jouer', 'spiele spielst spielt spielen spielt spielen', 'Fußball'], ['lernen', 'apprendre', 'lerne lernst lernt lernen lernt lernen', 'Deutsch'], ['wohnen', 'habiter', 'wohne wohnst wohnt wohnen wohnt wohnen', 'in Berlin'], ['kommen', 'venir', 'komme kommst kommt kommen kommt kommen', 'aus Frankreich'], ['machen', 'faire', 'mache machst macht machen macht machen', 'die Hausaufgaben'], ['trinken', 'boire', 'trinke trinkst trinkt trinken trinkt trinken', 'Wasser'], ['fahren', 'aller en véhicule', 'fahre fährst fährt fahren fahrt fahren', 'nach Berlin'], ['sprechen', 'parler', 'spreche sprichst spricht sprechen sprecht sprechen', 'Deutsch'], ['essen', 'manger', 'esse isst isst essen esst essen', 'einen Apfel'], ['sehen', 'voir', 'sehe siehst sieht sehen seht sehen', 'einen Hund']];
const MOD = [['können', 'pouvoir, savoir', 'kann kannst kann können könnt können'], ['müssen', 'devoir', 'muss musst muss müssen müsst müssen'], ['wollen', 'vouloir', 'will willst will wollen wollt wollen'], ['dürfen', 'avoir le droit de', 'darf darfst darf dürfen dürft dürfen'], ['sollen', 'devoir, être censé', 'soll sollst soll sollen sollt sollen']];
const conjDe = (id, titre, niveau, V, questions, regle, compl) => G(id, titre, DE, niveau, 'langue', questions, (rnd) => {
  const v = pris(rnd, V), [s, p] = pris(rnd, PDE), F = v[2].split(' '), r = F[p], c = compl ? pris(rnd, compl) : v[3], m = /\((.*)\)/.exec(s)?.[1];
  return { q: `Complète au présent${NB}: ${angl(`${s.replace(/ \(.*/, '')} ___ ${c}.`)} (${v[0]}, ${v[1]}${m ? `${NB}; ici ${s.split(' ')[0].toLowerCase() === 'sie' ? 'sie' : s} = ${m}` : ''})`, a: txt(r, [...melange(rnd, [...new Set(F)]), v[0], v[0].replace(/e?n$/, 't'), v[0].replace(/e?n$/, 'st'), v[0].replace(/e?n$/, 'e')]), e: `${maj(v[0])}${NB}: ich ${F[0]}, du ${F[1]}, er/sie/es ${F[2]}, wir ${F[3]}, ihr ${F[4]}, sie ${F[5]}.${regle}` };
});
conjDe('present-allemand', 'Présent des verbes allemands', '5e', VDE, [2378, 2379, 2380, 2381], '');
conjDe('modaux-allemand', 'Verbes de modalité allemands', '4e', MOD, [2403], ' Le verbe à l’infinitif se place à la fin.', ['Deutsch sprechen', 'Fußball spielen', 'nach Hause gehen', 'ein Buch lesen', 'heute arbeiten']);
const PERF = [['spielen', 'jouer', 'gespielt', 'h', 'gespielen', 'spielt', 'gespielte', 'Fußball'], ['machen', 'faire', 'gemacht', 'h', 'gemachen', 'macht', 'gemachte', 'die Hausaufgaben'], ['lernen', 'apprendre', 'gelernt', 'h', 'gelernen', 'lernt', 'gelernte', 'Deutsch'], ['kaufen', 'acheter', 'gekauft', 'h', 'gekaufen', 'kauft', 'gekaufte', 'ein Buch'], ['hören', 'écouter', 'gehört', 'h', 'gehören', 'hört', 'gehörte', 'Musik'], ['sehen', 'voir', 'gesehen', 'h', 'geseht', 'seht', 'gesieht', 'einen Film'], ['essen', 'manger', 'gegessen', 'h', 'geesst', 'esst', 'gegesst', 'einen Apfel'], ['trinken', 'boire', 'getrunken', 'h', 'getrinkt', 'trinkt', 'getrunkt', 'Wasser'], ['schreiben', 'écrire', 'geschrieben', 'h', 'geschreibt', 'schreibt', 'geschriebt', 'einen Brief'], ['lesen', 'lire', 'gelesen', 'h', 'gelest', 'lest', 'geliest', 'ein Buch'], ['gehen', 'aller', 'gegangen', 's', 'gegeht', 'geht', 'gegangt', 'nach Hause'], ['kommen', 'venir', 'gekommen', 's', 'gekommt', 'kommt', 'gekamen', 'nach Hause'], ['fahren', 'aller en véhicule', 'gefahren', 's', 'gefahrt', 'fahrt', 'gefährt', 'nach Berlin'], ['fliegen', 'aller en avion', 'geflogen', 's', 'gefliegt', 'fliegt', 'geflogt', 'nach Wien']];
G('perfekt-participe', 'Participe passé allemand', DE, '3e', 'table', [2417, 2419, 2420], (rnd) => {
  const [v, f, r, a, x, y, z, c] = pris(rnd, PERF), e = `${r.endsWith('t') ? 'Verbe régulier : ge- + radical + -t'.replace(' :', `${NB}:`) : 'Verbe irrégulier : son participe se termine par -en et s’apprend par cœur'.replace(' :', `${NB}:`)}${NB}, donc ${angl(r)}.`.replace(`${NB},`, ',');
  return rnd() < 0.5 ? { q: `Quel est le participe passé de ${angl(v)} (${f})${NB}?`, a: [r, x, y, z], e } : { q: `Complète au Perfekt${NB}: ${angl(`Ich ${a === 'h' ? 'habe' : 'bin'} ${c} ___.`)} (${v})`, a: [r, x, y, z], e };
}, [2438]);
G('perfekt-auxiliaire', 'Haben ou sein au Perfekt', DE, '3e', 'langue', [2418], (rnd) => {
  const [v, f, r, a, , , , c] = pris(rnd, PERF), [s, i] = pris(rnd, [['Ich', 0], ['Du', 1], ['Er', 2], ['Wir', 3]]), H = ['habe', 'hast', 'hat', 'haben'], S = ['bin', 'bist', 'ist', 'sind'], [A, B] = a === 'h' ? [H, S] : [S, H], j = i === 2 ? 0 : i + 1 > 3 ? 1 : i + 1;
  return { q: `Complète au Perfekt${NB}: ${angl(`${s} ___ ${c} ${r}.`)} (${v}, ${f})`, a: [A[i], B[i], A[j], B[j]], e: a === 's' ? `${maj(v)} exprime un déplacement${NB}: on emploie sein, donc ${angl(`${s.toLowerCase()} ${A[i]}`)}.` : `La plupart des verbes prennent haben${NB}: ${angl(`${s.toLowerCase()} ${A[i]}`)}.` };
});
G('cas-allemand', 'Accusatif et datif', DE, '4e', 'langue', [2398, 2399, 2421, 2422, 2440, 2423], (rnd) => {
  const P = { der: [['Mann', 'l’homme'], ['Lehrer', 'le professeur'], ['Bruder', 'le frère'], ['Freund', 'l’ami'], ['Onkel', 'l’oncle']], die: [['Frau', 'la femme'], ['Lehrerin', 'la professeure'], ['Schwester', 'la sœur'], ['Freundin', 'l’amie'], ['Tante', 'la tante']], das: [['Kind', 'l’enfant'], ['Mädchen', 'la fille'], ['Team', 'l’équipe']] };
  const g = pris(rnd, ['der', 'die', 'das']), [n, f] = pris(rnd, P[g]), acc = rnd() < 0.5, [v, r2] = pris(rnd, acc ? [['Ich sehe', 'sehen est suivi de l’accusatif'], ['Ich höre', 'hören est suivi de l’accusatif'], ['Das ist für', 'für est toujours suivi de l’accusatif'], ['Ich frage', 'fragen est suivi de l’accusatif']] : [['Ich helfe', 'helfen est suivi du datif'], ['Ich spreche mit', 'mit est toujours suivi du datif'], ['Ich danke', 'danken est suivi du datif'], ['Das Buch gehört', 'gehören est suivi du datif']]);
  const r = acc ? { der: 'den', die: 'die', das: 'das' }[g] : { der: 'dem', die: 'der', das: 'dem' }[g];
  return { q: `Complète avec l’article défini au singulier${NB}: ${angl(`${v} ___ ${n}.`)} (${g} ${n}, ${f})`, a: txt(r, [g, ...melange(rnd, ['der', 'die', 'das', 'den', 'dem'])]), e: `${maj(r2)}. ${maj(n)} est ${GENRE[g]}${NB}: ${g} ${r === g ? 'ne change pas' : `devient ${r}`}.` };
}, [2400]);
G('comparatif-allemand', 'Comparatif et superlatif allemands', DE, '3e', 'table', [2424, 2425, 2426], (rnd) => {
  const [a, c, s, f, x, y] = pris(rnd, [['schnell', 'schneller', 'schnellsten', 'rapide', 'mehr schnell', 'schnellst'], ['klein', 'kleiner', 'kleinsten', 'petit', 'mehr klein', 'kleinst'], ['schön', 'schöner', 'schönsten', 'beau', 'mehr schön', 'schönst'], ['groß', 'größer', 'größten', 'grand', 'mehr groß', 'großer'], ['alt', 'älter', 'ältesten', 'vieux', 'mehr alt', 'alter'], ['jung', 'jünger', 'jüngsten', 'jeune', 'mehr jung', 'junger'], ['kalt', 'kälter', 'kältesten', 'froid', 'mehr kalt', 'kalter'], ['gut', 'besser', 'besten', 'bon', 'mehr gut', 'guter'], ['hoch', 'höher', 'höchsten', 'haut', 'mehr hoch', 'hocher'], ['stark', 'stärker', 'stärksten', 'fort', 'mehr stark', 'starker']]), e = `${maj(a)}, ${c}, am ${s}${['gut', 'hoch'].includes(a) ? ' : forme irrégulière'.replace(' :', `${NB}:`) : /[äöü]/.test(c) && !/[äöü]/.test(a) ? `${NB}: la voyelle prend un tréma (Umlaut)` : `${NB}: on ajoute -er, puis -sten`}.`;
  return rnd() < 0.5 ? { q: `Quel est le comparatif de supériorité de ${angl(a)} (${f})${NB}?`, a: [c, x, y, `am ${s}`], e } : { q: `Quel est le superlatif de ${angl(a)} (${f}) avec ${angl('am')}${NB}?`, a: [`am ${s}`, `am ${c}`, `am ${x.replace('mehr', 'meisten')}`, `am ${a}en`], e };
}, [2441]);

// ---------------------------------------------------------------- espagnol

const ES = ['espagnol'];
const NOMS_ES = [['la', 'casa', 'maison'], ['el', 'libro', 'livre'], ['el', 'perro', 'chien'], ['la', 'mesa', 'table'], ['el', 'coche', 'voiture'], ['la', 'escuela', 'école'], ['el', 'árbol', 'arbre'], ['la', 'flor', 'fleur'], ['el', 'profesor', 'professeur'], ['la', 'ciudad', 'ville'], ['el', 'problema', 'problème'], ['la', 'mano', 'main'], ['el', 'día', 'jour'], ['la', 'noche', 'nuit'], ['el', 'mapa', 'carte de géographie'], ['la', 'canción', 'chanson'], ['el', 'pan', 'pain'], ['la', 'leche', 'lait'], ['el', 'pez', 'poisson'], ['la', 'luz', 'lumière'], ['el', 'tren', 'train'], ['la', 'calle', 'rue']];
G('articles-espagnol', 'Article défini espagnol', ES, '5e', 'table', [2483, 2484], (rnd) => {
  const [a, n, f] = pris(rnd, NOMS_ES);
  return { q: `Quel est l’article défini de ${angl(n)} (${f}) en espagnol${NB}?`, a: [a, ...['el', 'la', 'los', 'las'].filter((x) => x !== a)], e: `${maj(n)} est un nom ${a === 'el' ? 'masculin' : 'féminin'} singulier${NB}: ${angl(`${a} ${n}`)}.${['mano', 'día', 'mapa', 'problema'].includes(n) ? ' Attention, sa terminaison est trompeuse.' : ''}` };
});
G('pluriel-espagnol', 'Pluriel des noms espagnols', ES, '5e', 'langue', [2485], (rnd) => {
  const [a, n, f] = pris(rnd, NOMS_ES.filter((x) => !['pan', 'leche', 'canción'].includes(x[1]))), z = n.endsWith('z'), v = /[aeiou]$/.test(n), p = v ? `${n}s` : z ? `${n.slice(0, -1)}ces` : `${n}es`, L = a === 'el' ? 'los' : 'las', l = a === 'el' ? 'las' : 'los';
  return { q: `Quel est le pluriel de ${angl(`${a} ${n}`)} (${f})${NB}?`, a: [`${L} ${p}`, `${l} ${p}`, `${a} ${p}`, `${L} ${v ? `${n}es` : z ? `${n}es` : `${n}s`}`], e: `${maj(a)} devient ${L}. ${v ? 'Le nom finit par une voyelle : on ajoute -s' : z ? 'Le nom finit par -z : on remplace -z par -ces' : 'Le nom finit par une consonne : on ajoute -es'}${NB}: ${angl(`${L} ${p}`)}.`.replace(/ (voyelle|-z|consonne) :/, ` $1${NB}:`).replace(/ : (on|il)/, `${NB}: $1`) };
});
const PES = [['Yo', 0], ['Tú', 1], ['Él', 2], ['Ella', 2], ['Nosotros', 3], ['Vosotros', 4], ['Ellos', 5]];
const VES = [['ser', 'être', 'soy eres es somos sois son', 'de Madrid'], ['estar', 'être, se trouver', 'estoy estás está estamos estáis están', 'en casa'], ['tener', 'avoir', 'tengo tienes tiene tenemos tenéis tienen', 'un perro'], ['ir', 'aller', 'voy vas va vamos vais van', 'al colegio'], ['hablar', 'parler', 'hablo hablas habla hablamos habláis hablan', 'español'], ['comer', 'manger', 'como comes come comemos coméis comen', 'pan'], ['vivir', 'vivre, habiter', 'vivo vives vive vivimos vivís viven', 'en España'], ['estudiar', 'étudier', 'estudio estudias estudia estudiamos estudiáis estudian', 'mucho'], ['beber', 'boire', 'bebo bebes bebe bebemos bebéis beben', 'agua'], ['escribir', 'écrire', 'escribo escribes escribe escribimos escribís escriben', 'una carta'], ['querer', 'vouloir', 'quiero quieres quiere queremos queréis quieren', 'un helado'], ['hacer', 'faire', 'hago haces hace hacemos hacéis hacen', 'los deberes']];
const conjEs = (id, titre, niveau, V, questions, intro, etiq, liees) => G(id, titre, ES, niveau, 'langue', questions, (rnd) => {
  const v = pris(rnd, V), [s, p] = pris(rnd, PES), F = v[2].split(' ');
  return { q: `Complète ${intro}${NB}: ${angl(`${s} ___ ${v[3]}.`)} (${v[0]})`, a: [F[p], ...melange(rnd, F.filter((_, k) => k !== p)).slice(0, 3)], e: `${maj(v[0])} (${v[1]}) ${etiq}${NB}: yo ${F[0]}, tú ${F[1]}, él/ella ${F[2]}, nosotros ${F[3]}, vosotros ${F[4]}, ellos/ellas ${F[5]}.` };
}, liees);
conjEs('present-espagnol', 'Présent des verbes espagnols', '5e', VES, [2486, 2487, 2488, 2489, 2490, 2491, 2513], 'au présent', 'au présent', []);
conjEs('preterit-espagnol', 'Passé simple espagnol (pretérito)', '3e', [['hablar', 'parler', 'hablé hablaste habló hablamos hablasteis hablaron', 'con Ana ayer'], ['comer', 'manger', 'comí comiste comió comimos comisteis comieron', 'pescado ayer'], ['escribir', 'écrire', 'escribí escribiste escribió escribimos escribisteis escribieron', 'una carta ayer'], ['ir', 'aller', 'fui fuiste fue fuimos fuisteis fueron', 'a Madrid ayer'], ['tener', 'avoir', 'tuve tuviste tuvo tuvimos tuvisteis tuvieron', 'un problema ayer'], ['hacer', 'faire', 'hice hiciste hizo hicimos hicisteis hicieron', 'los deberes ayer'], ['ver', 'voir', 'vi viste vio vimos visteis vieron', 'la película ayer'], ['comprar', 'acheter', 'compré compraste compró compramos comprasteis compraron', 'un libro ayer']], [2529, 2530, 2548], 'au prétérit (passé simple)', 'au prétérit', []);
G('ser-estar', 'Ser ou estar', ES, '4e', 'langue', [2508, 2509, 2510], (rnd) => {
  const S = [['Yo', 'soy', 'estoy'], ['Ella', 'es', 'está'], ['Mi hermana', 'es', 'está'], ['María', 'es', 'está']], [s, se, es] = pris(rnd, S), ser = rnd() < 0.5;
  const [c, e] = pris(rnd, ser ? [['profesora', 'un métier'], ['de Barcelona', 'l’origine'], ['española', 'la nationalité'], ['una persona simpática', 'une caractéristique']] : [['en España', 'l’endroit où l’on se trouve'], ['en casa', 'l’endroit où l’on se trouve'], ['cansada hoy', 'un état passager'], ['enferma hoy', 'un état passager'], ['en el colegio', 'l’endroit où l’on se trouve']]);
  return { q: `Complète${NB}: ${angl(`${s} ___ ${c}.`)} (ser ou estar${NB}?)`, a: ser ? [se, es, s === 'Yo' ? 'es' : 'soy', s === 'Yo' ? 'está' : 'estoy'] : [es, se, s === 'Yo' ? 'está' : 'estoy', s === 'Yo' ? 'es' : 'soy'], e: `On exprime ${e}${NB}: verbe ${ser ? 'ser' : 'estar'}, donc ${angl(ser ? se : es)}.` };
});
G('gustar', 'Le verbe gustar', ES, '4e', 'langue', [2511, 2512, 2525], (rnd) => {
  const [p, f] = pris(rnd, [['Me', 'J’aime'], ['Te', 'Tu aimes'], ['Nos', 'Nous aimons'], ['Le', 'Il aime']]), [c, cf, n] = pris(rnd, [['el chocolate', 'le chocolat', 0], ['los perros', 'les chiens', 1], ['la música', 'la musique', 0], ['las manzanas', 'les pommes', 1], ['bailar', 'danser', 0], ['los libros', 'les livres', 1], ['nadar', 'nager', 0], ['el fútbol', 'le football', 0], ['las flores', 'les fleurs', 1]]);
  const r = n ? 'gustan' : 'gusta', w = n ? 'gusta' : 'gustan', suj = { Me: 'Yo gusto', Te: 'Tú gustas', Nos: 'Nosotros gustamos', Le: 'Él gusta' }[p];
  return { q: `Comment dit-on ${cit(`${f} ${cf}`)} en espagnol${NB}?`, a: [`${p} ${r} ${c}`, `${p} ${w} ${c}`, `${suj} ${c}`, `${p} gusto ${c}`], e: `Gustar s’accorde avec la chose aimée${NB}: ${n ? `${angl(c)} est au pluriel` : /r$/.test(c) ? 'avec un infinitif, on met le singulier' : `${angl(c)} est au singulier`}, donc ${angl(r)}.` };
});
G('participe-espagnol', 'Participe passé espagnol', ES, '3e', 'table', [2528, 2549], (rnd) => {
  const [v, f, r, ...x] = pris(rnd, [['hacer', 'faire', 'hecho', 'hacido', 'hacedo', 'hizo'], ['ver', 'voir', 'visto', 'vido', 'veído', 'vio'], ['escribir', 'écrire', 'escrito', 'escribido', 'escribado', 'escribió'], ['decir', 'dire', 'dicho', 'decido', 'dijo', 'decito'], ['abrir', 'ouvrir', 'abierto', 'abrido', 'abrió', 'abrado'], ['volver', 'revenir', 'vuelto', 'volvido', 'volvió', 'volvado'], ['poner', 'mettre', 'puesto', 'ponido', 'puso', 'ponado'], ['romper', 'casser', 'roto', 'rompado', 'rompió', 'roído'], ['hablar', 'parler', 'hablado', 'hablido', 'habló', 'hablo'], ['comer', 'manger', 'comido', 'comado', 'comió', 'comed'], ['vivir', 'vivre', 'vivido', 'vivado', 'vivió', 'vivo'], ['comprar', 'acheter', 'comprado', 'comprido', 'compró', 'compro']]);
  return { q: `Quel est le participe passé de ${angl(v)} (${f}) en espagnol${NB}?`, a: [r, ...x], e: /(ado|ido)$/.test(r) ? `Verbe régulier en -${v.slice(-2)}${NB}: participe en -${v.endsWith('ar') ? 'ado' : 'ido'}, donc ${angl(r)}.` : `Participe irrégulier, à apprendre${NB}: ${angl(`he ${r}`)}.` };
});
G('haber-passe-compose', 'Auxiliaire haber', ES, '3e', 'langue', [2527], (rnd) => {
  const F = ['he', 'has', 'ha', 'hemos', 'habéis', 'han'], [s, p] = pris(rnd, PES), v = pris(rnd, ['comido', 'hablado con Ana', 'visto la película', 'escrito una carta', 'terminado los deberes', 'comprado un libro']);
  return { q: `Complète au passé composé${NB}: ${angl(`${s} ___ ${v}.`)} (haber)`, a: [F[p], ...melange(rnd, F.filter((_, k) => k !== p)).slice(0, 3)], e: `Haber${NB}: yo he, tú has, él/ella ha, nosotros hemos, vosotros habéis, ellos/ellas han.` };
});
G('futur-proche-espagnol', 'Futur proche espagnol', ES, '3e', 'langue', [2531, 2532, 2554], (rnd) => {
  const F = ['voy', 'vas', 'va', 'vamos', 'vais', 'van'], FR2 = ['Je vais', 'Tu vas', 'Il va', 'Nous allons', 'Vous allez', 'Ils vont'], p = ent(rnd, 0, 5), [i, f] = pris(rnd, [['viajar', 'voyager'], ['comer', 'manger'], ['estudiar', 'étudier'], ['bailar', 'danser'], ['escribir', 'écrire'], ['nadar', 'nager'], ['leer', 'lire']]), o = pris(rnd, [0, 1, 2, 3, 4, 5].filter((k) => k !== p && !(p === 4 && (k === 2 || k === 5))));
  const r = `${maj(F[p])} a ${i}`;
  return { q: `Comment dit-on ${cit(`${FR2[p]} ${f}`)} en espagnol${NB}?`, a: [r, `${maj(F[p])} ${i}`, `${maj(F[o])} a ${i}`, `${maj(F[p])} de ${i}`], e: `Futur proche${NB}: ir + a + infinitif, sans oublier le ${angl('a')}${NB}: ${angl(r)}.` };
});
G('age-espagnol', 'Dire son âge en espagnol', ES, '6e', 'langue', [2462], (rnd) => {
  const n = ent(rnd, 5, 20), [f, t, s] = pris(rnd, [['J’ai', 'Tengo', 'Soy'], ['Tu as', 'Tienes', 'Eres'], ['Il a', 'Tiene', 'Es'], ['Ils ont', 'Tienen', 'Son']]), m = n + pris(rnd, [1, 2]);
  return { q: `Comment dit-on ${cit(`${f} ${n} ans`)} en espagnol${NB}?`, a: [`${t} ${esN(n)} años`, `${s} ${esN(n)} años`, `${t} ${esN(m).replace(/uno$/, 'ún')} años`, `${s} ${esN(m).replace(/uno$/, 'ún')} años`], e: `L’âge se dit avec tener (avoir), comme en français, et ${n} se dit ${angl(esN(n))}.` };
});
