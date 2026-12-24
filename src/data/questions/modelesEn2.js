// Version anglaise des modèles de questions, lot 2 : relatifs, fractions, calcul
// littéral, équations, fonctions, puissances, statistiques et probabilités.
// Chaque fonction rejoue exactement les mêmes tirages que le modèle français de
// même identifiant (modeles.js) : ne changer ni l'ordre ni le nombre des rnd().
// Contrôle : node scripts/audit-questions/tester-anglais.mjs src/data/questions/modelesEn2.js --ex

import { NB, ent, pris, melange, jusqua, arr, pgcd, ppcm, maj, pl, nf, par, sup, num, txt, red, fr, frac, simpl, mono, plus, aff, tri } from './modelesEnOutils.js';

const rel = (rnd, m) => ent(rnd, 1, m) * (rnd() < 0.5 ? -1 : 1);
const X = (v) => `x = ${nf(v)}`;
const an = (n) => `${[8, 11, 18].includes(n) ? 'an' : 'a'} ${n}`; // an 8, a 7

export const anglais = {
  // -------------------------------------------------------------- relatifs

  'relatifs-produit': (rnd) => {
    const [a, b] = jusqua(() => [ent(rnd, 2, 12) * (rnd() < 0.7 ? -1 : 1), ent(rnd, 2, 9) * (rnd() < 0.6 ? -1 : 1)], ([x, y]) => x < 0 || y < 0), p = a * b;
    const regle = (x, y) => (x * y > 0 ? 'Two numbers with the same sign give a positive result' : 'Two numbers with different signs give a negative result');
    if (rnd() < 0.6) return { q: `${par(a)} × ${par(b)} =${NB}?`, a: num(rnd, p, [-p, a + b, -(a + b), a - b], nf, { signe: true }), e: `${regle(a, b)}, and ${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(p)}. Result: ${nf(p)}.` };
    return { q: `${par(p)} ÷ ${par(b)} =${NB}?`, a: num(rnd, a, [-a, p - b, p + b, a + 1], nf, { signe: true }), e: `${regle(p, b)}, and ${Math.abs(p)} ÷ ${Math.abs(b)} = ${Math.abs(a)}. Result: ${nf(a)}.` };
  },

  // -------------------------------------------------------------- fractions

  'fractions-meme-denominateur': (rnd) => {
    const add = rnd() < 0.5;
    const [a, b, d] = jusqua(() => [ent(rnd, 1, 11), ent(rnd, 1, 11), ent(rnd, 3, 12)], ([x, y, z]) => { const s = add ? x + y : x - y; return x < 2 * z && y < z && s > 0 && (s === z || pgcd(s, z) === 1) && (add || s !== z); });
    const s = add ? a + b : a - b;
    return { q: `${a}/${d} ${add ? '+' : '−'} ${b}/${d} =${NB}?`, a: frac(red([s, d]), add ? [[s, 2 * d], [a * b, d], [s + 1, d]] : [[a + b, d], [s, 2 * d], [s + 1, d]]), e: `Same denominator: ${add ? 'add' : 'subtract'} the numerators and keep ${d}. ${a} ${add ? '+' : '−'} ${b} = ${s}, so ${s === d ? `${s}/${d} = 1` : `${s}/${d}`}.` };
  },
  'fractions-denominateurs-differents': (rnd) => {
    const [b, d] = pris(rnd, [[2, 3], [2, 4], [2, 5], [2, 6], [3, 4], [3, 5], [3, 6], [4, 8], [2, 8], [3, 9], [5, 10], [2, 10], [4, 6], [4, 5]]), D = ppcm(b, d), add = rnd() < 0.6;
    const [a, c] = jusqua(() => [ent(rnd, 1, b), ent(rnd, 1, d - 1)], ([x, y]) => x < b + 1 && pgcd(x, b) === 1 && pgcd(y, d) === 1 && (add || (x * D) / b > (y * D) / d));
    const x = (a * D) / b, y = (c * D) / d, s = add ? x + y : x - y;
    return { q: `${a}/${b} ${add ? '+' : '−'} ${c}/${d} =${NB}?`, a: frac(red([s, D]), add ? [[a + c, b + d], [a + c, b * d], [a + c, D]] : [[Math.abs(a - c), Math.abs(b - d)], [Math.abs(a - c), D], [a, b * d], [s + 1, D]]), e: `Use a common denominator (${D}): ${x}/${D} ${add ? '+' : '−'} ${y}/${D} = ${simpl([s, D])}.` };
  },
  'fraction-simplifier': (rnd) => {
    const [n, d] = jusqua(() => [ent(rnd, 1, 9), ent(rnd, 2, 10)], ([x, y]) => x < y && pgcd(x, y) === 1), k = ent(rnd, 2, 12);
    return { q: `What is the simplest form of ${n * k}/${d * k}?`, a: frac([n, d], [red([n + 1, d + 1]), red([n, d + 1]), n > 1 ? red([n - 1, d]) : red([n + 1, d]), red([n + 2, d + 3])]), e: `Divide the top and the bottom by ${k}: ${n * k} ÷ ${k} = ${n} and ${d * k} ÷ ${k} = ${d}, so ${n}/${d}.` };
  },
  'fractions-comparer': (rnd) => {
    const F = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [1, 8], [3, 8], [5, 8], [7, 8], [1, 10], [3, 10], [7, 10], [9, 10]];
    const v = jusqua(() => melange(rnd, F).slice(0, 4).sort((a, b) => a[0] / a[1] - b[0] / b[1]), (t) => t.every((f, i) => !i || f[0] / f[1] - t[i - 1][0] / t[i - 1][1] >= 0.06)), grand = rnd() < 0.6, r = grand ? v[3] : v[0];
    const val = (f) => { const x = f[0] / f[1], y = Math.round(x * 100) / 100; return `${fr(f)} ${Math.abs(x - y) < 1e-9 ? '=' : '≈'} ${nf(y)}`; };
    return { q: `Which of these fractions is the ${grand ? 'largest' : 'smallest'}?`, a: [r, ...melange(rnd, v.filter((f) => f !== r))].map(fr), e: `As decimals: ${v.map(val).join('; ')}.` };
  },
  'fractions-egales': (rnd) => {
    const [n, d] = jusqua(() => [ent(rnd, 1, 7), ent(rnd, 2, 9)], ([x, y]) => x < y && pgcd(x, y) === 1), k = ent(rnd, 2, 8);
    return { q: `Which fraction is equal to ${n}/${d}?`, a: frac([n * k, d * k], [[n + k, d + k], [n * k, d * k + 1], [n * k, d * (k + 1)], [n * k + 1, d * k]]), e: `Multiply the top and the bottom by ${k}: ${n} × ${k} = ${n * k} and ${d} × ${k} = ${d * k}.` };
  },
  'fraction-egale-entier': (rnd) => {
    const n = ent(rnd, 1, 6), d = ent(rnd, 2, 9), r = [n * d, d];
    return { q: `Which fraction is equal to ${n}?`, a: [r, ...[[d, n * d + (n === 1 ? 1 : 0)], [n + d, d], [n * d + 1, d], [n * d, d + 1], [1, d]].filter((f, i, t) => f[0] !== n * f[1] && t.findIndex((g) => g[0] * f[1] === f[0] * g[1]) === i).slice(0, 3)].map(([a, b]) => `${a}/${b}`), e: `${n * d}/${d} = ${n * d} ÷ ${d} = ${n}.` };
  },
  'fractions-produit': (rnd) => {
    const [a, b, c, d] = jusqua(() => [ent(rnd, 1, 7), ent(rnd, 2, 9), ent(rnd, 1, 7), ent(rnd, 2, 9)], ([w, x, y, z]) => pgcd(w, x) === 1 && pgcd(y, z) === 1 && w * y !== x * z && w < x + 3 && y < z + 3), p = [a * c, b * d];
    return { q: `${a}/${b} × ${c}/${d} =${NB}?`, a: frac(red(p), [red([a * d, b * c]), red([a + c, b + d]), red([a * c, b + d]), red([a + c, b * d])]), e: `Multiply the numerators together and the denominators together: (${a} × ${c})/(${b} × ${d}) = ${simpl(p)}.` };
  },
  'fractions-quotient': (rnd) => {
    const [a, b, c, d] = jusqua(() => [ent(rnd, 1, 7), ent(rnd, 2, 8), ent(rnd, 1, 5), ent(rnd, 2, 7)], ([w, x, y, z]) => w < x && y < z && pgcd(w, x) === 1 && pgcd(y, z) === 1 && w * z !== x * y), p = [a * d, b * c];
    return { q: `(${a}/${b}) ÷ (${c}/${d}) =${NB}?`, a: frac(red(p), [red([a * c, b * d]), red([b * c, a * d]), red([a + d, b + c])]), e: `Dividing by ${c}/${d} means multiplying by its reciprocal, ${d}/${c}: (${a} × ${d})/(${b} × ${c}) = ${simpl(p)}.` };
  },
  'fraction-de-fraction': (rnd) => {
    const [k, nom] = pris(rnd, [[2, 'half'], [3, 'a third'], [4, 'a quarter'], [5, 'a fifth']]), [n, d] = jusqua(() => [ent(rnd, 1, 7), ent(rnd, 2, 9)], ([x, y]) => x < y && pgcd(x, y) === 1 && pgcd(x, k) === 1);
    return { q: `Which fraction represents ${nom} of ${n}/${d}?`, a: frac([n, d * k], [red([n * k, d]), red([n, d + k]), red([n + 1, d * k])]), e: `Taking ${nom} means multiplying by 1/${k}: ${n}/${d} × 1/${k} = ${n}/${d * k}.` };
  },

  // -------------------------------------------------------------- calcul littéral et équations

  reduire: (rnd) => {
    const x = pris(rnd, ['x', 'a', 'y']), a = ent(rnd, 2, 9), b = ent(rnd, 2, 9);
    if (rnd() < 0.5) return { q: `Simplify: ${mono(a, x)} + ${mono(b, x)} =${NB}?`, a: txt(mono(a + b, x), [`${a + b}${x}²`, mono(a * b, x), `${a * b}${x}²`, mono(a + b + 1, x), mono(a + b - 1, x)]), e: `${a} lots of ${x} plus ${b} lots of ${x} make ${a} + ${b} = ${a + b} lots of ${x}: ${mono(a + b, x)}.` };
    const [A, B, c] = jusqua(() => [ent(rnd, 4, 12), ent(rnd, 2, 9), ent(rnd, 1, 5)], ([m, n]) => m > n), r = A - B + c;
    return { q: `Simplify: ${mono(A, x)} − ${mono(B, x)} + ${mono(c, x)} =${NB}?`, a: txt(mono(r, x), [mono(A - B, x), mono(A + B + c, x), A - B - c > 0 ? mono(A - B - c, x) : '', mono(r + 1, x), mono(r + 2, x)]), e: `${A} − ${B} + ${c} = ${r}, so ${mono(r, x)}.${c === 1 ? ` (${x} means 1${x}.)` : ''}` };
  },
  'reduire-affine': (rnd) => {
    const [a, b, c, d] = jusqua(() => [ent(rnd, 2, 9), ent(rnd, 1, 9), rel(rnd, 6), rel(rnd, 9)], ([w, x, y, z]) => w + y > 1 && x + z !== 0), s = a + c, t = b + d;
    return { q: `Simplify: ${mono(a)} + ${b}${plus(c, 'x')}${plus(d)} =${NB}?`, a: txt(aff(s, t), [aff(a - c, t), aff(s, b - d), s + t ? mono(s + t) : '', aff(a - c, b - d), aff(s + 1, t)]), e: `Group the x terms (${mono(a)}${plus(c, 'x')} = ${mono(s)}) and the numbers (${b}${plus(d)} = ${nf(t)}): ${aff(s, t)}.` };
  },
  developper: (rnd) => {
    const k = ent(rnd, 2, 9), a = rnd() < 0.6 ? 1 : ent(rnd, 2, 5), b = rel(rnd, 9), s = aff(a, b);
    return { q: `Expand: ${k}(${s}) =${NB}?`, a: txt(aff(k * a, k * b), [aff(k * a, b), aff(k * a, -k * b), aff(k * a, k + b), aff(a, k * b), aff(k + a, k * b), aff(k * a, k * b + k)]), e: `Multiply each term by ${k}: ${k} × ${mono(a)} = ${mono(k * a)} and ${k} × ${par(b)} = ${nf(k * b)}, so ${aff(k * a, k * b)}.` };
  },
  'double-distributivite': (rnd) => {
    const [a, b] = jusqua(() => [rel(rnd, 7), rel(rnd, 7)], ([x, y]) => x + y !== 0 && x !== y), s = a + b, p = a * b;
    return { q: `Expand: (${aff(1, a)})(${aff(1, b)}) =${NB}?`, a: txt(tri(s, p), [tri(0, p), tri(-s, p), tri(s, -p), tri(p, s), tri(s, s)]), e: `x × x = x², then ${nf(b)} × x and ${nf(a)} × x give ${mono(s)}, and ${par(a)} × ${par(b)} = ${nf(p)}: ${tri(s, p)}.` };
  },
  factoriser: (rnd) => {
    const k = ent(rnd, 2, 9);
    if (rnd() < 0.2) { const [x, y] = pris(rnd, [['x', 'y'], ['a', 'b']]); return { q: `Factorise: ${k}${x} + ${k}${y} =${NB}?`, a: [`${k}(${x} + ${y})`, `${k}${x} + ${y}`, `${2 * k}${x}${y}`, `${k}${x}${y}`], e: `${k} is a common factor of both terms: ${k} × ${x} + ${k} × ${y} = ${k}(${x} + ${y}).` }; }
    const b = jusqua(() => rel(rnd, 9), (x) => Math.abs(x) > 1);
    return { q: `Factorise: ${mono(k)}${plus(k * b)} =${NB}?`, a: txt(`${k}(${aff(1, b)})`, [`${k}(${aff(1, k * b)})`, `${k}(${aff(1, -b)})`, mono(k + k * b === 0 ? k : k + k * b), aff(k, b)]), e: `${nf(k * b)} = ${k} × ${par(b)}, so ${k} is a common factor: ${k}(${aff(1, b)}).` };
  },
  substitution: (rnd) => {
    const [a, b, v] = jusqua(() => [ent(rnd, 2, 9), rel(rnd, 9), ent(rnd, 2, 9)], ([x, y, z]) => x * z + y > 0), x = pris(rnd, ['x', 'a', 'n']), r = a * v + b;
    return { q: `If ${x} = ${v}, what is ${aff(a, b, x)}?`, a: num(rnd, r, [a * v, 10 * a + v + b, a + v + b, a * v - b]), e: `${mono(a, x)} means ${a} × ${x}: ${a} × ${v}${plus(b)} = ${a * v}${plus(b)} = ${r}.` };
  },
  'equation-une-etape': (rnd) => {
    const t = ent(rnd, 0, 3), a = ent(rnd, 2, 12), x = jusqua(() => ent(rnd, 2, 15), (v) => v !== a);
    if (t === 0) return { q: `Solve: x + ${a} = ${x + a}`, a: num(rnd, x, [x + 2 * a, -x, a], X, { signe: true }), e: `Subtract ${a} from both sides: x = ${x + a} − ${a} = ${x}.` };
    if (t === 1) return { q: `Solve: x − ${a} = ${x}`, a: num(rnd, x + a, [x - a, a - x, x, x + a + 1], X, { signe: true }), e: `Add ${a} to both sides: x = ${x} + ${a} = ${x + a}.` };
    if (t === 2) return { q: `Solve: ${a}x = ${a * x}`, a: num(rnd, x, [a * x - a, a * x + a, a * a * x], X), e: `Divide both sides by ${a}: x = ${a * x} ÷ ${a} = ${x}.` };
    return { q: `Solve: x/${a} = ${x}`, a: num(rnd, a * x, [a + x, Math.abs(x - a), a * x + a], X), e: `Multiply both sides by ${a}: x = ${x} × ${a} = ${a * x}.` };
  },
  'equation-deux-etapes': (rnd) => {
    const a = ent(rnd, 2, 9), b = rel(rnd, 12), x = jusqua(() => ent(rnd, -5, 12), (v) => v !== 0 && v !== 1), c = a * x + b;
    return { q: `Solve: ${aff(a, b)} = ${nf(c)}`, a: num(rnd, x, [c - b, (c + b) % a === 0 ? (c + b) / a : x + 1, -x, x - 1, x + 2], X, { signe: true }), e: `${mono(a)} = ${nf(c)} ${b > 0 ? '−' : '+'} ${Math.abs(b)} = ${nf(c - b)}, then x = ${nf(c - b)} ÷ ${a} = ${nf(x)}.` };
  },
  'equation-x-des-deux-cotes': (rnd) => {
    const [a, c] = jusqua(() => [ent(rnd, 3, 9), ent(rnd, 1, 7)], ([m, n]) => m > n), b = rel(rnd, 12), x = jusqua(() => ent(rnd, -4, 9), (v) => v !== 0), d = (a - c) * x + b, k = a - c;
    if (d === 0) return { q: `Solve: ${aff(a, b)} = ${mono(c)}`, a: num(rnd, x, [-x, x + 1, x - 1], X, { signe: true }), e: `Group the x terms: ${mono(k)} = ${nf(-b)}${k > 1 ? `, then x = ${nf(-b)} ÷ ${k} = ${nf(x)}` : ''}.` };
    return { q: `Solve: ${aff(a, b)} = ${aff(c, d)}`, a: num(rnd, x, [d - b, (d + b) % k === 0 ? (d + b) / k : -x, -x, x + 1, x - 1], X, { signe: true }), e: `Group the x terms: ${mono(a)} − ${mono(c)} = ${nf(d)} ${b > 0 ? '−' : '+'} ${Math.abs(b)}, so ${mono(k)} = ${nf(d - b)}${k > 1 ? `, then x = ${nf(d - b)} ÷ ${k} = ${nf(x)}` : ''}.` };
  },
  'equation-produit': (rnd) => {
    const [r, s] = jusqua(() => [rel(rnd, 9), rel(rnd, 9)], ([x, y]) => Math.abs(x) !== Math.abs(y)), d = (m, n) => `x = ${nf(m)} or x = ${nf(n)}`;
    return { q: `Solve: (${aff(1, -r)})(${aff(1, -s)}) = 0`, a: [d(r, s), d(-r, -s), d(r, -s), d(-r, s)], e: `A product is 0 if one of its factors is 0: ${aff(1, -r)} = 0 gives x = ${nf(r)}, and ${aff(1, -s)} = 0 gives x = ${nf(s)}.` };
  },
  inequation: (rnd) => {
    const neg = rnd() < 0.3, a = (neg ? -1 : 1) * ent(rnd, 2, 7), b = rel(rnd, 9), x = jusqua(() => ent(rnd, -5, 9), (v) => v !== 0), c = a * x + b, inf = rnd() < 0.5, S = inf ? '<' : '>', O = inf ? '>' : '<';
    const bon = neg ? O : S, mau = neg ? S : O;
    return { q: `Solve: ${aff(a, b)} ${S} ${nf(c)}`, a: txt(`x ${bon} ${nf(x)}`, [`x ${mau} ${nf(x)}`, `x ${bon} ${nf(neg ? -x : x + 1)}`, `x ${mau} ${nf(neg ? -x : x - 1)}`]), e: `${mono(a)} ${S} ${nf(c - b)}. Divide by ${nf(a)}${neg ? ', a negative number, so the inequality sign is reversed' : ''}: x ${bon} ${nf(x)}.` };
  },
  'entiers-consecutifs': (rnd) => {
    const k = pris(rnd, [2, 3]), n = ent(rnd, 4, 60), S = k === 2 ? 2 * n + 1 : 3 * n + 3;
    return { q: `The sum of ${k === 2 ? 'two' : 'three'} consecutive integers is ${S}. What is the ${k === 2 ? 'smaller' : 'smallest'} one?`, a: num(rnd, n, [n + 1, n - 1, n + 2]), e: `n + (n + 1)${k === 3 ? ' + (n + 2)' : ''} = ${S}, so ${k}n = ${S} − ${k === 2 ? 1 : 3} = ${k * n} and n = ${n}. Check: ${n} + ${n + 1}${k === 3 ? ` + ${n + 2}` : ''} = ${S}.` };
  },

  // -------------------------------------------------------------- fonctions

  'fonction-image': (rnd) => {
    const [a, b, x] = jusqua(() => [ent(rnd, 2, 7) * (rnd() < 0.25 ? -1 : 1), ent(rnd, -9, 9), jusqua(() => ent(rnd, -4, 8), (v) => v !== 0 && v !== 1)], ([m, n, v]) => m * v + n !== 0), r = a * x + b;
    return { q: `Let f(x) = ${aff(a, b)}. What is the image of ${nf(x)} under f?`, a: num(rnd, r, [a + x + b, b ? a * x : a * x + a, a * x - b, -r], nf, { signe: true }), e: `Replace x with ${nf(x)}: f(${nf(x)}) = ${nf(a)} × ${par(x)}${plus(b)} = ${nf(r)}.` };
  },
  'fonction-antecedent': (rnd) => {
    const a = ent(rnd, 2, 7), b = ent(rnd, -9, 9), x = jusqua(() => ent(rnd, -4, 9), (v) => v !== 0 && v !== 1), y = a * x + b;
    return { q: `Let f(x) = ${aff(a, b)}. What is the preimage of ${nf(y)} under f?`, a: num(rnd, x, [a * y + b, b ? y - b : y - a, x + 1, x - 1], nf, { signe: true }), e: `We are looking for x such that ${aff(a, b)} = ${nf(y)}: ${b ? `${mono(a)} = ${nf(y - b)}, so ` : ''}x = ${nf(y - b)} ÷ ${a} = ${nf(x)}.` };
  },
  'coefficient-directeur': (rnd) => {
    const [a, b] = jusqua(() => [rel(rnd, 9), rel(rnd, 9)], ([x, y]) => Math.abs(x) !== Math.abs(y)), dir = rnd() < 0.6, r = dir ? a : b;
    return { q: `What is the ${dir ? 'gradient (slope)' : 'y-intercept'} of the line with equation y = ${aff(a, b)}?`, a: num(rnd, r, [dir ? b : a, -r, a + b], nf, { signe: true }), e: `In y = ax + b, a is the gradient (slope) and b is the y-intercept: here a = ${nf(a)} and b = ${nf(b)}.` };
  },
  'sens-variation': (rnd) => {
    const a = rnd() < 0.15 ? 0 : rel(rnd, 9), b = rel(rnd, 9), C = ['Increasing', 'Decreasing', 'Constant', 'Increasing then decreasing'], i = a > 0 ? 0 : a < 0 ? 1 : 2;
    return { q: `The function f(x) = ${aff(a, b)} is:`, a: [C[i], ...C.filter((_, k) => k !== i)], e: a ? `The number in front of x is ${nf(a)}: it is ${a > 0 ? 'positive, so the line goes up' : 'negative, so the line goes down'}.` : `f(x) is always ${nf(b)}, whatever the value of x: the line is horizontal.` };
  },

  // -------------------------------------------------------------- puissances

  puissance: (rnd) => {
    const [b, n] = pris(rnd, [[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [2, 9], [2, 10], [3, 2], [3, 3], [3, 4], [4, 3], [5, 3], [6, 3], [10, 3], [10, 4], [20, 2], [1, 7], [4, 4], [5, 4]]), r = b ** n;
    return { q: pris(rnd, [`What is ${b}${sup(n)}?`, `What is ${b} to the power of ${n}?`]), a: num(rnd, r, [b * n, b ** (n - 1), b ** (n + 1), n ** b, b + n], nf, { max: 1e6 }), e: `${b}${sup(n)} = ${Array(n).fill(b).join(' × ')} = ${nf(r)}.` };
  },
  'puissance-relatif': (rnd) => {
    const [b, n] = pris(rnd, [[2, 2], [2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2], [5, 3], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [10, 3], [1, 5], [1, 6], [1, 8], [1, 9], [11, 2], [12, 2]]), r = (-b) ** n;
    return { q: `What is (−${b})${sup(n)}?`, a: num(rnd, r, [-r, -b * n, b * n], nf, { signe: true }), e: `${Array(n).fill(`(−${b})`).join(' × ')} = ${nf(r)}. With an ${n % 2 ? 'odd' : 'even'} number of negative factors, the result is ${n % 2 ? 'negative' : 'positive'}.` };
  },
  'puissance-de-dix': (rnd) => {
    const n = jusqua(() => ent(rnd, -3, 7), (x) => x !== 0 && x !== 1), r = 10 ** n;
    return { q: `What is 10${sup(n)}?`, a: num(rnd, r, n > 0 ? [10 * n, r / 10, r * 10] : [-(10 ** -n), r * 10, 10 ** -n, -r], nf, { signe: true }), e: n > 0 ? `10${sup(n)} is 1 followed by ${n} zeros: ${nf(r)}.` : `10${sup(n)} = 1/10${sup(-n)} = 1/${nf(10 ** -n)} = ${nf(r)}. A negative exponent gives a number smaller than 1, not a negative number.` };
  },
  'regles-puissances': (rnd) => {
    const b = pris(rnd, [2, 3, 5, 7, 10]), t = ent(rnd, 0, 2), [m, n] = jusqua(() => [ent(rnd, 2, 9), ent(rnd, 2, 6)], ([x, y]) => (t === 1 ? x > y + 1 : t === 2 ? x < 6 && x + y !== x * y : x + y !== x * y));
    const P = (x) => `${b}${sup(x)}`, uniq = (bonne, f) => { const vus = new Set([bonne]); return [P(bonne), ...f.filter((x) => x > 1 && !vus.has(x) && vus.add(x)).slice(0, 3).map(P)]; };
    if (t === 0) return { q: `${P(m)} × ${P(n)} =${NB}?`, a: uniq(m + n, [m * n, m + n + 1, Math.abs(m - n), m + n - 1, m + n + 2]), e: `Add the exponents: ${m} + ${n} = ${m + n}, so ${P(m + n)}.` };
    if (t === 1) return { q: `${P(m)} ÷ ${P(n)} =${NB}?`, a: uniq(m - n, [m + n, m * n, m - n + 1, m - n + 2, m - n + 3]), e: `Subtract the exponents: ${m} − ${n} = ${m - n}, so ${P(m - n)}.` };
    return { q: `(${P(m)})${sup(n)} =${NB}?`, a: uniq(m * n, [m + n, m * n + n, m * n - m, m * n + 1, m * n + 2]), e: `Multiply the exponents: ${m} × ${n} = ${m * n}, so ${P(m * n)}.` };
  },
  'somme-de-carres': (rnd) => {
    const [a, b] = jusqua(() => [ent(rnd, 2, 10), ent(rnd, 2, 9)], ([x, y]) => x > y), add = rnd() < 0.6, r = add ? a * a + b * b : a * a - b * b;
    return { q: `What is ${a}² ${add ? '+' : '−'} ${b}²?`, a: num(rnd, r, add ? [(a + b) ** 2, 2 * a + 2 * b, r + 2] : [(a - b) ** 2, 2 * a - 2 * b, a * a + b * b]), e: `Work out the squares first: ${a * a} ${add ? '+' : '−'} ${b * b} = ${r}.` };
  },
  'ecriture-scientifique': (rnd) => {
    const grand = rnd() < 0.65, n = grand ? ent(rnd, 2, 8) : -ent(rnd, 1, 3), m = grand && n > 2 && rnd() < 0.4 ? jusqua(() => ent(rnd, 101, 999), (x) => x % 10) / 100 : jusqua(() => ent(rnd, 11, 99), (x) => x % 10) / 10, N = arr(m * 10 ** n), S = (k) => `${nf(m)} × 10${sup(k)}`;
    return { q: `What is ${nf(N)} in scientific notation?`, a: txt(S(n), melange(rnd, [S(n + 1 || 2), S(n - 1), S(-n)]).concat(S(n + 2 || 3))), e: `To go from ${nf(m)} to ${nf(N)}, the decimal point moves ${pl(Math.abs(n), 'place')} to the ${grand ? 'right' : 'left'}: ${S(n)}.` };
  },

  // -------------------------------------------------------------- données et hasard

  moyenne: (rnd) => {
    const k = ent(rnd, 3, 5), v = jusqua(() => Array.from({ length: k }, () => ent(rnd, 4, 20)), (t) => t.reduce((a, b) => a + b, 0) % k === 0 && new Set(t).size === k), S = v.reduce((a, b) => a + b, 0), r = S / k, o = [...v].sort((a, b) => a - b);
    return { q: `What is the mean of ${v.slice(0, -1).join(', ')} and ${v.at(-1)}?`, a: num(rnd, r, [k % 2 ? o[(k - 1) / 2] : (o[1] + o[2]) / 2, S, r + 1, r - 1, (o[0] + o.at(-1)) / 2]), e: `${v.join(' + ')} = ${S}, and ${S} ÷ ${k} = ${r}.` };
  },
  mediane: (rnd) => {
    const k = pris(rnd, [4, 5, 5, 6, 7]), o = jusqua(() => [...new Set(Array.from({ length: k }, () => ent(rnd, 1, 25)))].sort((a, b) => a - b), (t) => t.length === k), v = rnd() < 0.5 ? o : melange(rnd, o);
    const h = Math.floor(k / 2), r = k % 2 ? o[h] : (o[h - 1] + o[h]) / 2, S = o.reduce((a, b) => a + b, 0);
    return { q: `What is the median of the data set ${v.join(', ')}?`, a: num(rnd, r, [k % 2 ? v[h] : o[h], k % 2 ? o[h + 1] : o[h - 1], Math.round((S / k) * 10) / 10, o[k - 1] - o[0]]), e: `In order: ${o.join(', ')}. ${k % 2 ? `The middle value is ${r}.` : `There is an even number of values: (${o[h - 1]} + ${o[h]}) ÷ 2 = ${nf(r)}.`}` };
  },
  etendue: (rnd) => {
    const v = jusqua(() => Array.from({ length: 5 }, () => ent(rnd, 2, 40)), (t) => new Set(t).size === 5 && Math.max(...t) - Math.min(...t) > 5), a = Math.max(...v), b = Math.min(...v), r = a - b;
    return { q: `What is the range of the data set ${v.join(', ')}?`, a: num(rnd, r, [a, b, Math.abs(v[4] - v[0]), a + b]), e: `Largest value minus smallest value: ${a} − ${b} = ${r}.` };
  },
  'lire-tableau': (rnd) => {
    const n = melange(rnd, ['blue', 'red', 'green', 'yellow', 'purple', 'orange']).slice(0, 4), v = melange(rnd, Array.from({ length: 16 }, (_, i) => i + 3)).slice(0, 4), S = v.reduce((a, b) => a + b, 0);
    const t = `Favourite colours in a group: ${n.map((c, i) => `${c} ${v[i]}`).join(', ')}.`, o = [0, 1, 2, 3].sort((i, j) => v[i] - v[j]), k = ent(rnd, 0, 2);
    if (k === 2) return { q: `${t} How many students answered?`, a: num(rnd, S, [S - Math.min(...v), S + 10, S - 1, S + 1]), e: `${v.join(' + ')} = ${S}.` };
    const r = k ? o[0] : o[3];
    return { q: `${t} Which colour was chosen the ${k ? 'least' : 'most'}?`, a: [r, ...o.filter((i) => i !== r)].map((i) => maj(n[i])), e: `The ${k ? 'smallest' : 'largest'} number is ${v[r]}: that is ${n[r]}.` };
  },
  'probabilite-de': (rnd) => {
    const N = pris(rnd, [6, 6, 6, 8, 10, 12, 20]), k = ent(rnd, 2, N - 1);
    const [ev, bon] = pris(rnd, [[`getting ${an(k)}`, 1], ['getting an even number', N / 2], ['getting an odd number', N / 2], ['getting a multiple of 3', Math.floor(N / 3)], [`getting a number less than ${k}`, k - 1], [`getting a number greater than ${k}`, N - k], [`getting a 1 or ${an(k)}`, 2]]);
    const r = red([bon, N]);
    return { q: `A fair ${N}-sided die, numbered from 1 to ${N}, is rolled. What is the probability of ${ev}?`, a: frac(r, [red([bon + 1, N]), bon > 1 ? [1, N] : [1, 2], bon > 1 ? red([bon - 1, N]) : [1, 3], red([N - bon, N]), [1, bon + 1]].filter((f) => f[0] < f[1])), e: `There ${bon > 1 ? `are ${bon} favourable outcomes` : 'is only one favourable outcome'} out of ${N}: ${simpl([bon, N])}.` };
  },
  'probabilite-urne': (rnd) => {
    const [c, d] = melange(rnd, ['red', 'blue', 'green', 'yellow', 'black']), [a, b] = jusqua(() => [ent(rnd, 1, 9), ent(rnd, 1, 9)], ([x, y]) => x !== y && pgcd(x, y) === 1), t = a + b;
    return { q: `An urn contains ${pl(a, `${c} ball`)} and ${pl(b, `${d} ball`)}. What is the probability of drawing a ${c} ball?`, a: frac([a, t], [[b, t], [a, b], [1, t], [1, 2], [a + 1, t]]), e: `${pl(a, `${c} ball`)} out of ${a} + ${b} = ${t} balls: ${a}/${t}.` };
  },
  'probabilite-contraire': (rnd) => {
    const p = jusqua(() => ent(rnd, 1, 19), (x) => x !== 10) / 20, r = arr(1 - p);
    return { q: `The probability that it will rain tomorrow is ${nf(p)}. What is the probability that it will not rain?`, a: num(rnd, r, [p, 1 + p, r + 0.1, r - 0.1, 0.5], nf, { max: 1.95 }), e: `The two probabilities add up to 1: 1 − ${nf(p)} = ${nf(r)}.` };
  },
  'probabilite-cartes': (rnd) => {
    const N = pris(rnd, [52, 32]), k = N / 4;
    const [ev, bon] = pris(rnd, [['a heart', k], ['a spade', k], ['a red card', 2 * k], ['a king', 4], ['an ace', 4], ['the king of hearts', 1], ['a black ace', 2], ['a face card (jack, queen or king)', 12], ['a red queen', 2], ['a club or a diamond', 2 * k]]);
    return { q: `A card is drawn at random from a pack of ${N} cards. What is the probability of drawing ${ev}?`, a: frac(red([bon, N]), melange(rnd, [[1, N], [1, 4], [1, 2], red([4, N]), red([bon + 1, N]), [1, 3]])), e: `There ${bon > 1 ? `are ${bon} favourable cards` : 'is only one favourable card'} out of ${N}: ${simpl([bon, N])}.` };
  },
  'probabilite-pieces': (rnd) => { // pile = tails, face = heads
    const n = ent(rnd, 1, 4), k = ent(rnd, 0, n), F = (x) => (x < 2 ? 1 : x * F(x - 1)), c = F(n) / F(k) / F(n - k), T = 2 ** n;
    if (n === 1) return { q: `A fair coin is flipped. What is the probability of getting ${k ? 'tails' : 'heads'}?`, a: frac([1, 2], melange(rnd, [[1, 3], [1, 4], [1, 6], [1, 1]])), e: 'There are two equally likely outcomes: 1/2.' };
    return { q: `${n} fair coins are flipped. What is the probability of getting ${k === 0 ? 'no tails' : k === n ? 'only tails' : `exactly ${k} ${k > 1 ? 'tails' : 'tail'}`}?`, a: frac(red([c, T]), [red([k || 1, n]), [1, n + 1], [1, T], [1, 2], red([c + 1, T])].filter((f) => f[0] < f[1])), e: `There are ${T} possible outcomes; ${c > 1 ? `${c} are favourable` : 'only one is favourable'}: ${simpl([c, T])}.` };
  },
};
