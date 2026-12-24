// Versions anglaises des modèles de questions, lot 1 : nombres, calcul, relatifs.
// Chaque fonction rejoue exactement les tirages au sort de son modèle français
// (modeles.js) : mêmes appels à rnd(), même ordre, tables de même longueur.
// Contrôle : node scripts/audit-questions/tester-anglais.mjs src/data/questions/modelesEn1.js --ex
import { NB, ent, pris, melange, jusqua, arr, pgcd, ppcm, pl, nf, nfs, par, fixe, euro, u, sup, num, txt, plus } from './modelesEnOutils.js';

const RANGS = [['thousand', 1000], ['hundred', 100], ['ten', 10], ['one', 1]];
const ACHATS = [['pen', 'A'], ['exercise book', 'An'], ['notebook', 'A'], ['sandwich', 'A', 'sandwiches'], ['pencil', 'A'], ['tram ticket', 'A'], ['ice cream', 'An'], ['postcard', 'A']];
const CRITERES = { 2: 'it ends in an even digit', 3: 'the sum of its digits is a multiple of 3', 5: 'it ends in 0 or 5', 9: 'the sum of its digits is a multiple of 9' };
const pourcent = (x) => `${nf(x)}%`;
const premier = (n) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return n > 1; };
const rel = (rnd, m) => ent(rnd, 1, m) * (rnd() < 0.5 ? -1 : 1);

// Conversions : [grande unité, petite unité, rapport]
const conversion = (unites) => (rnd) => {
  const [g, p, k] = pris(rnd, unites), x = jusqua(() => ent(rnd, 2, 95) / pris(rnd, [1, 10]), (v) => v < 40), y = x * k;
  if (rnd() < 0.65) {
    return { q: `What is ${nf(x)}${NB}${g} in ${p}?`, a: num(rnd, y, melange(rnd, [y * 10, y / 10, y / 100, y * 100]), u(p)), e: `1${NB}${g} = ${nf(k)}${NB}${p}, so ${nf(x)}${NB}${g} = ${nf(x)} × ${nf(k)} = ${nf(y)}${NB}${p}.` };
  }
  return { q: `What is ${nf(y)}${NB}${p} in ${g}?`, a: num(rnd, x, melange(rnd, [x * 10, x / 10, x * 100, x / 100]), u(g)), e: `1${NB}${g} = ${nf(k)}${NB}${p}, so ${nf(y)}${NB}${p} = ${nf(y)} ÷ ${nf(k)} = ${nf(x)}${NB}${g}.` };
};

export const anglais = {
  // -------------------------------------------------------------- nombres et calcul

  'tables-multiplication': (rnd) => {
    const a = ent(rnd, 3, 12), b = ent(rnd, 3, 9), r = a * b;
    return {
      q: `What is ${a} × ${b}?`,
      a: num(rnd, r, melange(rnd, [r + a, r - a, r + b, r - b])),
      e: `${a} × ${b} = ${a} × ${b - 1} + ${a} = ${r - a} + ${a} = ${r}.`,
    };
  },

  'multiplication-mentale': (rnd) => {
    const a = pris(rnd, [11, 12, 13, 14, 15, 16, 18, 21, 22, 24, 25, 32, 35, 45]), b = ent(rnd, 3, 9);
    const d = Math.floor(a / 10) * 10, v = a - d, r = a * b;
    return {
      q: `What is ${a} × ${b}?`,
      a: num(rnd, r, [d * b + v, ...melange(rnd, [r + 10, r - 10, r + a, r - b])]),
      e: `${a} × ${b} = ${d} × ${b} + ${v} × ${b} = ${d * b} + ${v * b} = ${r}.`,
    };
  },

  'division-exacte': (rnd) => {
    const b = ent(rnd, 3, 12), q = ent(rnd, 4, 15), n = b * q;
    return {
      q: `What is ${n} ÷ ${b}?`,
      a: num(rnd, q, melange(rnd, [q + 1, q - 1, q + 2, q + 10, q - 2])),
      e: `${n} ÷ ${b} = ${q}, because ${b} × ${q} = ${n}.`,
    };
  },

  'soustraction-complement': (rnd) => {
    const N = 1000 * ent(rnd, 1, 4), n = jusqua(() => ent(rnd, 101, 899), (x) => x % 10 && x % 100 > 10), r = N - n;
    const c = Math.ceil(n / 100) * 100;
    return {
      q: `What is ${nf(N)} − ${n}?`,
      a: num(rnd, r, melange(rnd, [r + 10, r + 100, r + 110, r - 10])),
      e: `From ${n} to ${c} is ${c - n}, then from ${c} to ${nf(N)} is ${nf(N - c)}: ${c - n} + ${nf(N - c)} = ${nf(r)}.`,
    };
  },

  'double-moitie': (rnd) => {
    const x = rnd() < 0.5 ? ent(rnd, 12, 95) : ent(rnd, 11, 99) / 10;
    if (rnd() < 0.5) {
      const r = 2 * x, i = Math.floor(x);
      return {
        q: `What is double ${nf(x)}?`,
        a: num(rnd, r, [2 * i + (x - i), x + 2, r + 1, r - 1, r + 10]),
        e: `Double ${nf(x)} is 2 × ${nf(x)} = ${nf(x)} + ${nf(x)} = ${nf(r)}.`,
      };
    }
    const n = 2 * x;
    return {
      q: `What is half of ${nf(n)}?`,
      a: num(rnd, x, [n - 2, 2 * n, x + 1, x - 1, x + 5]),
      e: `Half of ${nf(n)} is ${nf(n)} ÷ 2 = ${nf(x)}, because ${nf(x)} + ${nf(x)} = ${nf(n)}.`,
    };
  },

  'entier-voisin': (rnd) => {
    const apres = rnd() < 0.5;
    if (rnd() < 0.3) {
      const n = -ent(rnd, 1, 15), r = apres ? n + 1 : n - 1;
      return {
        q: `Which integer comes right ${apres ? 'after' : 'before'} ${nf(n)}?`,
        a: num(rnd, r, [apres ? n - 1 : n + 1, -r, -n, n + (apres ? 2 : -2)], nf, { signe: true }),
        e: `${nf(n)} ${apres ? '+' : '−'} 1 = ${nf(r)}. On the number line, ${nf(r)} is just to the ${apres ? 'right' : 'left'} of ${nf(n)}.`,
      };
    }
    const p = pris(rnd, [100, 1000, 10000]), k = ent(rnd, 1, 10) * p;
    const n = apres ? k - 1 : k, r = apres ? k : k - 1;
    return {
      q: `Which whole number comes right ${apres ? 'after' : 'before'} ${nf(n)}?`,
      a: num(rnd, r, apres ? [k - 10, k + 1, k * 10, k - 2] : [k + 1, k - 10, k - p / 10, k - 2]),
      e: `${nf(n)} ${apres ? '+' : '−'} 1 = ${nf(r)}.`,
    };
  },

  'valeur-chiffre': (rnd) => {
    const c = melange(rnd, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
    const i = jusqua(() => ent(rnd, 0, 3), (k) => c[k] > 1), n = Number(c.join(''));
    const dit = (k) => `${c[i]}${NB}${RANGS[k][0]}s`;
    return {
      q: `What does the digit ${c[i]} represent in the number ${nf(n)}?`,
      a: [dit(i), ...melange(rnd, [0, 1, 2, 3].filter((k) => k !== i)).map(dit)],
      e: `${nf(n)} = ${c.map((x, k) => pl(x, RANGS[k][0])).join(' + ')}.`,
    };
  },

  'fraction-decimale': (rnd) => {
    const d = pris(rnd, [10, 100, 1000]), n = jusqua(() => ent(rnd, 1, 99), (x) => x % 10), r = n / d;
    return {
      q: `What is the decimal form of the fraction ${n}/${nf(d)}?`,
      a: num(rnd, r, [r * 10, r / 10, r * 100, r * 1000]),
      e: `${n}/${nf(d)} is ${n} ÷ ${nf(d)} = ${nf(r)}: the last digit is in the ${{ 10: 'tenths', 100: 'hundredths', 1000: 'thousandths' }[d]} place.`,
    };
  },

  'duree-minutes': (rnd) => {
    const h = ent(rnd, 1, 5), m = pris(rnd, [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]), r = 60 * h + m;
    const hm = (x) => `${Math.floor(x / 60)}${NB}h ${x % 60}${NB}min`;
    if (rnd() < 0.5) {
      return {
        q: `How many minutes are there in ${hm(r)}?`,
        a: num(rnd, r, [100 * h + m, r + 10, r - 10, 60 * h], u('min')),
        e: `One hour is 60 minutes: ${h} × 60 + ${m} = ${60 * h} + ${m} = ${r} minutes.`,
      };
    }
    const faux = [Math.floor(r / 100) * 60 + (r % 100), r + 10, r + 60, r - 10, r - 60].filter((x) => x > 59);
    return {
      q: `What is ${r} minutes in hours and minutes?`,
      a: txt(hm(r), [r >= 100 && r % 100 < 60 ? hm(faux[0]) : '', ...faux.slice(1).map(hm), hm(r + 120)]),
      e: `${r} = ${h} × 60 + ${m}, so ${r} minutes is ${hm(r)}.`,
    };
  },

  'fraction-heure': (rnd) => {
    if (rnd() < 0.5) {
      const [n, d] = pris(rnd, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [1, 10], [3, 10], [7, 10], [1, 12]]);
      const r = (60 * n) / d;
      return {
        q: `How many minutes are there in ${n}/${d} of an hour?`,
        a: num(rnd, r, [60 / d, 10 * n + d, 60 - r, r + 5, r - 5, (100 * n) / d], u('min'), { entier: true }),
        e: n === 1 ? `One hour is 60 minutes: 60 ÷ ${d} = ${r} minutes.` : `60 ÷ ${d} = ${60 / d}, then ${60 / d} × ${n} = ${r} minutes.`,
      };
    }
    const x = pris(rnd, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.75, 1.1, 1.2, 1.25, 1.5, 1.75, 2.25, 2.5, 2.75, 3.5]), r = arr(60 * x);
    return {
      q: `How many minutes are there in ${nf(x)}${NB}hours?`,
      a: num(rnd, r, [100 * x, Math.floor(x) * 60 + arr((x % 1) * 100), r + 10, r - 5], u('min'), { entier: true }),
      e: `${nf(x)}${NB}hours is ${nf(x)} × 60 = ${r} minutes (an hour has 60 minutes, not 100).`,
    };
  },

  'decimaux-somme': (rnd) => {
    const a = ent(rnd, 5, 95) / 10, b = jusqua(() => ent(rnd, 11, 495) / 100, (x) => Math.round(x * 100) % 10 && x !== a);
    const add = rnd() < 0.6 || a <= b, r = add ? a + b : a - b;
    const mal = Math.floor(a) + Math.floor(b) + (Math.round((a % 1) * 10) + Math.round((b % 1) * 100)) / 100; // 0.5 + 0.25 = 0.30
    return {
      q: `What is ${nf(a)} ${add ? '+' : '−'} ${nf(b)}?`,
      a: num(rnd, r, add ? [mal, r + 0.1, r - 0.1, r + 1] : [r + 0.1, r + 1, r - 0.1, r + 0.01]),
      e: `Line up the decimal points: ${fixe(a, 2)} ${add ? '+' : '−'} ${fixe(b, 2)} = ${fixe(r, 2)}${Math.round(r * 100) % 10 ? '' : `, which is ${nf(r)}`}.`,
    };
  },

  'priorites': (rnd) => {
    const a = ent(rnd, 2, 9), b = ent(rnd, 2, 9), c = ent(rnd, 2, 9), t = ent(rnd, 0, 3);
    if (t === 0) return { q: `What is ${a} + ${b} × ${c}?`, a: num(rnd, a + b * c, [(a + b) * c, a + b + c, a * b + c, a + b * c + 1]), e: `Multiplication comes first: ${b} × ${c} = ${b * c}, then ${a} + ${b * c} = ${a + b * c}.` };
    if (t === 1) return { q: `What is ${a} × ${b} + ${c}?`, a: num(rnd, a * b + c, [a * (b + c), a * b, a + b + c, a * b + c - 2]), e: `Multiplication comes first: ${a} × ${b} = ${a * b}, then ${a * b} + ${c} = ${a * b + c}.` };
    if (t === 2) return { q: `What is ${a} × (${b} + ${c})?`, a: num(rnd, a * (b + c), [a * b + c, a + b + c, a * b * c, a * (b + c) + a]), e: `Brackets come first: ${b} + ${c} = ${b + c}, then ${a} × ${b + c} = ${a * (b + c)}.` };
    const n = b * c + ent(rnd, 3, 20), r = n - b * c;
    return { q: `What is ${n} − ${b} × ${c}?`, a: num(rnd, r, [(n - b) * c, n - b - c, r + b, r + 1]), e: `Multiplication comes first: ${b} × ${c} = ${b * c}, then ${n} − ${b * c} = ${r}.` };
  },

  'decimal-encadre': (rnd) => {
    const n = ent(rnd, 1, 20), c = ent(rnd, 1, 9);
    if (rnd() < 0.5) {
      const r = n + c / 10;
      return { q: `Which number lies between ${n} and ${n + 1}?`, a: num(rnd, r, melange(rnd, [r + 1, r - 1, r * 10, r + 2])), e: `${n} < ${nf(r)} < ${n + 1}.` };
    }
    const t = ent(rnd, 1, 8), g = n + t / 10, r = g + c / 100;
    return { q: `Which number lies between ${nf(g)} and ${nf(g + 0.1)}?`, a: num(rnd, r, melange(rnd, [r + 0.1, r - 0.1, r + 0.2, n + c / 100])), e: `${fixe(g, 2)} < ${nf(r)} < ${fixe(g + 0.1, 2)}.` };
  },

  'milieu-graduation': (rnd) => {
    const a = ent(rnd, 0, 20), b = a + pris(rnd, [1, 1, 2, 3, 4, 5, 6, 7, 10]), r = (a + b) / 2;
    return {
      q: `On a number line, what is the coordinate of the point exactly halfway between ${a} and ${b}?`,
      a: num(rnd, r, [a + 0.1, r + 1, r - 0.5, b - a, r + 0.5]),
      e: `The midpoint is the average: (${a} + ${b}) ÷ 2 = ${a + b} ÷ 2 = ${nf(r)}.`,
    };
  },

  'echelle-trouver': (rnd) => {
    const km = rnd() < 0.6, v = km ? pris(rnd, [0.5, 1, 2, 2.5, 3, 4, 5, 10, 20]) : pris(rnd, [1, 2, 5, 10, 20, 50, 100, 250]), d = v * (km ? 100000 : 100);
    return {
      q: `On a map, 1${NB}cm represents ${nf(v)}${NB}${km ? 'km' : 'm'} in reality. What is the scale?`,
      a: num(rnd, d, [d / 10, d * 10, d / 100, d * 100], (x) => `1/${nf(x)}`, { entier: true }),
      e: `Convert everything to centimetres: ${nf(v)}${NB}${km ? 'km' : 'm'} = ${nf(d)}${NB}cm, so the scale is 1/${nf(d)}.`,
    };
  },

  'echelle-longueur': (rnd) => {
    const [s, un, f] = pris(rnd, [[50, 'm', 100], [100, 'm', 100], [200, 'm', 100], [500, 'm', 100], [1000, 'm', 100], [25000, 'km', 1e5], [50000, 'km', 1e5], [100000, 'km', 1e5], [200000, 'km', 1e5]]);
    const l = ent(rnd, 2, 12), r = (l * s) / f;
    return {
      q: `On a ${un === 'm' ? 'plan' : 'map'} with a scale of 1/${nf(s)}, a length measures ${l}${NB}cm. How long is it in reality?`,
      a: num(rnd, r, [r * 10, r / 10, r * 100, r * 2], u(un)),
      e: `${l} × ${nf(s)} = ${nf(l * s)}${NB}cm, which is ${nf(r)}${NB}${un}.`,
    };
  },

  'pourcentage-nombre': (rnd) => {
    const p = pris(rnd, [5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 80, 90]), n = 20 * ent(rnd, 1, 20), r = (p * n) / 100;
    const faux = [p, n - r, r * 10, r / 10, n / 10, r + n / 20];
    const e = `${p}% of ${n} = ${n} × ${p} ÷ 100 = ${nf(n * p)} ÷ 100 = ${nf(r)}.`;
    if (rnd() < 0.6 || n < 60 || r < 2) return { q: `What is ${p}% of ${n}?`, a: num(rnd, r, faux, nf, { entier: true }), e };
    const quoi = pris(rnd, ['eat in the canteen', 'cycle to school', 'study German', 'play an instrument', 'belong to a sports club']);
    return { q: `In a school with ${n} students, ${p}% ${quoi}. How many students is that?`, a: num(rnd, r, faux, nf, { entier: true }), e };
  },

  'prix-remise': (rnd) => {
    const p = pris(rnd, [5, 10, 20, 25, 30, 40, 50]), n = 20 * ent(rnd, 1, 15), d = (p * n) / 100, baisse = rnd() < 0.6, r = baisse ? n - d : n + d;
    return {
      q: baisse ? `An item costing ${euro(n)} is reduced by ${p}% in a sale. What is its new price?` : `The price of an item costing ${euro(n)} increases by ${p}%. What is its new price?`,
      a: num(rnd, r, [baisse ? n - p : n + p, d, baisse ? n + d : n - d, r + 5, r - 5], euro),
      e: `${p}% of ${euro(n)} = ${euro(d)}, so the new price is ${n} ${baisse ? '−' : '+'} ${nf(d)} = ${euro(r)}.`,
    };
  },

  'proportion-pourcentage': (rnd) => {
    const [n, k] = jusqua(() => { const t = pris(rnd, [10, 20, 25, 30, 40, 50, 60, 80, 200]); return [t, ent(rnd, 2, t - 1)]; }, ([t, x]) => ((100 * x) / t) % 5 === 0);
    const r = (100 * k) / n, quoi = pris(rnd, ['wear glasses', 'are left-handed', 'have a pet', 'do judo', 'come to school by bus']);
    return {
      q: `Out of ${n} students, ${k} ${quoi}. What percentage is that?`,
      a: num(rnd, r, [k, 100 - r, r + 10, r - 10], pourcent, { max: 100, entier: true }),
      e: `${k} ÷ ${n} = ${nf(k / n)}, which is ${r}%.`,
    };
  },

  'prix-unitaire': (rnd) => {
    const [o, un, os = `${o}s`] = pris(rnd, ACHATS), p = pris(rnd, [1.5, 2, 2.5, 3, 3.5, 4]), n = ent(rnd, 3, 15), r = p * n;
    return {
      q: `${un} ${o} costs ${euro(p)}. How much do ${n} identical ${os} cost?`,
      a: num(rnd, r, [p + n, r + p, r - p, r + 10], euro),
      e: `${n} × ${euro(p)} = ${euro(r)}.`,
    };
  },

  'proportionnalite': (rnd) => {
    const [o, , os = `${o}s`] = pris(rnd, ACHATS), p = pris(rnd, [0.5, 1, 1.5, 2, 2.5, 3, 4]), [n, m] = jusqua(() => [ent(rnd, 2, 8), ent(rnd, 3, 12)], ([x, y]) => x !== y && Number.isInteger(x * p));
    const A = n * p, r = m * p;
    return {
      q: `${n} ${os} cost ${euro(A)}. How much do ${m} ${os} cost at the same unit price?`,
      a: num(rnd, r, [A + (m - n), r + p, r - p, r + 2 * p], euro),
      e: `One ${o} costs ${nf(A)} ÷ ${n} = ${euro(p)}, so ${m} cost ${m} × ${euro(p)} = ${euro(r)}.`,
    };
  },

  'conversion-longueur': conversion([['km', 'm', 1000], ['m', 'cm', 100], ['cm', 'mm', 10], ['m', 'mm', 1000], ['m', 'dm', 10]]),
  'conversion-masse': conversion([['kg', 'g', 1000], ['t', 'kg', 1000], ['g', 'mg', 1000]]),
  'conversion-contenance': conversion([['L', 'mL', 1000], ['L', 'cL', 100], ['cL', 'mL', 10], ['m³', 'L', 1000], ['L', 'dL', 10], ['L', 'cm³', 1000]]),

  'comparer-decimaux': (rnd) => {
    const n = ent(rnd, 0, 12), t = ent(rnd, 4, 9), grand = rnd() < 0.6;
    // Pièges : plus de chiffres après la virgule ne veut pas dire plus grand.
    const v = [n + t / 10, n + (t - 1) / 10, n + (t - 2) / 10 + ent(rnd, 1, 9) / 100, n + (t - 3) / 10 + ent(rnd, 11, 99) / 1000];
    if (Number.isInteger(arr(v[3] * 100))) v[3] += 0.001;
    const o = [...v].sort((a, b) => a - b), r = grand ? o[3] : o[0];
    return {
      q: `Which of these numbers is the ${grand ? 'largest' : 'smallest'}?`,
      a: [r, ...melange(rnd, v.filter((x) => x !== r))].map(nf),
      e: `Compare digit by digit, starting with the tenths: ${o.map(nf).join(' < ')}.`,
    };
  },

  'signe-comparaison': (rnd) => {
    const n = ent(rnd, 0, 15), d = ent(rnd, 1, 9), t = ent(rnd, 0, 2);
    const a = `${n}.${d}`;
    const c = t === 0 ? `${d}0` : t === 1 ? `${d - 1}${ent(rnd, 1, 9)}` : `${d}${ent(rnd, 1, 9)}`, b = `${n}.${c}`;
    const s = t === 0 ? '=' : t === 1 ? '>' : '<';
    return {
      q: `Which sign completes: ${a} … ${b}?`,
      a: txt(s, [...['<', '>', '='].filter((x) => x !== s), 'It is impossible to tell']),
      e: `${a} can also be written ${a}0. Now both numbers have two decimal places: ${a}0 ${s} ${b}.`,
    };
  },

  'fraction-quantite': (rnd) => {
    const [n, d, nom] = pris(rnd, [[1, 2, 'half'], [1, 3, 'one third'], [1, 4, 'one quarter'], [1, 5, 'one fifth'], [2, 3, 'two thirds'], [3, 4, 'three quarters'], [2, 5, 'two fifths'], [3, 5, 'three fifths']]);
    const N = d * ent(rnd, 2, 15), r = (N / d) * n;
    return {
      q: rnd() < 0.6 ? `What is ${nom} of ${N}?` : `${n}/${d} × ${N} =${NB}?`,
      a: num(rnd, r, [n > 1 ? N / d : N - d, N - r, N * n, r + d, r + 1], nf, { entier: true }),
      e: `${N} ÷ ${d} = ${N / d}${n > 1 ? `, then ${N / d} × ${n} = ${r}` : ''}.`,
    };
  },

  'reconnaitre-multiple': (rnd) => {
    const d = pris(rnd, [3, 4, 6, 7, 8, 9, 11, 12]), k = ent(rnd, 4, 12), r = d * k;
    const f = melange(rnd, [r + 1, r - 1, r + 2, r - 2, r + 10, r - 10].filter((x) => x > 0 && x % d));
    return { q: `Which of these numbers is a multiple of ${d}?`, a: num(rnd, r, f), e: `${r} = ${d} × ${k}. The others are not in the ${d} times table.` };
  },

  'double-divisibilite': (rnd) => {
    const [a, b] = pris(rnd, [[2, 5], [2, 3], [3, 5], [2, 9], [5, 9]]), m = a * b, r = m * ent(rnd, 1, Math.floor(190 / m));
    const seul = (x, y) => jusqua(() => x * ent(rnd, 3, Math.floor(190 / x)), (v) => v % y);
    const f = [seul(a, b), seul(b, a), jusqua(() => ent(rnd, 11, 190), (v) => v % a && v % b)];
    return { q: `Which number is divisible by both ${a} and ${b}?`, a: num(rnd, r, [...f, r + 1]), e: `${r}: ${CRITERES[a]} (divisible by ${a}) and ${CRITERES[b]} (divisible by ${b}).` };
  },

  'trouver-diviseur': (rnd) => {
    const cand = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    const n = jusqua(() => ent(rnd, 12, 150), (x) => { const k = cand.filter((d) => x % d === 0).length; return k >= 1 && k <= 6; });
    const r = pris(rnd, cand.filter((d) => n % d === 0));
    return { q: `Which of these numbers is ${n} divisible by?`, a: [r, ...melange(rnd, cand.filter((d) => n % d)).slice(0, 3)].map(String), e: `${n} = ${r} × ${n / r}: dividing by ${r} leaves no remainder.` };
  },

  'nombre-premier': (rnd) => {
    const r = jusqua(() => ent(rnd, 5, 97), premier);
    const f = melange(rnd, [9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 75, 77, 81, 85, 87, 91, 93, 95]).slice(0, 3);
    const dec = (n) => { let d = 2; while (n % d) d++; return `${n} = ${d} × ${n / d}`; };
    return { q: `Which of these numbers is a prime number?`, a: [r, ...f].map(String), e: `${r} is only divisible by 1 and ${r}. But ${f.map(dec).join(', ')}.` };
  },

  'decomposition-premiers': (rnd) => {
    const P = [2, 3, 5, 7], ex = jusqua(() => [ent(rnd, 0, 4), ent(rnd, 0, 3), ent(rnd, 0, 2), ent(rnd, 0, 1)], (e) => { const n = P.reduce((s, p, i) => s * p ** e[i], 1); return n >= 12 && n <= 200 && e.filter(Boolean).length >= 2; });
    const val = (e) => P.reduce((s, p, i) => s * p ** e[i], 1);
    const dit = (e) => P.map((p, i) => (e[i] ? p + (e[i] > 1 ? sup(e[i]) : '') : '')).filter(Boolean).join(' × ');
    const n = val(ex), f = [];
    for (const i of melange(rnd, [0, 1, 2])) for (const s of [1, -1]) { const g = [...ex]; g[i] += s; if (g[i] >= 0 && g.filter(Boolean).length >= 2) f.push(g); }
    return { q: `What is ${n} written as a product of prime factors?`, a: txt(dit(ex), f.map(dit)), e: `${P.flatMap((p, i) => Array(ex[i]).fill(p)).join(' × ')} = ${n}${ex.some((x) => x > 1) ? `, which is written ${dit(ex)}` : ''}.` };
  },

  'pgcd': (rnd) => {
    const g = ent(rnd, 2, 15), [m, n] = jusqua(() => [ent(rnd, 2, 7), ent(rnd, 2, 7)], ([x, y]) => x < y && pgcd(x, y) === 1), a = g * m, b = g * n;
    const div = [2, 3, 4, 5, 6, 7].filter((d) => g % d === 0 && g / d > 1).map((d) => g / d);
    return { q: `What is the greatest common divisor (GCD) of ${a} and ${b}?`, a: num(rnd, g, [...div.slice(0, 1), a, ppcm(a, b), b - a, g * 2, g + 1]), e: `${a} = ${g} × ${m} and ${b} = ${g} × ${n}; ${m} and ${n} have no common divisor other than 1, so the GCD is ${g}.` };
  },

  'factorielle': (rnd) => {
    const n = ent(rnd, 3, 8), F = (k) => (k < 2 ? 1 : k * F(k - 1)), r = F(n);
    return { q: `What is ${n}! (the factorial of ${n})?`, a: num(rnd, r, melange(rnd, [n * n, F(n - 1), (n * (n + 1)) / 2, F(n + 1), n * (n - 1), r / 2 === n * n ? 0 : r / 2])), e: `${n}! = ${Array.from({ length: n }, (_, i) => n - i).join(' × ')} = ${nf(r)}.` };
  },

  // -------------------------------------------------------------- relatifs

  'relatifs-addition': (rnd) => {
    const [a, b] = jusqua(() => [rel(rnd, 12), rel(rnd, 12)], ([x, y]) => x + y !== 0 && (x < 0 || y < 0)), r = a + b, A = Math.abs(a), B = Math.abs(b);
    return {
      q: `(${nfs(a)}) + (${nfs(b)}) =${NB}?`, a: num(rnd, r, [-r, A + B, -(A + B), A - B, B - A], nfs, { signe: true }),
      e: a * b > 0 ? `Same sign: add ${A} + ${B} = ${A + B} and keep the sign. Result: ${nfs(r)}.`
        : `Different signs: calculate ${Math.max(A, B)} − ${Math.min(A, B)} = ${Math.abs(r)} and keep the sign of the number further from zero, ${nfs(A > B ? a : b)}. Result: ${nfs(r)}.`,
    };
  },

  'relatifs-soustraction': (rnd) => {
    const [a, b] = jusqua(() => [rel(rnd, 12), rel(rnd, 12)], ([x, y]) => x !== y && x + y !== 0 && (x < 0 || y < 0)), r = a - b;
    return { q: `(${nfs(a)}) − (${nfs(b)}) =${NB}?`, a: num(rnd, r, [a + b, -r, -(a + b)], nfs, { signe: true }), e: `Subtracting a number means adding its opposite: (${nfs(a)}) + (${nfs(-b)}) = ${nfs(r)}.` };
  },

  'relatifs-simplifies': (rnd) => {
    const a = -ent(rnd, 1, 15), b = jusqua(() => rel(rnd, 15), (x) => x + a !== 0), r = a + b;
    return { q: `What is ${nf(a)}${plus(b)}?`, a: num(rnd, r, [-r, a - b, b - a], nf, { signe: true }), e: `Start at ${nf(a)} and move ${pl(Math.abs(b), 'unit')} to the ${b > 0 ? 'right' : 'left'} on the number line: you arrive at ${nf(r)}.` };
  },

  'relatifs-comparer': (rnd) => {
    const a = ent(rnd, 5, 20), b = ent(rnd, 1, a - 1), c = ent(rnd, 1, 9), petit = rnd() < 0.5;
    const v = petit || rnd() < 0.5 ? [-a, -b, 0, c] : [-a, -b, -a - ent(rnd, 1, 9), -a - ent(rnd, 10, 20)], o = [...v].sort((x, y) => x - y), r = petit ? o[0] : o[3];
    return { q: `Which of these numbers is the ${petit ? 'smallest' : 'largest'}?`, a: [r, ...melange(rnd, v.filter((x) => x !== r))].map(nf), e: `On the number line, from left to right: ${o.map(nf).join(' < ')}.` };
  },

  'oppose-valeur-absolue': (rnd) => {
    const n = jusqua(() => rel(rnd, 25), (x) => Math.abs(x) > 1), A = Math.abs(n);
    if (rnd() < 0.6) return { q: `What is the opposite of ${nf(n)}?`, a: txt(nf(-n), [nf(n), `${n < 0 ? '' : '−'}1/${A}`, '0']), e: `Two opposite numbers add up to zero: ${nf(n)} + ${par(-n)} = 0.` };
    return { q: `What is the absolute value of ${nf(n)}?`, a: num(rnd, A, [-A, 2 * A, 0], nf, { signe: true }), e: `The absolute value is the distance from zero: between ${nf(n)} and 0, there are ${A} units.` };
  },

  'distance-droite': (rnd) => {
    const [a, b] = jusqua(() => [-ent(rnd, 1, 12), rnd() < 0.7 ? ent(rnd, 1, 12) : -ent(rnd, 1, 12)], ([x, y]) => x < y && x + y !== 0), r = b - a;
    return { q: `On a number line, A has coordinate ${nf(a)} and B has coordinate ${nf(b)}. What is the distance AB?`, a: num(rnd, r, [Math.abs(a + b), -r, r + 1, Math.abs(a * b)], nf, { signe: true }), e: `Larger coordinate minus smaller coordinate: ${nf(b)} − (${nf(a)}) = ${r}. A distance is always positive.` };
  },

  'temperature': (rnd) => {
    const monte = rnd() < 0.5, [t, d] = jusqua(() => [monte ? -ent(rnd, 1, 12) : ent(rnd, -5, 8), ent(rnd, 2, 15)], ([x, y]) => x !== 0 && x + (monte ? y : -y) !== 0), r = t + (monte ? d : -d);
    return { q: `It is ${nf(t)}${NB}°C. The temperature ${monte ? 'rises' : 'falls'} by ${d}${NB}°C. What is the temperature now?`, a: num(rnd, r, [-r, monte ? t - d : t + d, Math.abs(t) + d, -d], u('°C'), { signe: true }), e: `${nf(t)} ${monte ? '+' : '−'} ${d} = ${nf(r)}: it is now ${nf(r)}${NB}°C.` };
  },
};
