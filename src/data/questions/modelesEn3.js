// Version anglaise des modèles, lot 3 : géométrie, lycée, physique, chimie, SVT.
// Chaque fonction rejoue la même suite de hasard que le modèle français du même
// identifiant (modeles.js) : ne changer ni le nombre ni l'ordre des tirages.
// Contrôle : node scripts/audit-questions/tester-anglais.mjs src/data/questions/modelesEn3.js --ex

import { NB, ent, pris, melange, jusqua, arr, maj, cit, pl, nf, par, u, sup, num, txt, mono, plus } from './modelesEnOutils.js';

const an = (n) => `${/^[aeio]/.test(n) ? 'an' : 'a'} ${n}`; // a square, an octagon
const An = (n) => maj(an(n));
const deg = (x) => `${nf(x)}°`;
const rel = (rnd, m) => ent(rnd, 1, m) * (rnd() < 0.5 ? -1 : 1);

const cm = u('cm'), cm2 = u('cm²'), cm3 = u('cm³');
const Lx = (rnd, a = 3, b = 15) => jusqua(() => [ent(rnd, a, b), ent(rnd, 2, 9)], ([L, l]) => L > l);
const TRIPLETS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25], [10, 24, 26], [20, 21, 29], [18, 24, 30], [30, 40, 50], [16, 30, 34], [9, 40, 41], [12, 35, 37]];
const TRIGO = { cos: { 0: '1', 30: '√3/2', 45: '√2/2', 60: '1/2', 90: '0' }, sin: { 0: '0', 30: '1/2', 45: '√2/2', 60: '√3/2', 90: '1' }, tan: { 0: '0', 30: '√3/3', 45: '1', 60: '√3' } };
const POLY = [['triangle', 3], ['quadrilateral', 4], ['pentagon', 5], ['hexagon', 6], ['heptagon', 7], ['octagon', 8], ['nonagon', 9], ['decagon', 10], ['hendecagon', 11], ['dodecagon', 12]];
const REGULIERS = [['equilateral triangle', 3], ['square', 4], ['regular pentagon', 5], ['regular hexagon', 6], ['regular octagon', 8], ['regular nonagon', 9], ['regular decagon', 10], ['regular dodecagon', 12]];
const BASES = [['triangular', 3], ['square', 4], ['pentagonal', 5], ['hexagonal', 6], ['octagonal', 8]];

const MOBILES = [['A cyclist rides', 12, 30, 2], ['A car drives', 50, 130, 10], ['A train travels', 100, 320, 20], ['A hiker walks', 3, 6, 1], ['A boat sails', 15, 40, 5]];
const mobile = (rnd) => { const [s, a, b, p] = pris(rnd, MOBILES); return [s, a + p * ent(rnd, 0, Math.floor((b - a) / p))]; };
const heures = (t) => `${nf(t)}${NB}h`;
const ASTRES = [['Earth', 10], ['the Moon', 1.6], ['Mars', 3.7], ['Jupiter', 25]];
const MOLEC = [ // [nom, formule, composition]
  ['carbon dioxide', 'CO₂', { C: 1, O: 2 }], ['water', 'H₂O', { H: 2, O: 1 }], ['methane', 'CH₄', { C: 1, H: 4 }], ['ammonia', 'NH₃', { N: 1, H: 3 }], ['ozone', 'O₃', { O: 3 }], ['propane', 'C₃H₈', { C: 3, H: 8 }], ['butane', 'C₄H₁₀', { C: 4, H: 10 }], ['ethanol', 'C₂H₆O', { C: 2, H: 6, O: 1 }], ['glucose', 'C₆H₁₂O₆', { C: 6, H: 12, O: 6 }], ['sulfuric acid', 'H₂SO₄', { H: 2, S: 1, O: 4 }], ['sulfur dioxide', 'SO₂', { S: 1, O: 2 }], ['hydrogen peroxide', 'H₂O₂', { H: 2, O: 2 }], ['nitric acid', 'HNO₃', { H: 1, N: 1, O: 3 }], ['sucrose', 'C₁₂H₂₂O₁₁', { C: 12, H: 22, O: 11 }], ['benzene', 'C₆H₆', { C: 6, H: 6 }], ['ethane', 'C₂H₆', { C: 2, H: 6 }],
];
const ATOMES = { C: 'carbon', H: 'hydrogen', O: 'oxygen', N: 'nitrogen', S: 'sulfur' };
const ESPECES = [['dog', 78], ['cat', 38], ['horse', 64], ['cow', 60], ['pig', 38], ['rabbit', 44], ['sheep', 54], ['chimpanzee', 48], ['human', 46], ['pea plant', 14], ['maize plant', 20]];

export const anglais = {
  // -------------------------------------------------------------- géométrie et mesures
  'rayon-diametre': (rnd) => {
    const r = rnd() < 0.7 ? ent(rnd, 2, 25) : ent(rnd, 5, 49) / 2, d = 2 * r;
    return rnd() < 0.5 ? { q: `The diameter of a circle measures ${cm(d)}. How long is its radius?`, a: num(rnd, r, [2 * d, d, r + 1, r - 1], cm), e: `The radius is half the diameter: ${nf(d)} ÷ 2 = ${nf(r)}${NB}cm.` } : { q: `The radius of a circle measures ${cm(r)}. How long is its diameter?`, a: num(rnd, d, [r / 2, r, d + 2, 3 * r], cm), e: `The diameter is twice the radius: 2 × ${nf(r)} = ${nf(d)}${NB}cm.` };
  },
  'nature-angle': (rnd) => {
    const x = rnd(), m = x < 0.06 ? 90 : x < 0.12 ? 180 : x < 0.56 ? ent(rnd, 5, 89) : ent(rnd, 91, 178), T = ['Acute', 'Right', 'Obtuse', 'Straight'], i = m < 90 ? 0 : m === 90 ? 1 : m < 180 ? 2 : 3;
    return { q: `What type of angle measures ${m}°?`, a: [T[i], ...T.filter((_, k) => k !== i)], e: [`${m}° is less than 90°: the angle is acute.`, 'A right angle measures exactly 90°.', `${m}° is between 90° and 180°: the angle is obtuse.`, 'A straight angle measures exactly 180°.'][i] };
  },
  'perimetre': (rnd) => {
    if (rnd() < 0.35) { const c = ent(rnd, 3, 25); return { q: `What is the perimeter of a square with a side of ${cm(c)}?`, a: num(rnd, 4 * c, [c * c, 2 * c, 3 * c], cm), e: `4 equal sides: 4 × ${c} = ${4 * c}${NB}cm.` }; }
    const [L, l] = Lx(rnd);
    return { q: `What is the perimeter of a rectangle measuring ${cm(L)} by ${cm(l)}?`, a: num(rnd, 2 * (L + l), [L * l, L + l, 2 * L + l], cm), e: `2 × (${L} + ${l}) = 2 × ${L + l} = ${2 * (L + l)}${NB}cm.` };
  },
  'aire-rectangle': (rnd) => {
    if (rnd() < 0.35) { const c = ent(rnd, 3, 15); return { q: `What is the area of a square with a side of ${cm(c)}?`, a: num(rnd, c * c, [4 * c, 2 * c, c * c + c], cm2), e: `side × side = ${c} × ${c} = ${c * c}${NB}cm².` }; }
    const [L, l] = Lx(rnd);
    return { q: `What is the area of a rectangle ${cm(L)} long and ${cm(l)} wide?`, a: num(rnd, L * l, [2 * (L + l), L + l, 2 * L * l], cm2), e: `length × width = ${L} × ${l} = ${L * l}${NB}cm².` };
  },
  'aire-triangle': (rnd) => {
    const [b, h] = jusqua(() => [ent(rnd, 3, 14), ent(rnd, 2, 12)], ([x, y]) => (x * y) % 2 === 0), r = (b * h) / 2;
    return { q: `What is the area of a triangle with a base of ${cm(b)} and a height of ${cm(h)}?`, a: num(rnd, r, [b * h, b + h, 2 * b * h, r + b], cm2), e: `(base × height) ÷ 2 = ${b} × ${h} ÷ 2 = ${b * h} ÷ 2 = ${r}${NB}cm².` };
  },
  'aire-disque': (rnd) => {
    const r = ent(rnd, 3, 20), f = (x) => `${nf(x)}π${NB}cm²`;
    return { q: `What is the area of a disc with a radius of ${cm(r)}?`, a: num(rnd, r * r, [2 * r, r, 4 * r * r], f), e: `π × radius² = π × ${r}² = ${r * r}π${NB}cm².` };
  },
  'perimetre-cercle': (rnd) => {
    const r = ent(rnd, 3, 15), d = rnd() < 0.35, f = (x) => `${nf(x)}π${NB}cm`;
    return { q: `What is the circumference (perimeter) of a circle with a ${d ? 'diameter' : 'radius'} of ${cm(d ? 2 * r : r)}?`, a: num(rnd, 2 * r, [r * r, d ? 4 * r : r, 3 * r], f), e: d ? `π × diameter = ${2 * r}π${NB}cm.` : `2 × π × radius = 2 × π × ${r} = ${2 * r}π${NB}cm.` };
  },
  'volume-pave': (rnd) => {
    if (rnd() < 0.35) { const c = pris(rnd, [2, 3, 4, 5, 6, 10, 20]); return { q: `What is the volume of a cube with an edge of ${cm(c)}?`, a: num(rnd, c ** 3, [6 * c * c, c * c, 3 * c, 12 * c], cm3), e: `${c} × ${c} × ${c} = ${nf(c ** 3)}${NB}cm³.` }; }
    const [a, b, c] = [ent(rnd, 2, 5), ent(rnd, 2, 6), ent(rnd, 2, 10)], v = a * b * c;
    return { q: `What is the volume of a cuboid measuring ${a}${NB}cm by ${b}${NB}cm by ${c}${NB}cm?`, a: num(rnd, v, [a + b + c, 2 * (a * b + b * c + a * c), 2 * v, a * b + c], cm3), e: `${a} × ${b} × ${c} = ${a * b} × ${c} = ${v}${NB}cm³.` };
  },
  'pythagore-hypotenuse': (rnd) => {
    const [a, b, c] = pris(rnd, TRIPLETS), [x, y] = melange(rnd, [a, b]);
    return { q: `In a right-angled triangle, the two sides that form the right angle measure ${cm(x)} and ${cm(y)}. How long is the hypotenuse?`, a: num(rnd, c, [a + b, c + 2, b + 1 === c ? c + 1 : b + 1, c - 1], cm), e: `${x}² + ${y}² = ${x * x} + ${y * y} = ${nf(c * c)}, and √${nf(c * c)} = ${c}.` };
  },
  'pythagore-cote': (rnd) => {
    const [a, b, c] = pris(rnd, TRIPLETS), [x, y] = melange(rnd, [a, b]);
    return { q: `A right-angled triangle has a hypotenuse of ${cm(c)} and one side of ${cm(x)}. How long is the other side?`, a: num(rnd, y, [c - x, c + x, y + 1, y - 1], cm), e: `${c}² − ${x}² = ${nf(c * c)} − ${nf(x * x)} = ${nf(y * y)}, and √${nf(y * y)} = ${y}.` };
  },
  'pythagore-reciproque': (rnd) => {
    const t = pris(rnd, TRIPLETS.slice(0, 10)), d = (v) => `${v[0]}${NB}cm, ${v[1]}${NB}cm and ${v[2]}${NB}cm`;
    const f = melange(rnd, [[t[0], t[1], t[2] - 1], [t[0], t[1], t[2] + 1], [t[0] + 1, t[1], t[2]], [t[0], t[1] - 1, t[2]], [t[0] + 1, t[1], t[2] + 1]]).filter((v) => v[0] ** 2 + v[1] ** 2 !== v[2] ** 2 && v[0] <= v[1] && v[1] < v[2] && v[0] + v[1] > v[2]);
    return { q: 'Which of these triangles is right-angled?', a: txt(d(t), f.map(d)), e: `${t[0]}² + ${t[1]}² = ${t[0] ** 2} + ${t[1] ** 2} = ${t[2] ** 2} = ${t[2]}². The equality is false for the other three.` };
  },
  'thales': (rnd) => {
    const [m, n, k] = jusqua(() => [ent(rnd, 2, 7), ent(rnd, 2, 9), ent(rnd, 2, 5)], ([x, y]) => x !== y), par2 = rnd() < 0.6;
    const [s, g] = par2 ? ['AN', 'AC'] : ['MN', 'BC'];
    return { q: `In triangle ABC, M is on [AB], N is on [AC] and (MN) is parallel to (BC). AM = ${cm(m)}, AB = ${cm(k * m)}, ${s} = ${cm(n)}. How long is ${g}?`, a: num(rnd, k * n, [n + (k * m - m), k * n + k, k * n - n, k * m], cm), e: `AB is ${k} times as long as AM (${k * m} ÷ ${m} = ${k}), so ${g} = ${k} × ${n} = ${k * n}${NB}cm.` };
  },
  'trigonometrie-rapport': (rnd) => {
    const [a, o, h] = (() => { const [x, y, z] = pris(rnd, [[3, 4, 5], [6, 8, 10], [12, 16, 20], [15, 20, 25], [30, 40, 50], [7, 24, 25], [14, 48, 50]]); return rnd() < 0.5 ? [x, y, z] : [y, x, z]; })();
    const l = pris(rnd, ['cos', 'cos', 'sin', ...(Number.isInteger((o / a) * 100) ? ['tan'] : [])]), [x, y, nx, ny] = l === 'cos' ? [a, h, 'adjacent', 'hypotenuse'] : l === 'sin' ? [o, h, 'opposite', 'hypotenuse'] : [o, a, 'opposite', 'adjacent'], r = x / y;
    const f = [a / h, o / h, o / a, a / o, y / x, r + 0.1, r - 0.1].map((v) => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-6 ? v : NaN));
    return { q: `Right-angled triangle, angle A: adjacent side ${cm(a)}, opposite side ${cm(o)}, hypotenuse ${cm(h)}. What is ${l}(A)?`, a: num(rnd, r, f), e: `${l} = ${nx} ÷ ${ny} = ${x} ÷ ${y} = ${nf(r)}.` };
  },
  'trigonometrie-usuelle': (rnd) => {
    const l = pris(rnd, ['cos', 'sin', 'tan']), T = TRIGO[l], a = pris(rnd, Object.keys(T)), v = T[a];
    const suite = `Full list: ${Object.entries(T).map(([k, x]) => `${l} ${k}° = ${x}`).join(', ')}.`;
    if (rnd() < 0.65) return { q: `What is ${l}(${a}°)?`, a: txt(v, melange(rnd, ['0', '1/2', '√2/2', '√3/2', '1', ...(l === 'tan' ? ['√3', '√3/3'] : [])])), e: `A value to know by heart: ${l}(${a}°) = ${v}. ${suite}` };
    return { q: `x is an angle between 0° and 90°, and ${l}(x) = ${v}. What is x?`, a: txt(`${a}°`, melange(rnd, ['0°', '30°', '45°', '60°', '90°'])), e: `${l}(${a}°) = ${v}. ${suite}` };
  },
  'angle-triangle': (rnd) => {
    const t = ent(rnd, 0, 2);
    if (t === 1) { const s = 2 * ent(rnd, 10, 75), r = (180 - s) / 2; return { q: `In an isosceles triangle, the angle between the two equal sides measures ${s}°. What does each of the other two angles measure?`, a: num(rnd, r, [180 - s, s, r + 10, r - 10], deg), e: `The three angles add up to 180°: (180 − ${s}) ÷ 2 = ${180 - s} ÷ 2 = ${r}°.` }; }
    if (t === 2) { const a = jusqua(() => ent(rnd, 12, 78), (x) => x !== 45), r = 90 - a; return { q: `In a right-angled triangle, one acute angle measures ${a}°. What does the other acute angle measure?`, a: num(rnd, r, [180 - a, r + 10, a, r - 10], deg), e: `90 + ${a} = ${90 + a}, then 180 − ${90 + a} = ${r}°.` }; }
    const [a, b] = jusqua(() => [5 * ent(rnd, 4, 22), 5 * ent(rnd, 4, 22)], ([x, y]) => x + y < 160 && x !== y), r = 180 - a - b;
    return { q: `In a triangle, two angles measure ${a}° and ${b}°. What does the third angle measure?`, a: num(rnd, r, [a + b, 360 - a - b, r + 10, r - 10], deg), e: `The angles add up to 180°: 180 − ${a} − ${b} = ${r}°.` };
  },
  'polygone-cotes': (rnd) => {
    const [n, k] = pris(rnd, POLY), f = melange(rnd, POLY.filter((p) => p[1] !== k && Math.abs(p[1] - k) <= 3)), e = `${An(n)} has ${k} sides.`;
    return rnd() < 0.5 ? { q: `How many sides does ${an(n)} have?`, a: txt(String(k), f.map((p) => String(p[1]))), e } : { q: `What is a polygon with ${k} sides called?`, a: txt(An(n), f.map((p) => An(p[0]))), e };
  },
  'somme-angles-polygone': (rnd) => {
    if (rnd() < 0.5) { const [n, k] = pris(rnd, POLY.slice(0, 8)), r = (k - 2) * 180; return { q: `What is the sum of the angles of ${an(`${k > 3 ? 'convex ' : ''}${n}`)}?`, a: num(rnd, r, [k * 180, 360, r + 180, r - 180, 90], deg), e: k === 3 ? 'The three angles of a triangle always add up to 180°.' : `It can be split into ${k} − 2 = ${k - 2} triangles: ${k - 2} × 180 = ${nf(r)}°.` }; }
    const [n, k, S] = pris(rnd, REGULIERS.map((p) => [...p, (p[1] - 2) * 180])), r = S / k;
    return { q: `What does each angle of ${an(n)} measure?`, a: num(rnd, r, [360 / k, r + 15, r - 15, r + 30, 180 / k], deg), e: `The ${k} angles add up to ${nf(S)}°, so each one measures ${nf(S)} ÷ ${k} = ${nf(r)}°.` };
  },
  'diagonales-polygone': (rnd) => {
    const [n, k] = pris(rnd, POLY.slice(1)), r = (k * (k - 3)) / 2;
    return { q: `How many diagonals does a convex ${n} have?`, a: num(rnd, r, [k, k * (k - 3), (k * (k - 1)) / 2, r + k]), e: `Each vertex is joined to ${k} − 3 = ${pl(k - 3, 'other vertex', 'other vertices')} by a diagonal: ${k} × ${k - 3} ÷ 2 = ${r}.` };
  },
  'solides': (rnd) => {
    const [adj, n] = pris(rnd, BASES), t = rnd() < 0.3 ? 'cube' : rnd() < 0.5 ? 'pyramide' : 'prisme';
    const [nom, F, A, S] = t === 'cube' ? ['a cube', 6, 12, 8] : t === 'pyramide' ? [`a pyramid with ${an(adj)} base`, n + 1, 2 * n, n + 1] : [`a right prism with ${an(adj)} base`, n + 2, 3 * n, 2 * n];
    const [quoi, r] = pris(rnd, [['faces', F], ['edges', A], ['vertices', S]]);
    return { q: `How many ${quoi} does ${nom} have?`, a: num(rnd, r, melange(rnd, [F, A, S, r + 2, r - 1, r + 1])), e: `${maj(nom)} has ${F} faces, ${A} edges and ${S} vertices.` };
  },
  'agrandissement': (rnd) => {
    const k = pris(rnd, [2, 3, 4, 5, 6, 10]), [quoi, p] = pris(rnd, [['are its lengths', 1], ['is its area', 2], ['is its area', 2], ['is its volume', 3], ['is its volume', 3]]), r = k ** p;
    return { q: `A ${p === 3 ? 'solid' : 'figure'} is enlarged by a scale factor of ${k}. What ${quoi} multiplied by?`, a: num(rnd, r, [k, k ** 2, k ** 3, 2 * k, 3 * k].filter((x) => x !== r)), e: p === 1 ? `In an enlargement of scale factor ${k}, all lengths are multiplied by ${k}.` : `For ${p === 2 ? 'an area' : 'a volume'}, multiply by ${k}${sup(p)} = ${nf(r)}.` };
  },
  'script-polygone': (rnd) => {
    const [n, k] = pris(rnd, REGULIERS), a = 360 / k, L = 10 * ent(rnd, 3, 12);
    if (rnd() < 0.5) return { q: `What shape does this script draw: ${cit(`repeat ${k} times [move forward ${L}; turn ${a}°]`)}?`, a: txt(An(n), melange(rnd, ['An equilateral triangle', 'A square', 'A regular pentagon', 'A regular hexagon', 'A regular octagon', 'A perfect circle'])), e: `${k} sides of the same length and ${k} × ${a}° = 360°: the shape closes up, so it is ${an(n)}.` };
    return { q: `To draw ${an(n)}, we write ${cit(`repeat ${k} times [move forward ${L}; turn …]`)}. What angle should the sprite turn through?`, a: num(rnd, a, [180 - a, 180 / k, 180, 90, 2 * a], deg), e: `The sprite makes one full turn in ${k} goes: 360 ÷ ${k} = ${a}°.` };
  },

  // -------------------------------------------------------------- niveau lycée
  'discriminant': (rnd) => {
    const a = pris(rnd, [1, 1, 1, 2, 3]), b = rel(rnd, 9), c = rel(rnd, 9), D = b * b - 4 * a * c;
    return { q: `What is the discriminant of ${mono(a)}²${plus(b, 'x')}${plus(c)}?`, a: num(rnd, D, [b * b + 4 * a * c, b * b, b * b - a * c, b - 4 * a * c], nf, { signe: true }), e: `b² − 4ac = ${par(b)}² − 4 × ${a} × ${par(c)} = ${b * b} ${a * c > 0 ? '−' : '+'} ${Math.abs(4 * a * c)} = ${nf(D)}.` };
  },
  'equation-puissance': (rnd) => {
    const t = ent(rnd, 0, 3), n = ent(rnd, 2, 7);
    if (t === 0) { const b = pris(rnd, [2, 3, 5, 10]), k = b === 2 ? ent(rnd, 3, 10) : ent(rnd, 2, 4); return { q: `What is the solution of ${b}ˣ = ${nf(b ** k)}?`, a: num(rnd, k, [b ** (k - 1), k + 1, k - 1]), e: `${Array(k).fill(b).join(' × ')} = ${nf(b ** k)}, so x = ${k}.` }; }
    if (t === 1) { const k = jusqua(() => ent(rnd, -3, 7), (x) => x !== 0 && x !== 1); return { q: `What is log₁₀(${nf(10 ** k)})?`, a: num(rnd, k, [k + 1, k - 1, -k], nf, { signe: true }), e: `${nf(10 ** k)} = 10${sup(k)}, so log₁₀(${nf(10 ** k)}) = ${nf(k)}.` }; }
    if (t === 2) return { q: `What is ln(e${sup(n)})?`, a: [String(n), `e${sup(n)}`, `1/${n}`, `${n}e`], e: `ln and the exponential function are inverses of each other: ln(e${sup(n)}) = ${n}.` };
    return { q: `What is e^(ln ${n})?`, a: [String(n), `ln ${n}`, `e${sup(n)}`, `1/${n}`], e: `ln and the exponential function are inverses of each other: e^(ln ${n}) = ${n}.` };
  },
  'nombres-complexes': (rnd) => {
    if (rnd() < 0.4) { const [x, y, h] = pris(rnd, TRIPLETS.slice(0, 10)), [a, b] = rnd() < 0.5 ? [x, y] : [y, -x], A = Math.abs(a), B = Math.abs(b); return { q: `What is the modulus of the complex number ${nf(a)}${plus(b)}i?`, a: num(rnd, h, [A + B, h * h, Math.abs(A - B)]), e: `√(${A}² + ${B}²) = √${nf(h * h)} = ${h}.` }; }
    const [a, b, c, d] = jusqua(() => [ent(rnd, 1, 6), rel(rnd, 5), ent(rnd, 1, 6), rel(rnd, 5)], ([w, x, y, z]) => w * y - x * z !== 0), r = a * c - b * d;
    return { q: `What is the real part of (${a}${plus(b, 'i')})(${c}${plus(d, 'i')})?`, a: num(rnd, r, [a * c, a * c + b * d, a * d + b * c], nf, { signe: true }), e: `i² = −1, so the real part is ${a} × ${c} − ${par(b)} × ${par(d)} = ${a * c} ${b * d > 0 ? '−' : '+'} ${Math.abs(b * d)} = ${nf(r)}.` };
  },
  'derivee-composee': (rnd) => {
    const a = ent(rnd, 2, 9), t = ent(rnd, 0, 2);
    if (t === 0) return { q: `What is the derivative of e^(${a}x)?`, a: [`${a}e^(${a}x)`, `e^(${a}x)`, `${a}x·e^(${a}x)`, `e^(${a}x)/${a}`], e: `The derivative of e^(ax) is a·e^(ax), here with a = ${a}.` };
    if (t === 1) return { q: `What is the derivative of cos(${a}x)?`, a: [`−${a}sin(${a}x)`, `${a}sin(${a}x)`, `−sin(${a}x)`, `−${a}cos(${a}x)`], e: `The derivative of cos(ax) is −a·sin(ax), here with a = ${a}.` };
    return { q: `What is the derivative of sin(${a}x)?`, a: [`${a}cos(${a}x)`, `−${a}cos(${a}x)`, `cos(${a}x)`, `${a}sin(${a}x)`], e: `The derivative of sin(ax) is a·cos(ax), here with a = ${a}.` };
  },

  // -------------------------------------------------------------- physique et chimie
  // P (poids), U (tension) : mêmes lettres qu'en classe et que dans les traductions du jeu.
  'vitesse-distance': (rnd) => {
    const [s, v] = mobile(rnd), t = pris(rnd, [0.5, 1.5, 2, 2.5, 3, 4, 5]), r = v * t;
    return { q: `${s} at ${v}${NB}km/h for ${heures(t)}. What distance is covered?`, a: num(rnd, r, [v + t, v / t, v * (t + 1), r + 10], u('km')), e: `distance = speed × time = ${v} × ${nf(t)} = ${nf(r)}${NB}km.` };
  },
  'vitesse-moyenne': (rnd) => {
    if (rnd() < 0.3) { const v = ent(rnd, 2, 7), t = pris(rnd, [10, 20, 25, 30, 50, 60, 100]); return { q: `A runner covers ${nf(v * t)}${NB}m in ${t}${NB}s. What is the runner’s average speed?`, a: num(rnd, v, [v * 10, v * t - t, v * t * t, 1 / v, v + 1], u('m/s')), e: `speed = distance ÷ time = ${nf(v * t)} ÷ ${t} = ${v}${NB}m/s.` }; }
    const [s, v] = mobile(rnd), t = pris(rnd, [0.5, 1.5, 2, 2.5, 3, 4]), d = v * t, qui = s.replace(/ (rides|drives|travels|walks|sails)$/, '');
    return { q: `${qui} covers ${nf(d)}${NB}km in ${heures(t)}. What is the ${qui.replace(/^A /, '')}’s average speed?`, a: num(rnd, v, [d * t, d, d - t, v + 10], u('km/h')), e: `speed = distance ÷ time = ${nf(d)} ÷ ${nf(t)} = ${v}${NB}km/h.` };
  },
  'kmh-ms': (rnd) => {
    const m = pris(rnd, [2, 3, 4, 5, 10, 15, 20, 25, 30, 35, 40, 50, 100]), k = arr(3.6 * m);
    if (rnd() < 0.6) return { q: `What is ${nf(k)}${NB}km/h in m/s?`, a: num(rnd, m, [k, k / 10, m * 10, k * 3.6], u('m/s')), e: `Divide by 3.6: ${nf(k)} ÷ 3.6 = ${m}${NB}m/s.` };
    return { q: `What is ${m}${NB}m/s in km/h?`, a: num(rnd, k, [m / 3.6, m, m * 10, 6 * m, 60 * m], u('km/h')), e: `Multiply by 3.6: ${m} × 3.6 = ${nf(k)}${NB}km/h.` };
  },
  'distance-orage': (rnd) => {
    const t = ent(rnd, 2, 15), r = 340 * t;
    return { q: `Thunder is heard ${t}${NB}s after the lightning flash. Sound travels about 340${NB}m per second. How far away is the storm?`, a: num(rnd, r, [340, 340 + t, 100 * t, r * 10, r / 2], u('m')), e: `340 × ${t} = ${nf(r)}${NB}m. The flash itself is seen almost instantly.` };
  },
  'masse-volumique': (rnd) => {
    const p = pris(rnd, [0.5, 0.8, 0.9, 1.5, 2, 2.5, 3, 4, 5, 8]), V = pris(rnd, [10, 20, 40, 50, 100, 200]), m = p * V;
    return { q: `An object has a mass of ${nf(m)}${NB}g and a volume of ${V}${NB}cm³. What is its density?`, a: num(rnd, p, [V / m, p * 10, m, m + V, p + 1], u('g/cm³')), e: `density = mass ÷ volume = ${nf(m)} ÷ ${V} = ${nf(p)}${NB}g/cm³.` };
  },
  'flotte-ou-coule': (rnd) => {
    const V = pris(rnd, [50, 100, 200, 500]), p = pris(rnd, [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.2, 1.5, 2, 2.5, 4]), m = arr(p * V), i = arr(1 / p), k = Math.abs(i - Math.round(i * 100) / 100) < 1e-6 ? i : arr(p < 1 ? p + 1 : p - 1 || 0.5);
    const d = (c, x) => `It ${c}: ${nf(x)}${NB}g/cm³`, b = p < 1;
    return { q: `An object with a mass of ${nf(m)}${NB}g and a volume of ${V}${NB}cm³ is placed in water (1${NB}g/cm³). What happens?`, a: txt(d(b ? 'floats' : 'sinks', p), [d(b ? 'sinks' : 'floats', p), d(b ? 'sinks' : 'floats', k), d(b ? 'floats' : 'sinks', k)]), e: `${nf(m)} ÷ ${V} = ${nf(p)}${NB}g/cm³, which is ${b ? 'less than water, so it floats' : 'more than water, so it sinks'}.` };
  },
  'poids': (rnd) => {
    const [n, g] = rnd() < 0.4 ? ASTRES[0] : pris(rnd, ASTRES.slice(1)), m = pris(rnd, [2, 3, 4, 5, 6, 8, 10, 20, 30, 50, 60, 80, 100]), r = m * g;
    return { q: `On ${n}, the strength of gravity is about ${nf(g)}${NB}N/kg. What is the weight of an object with a mass of ${m}${NB}kg?`, a: num(rnd, r, [m, m / g, r * 10, m + g], u('N')), e: `weight P = m × g = ${m} × ${nf(g)} = ${nf(r)}${NB}N.` };
  },
  'masse-et-poids-lune': (rnd) => {
    const m = 6 * ent(rnd, 15, 28), masse = rnd() < 0.5;
    if (masse) return { q: `An astronaut in a spacesuit has a mass of ${m}${NB}kg on Earth. What is the astronaut’s mass on the Moon, where gravity is 6 times weaker?`, a: num(rnd, m, [m / 6, 6 * m, m / 2], u('kg')), e: `Mass does not change: ${m}${NB}kg. It is the weight that becomes 6 times smaller.` };
    const P = 10 * m;
    return { q: `The weight of an astronaut in a spacesuit is ${nf(P)}${NB}N on Earth. What is the astronaut’s weight on the Moon, where gravity is 6 times weaker?`, a: num(rnd, P / 6, [P, 6 * P, P - 6, P / 2], u('N')), e: `${nf(P)} ÷ 6 = ${nf(P / 6)}${NB}N. The mass, however, does not change.` };
  },
  'loi-ohm': (rnd) => {
    const [R, I] = jusqua(() => [pris(rnd, [5, 10, 15, 20, 30, 40, 50, 60, 100, 200]), pris(rnd, [0.1, 0.2, 0.3, 0.4, 0.5, 1.5, 2, 3])], ([x, y]) => x * y <= 60), U = arr(R * I), t = ent(rnd, 0, 2);
    if (t === 0) return { q: `A current of ${nf(I)}${NB}A flows through a resistor with a resistance of ${R}${NB}Ω. What is the voltage across it?`, a: num(rnd, U, [R / I, R, U * 10, U / 10], u('V')), e: `U = R × I = ${R} × ${nf(I)} = ${nf(U)}${NB}V.` };
    if (t === 1) return { q: `The voltage across a resistor of ${R}${NB}Ω is ${nf(U)}${NB}V. What is the current?`, a: num(rnd, I, [U * R, I * 10, I * 2, I / 10], u('A')), e: `I = U ÷ R = ${nf(U)} ÷ ${R} = ${nf(I)}${NB}A.` };
    return { q: `A current of ${nf(I)}${NB}A flows through a conductor, with a voltage of ${nf(U)}${NB}V across it. What is its resistance?`, a: num(rnd, R, [U * I, R * 10, R / 10, R * 2], u('Ω')), e: `R = U ÷ I = ${nf(U)} ÷ ${nf(I)} = ${R}${NB}Ω.` };
  },
  'puissance-electrique': (rnd) => {
    const U = pris(rnd, [5, 6, 12, 24, 230]), I = U === 230 ? pris(rnd, [0.5, 1, 2, 3, 4, 5, 10]) : pris(rnd, [0.5, 1.5, 2, 2.5, 3, 4, 5]), P = U * I;
    return { q: `A device connected to a ${U}${NB}V supply carries a current of ${nf(I)}${NB}A. What is its power?`, a: num(rnd, P, [U + I, U / I, 10 * P, 2 * P], u('W')), e: `P = U × I = ${U} × ${nf(I)} = ${nf(P)}${NB}W.` };
  },
  'energie-electrique': (rnd) => {
    const [n, P] = pris(rnd, [['heater', 1500], ['heater', 2000], ['oven', 2500], ['vacuum cleaner', 1000], ['television', 100], ['computer', 200], ['iron', 2000], ['refrigerator', 150], ['tumble dryer', 3000]]), t = ent(rnd, 2, /oven|vacuum|iron|dryer/.test(n) ? 4 : 10), E = P * t;
    return { q: `${An(n)} with a power of ${nf(P)}${NB}W runs for ${t}${NB}h. How much energy does it use?`, a: num(rnd, E / 1000, [E / 100, E / 10000, P / 1000 / t, (P + t) / 1000, E / 500], u('kWh')), e: `E = P × t = ${nf(P)} × ${t} = ${nf(E)}${NB}Wh, or ${nf(E / 1000)}${NB}kWh.` };
  },
  'ph': (rnd) => {
    const t = ent(rnd, 0, 2), sol = (x) => `The one with pH ${x}`;
    if (t === 0) { const x = rnd() < 0.2 ? 7 : jusqua(() => ent(rnd, 2, 26) / 2, (v) => v !== 7), T = ['Acidic', 'Neutral', 'Basic', 'Saturated'], i = x < 7 ? 0 : x === 7 ? 1 : 2; return { q: `A solution has a pH of ${nf(x)}. It is:`, a: [T[i], ...T.filter((_, k) => k !== i)], e: `${x === 7 ? 'pH = 7' : `${nf(x)} is ${x < 7 ? 'less' : 'greater'} than 7`}: the solution is ${T[i].toLowerCase()}.` }; }
    if (t === 1) { const ac = rnd() < 0.5, g = melange(rnd, [1, 2, 3, 4, 5, 6]), h = melange(rnd, [8, 9, 10, 11, 12, 13]), r = (ac ? g : h)[0], f = [...(ac ? h : g).slice(0, 2), 7]; return { q: `Which of these solutions is ${ac ? 'acidic' : 'basic'}?`, a: [r, ...f].map(sol), e: `A solution is ${ac ? 'acidic if its pH is less than 7' : 'basic if its pH is greater than 7'}: this is the case for pH ${r}.` }; }
    const v = melange(rnd, [1, 2, 3, 4, 5, 6]).slice(0, 4), r = Math.min(...v);
    return { q: 'Which of these solutions is the most acidic?', a: [r, ...v.filter((x) => x !== r)].map(sol), e: `The lower the pH, the more acidic the solution: here, pH ${r}.` };
  },
  'atomes-molecule': (rnd) => {
    const [n, f, c] = pris(rnd, MOLEC), ks = Object.keys(c), S = ks.reduce((s, k) => s + c[k], 0), tot = ks.length > 1 && rnd() < 0.4, k = pris(rnd, ks), r = tot ? S : c[k];
    return { q: `The formula of the ${n} molecule is ${f}. How many ${tot ? '' : `${ATOMES[k]} `}atoms does it contain${tot ? ' in total' : ''}?`, a: num(rnd, r, [...ks.filter((x) => x !== k).map((x) => c[x]), tot ? c[k] : S, ks.length, r + 1, r + 2]), e: `${f}: ${ks.map((x) => pl(c[x], `${ATOMES[x]} atom`)).join(', ')}${ks.length > 1 ? `, making ${S} atoms in total` : ''}.` };
  },

  // -------------------------------------------------------------- SVT
  'chromosomes-gamete': (rnd) => {
    const [n, c] = pris(rnd, ESPECES), t = ent(rnd, 0, 2);
    if (t === 0) return { q: `The ${/plant/.test(n) ? '' : 'body '}cells of a ${n} have ${c} chromosomes. How many does a reproductive cell (gamete) have?`, a: num(rnd, c / 2, [c, 2 * c, c / 2 + 1, c / 2 - 1]), e: `Meiosis halves the number of chromosomes: ${c} ÷ 2 = ${c / 2}.` };
    if (t === 1) return { q: `A reproductive cell of a ${n} has ${c / 2} chromosomes. How many does the zygote (fertilised egg cell) have after fertilisation?`, a: num(rnd, c, [c / 2, 2 * c, c + 2, c - 2]), e: `The zygote combines two gametes: ${c / 2} + ${c / 2} = ${c} chromosomes.` };
    return { q: `A ${n} cell with ${c} chromosomes divides by mitosis. How many chromosomes does each daughter cell have?`, a: num(rnd, c, [c / 2, 2 * c, c + 2, c - 2]), e: `Mitosis produces two cells that keep the same number of chromosomes: ${c}.` };
  },
};
