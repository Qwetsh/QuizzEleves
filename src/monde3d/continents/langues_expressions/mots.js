/* LES MOTS : une seule planche dessinée par le code (canevas 2D), découpée en cases : saluts du monde en haut, motifs (zelliges, azulejos, tissus) en bas.
   Un mot dont la police manque sur la machine est remplacé par son repli : jamais de carrés vides. */
import { THREE, allege, hasard } from '../../socle/index.js';
import { oublier } from '../../socle/memoire.js';
const { PI, cos, sin } = Math, T = 2048, SANS = '"Segoe UI","Helvetica Neue",Roboto,"Noto Sans","Nirmala UI","Microsoft YaHei","Yu Gothic","Malgun Gothic","Noto Sans CJK SC","Noto Naskh Arabic","Geeza Pro",Arial,sans-serif';

let enCours = null; const liberer = () => { enCours?.dispose(); enCours = null; }; oublier(liberer);
/* clé : [texte, langue, repli]. L'arabe et l'hébreu s'écrivent de droite à gauche. */
export const SALUTS = {
  fr: ['Bonjour', 'fr'], en: ['Hello', 'en'], es: ['¡Hola!', 'es'], de: ['Hallo', 'de'], it: ['Ciao', 'it'], pt: ['Olá', 'pt'], ru: ['Привет', 'ru', 'Privet'], zh: ['你好', 'zh-Hans', 'Nǐ hǎo'], ja: ['こんにちは', 'ja', 'Konnichiwa'], ar: ['مرحبا', 'ar', 'Marhaba'],
  hi: ['नमस्ते', 'hi', 'Namaste'], el: ['Γεια σου', 'el', 'Yia sou'], ko: ['안녕하세요', 'ko', 'Annyeong'], sw: ['Jambo', 'sw'], ha: ['Sannu', 'ha'], tr: ['Merhaba', 'tr'], vi: ['Xin chào', 'vi'], mi: ['Kia ora', 'mi'], he: ['שלום', 'he', 'Shalom'], wo: ['Nanga def', 'wo'],
};
const LIEUX = { cafe: ['Café', 'fr'], bakerei: ['Bäckerei', 'de'], tea: ['Tea room', 'en'], the: ['茶', 'zh-Hans', 'Chá'], souk: ['أهلا وسهلا', 'ar', 'Ahlan'], welcome: ['Welcome', 'en'], bienvenue: ['Bienvenue', 'fr'], willkommen: ['Willkommen', 'de'], bienvenidos: ['Bienvenidos', 'es'], q: ['?', 'fr'], ex: ['!', 'fr'], qi: ['¿', 'es'], exi: ['¡', 'es'], points: ['•••', 'fr'] };
/* Une police affiche-t-elle vraiment ce texte ? On compare chaque signe au dessin d'un signe qui n'existe pas. */
export function lisible(texte, lang = '') {
  const c = document.createElement('canvas'); c.width = c.height = 28; c.lang = lang; const x = c.getContext('2d', { willReadFrequently: true }), dessin = s => { x.clearRect(0, 0, 28, 28); x.font = '20px ' + SANS; x.textBaseline = 'middle'; x.fillText(s, 3, 14); const d = x.getImageData(0, 0, 28, 28).data; let q = 7; for (let i = 3; i < d.length; i += 4) q = Math.imul(q ^ d[i], 16777619); return q; }, vide = [dessin('͸'), dessin('\u{E0FFF}')];
  return [...new Set(texte)].every(s => s.codePointAt(0) < 0x250 || s === ' ' || !vide.includes(dessin(s)));
}
export const POLICE = SANS, TEINTES = ['#d64a72', '#2f9a78', '#f0a92e', '#1d97a4', '#3f7fd0', '#8a5bd0', '#d9563f', '#2f6fc8', '#d9762a', '#b8303f'];
export class Planche {
  constructor() {
    const E = this.E = allege() ? .5 : 1, c = this.c = document.createElement('canvas'); c.width = c.height = T * E; this.x = c.getContext('2d'); this.x.scale(E, E); this.Z = {}; this.n = 0; this.lots = {}; this.r = hasard(5);
    for (const [k, v] of Object.entries(SALUTS)) this.mot(k, ...v); for (const [k, v] of Object.entries(LIEUX)) this.mot(k, ...v, ENSEIGNES[k]); this.motifs(); this.lettres(); for (const n of ['q', 'ex', 'qi', 'exi']) { const z = this.Z[n]; z[0] += 126; z[2] -= 126; }
    TEINTES.forEach((c, i) => { this.x.fillStyle = c; this.x.fillRect(i * 64, 920, 64, 64); });
  }
  mot(nom, texte, lang, repli, { fond = '#fff8e6', encre = '#4a2a86', filet = null } = {}) {
    const i = this.n++, l = 400, h = 128, X = i % 5 * (l + 8), Y = (i / 5 | 0) * h, x = this.x, t = repli && !lisible(texte, lang) ? repli : texte; this.c.lang = lang; x.fillStyle = fond; x.fillRect(X, Y, l, h); if (filet) { x.strokeStyle = filet; x.lineWidth = 7; x.strokeRect(X + 12, Y + 12, l - 24, h - 24); }
    x.fillStyle = encre; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.direction = /^(ar|he)/.test(lang) ? 'rtl' : 'ltr'; let s = 92, m; do { x.font = `800 ${s}px ${SANS}`; m = x.measureText(t); } while ((m.width > l - 62 || m.actualBoundingBoxAscent + m.actualBoundingBoxDescent > h - 40) && --s > 20);
    x.fillText(t, X + l / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, Y + h / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); x.direction = 'ltr'; this.Z[nom] = [X + 3, Y + 3, X + l - 3, Y + h - 3];
  }
  motifs() {
    const x = this.x, Z = this.Z, zone = (nom, X, Y, l, h, f) => { x.save(); x.beginPath(); x.rect(X, Y, l, h); x.clip(); x.translate(X, Y); f(l, h); x.restore(); Z[nom] = [X + 2, Y + 2, X + l - 2, Y + h - 2]; }, plein = (c, l, h) => { x.fillStyle = c; x.fillRect(0, 0, l, h); }, poly = (P, c) => { x.fillStyle = c; x.beginPath(); P.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
    const etoile = (X, Y, R, c, r = R * .7654) => poly(Array.from({ length: 16 }, (_, i) => { const a = i * PI / 8, q = i % 2 ? r : R; return [X + q * cos(a), Y + q * sin(a)]; }), c);
    /* zellige « étoiles et croix » : étoiles à huit branches (deux carrés croisés) qui se touchent par la pointe ; le vide entre elles dessine les croix */
    const zellige = (l, h, p) => { plein('#fdf6e6', l, h);
      for (let j = -1; j <= h / p; j++) for (let i = -1; i <= l / p; i++) { const X = (i + .5) * p, Y = (j + .5) * p, R = p * .455, a = p * .125, b = p * .325, B = [[0, -R], [a, -b], [a, -a], [b, -a]], P = []; for (let q = 0; q < 4; q++) for (const [u, v] of B) P.push([X + u * [1, 0, -1, 0][q] - v * [0, 1, 0, -1][q], Y + u * [0, 1, 0, -1][q] + v * [1, 0, -1, 0][q]]); poly(P, (i + j) % 2 ? '#12939b' : '#2358b4'); }
      for (let j = 0; j <= h / p; j++) for (let i = 0; i <= l / p; i++) { const X = i * p, Y = j * p; etoile(X, Y, p * .455, '#e6a531'); etoile(X, Y, p * .33, '#fdf6e6'); etoile(X, Y, p * .25, (i + j) % 2 ? '#b8323f' : '#1f7f56'); etoile(X, Y, p * .1, '#fdf6e6'); } };
    zone('zellige', 0, 1024, 512, 512, (l, h) => zellige(l, h, 128));
    /* azulejo : fleur bleue à quatre pétales, coins jaunes */
    zone('azulejo', 512, 1024, 512, 512, (l, h) => { const p = 128; plein('#f7f3e6', l, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.save(); x.translate((i + .5) * p, (j + .5) * p); x.fillStyle = '#efb23a'; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.beginPath(); x.arc(a * p / 2, b * p / 2, p * .24, 0, 7); x.fill(); } x.fillStyle = '#f7f3e6'; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.beginPath(); x.arc(a * p / 2, b * p / 2, p * .14, 0, 7); x.fill(); }
      x.fillStyle = '#2a62c4'; for (let q = 0; q < 4; q++) { x.rotate(PI / 2); x.beginPath(); x.ellipse(0, -p * .25, p * .11, p * .2, 0, 0, 7); x.fill(); } x.fillStyle = '#7fb2ea'; for (let q = 0; q < 4; q++) { x.rotate(PI / 2); x.beginPath(); x.ellipse(0, -p * .25, p * .045, p * .11, 0, 0, 7); x.fill(); } x.fillStyle = '#d4533f'; x.beginPath(); x.arc(0, 0, p * .09, 0, 7); x.fill(); x.strokeStyle = '#c9c2ae'; x.lineWidth = 3; x.strokeRect(-p / 2, -p / 2, p, p); x.restore(); } });
    zone('frise', 1024, 1024, 512, 128, (l, h) => zellige(l, h, 64));
    /* frise à triangles et losanges, en terres de couleur */
    zone('sahel', 1536, 1024, 512, 128, (l, h) => { plein('#f6e6c4', l, h); for (let i = 0; i < 8; i++) { const X = i * 64; poly([[X, 14], [X + 64, 14], [X + 32, 62]], '#7a3524'); poly([[X, 114], [X + 64, 114], [X + 32, 66]], '#2d2440'); poly([[X + 20, 14], [X + 44, 14], [X + 32, 34]], '#efb03a'); poly([[X + 20, 114], [X + 44, 114], [X + 32, 94]], '#e0603a'); poly([[X - 14, 64], [X, 46], [X + 14, 64], [X, 82]], '#1f8a86'); } x.fillStyle = '#7a3524'; x.fillRect(0, 0, l, 8); x.fillRect(0, h - 8, l, 8); });
    zone('bois', 1024, 1152, 512, 128, (l, h) => { plein('#5d331d', l, h); x.strokeStyle = '#c98e4e'; x.lineWidth = 5; for (let i = -4; i < 40; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 + h, h); x.moveTo(i * 16, h); x.lineTo(i * 16 + h, 0); x.stroke(); } });
    zone('papier', 1536, 1152, 512, 128, (l, h) => { plein('#ffd9a0', l, h); x.strokeStyle = '#7c2331'; x.lineWidth = 7; for (let i = 0; i <= 16; i++) { x.strokeRect(i * 32, -4, 32, h + 8); } for (const y of [32, 64, 96]) { x.beginPath(); x.moveTo(0, y); x.lineTo(l, y); x.stroke(); } });
    /* six tissus imprimés */
    const W = [['#f2a91f', '#1f3f8f', '#c9303f'], ['#14807c', '#ffd24a', '#7a1f4f'], ['#c72f55', '#ffe3a0', '#25306e'], ['#2647a6', '#ff8a2e', '#fff1cf'], ['#5a2d86', '#ffc23d', '#2aa58f'], ['#e2602c', '#fff0c8', '#1c4b5e']];
    W.forEach(([a, b, c], q) => zone('wax' + q, 1024 + q % 4 * 256, 1280 + (q / 4 | 0) * 256, 256, 256, (l, h) => { plein(a, l, h); const rond = (X, Y, R, k) => { x.fillStyle = k; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); };
      if (q === 0) for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const X = i * 64 + (j % 2) * 32, Y = j * 64; rond(X, Y, 28, b); rond(X, Y, 20, a); rond(X, Y, 13, c); rond(X, Y, 6, '#fff0c8'); }
      if (q === 1) for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const X = i * 32, Y = j * 32; poly([[X, Y + 32], [X + 16, Y], [X + 32, Y + 32]], j % 2 ? b : c); }
      if (q === 2) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const X = i * 64 + 32, Y = j * 64 + 32; poly([[X - 30, Y], [X, Y - 30], [X + 30, Y], [X, Y + 30]], b); poly([[X - 18, Y], [X, Y - 18], [X + 18, Y], [X, Y + 18]], c); rond(X, Y, 6, b); }
      if (q === 3) for (let j = 0; j < 8; j++) { x.strokeStyle = [b, c][j % 2]; x.lineWidth = 11; x.beginPath(); for (let i = 0; i <= 16; i++) x.lineTo(i * 16, j * 32 + (i % 2 ? 18 : 2)); x.stroke(); }
      if (q === 4) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const X = i * 64, Y = j * 64; if ((i + j) % 2) { for (let s = 0; s < 4; s++) { x.fillStyle = s % 2 ? b : c; x.fillRect(X, Y + s * 16, 64, 16); } } else for (let s = 0; s < 4; s++) { x.fillStyle = s % 2 ? a : b; x.fillRect(X + s * 16, Y, 16, 64); } }
      if (q === 5) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const X = i * 64 + 32, Y = j * 64 + 32; for (let s = 0; s < 8; s++) { x.save(); x.translate(X, Y); x.rotate(s * PI / 4); x.fillStyle = s % 2 ? c : b; x.beginPath(); x.ellipse(0, -17, 6, 13, 0, 0, 7); x.fill(); x.restore(); } rond(X, Y, 7, '#ffc93a'); } }));
  }
  lettres() { // seize signes de seize écritures ou alphabets, blancs sur fond de couleur
    const x = this.x, L = [['A', '', 'A'], ['Б', 'ru', 'B'], ['Δ', 'el', 'D'], ['ج', 'ar', 'G'], ['字', 'zh-Hans', 'Z'], ['か', 'ja', 'K'], ['ह', 'hi', 'H'], ['한', 'ko', 'H'], ['ß', 'de', 'S'], ['ñ', 'es', 'N'], ['ก', 'th', 'K'], ['א', 'he', 'A'], ['Æ', 'da', 'E'], ['ç', 'fr', 'C'], ['Ω', 'el', 'O'], ['Q', '', 'Q']], C = ['#d64a72', '#2b9fae', '#e79a22', '#7c4fc4', '#4f9d5a', '#3f7fd0'];
    L.forEach(([c, lang, r], i) => { const X = 1024 + i % 8 * 128, Y = 1792 + (i / 8 | 0) * 128, t = lisible(c, lang) ? c : r; x.fillStyle = C[i % 6]; x.fillRect(X, Y, 128, 128); this.c.lang = lang; x.fillStyle = '#fffaf0'; x.font = `800 92px ${SANS}`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const m = x.measureText(t); x.fillText(t, X + 64 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, Y + 64 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); this.Z['l' + i] = [X + 3, Y + 3, X + 125, Y + 125]; });
  }
  /* Pose un rectangle (ou une forme plate) tourné vers +z dans le repère courant du kit. (x, y) = milieu du bas. lot : 'mat' | 'tissu' (deux faces) | 'lum' */
  pose(k, nom, l, h, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, lot = 'mat', part = null } = {}) {
    let [a, b, c, d] = this.Z[nom]; if (part) { const L = c - a; [a, c] = [a + L * part[0], a + L * part[1]]; } const o = new THREE.Object3D(); o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.updateMatrix(); const M = k.M.at(-1).clone().multiply(o.matrix), N = new THREE.Vector3(0, 0, 1).transformDirection(M), v = new THREE.Vector3(), L = this.lots[lot] ||= { p: [], n: [], u: [] };
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { v.set((i - .5) * l, j * h, 0).applyMatrix4(M); L.p.push(v.x, v.y, v.z); L.n.push(N.x, N.y, N.z); L.u.push((a + (c - a) * i) / T, 1 - (d + (b - d) * j) / T); }
  }
  /* Forme plate quelconque (contour [[x,y]…]) habillée par une case : l × h = zone couverte, base en y = 0 */
  face(P, nom, l, h, z = 0) { const g = new THREE.ShapeGeometry(new THREE.Shape(P.map(p => new THREE.Vector2(...p)))), q = g.attributes.position, u = g.attributes.uv, [a, b, c, d] = this.Z[nom], s = (v) => Math.min(.985, Math.max(.015, v)); for (let i = 0; i < q.count; i++) u.setXY(i, (a + (c - a) * s(q.getX(i) / l + .5)) / T, 1 - (d + (b - d) * s(q.getY(i) / h)) / T); return g.translate(0, 0, z); }
  texture() { if (this.t) return this.t; const t = this.t = new THREE.CanvasTexture(this.c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; liberer(); return enCours = t; }
  /* Émissif et non « Basic » : ainsi l'ombrage ambiant du décor ne traverse pas les bulles */
  lumiere() { return this.ml ||= new THREE.MeshStandardMaterial({ color: 0, emissive: new THREE.Color(1.04, 1.02, 1), emissiveMap: this.texture(), roughness: 1 }); }
  /* Toute une forme peinte d'une teinte unie de la planche */
  teinte(g, c) { const i = Math.max(0, TEINTES.indexOf(c)), u = new Float32Array(g.attributes.position.count * 2); for (let q = 0; q < u.length; q += 2) { u[q] = (i * 64 + 32) / T; u[q + 1] = 1 - 952 / T; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; }
  maillages() {
    const map = this.texture(), M = { mat: () => new THREE.MeshStandardMaterial({ map, roughness: .75 }), tissu: () => new THREE.MeshStandardMaterial({ map, roughness: .95, side: THREE.DoubleSide }), lum: () => this.lumiere() }, G = new THREE.Group();
    for (const [n, L] of Object.entries(this.lots)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(L.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(L.u, 2)); const o = new THREE.Mesh(g, M[n]()); o.name = 'mots-' + n; o.receiveShadow = n !== 'lum'; o.castShadow = n === 'tissu'; G.add(o); } return G;
  }
}
const ENSEIGNES = { cafe: { fond: '#1f4d3c', encre: '#ffe2a0', filet: '#e0b04a' }, bakerei: { fond: '#7a2440', encre: '#ffeec8', filet: '#f2bb4a' }, tea: { fond: '#24406e', encre: '#fff3d6', filet: '#e6c06a' }, the: { fond: '#f7e8c6', encre: '#a3202f', filet: '#a3202f' }, souk: { fond: '#0f6f78', encre: '#fff3cf', filet: '#f0bd4a' }, welcome: { fond: '#24406e', encre: '#fff3d6' }, bienvenue: { fond: '#8a2a52', encre: '#fff3d6' }, willkommen: { fond: '#2c6a4c', encre: '#fff3d6' }, bienvenidos: { fond: '#c0762a', encre: '#fff6e0' }, q: { encre: '#d64a72' }, ex: { encre: '#1f7f8c' }, qi: { encre: '#d64a72' }, exi: { encre: '#1f7f8c' }, points: { encre: '#8a5bd0' } };
