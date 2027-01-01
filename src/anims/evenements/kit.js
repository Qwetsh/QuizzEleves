// Boîte à outils des animations d'événements (Canvas 2D, univers spatial).
//
// Toutes les scènes dessinent dans un repère FIXE de 640 × 480 (4:3, comme les anciennes images).
// Le lecteur (moteur.js) met ce repère à l'échelle de l'écran qui l'affiche (fenêtre classique,
// miroir du Monde 3D, téléphone), en « cover » : le fond doit couvrir les 640 × 480, le sujet
// rester dans la zone sûre (≈ 40..600 × 50..430).
//
// RÈGLE D'OR : une image = une fonction du temps. Rien ne s'accumule d'une image à l'autre (pas de
// dt, pas de particules qui vivent dans un tableau qu'on fait avancer) : tout se calcule à partir
// de t (secondes depuis l'ouverture) et d'un hasard FIXE (rng / hash). On peut donc figer n'importe
// quel instant (aperçu, capture, mouvement réduit) et rejouer la même animation à l'identique.

export const W = 640;
export const H = 480;
export const TAU = Math.PI * 2;

/* ───────────── Mathématiques ───────────── */
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, k) => a + (b - a) * k;
/** Avancement de x entre a et b, borné à [0, 1] (ex. inv(1, 2, t) : 0 avant 1 s, 1 après 2 s). */
export const inv = (a, b, x) => clamp((x - a) / (b - a));
/** Temps bouclé sur une période P (toujours positif). */
export const boucle = (t, P) => ((t % P) + P) % P;
/** Onde 0 → 1 → 0, f fois par seconde. */
export const onde = (t, f = 1, ph = 0) => 0.5 - 0.5 * Math.cos((t * f + ph) * TAU);
/** Cloche 0 → 1 → 0 sur [0, 1]. */
export const cloche = (k) => Math.sin(clamp(k) * Math.PI);
export const ease = {
  in: (k) => k * k,
  out: (k) => 1 - (1 - k) * (1 - k),
  inOut: (k) => k * k * (3 - 2 * k),
  inCube: (k) => k * k * k,
  outCube: (k) => 1 - (1 - k) ** 3,
  outBack: (k) => { const c = 1.70158; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; },
  outElastic: (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 2 ** (-10 * k) * Math.sin((k * 10 - 0.75) * (TAU / 3)) + 1),
};

/** Hasard reproductible (mulberry32) : const r = rng(7); r() → [0, 1[. */
export function rng(seed = 1) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Hasard sans état pour l'élément n° i : hash(i) → [0, 1[ (s : variante). */
export const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
/** Bruit doux 1D (valeurs entre -1 et 1), pour des tremblements et des dérives organiques. */
export function bruit(x, s = 0) {
  const i = Math.floor(x); const f = x - i; const u = f * f * (3 - 2 * f);
  return lerp(hash(i, s), hash(i + 1, s), u) * 2 - 1;
}
/** Chemin parcouru quand la vitesse varie (défilement d'étoiles qui accélère sans sauter).
 *  cles : [[t, v], …] vitesse linéaire par morceaux (constante après la dernière clé) ;
 *  pouls (facultatif) : { debut, periode, duree, ampli } bosses de vitesse périodiques.
 *  → { d : distance parcourue à t, v : vitesse à t }. */
export function parcours(t, cles, pouls = null) {
  let d = 0; let v = cles[0][1];
  if (t <= cles[0][0]) { d = v * t; }
  else {
    d = cles[0][1] * cles[0][0];
    for (let i = 0; i < cles.length; i++) {
      const [ta, va] = cles[i]; const suiv = cles[i + 1];
      if (!suiv) { d += va * (t - ta); v = va; break; }
      const [tb, vb] = suiv;
      if (t <= tb) { const u = t - ta; const pente = (vb - va) / (tb - ta); d += va * u + 0.5 * pente * u * u; v = va + pente * u; break; }
      d += ((va + vb) / 2) * (tb - ta);
    }
  }
  if (pouls && t > pouls.debut) {
    const { debut, periode, duree, ampli } = pouls; const x = t - debut; const n = Math.floor(x / periode); const u = x - n * periode;
    const plein = (2 * duree) / Math.PI;
    d += ampli * (n * plein + (u < duree ? (duree / Math.PI) * (1 - Math.cos((Math.PI * u) / duree)) : plein));
    if (u < duree) v += ampli * Math.sin((Math.PI * u) / duree);
  }
  return { d, v };
}
/** Secousse de caméra : [dx, dy] à appliquer avec c.translate (force en px). */
export const secousse = (t, force, f = 28) => [bruit(t * f, 1) * force, bruit(t * f, 2) * force];

/* ───────────── Couleurs ───────────── */
// Caches bornés : une couleur calculée en continu (melange(a, b, k) avec k qui varie) créerait sinon
// une entrée par image, sans fin. Au-delà du plafond on oublie la plus ancienne.
const borne = (m, max) => { if (m.size >= max) m.delete(m.keys().next().value); };
const rgbCache = new Map();
export function rgb(hex) {
  let v = rgbCache.get(hex);
  if (v) return v;
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  borne(rgbCache, 4096); rgbCache.set(hex, v);
  return v;
}
/** '#46e6ff' + alpha → 'rgba(70,230,255,a)'. */
export const rgba = (hex, a = 1) => { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${clamp(a)})`; };
/** Mélange de deux couleurs hexadécimales (k = 0 → a, 1 → b). */
export function melange(a, b, k) {
  const A = rgb(a); const B = rgb(b);
  const c = (i) => Math.round(lerp(A[i], B[i], clamp(k))).toString(16).padStart(2, '0');
  return `#${c(0)}${c(1)}${c(2)}`;
}

/* ───────────── Sprites mis en cache (halos, nébuleuses) ───────────── */
const sprites = new Map();
const toile = (w, h) => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  return c;
};
function sprite(couleur, genre) {
  const cle = `${couleur}|${genre}`;
  if (sprites.has(cle)) return sprites.get(cle);
  const N = 128; const cv = toile(N, N); const x = cv?.getContext?.('2d');
  borne(sprites, 160);
  if (!x) { sprites.set(cle, null); return null; }
  const g = x.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
  const stops = genre === 'doux'
    ? [[0, 0.55], [0.35, 0.32], [0.7, 0.1], [1, 0]]
    : genre === 'net'
      ? [[0, 1], [0.12, 0.9], [0.3, 0.35], [0.6, 0.08], [1, 0]]
      : [[0, 1], [0.2, 0.6], [0.45, 0.22], [0.75, 0.05], [1, 0]];
  for (const [o, a] of stops) g.addColorStop(o, rgba(couleur, a));
  x.fillStyle = g; x.fillRect(0, 0, N, N);
  sprites.set(cle, cv);
  return cv;
}

/** Halo lumineux ADDITIF (s'ajoute à ce qui est dessous). genre : 'halo' | 'net' (cœur vif) | 'doux'. */
export function halo(c, x, y, r, couleur, a = 1, genre = 'halo') {
  if (a <= 0 || r <= 0) return;
  const s = sprite(couleur, genre);
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = clamp(a);
  if (s) c.drawImage(s, x - r, y - r, r * 2, r * 2);
  else { c.fillStyle = rgba(couleur, 0.4); c.beginPath(); c.arc(x, y, r * 0.5, 0, TAU); c.fill(); }
  c.restore();
}
/** Nuage de nébuleuse (doux, normal ou additif). */
export function nebuleuse(c, x, y, r, couleur, a = 0.6, additif = true) {
  const s = sprite(couleur, 'doux');
  c.save();
  if (additif) c.globalCompositeOperation = 'lighter';
  c.globalAlpha = clamp(a);
  if (s) c.drawImage(s, x - r, y - r, r * 2, r * 2);
  c.restore();
}

/* ───────────── Fonds ───────────── */
/** Fond d'espace : dégradé vertical. */
export function fond(c, haut = '#03050f', bas = '#0d0826') {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, haut); g.addColorStop(1, bas);
  c.fillStyle = g; c.fillRect(-2, -2, W + 4, H + 4);
}
/** Nuages de nébuleuse qui dérivent lentement. liste : [{ x, y, r, couleur, a, dx, dy }]. */
export function nuages(c, t, liste) {
  for (const n of liste) {
    const x = n.x + (n.dx || 0) * t + Math.sin(t * 0.13 + n.x) * 8;
    const y = n.y + (n.dy || 0) * t + Math.cos(t * 0.11 + n.y) * 6;
    nebuleuse(c, x, y, n.r, n.couleur, n.a ?? 0.5);
  }
}

/** Champ d'étoiles (à préparer une fois avec un rng). z ∈ ]0, 1] = proximité. */
export function creerEtoiles(r, n = 160) {
  return Array.from({ length: n }, () => {
    const z = 0.15 + r() ** 2 * 0.85;
    const teinte = r();
    return { x: r() * W, y: r() * H, z, ph: r() * TAU, f: 0.4 + r() * 1.6, c: teinte < 0.15 ? '#ffd9a8' : teinte < 0.35 ? '#a8c8ff' : '#ffffff' };
  });
}
/** Étoiles qui scintillent et défilent (vx, vy en px/s pour les plus proches ; parallaxe selon z). */
export function etoiles(c, t, liste, { vx = 0, vy = 0, eclat = 1, trainee = 0 } = {}) {
  c.save();
  for (const s of liste) {
    const x = boucle(s.x + vx * t * s.z, W + 20) - 10;
    const y = boucle(s.y + vy * t * s.z, H + 20) - 10;
    const tw = 0.55 + 0.45 * Math.sin(t * s.f * 2 + s.ph);
    const a = clamp((0.25 + 0.75 * s.z) * tw * eclat);
    const r = 0.5 + s.z * 1.5;
    if (trainee > 0 && (vx || vy)) {
      const L = Math.hypot(vx, vy) || 1; const k = trainee * s.z;
      c.strokeStyle = rgba(s.c, a); c.lineWidth = r;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - (vx / L) * k, y - (vy / L) * k); c.stroke();
    } else {
      c.fillStyle = rgba(s.c, a);
      c.fillRect(x - r / 2, y - r / 2, r, r);
    }
    if (s.z > 0.85) halo(c, x, y, 6 + s.z * 4, s.c, a * 0.35);
  }
  c.restore();
}
/** Saut en vitesse lumière : traits qui fusent depuis (cx, cy). vitesse 0 → 1. */
export function hyperespace(c, t, liste, vitesse = 1, cx = W / 2, cy = H / 2, couleur = '#bfe6ff') {
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  for (let i = 0; i < liste.length; i++) {
    const s = liste[i];
    const ang = s.ph; const z = boucle(s.x / W - t * (0.25 + vitesse * 1.6) * (0.5 + s.z), 1);
    const d0 = (1 - z) ** 2.2 * 520; const L = 4 + vitesse * 90 * (1 - z) ** 2;
    const x1 = cx + Math.cos(ang) * d0; const y1 = cy + Math.sin(ang) * d0;
    const x2 = cx + Math.cos(ang) * (d0 + L); const y2 = cy + Math.sin(ang) * (d0 + L);
    c.strokeStyle = rgba(i % 5 ? couleur : '#ffffff', clamp(0.25 + (1 - z) * 0.9));
    c.lineWidth = 0.8 + (1 - z) * 2.2;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  c.restore();
}

/* ───────────── Astres ───────────── */
/** Planète éclairée par le haut-gauche. o : { base, ombre, bandes:[couleurs], anneau, inclinaison, atmo, rot }. */
export function planete(c, x, y, r, o = {}) {
  const { base = '#6a4fd8', ombre = '#120a33', bandes = null, anneau = null, inclinaison = -0.35, atmo = base, rot = 0 } = o;
  const anneauMoitie = (devant) => {
    if (!anneau) return;
    c.save(); c.translate(x, y); c.rotate(inclinaison);
    c.beginPath();
    if (devant) c.ellipse(0, 0, r * 1.9, r * 0.45, 0, 0, Math.PI);
    else c.ellipse(0, 0, r * 1.9, r * 0.45, 0, Math.PI, TAU);
    c.strokeStyle = rgba(anneau, devant ? 0.75 : 0.45); c.lineWidth = r * 0.16; c.stroke();
    c.strokeStyle = rgba('#ffffff', devant ? 0.25 : 0.12); c.lineWidth = r * 0.03; c.stroke();
    c.restore();
  };
  anneauMoitie(false);
  halo(c, x, y, r * 1.45, atmo, 0.35);
  c.save();
  c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r * 1.05);
  g.addColorStop(0, melange(base, '#ffffff', 0.35)); g.addColorStop(0.55, base); g.addColorStop(1, ombre);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  if (bandes) {
    c.globalAlpha = 0.35;
    bandes.forEach((b, i) => {
      const yy = y - r + ((i + 0.5) / bandes.length) * r * 2 + Math.sin(rot + i) * r * 0.04;
      c.fillStyle = b; c.beginPath(); c.ellipse(x + Math.sin(rot * 0.5 + i) * r * 0.1, yy, r * 1.2, r * 0.09, 0.08, 0, TAU); c.fill();
    });
    c.globalAlpha = 1;
  }
  const n = c.createLinearGradient(x - r, y - r, x + r, y + r);
  n.addColorStop(0, 'rgba(0,0,0,0)'); n.addColorStop(0.6, 'rgba(0,0,0,0.15)'); n.addColorStop(1, rgba(ombre, 0.85));
  c.fillStyle = n; c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
  c.save(); c.beginPath(); c.arc(x, y, r, Math.PI * 0.9, Math.PI * 1.65); c.strokeStyle = rgba(melange(atmo, '#ffffff', 0.5), 0.5); c.lineWidth = 1.5; c.stroke(); c.restore();
  anneauMoitie(true);
}

/** Astéroïde rocheux (forme stable par graine). */
export function asteroide(c, x, y, r, ang = 0, graine = 1, o = {}) {
  const { roche = '#4a4258', clair = '#8a7f9c', sombre = '#1c1726' } = o;
  const R = rng(graine); const n = 9; const pts = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const d = r * (0.72 + R() * 0.36); pts.push([Math.cos(a) * d, Math.sin(a) * d]); }
  c.save(); c.translate(x, y); c.rotate(ang);
  c.beginPath(); pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath();
  const g = c.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.1, 0, 0, r * 1.1);
  g.addColorStop(0, clair); g.addColorStop(0.5, roche); g.addColorStop(1, sombre);
  c.fillStyle = g; c.fill();
  c.fillStyle = rgba(sombre, 0.55);
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc((R() - 0.5) * r, (R() - 0.5) * r, r * (0.12 + R() * 0.12), 0, TAU); c.fill(); }
  c.restore();
}

/* ───────────── Vaisseaux & propulsion ───────────── */
/** Flamme de réacteur ADDITIVE, orientée selon ang (0 = vers la droite). L : longueur, l : demi-largeur. */
export function flamme(c, x, y, ang, L, l, t = 0, coeur = '#fff7d6', bord = '#ff8a2a') {
  if (L <= 0) return;
  const fl = 1 + 0.12 * Math.sin(t * 53 + x) + 0.07 * Math.sin(t * 31 + y);
  const len = L * fl;
  c.save(); c.translate(x, y); c.rotate(ang); c.globalCompositeOperation = 'lighter';
  const forme = (lg, la, coul, a) => {
    const g = c.createLinearGradient(0, 0, lg, 0);
    g.addColorStop(0, rgba(coul, a)); g.addColorStop(0.5, rgba(coul, a * 0.6)); g.addColorStop(1, rgba(coul, 0));
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -la);
    c.quadraticCurveTo(lg * 0.35, -la * 0.95, lg, 0); c.quadraticCurveTo(lg * 0.35, la * 0.95, 0, la); c.closePath(); c.fill();
  };
  forme(len, l, bord, 0.85);
  forme(len * 0.55, l * 0.55, coeur, 1);
  c.restore();
  halo(c, x, y, l * 3.2, bord, 0.7);
  halo(c, x, y, l * 1.4, coeur, 0.8, 'net');
}

/** Chasseur stylisé pointant vers ang (0 = droite). s : demi-longueur en px.
 *  o : { coque, sombre, accent, flamme (0..2, longueur), t, couleurFlamme }. */
export function vaisseau(c, x, y, ang, s, o = {}) {
  const { coque = '#aab3d1', sombre = '#363c5c', accent = '#46e6ff', t = 0, couleurFlamme = '#ff8a2a', coeurFlamme = '#fff7d6' } = o;
  const fl = o.flamme ?? 1;
  const k = s / 40; // dessiné sur 80 unités : nez en +40, tuyères en -36
  c.save(); c.translate(x, y); c.rotate(ang);
  if (fl > 0) {
    for (const yy of [-7, 7]) flamme(c, -36 * k, yy * k, Math.PI, 30 * fl * k, 6 * k, t + yy, coeurFlamme, couleurFlamme);
  }
  c.scale(k, k);
  // ailes
  c.fillStyle = sombre;
  for (const sg of [-1, 1]) {
    c.beginPath(); c.moveTo(6, 6 * sg); c.lineTo(-20, 30 * sg); c.lineTo(-32, 30 * sg); c.lineTo(-26, 8 * sg); c.closePath(); c.fill();
    c.fillStyle = rgba(accent, 0.85); c.fillRect(-31, 27 * sg - (sg > 0 ? 0 : 3), 10, 3);
    c.fillStyle = sombre;
  }
  // coque
  const g = c.createLinearGradient(0, -12, 0, 12);
  g.addColorStop(0, melange(coque, '#ffffff', 0.45)); g.addColorStop(0.45, coque); g.addColorStop(1, melange(coque, '#000000', 0.55));
  c.fillStyle = g;
  c.beginPath(); c.moveTo(40, 0); c.lineTo(12, -9); c.lineTo(-28, -12); c.lineTo(-36, -7); c.lineTo(-36, 7); c.lineTo(-28, 12); c.lineTo(12, 9); c.closePath(); c.fill();
  c.strokeStyle = rgba('#000000', 0.35); c.lineWidth = 1; c.stroke();
  // lignes de panneaux
  c.strokeStyle = rgba('#000000', 0.25); c.beginPath(); c.moveTo(-10, -10); c.lineTo(-10, 10); c.moveTo(-22, -11); c.lineTo(-22, 11); c.stroke();
  // tuyères
  c.fillStyle = '#20243a'; c.fillRect(-39, -11, 5, 8); c.fillRect(-39, 3, 5, 8);
  // bande d'accent
  c.fillStyle = rgba(accent, 0.9); c.fillRect(-20, -1.5, 22, 3);
  // cockpit
  const v = c.createLinearGradient(8, -5, 20, 5);
  v.addColorStop(0, melange(accent, '#ffffff', 0.6)); v.addColorStop(1, melange(accent, '#000000', 0.6));
  c.fillStyle = v; c.beginPath(); c.ellipse(16, 0, 9, 4.2, 0, 0, TAU); c.fill();
  c.fillStyle = rgba('#ffffff', 0.6); c.beginPath(); c.ellipse(18, -1.6, 3.5, 1.2, 0, 0, TAU); c.fill();
  c.restore();
  // feux de navigation
  const clign = onde(t, 1.2) > 0.6 ? 1 : 0.25;
  const px = (lx, ly) => [x + (Math.cos(ang) * lx - Math.sin(ang) * ly) * k, y + (Math.sin(ang) * lx + Math.cos(ang) * ly) * k];
  const [ax, ay] = px(-26, -30); const [bx, by] = px(-26, 30);
  halo(c, ax, ay, 8 * k + 3, '#ff4a6a', 0.8 * clign, 'net');
  halo(c, bx, by, 8 * k + 3, '#4aff9a', 0.8 * clign, 'net');
}

/* ───────────── Énergie ───────────── */
/** Éclair ramifié entre deux points. graine : change la forme (ex. Math.floor(t * 12) pour qu'il crépite).
 *  o : { couleur, ep, ecart (0..0.5), profondeur, branches (0..1), a }. */
export function eclair(c, x1, y1, x2, y2, graine, o = {}) {
  const { couleur = '#a98bff', ep = 2.5, ecart = 0.24, profondeur = 6, branches = 0.4, a = 1 } = o;
  if (a <= 0) return;
  const R = rng(graine); const segs = [];
  const sub = (ax, ay, bx, by, d, w) => {
    if (d <= 0) { segs.push([ax, ay, bx, by, w]); return; }
    const dx = bx - ax; const dy = by - ay; const L = Math.hypot(dx, dy) || 1;
    const off = (R() - 0.5) * L * ecart;
    const mx = (ax + bx) / 2 - (dy / L) * off; const my = (ay + by) / 2 + (dx / L) * off;
    sub(ax, ay, mx, my, d - 1, w); sub(mx, my, bx, by, d - 1, w);
    if (d > 2 && R() < branches * (d / profondeur)) {
      const ang = Math.atan2(my - ay, mx - ax) + (R() < 0.5 ? -1 : 1) * (0.4 + R() * 0.6); const bl = L * (0.3 + R() * 0.35);
      sub(mx, my, mx + Math.cos(ang) * bl, my + Math.sin(ang) * bl, d - 2, w * 0.55);
    }
  };
  sub(x1, y1, x2, y2, profondeur, 1);
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
  const passe = (coul, alpha, larg) => {
    c.strokeStyle = rgba(coul, alpha * a);
    for (const [ax, ay, bx, by, w] of segs) { c.lineWidth = Math.max(0.6, larg * w); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
  };
  passe(couleur, 0.18, ep * 6); passe(couleur, 0.7, ep * 1.8); passe('#ffffff', 0.95, ep * 0.6);
  c.restore();
}
/** Onde de choc (anneau qui s'élargit) : k 0 → 1. */
export function ondeChoc(c, x, y, rMax, k, couleur = '#bfe6ff', ep = 10) {
  if (k <= 0 || k >= 1) return;
  const r = rMax * ease.outCube(k); const a = (1 - k) ** 1.5;
  c.save(); c.globalCompositeOperation = 'lighter';
  c.strokeStyle = rgba(couleur, 0.35 * a); c.lineWidth = ep * (1 - k) * 2 + 2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  c.strokeStyle = rgba('#ffffff', 0.8 * a); c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
  c.restore();
}
/** Anneau / portail lumineux (ellipse) additif. */
export function anneau(c, x, y, rx, ry, couleur, ep = 4, a = 1, ang = 0) {
  c.save(); c.globalCompositeOperation = 'lighter';
  c.translate(x, y); c.rotate(ang);
  for (const [w, al] of [[ep * 4, 0.12], [ep * 2, 0.3], [ep, 0.75], [Math.max(1, ep * 0.35), 1]]) {
    c.strokeStyle = rgba(al === 1 ? '#ffffff' : couleur, al * a); c.lineWidth = w;
    c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.stroke();
  }
  c.restore();
}
let dose = 1;
/** Dose des flashs plein écran, réglée par le moteur : sur une peinture, un flash franc voile tout et fatigue l'œil s'il revient en boucle. */
export function doserFlash(k) { dose = k; }
/** Flash plein écran additif. */
export function flash(c, a, couleur = '#ffffff') {
  if (a <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba(couleur, a * dose); c.fillRect(-2, -2, W + 4, H + 4); c.restore();
}
/** Voile sombre plein écran (pour faire ressortir un sujet, ou un fondu). */
export function voile(c, a, couleur = '#000000') {
  if (a <= 0) return;
  c.save(); c.fillStyle = rgba(couleur, a); c.fillRect(-2, -2, W + 4, H + 4); c.restore();
}
/** Faisceau de projecteur holographique (cône du bas vers le haut). */
export function faisceau(c, x, yBas, largeBas, largeHaut, hauteur, couleur = '#46e6ff', a = 1, t = 0) {
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createLinearGradient(0, yBas, 0, yBas - hauteur);
  g.addColorStop(0, rgba(couleur, 0.55 * a)); g.addColorStop(1, rgba(couleur, 0));
  c.fillStyle = g;
  c.beginPath(); c.moveTo(x - largeBas, yBas); c.lineTo(x - largeHaut, yBas - hauteur); c.lineTo(x + largeHaut, yBas - hauteur); c.lineTo(x + largeBas, yBas); c.closePath(); c.fill();
  c.strokeStyle = rgba(couleur, 0.18 * a); c.lineWidth = 1;
  for (let i = 0; i < 7; i++) {
    const k = boucle(i / 7 + t * 0.35, 1); const yy = yBas - k * hauteur; const hw = lerp(largeBas, largeHaut, k);
    c.globalAlpha = 1 - k; c.beginPath(); c.moveTo(x - hw, yy); c.lineTo(x + hw, yy); c.stroke();
  }
  c.restore();
}

/* ───────────── Particules sans état ───────────── */
/** Gerbe de particules calculée à partir de t seulement.
 *  o : { n, graine, x, y, (ou source(i, h) → [x, y]), angle, ecart (rad), vitesse [min, max] px/s,
 *        vie [min, max] s, gravite px/s², taille [min, max], couleurs [...], additif, depuis (s),
 *        prechauffe (true : le flot est déjà installé à t = depuis ; false : il démarre à cet instant),
 *        rafale (instant unique d'émission : toutes partent ensemble), frein (0..1 par s), forme 'point' | 'trait' | 'etincelle' }. */
export function particules(c, t, o) {
  const {
    n = 40, graine = 1, x = W / 2, y = H / 2, source = null, angle = -Math.PI / 2, ecart = TAU,
    vitesse = [40, 120], vie = [0.8, 1.6], gravite = 0, taille = [1, 3], couleurs = ['#ffffff'],
    additif = true, depuis = 0, rafale = null, frein = 0, forme = 'point', alpha = 1, prechauffe = true,
  } = o;
  c.save();
  if (additif) c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const h1 = hash(i, graine); const h2 = hash(i, graine + 1); const h3 = hash(i, graine + 2); const h4 = hash(i, graine + 3);
    const duree = Math.max(0.001, lerp(vie[0], vie[1], h1)); // vie [0, 0] → pas de division par zéro
    let age;
    if (rafale != null) { age = t - rafale; if (age < 0 || age > duree) continue; }
    else {
      const local = t - depuis; if (local < 0) continue;
      age = boucle(local + h2 * duree, duree);
      if (!prechauffe && local - age < 0) continue; // née avant `depuis` : on attend son prochain cycle
    }
    const k = age / duree;
    const a = angle + (h3 - 0.5) * ecart; const v = lerp(vitesse[0], vitesse[1], h4);
    const dist = frein > 0 ? (v * (1 - Math.exp(-frein * age))) / frein : v * age;
    const [ox, oy] = source ? source(i, h2) : [x, y];
    const px = ox + Math.cos(a) * dist; const py = oy + Math.sin(a) * dist + 0.5 * gravite * age * age;
    const coul = couleurs[i % couleurs.length]; const tl = lerp(taille[0], taille[1], h2) * (1 - k * 0.6);
    const al = alpha * (k < 0.1 ? k / 0.1 : 1 - (k - 0.1) / 0.9);
    if (forme === 'trait' || forme === 'etincelle') {
      const vx = Math.cos(a) * v; const vy = Math.sin(a) * v + gravite * age; const L = Math.hypot(vx, vy) || 1;
      const ln = forme === 'etincelle' ? tl * 4 : tl * 7;
      c.strokeStyle = rgba(coul, al); c.lineWidth = tl * 0.6; c.lineCap = 'round';
      c.beginPath(); c.moveTo(px, py); c.lineTo(px - (vx / L) * ln, py - (vy / L) * ln); c.stroke();
    } else {
      c.fillStyle = rgba(coul, al); c.beginPath(); c.arc(px, py, tl, 0, TAU); c.fill();
      if (tl > 1.6) halo(c, px, py, tl * 4, coul, al * 0.45);
    }
  }
  c.restore();
}
/** Scintillement en étoile à 4 branches (reflets, éclats de trésor). */
export function scintille(c, x, y, r, a = 1, couleur = '#ffffff', ang = 0) {
  if (a <= 0) return;
  c.save(); c.translate(x, y); c.rotate(ang); c.globalCompositeOperation = 'lighter';
  c.fillStyle = rgba(couleur, a);
  c.beginPath();
  c.moveTo(0, -r); c.quadraticCurveTo(r * 0.12, -r * 0.12, r, 0); c.quadraticCurveTo(r * 0.12, r * 0.12, 0, r);
  c.quadraticCurveTo(-r * 0.12, r * 0.12, -r, 0); c.quadraticCurveTo(-r * 0.12, -r * 0.12, 0, -r); c.fill();
  c.restore();
  halo(c, x, y, r * 1.2, couleur, a * 0.6, 'net');
}

/* ───────────── Objets du jeu ───────────── */
/** Pièce qui tourne sur elle-même (phase en radians). */
export function piece(c, x, y, r, phase = 0, o = {}) {
  const { or = '#ffcf4a', sombre = '#9a5a10', signe = '◆' } = o;
  const k = Math.cos(phase); const w = Math.max(0.06, Math.abs(k)) * r;
  const ep = r * 0.22 * Math.sqrt(Math.max(0, 1 - k * k));
  c.save(); c.translate(x, y);
  if (ep > 0.3) { c.fillStyle = sombre; c.beginPath(); c.ellipse(ep * (k >= 0 ? -1 : 1) * 0.5, 0, w, r, 0, 0, TAU); c.fill(); c.fillRect(Math.min(0, -ep * Math.sign(k || 1) * 0.5), -r, Math.abs(ep * 0.5), r * 2); }
  const g = c.createLinearGradient(-w, -r, w, r);
  g.addColorStop(0, melange(or, '#ffffff', 0.55)); g.addColorStop(0.45, or); g.addColorStop(1, sombre);
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, w, r, 0, 0, TAU); c.fill();
  c.strokeStyle = rgba(melange(or, '#ffffff', 0.4), 0.9); c.lineWidth = Math.max(1, r * 0.08);
  c.beginPath(); c.ellipse(0, 0, w * 0.74, r * 0.74, 0, 0, TAU); c.stroke();
  if (Math.abs(k) > 0.35 && signe) {
    c.scale(Math.abs(k), 1); c.fillStyle = rgba(sombre, 0.8); c.font = `bold ${Math.round(r * 0.9)}px sans-serif`;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(signe, 0, r * 0.05);
  }
  c.restore();
  if (k > 0.92) scintille(c, x - w * 0.35, y - r * 0.45, r * 0.55, (k - 0.92) / 0.08, '#fff6d0');
}
/** Dé à 6 faces (face visible = valeur), tourné de ang. */
export function de(c, x, y, s, valeur = 6, ang = 0, o = {}) {
  const { fond: f = '#f3efff', bord = '#9d93d8', point = '#2a1a5a', lueur = null } = o;
  if (lueur) halo(c, x, y, s * 2.4, lueur, 0.6);
  c.save(); c.translate(x, y); c.rotate(ang);
  const r = s * 0.28;
  c.beginPath(); c.roundRect(-s, -s, s * 2, s * 2, r);
  const g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, f); g.addColorStop(1, bord);
  c.fillStyle = g; c.fill(); c.strokeStyle = rgba(bord, 1); c.lineWidth = s * 0.06; c.stroke();
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  c.fillStyle = point;
  for (const [px, py] of P[clamp(Math.round(valeur), 1, 6)]) { c.beginPath(); c.arc(px * s * 0.5, py * s * 0.5, s * 0.17, 0, TAU); c.fill(); }
  c.restore();
}

/* ───────────── Texte ───────────── */
/** Texte de terminal lumineux (police VT323 si chargée). */
export function texte(c, s, x, y, o = {}) {
  const { taille = 30, couleur = '#bff6ff', lueur = couleur, align = 'center', a = 1, police = "'VT323', 'Courier New', monospace", gras = false } = o;
  if (a <= 0) return;
  c.save(); c.globalAlpha = clamp(a); c.font = `${gras ? 'bold ' : ''}${taille}px ${police}`; c.textAlign = align; c.textBaseline = 'middle';
  if (lueur) { c.shadowColor = lueur; c.shadowBlur = taille * 0.5; }
  c.fillStyle = couleur; c.fillText(s, x, y);
  c.restore();
}
/** Emoji (repli des événements personnalisés). */
export function glyphe(c, e, x, y, taille, a = 1) {
  if (!e || a <= 0) return;
  c.save(); c.globalAlpha = clamp(a);
  c.font = `${taille}px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, x, y);
  c.restore();
}
