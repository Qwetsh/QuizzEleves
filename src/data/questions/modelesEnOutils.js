// Outils des versions anglaises des modèles (modelesEn*.js). Copie des outils de
// modeles.js avec les formats anglais. Les tirages au sort doivent rester les
// mêmes, dans le même ordre : la version anglaise rejoue le hasard de la française.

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
const cit = (s) => `“${s}”`;
const pl = (n, mot, pluriel = `${mot}s`) => `${nf(n)}${NB}${Math.abs(n) === 1 ? mot : pluriel}`;

// Nombre à l'anglaise : point décimal, virgule des milliers, vrai signe moins.
function nf(x) {
  const [e, d] = String(Math.abs(arr(x))).split('.');
  return (arr(x) < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+$)/g, ',') + (d ? `.${d}` : '');
}
const nfs = (x) => (x > 0 ? `+${nf(x)}` : nf(x)); // avec signe : +7, −3, 0
const par = (x) => (x < 0 ? `(${nf(x)})` : nf(x)); // négatif entre parenthèses
const fixe = (x, n) => { const [e, d] = Math.abs(x).toFixed(n).split('.'); return `${x < 0 ? '−' : ''}${e}.${d}`; };
const euro = (x) => (Number.isInteger(arr(x)) ? `€${nf(x)}` : `€${fixe(x, 2)}`);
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

export { NB, ent, pris, melange, jusqua, arr, pgcd, ppcm, maj, cit, pl, nf, nfs, par, fixe, euro, u, EXPO, sup, num, txt, red, fr, frac, simpl, mono, plus, aff, tri };
