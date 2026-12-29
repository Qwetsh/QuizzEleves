/* UNE PARTIE : deux équipes, un ballon, une suite d'actions écrites en mètres sur le terrain réel (x : longueur, z : largeur, 0 au centre).
   Une action = { T, D, F, attaque(r, c), defense(r, c), touches, courses, gestes, points, debut, fin }
     l'équipe qui a l'action joue toujours vers +x ; une action sur deux est retournée d'un demi-tour, et les équipes échangent leurs rôles.
     D[r], F[r] : places de départ de l'équipe à l'action et de l'autre, chacune vue de son côté (son camp : x < 0) ; à la fin, chacun est à la place qu'il aura au début de l'action suivante.
     touches : [t, rôle, x, z, geste, { y, vol, garde, f }] ; rôle 0 à n−1 : équipe à l'action, n à 2n−1 : l'autre, −1 : la balle seule (but, rebond).
       garde : comment le joueur garde la balle jusqu'à sa touche suivante (pied, mains, dribble, bras) ; vol : hauteur du sommet de la trajectoire, en unités.
     courses : { rôle: [[t, x, z], …] } ; gestes : [[t, rôle, geste, { cote }], …].
   Tout est calculé une fois à la fabrication, à 12 images par seconde de jeu ; ensuite, maj(t) ne fait que lire, entre deux images. */
import { sin, cos, PI, TAU, hypot, atan2, min, max, abs, floor, round, lisse } from './communs.js';
import { pose, articuler, repereCorps, NP } from './effectif.js';
import { GESTES, POSTURES, TENUES, allure, gester, tenir } from './gestes.js';
const HZ = 12, NC = 6, bosse = u => u >= 1 ? 0 : 1 - u * u * u * (u * (u * 6 - 15) + 10), V = [0, 0, 0], V2 = [0, 0, 0];
const TIENT = { mains: 1, dribble: 1, bras: 1 };
export class Partie {
  /* e : unités par mètre ; s : taille des joueurs ; lieu : [x, z, y, ry] ; equipes : deux listes de personnes de l'effectif ; suite : actions, en nombre pair ; attente : postures [att, def] ; rb : rayon du ballon */
  constructor(o) { Object.assign(this, { attente: ['debout', 'debout'], tau: 1.7, seuil: 1.6, rb: .05, foulee: .5, ...o }); this.n = this.equipes[0].length; this.total = this.suite.reduce((a, c) => a + c.T, 0); const vus = new Map(); this.films = this.suite.map(c => { if (!vus.has(c)) vus.set(c, filmer(this, c)); return vus.get(c); }); this.bal = { x: 0, y: 0, z: 0, tour: 0, cap: 0, mode: '' }; this.points = [0, 0]; this.somme = [0, 0]; this.suite.forEach((c, i) => { for (const [, v, camp = 0] of c.points || []) this.somme[(i + camp) % 2] += v; }); const [X, Z, , ry] = this.lieu; this.c = cos(ry || 0); this.sn = sin(ry || 0); this.X = X; this.Z = Z; }
  /* Personne qui tient le rôle r pendant l'action n (surchargé par le volley, à cause de la rotation) */
  qui(n, r) { const e = (n + (r < this.n ? 0 : 1)) % 2; return this.equipes[e][r % this.n]; }
  maj(t) {
    const tour = floor(t / this.total) % (this.cycles || 1); t = ((t % this.total) + this.total) % this.total; let n = 0, d = t; while (d >= this.suite[n].T) d -= this.suite[n++].T; this.i = n; this.d = d; const c = this.suite[n], f = this.films[n], q = n % 2 ? -1 : 1, { e, lieu: [, , Y], n: N } = this;
    this.points[0] = this.somme[0] * max(0, tour); this.points[1] = this.somme[1] * max(0, tour); for (let i = 0; i <= n; i++) for (const [tp, v, camp = 0] of this.suite[i].points || []) if (i < n || d >= tp) this.points[(i + camp) % 2] += v;
    const i0 = min(f.S - 2, floor(d * HZ)), u = d * HZ - i0;
    for (let r = 0; r < 2 * N; r++) {
      const p = this.qui(n, r), a = (r * f.S + i0) * NC, F = f.F, L = j => F[a + j] + (F[a + NC + j] - F[a + j]) * u, x = L(0) * e * q, z = L(1) * e * q, vf = L(4), vl = L(5);
      p.x = this.X + x * this.c + z * this.sn; p.z = this.Z - x * this.sn + z * this.c; p.y = Y; p.ry = L(2) + (this.lieu[3] || 0) + (q < 0 ? PI : 0);
      const at = c.attente?.[r] || this.attente[r < N ? 0 : 1]; allure(p.P, POSTURES[at], L(3), vf, vl, t, r * 1.7);
      const g = f.G[r]; for (let j = 0; j < g.length; j++) { const G = g[j]; if (d > G[0] - 1.6 && d < G[0] + 4.2) gester(p.P, G[1], d - G[0], G[2]); }
      p.fixe?.(p, t); }
    this.balle(c, f, d, q, t); return this;
  }
  /* Le ballon : tenu, conduit, dribblé ou en vol */
  balle(c, f, d, q, t) {
    const T = f.T, B = this.bal, { e, s, rb, lieu: [, , Y] } = this; let k = 0; while (k < T.length - 2 && d >= T[k + 1].t) k++; const A = T[k], Z = T[k + 1], u = Z.t > A.t ? min(1, max(0, (d - A.t) / (Z.t - A.t))) : 1; let x, y, z; B.mode = '';
    x = (A.x + (Z.x - A.x) * u) * q; z = (A.z + (Z.z - A.z) * u) * q; const long = hypot(Z.x - A.x, Z.z - A.z) * e; B.cap = atan2((Z.x - A.x) * q, (Z.z - A.z) * q) + (this.lieu[3] || 0); B.tour = u * long / rb;
    if (A.r >= 0 && A.r === Z.r && A.garde) { // gardé par un joueur
      B.mode = A.garde; const p = this.qui(this.i, A.r), sx = sin(p.ry), cx = cos(p.ry), dt = min(d - A.t, Z.t - d), w = min(1, dt / .16);
      if (A.garde === 'pied') { const a = .2 + .05 * sin(f.F[(A.r * f.S + min(f.S - 1, round(d * HZ))) * NC + 3] * 1); this.vers(x, z, V); V2[0] = p.x + sx * a * s; V2[2] = p.z + cx * a * s; V[0] += (V2[0] - V[0]) * w; V[2] += (V2[2] - V[2]) * w; B.x = V[0]; B.z = V[2]; B.y = Y + rb; return; }
      tenir(p.P, TENUES[A.garde], w); if (A.garde === 'dribble') { const h = abs(cos((d - A.t) * PI / .56)); p.P[9] = 22 + 26 * h; p.P[11] = 26 + 34 * h; } articuler(p);
      if (A.garde === 'mains') { repereCorps(0, V); V[0] += sx * .03 * s; V[2] += cx * .03 * s; } else if (A.garde === 'bras') { repereCorps(2, V); V[0] += (-sx * .06 + cx * .0) * s; V[2] += -cx * .06 * s; V[1] += .02 * s; } else { repereCorps(2, V); const h = abs(cos((d - A.t) * PI / .56)); V[0] += sx * .05 * s; V[2] += cx * .05 * s; V[1] = Y + rb + (V[1] - rb * 1.2 - Y - rb) * h; }
      if (w < 1) { this.vers(x, z, V2); V2[1] = Y + (d - A.t < Z.t - d ? A.y : Z.y); for (let i = 0; i < 3; i++) V[i] = V2[i] + (V[i] - V2[i]) * w; } B.x = V[0]; B.y = V[1]; B.z = V[2]; return; }
    y = A.y + (Z.y - A.y) * u + 4 * (A.vol || 0) * u * (1 - u); if (A.arrondi) y = A.y + (Z.y - A.y) * u + 4 * A.vol * u * (1 - u); B.mode = A.vol ? 'vol' : 'sol'; this.vers(x, z, V); B.x = V[0]; B.z = V[2]; B.y = Y + max(rb, y);
  }
  /* Action et instant correspondant à t ; place d'un rôle, en mètres, dans le repère du terrain */
  quand(t) { t = ((t % this.total) + this.total) % this.total; let n = 0; while (t >= this.suite[n].T) t -= this.suite[n++].T; return [n, t]; }
  ou(n, d, r) { const f = this.films[n], q = n % 2 ? -1 : 1, i = min(f.S - 2, floor(d * HZ)), u = d * HZ - i, a = 2 * (r * f.S + i), P = f.pos; return [(P[a] + (P[a + 2] - P[a]) * u) * q, (P[a + 1] + (P[a + 3] - P[a + 1]) * u) * q]; }
  /* Fait marcher une personne hors équipe (arbitre, entraîneur) : ici(t) → [x, z] en mètres ; elle regarde le ballon, ou [x, z] si vise est donné */
  accompagner(p, ici, t, { att = 'debout', vise = null, gestes = [] } = {}) {
    const a = ici(t - .12), b = ici(t + .12), o = ici(t), vx = (b[0] - a[0]) / .24, vz = (b[1] - a[1]) / .24, v = hypot(vx, vz); this.vers(o[0], o[1], V); p.x = V[0]; p.z = V[2]; p.y = this.lieu[2]; const B = vise ? this.vers(vise[0], vise[1], V2) && { x: V2[0], z: V2[2] } : this.bal, cap = atan2(B.x - p.x, B.z - p.z), loc = cap - (this.lieu[3] || 0), sx = sin(loc), cx = cos(loc);
    p.ry = cap; allure(p.P, POSTURES[att], t * 8.6 + p.n, vx * sx + vz * cx, vx * cx - vz * sx, t, p.n); for (const [tg, g] of gestes) gester(p.P, GESTES[g], t - tg); return v;
  }
  geste(p, nom, dt) { gester(p.P, GESTES[nom], dt); }
  vers(x, z, V) { x *= this.e; z *= this.e; V[0] = this.X + x * this.c + z * this.sn; V[2] = this.Z - x * this.sn + z * this.c; return V; }
}
/* Personne ne traverse personne : deux joueurs trop proches s'écartent un peu, sauf au moment où l'un touche la balle (c'est alors l'autre qui cède) */
const ceder = (A, S, T) => A.map(L => Float32Array.from({ length: S }, (_, i) => { const t = i / HZ; let w = min(1, t / .8, (T - t) / .8); L.forEach((a, k) => { w = min(w, abs(t - a.t) / .5); if (a.lie && L[k + 1] && t > a.t && t < L[k + 1].t) w = 0; }); return max(0, w); }));
function ecarter(pos, cede, M, S, d, tours = 4) {
  const O = new Float32Array(M * S * 2), vu = new Uint8Array(M * S);
  for (let n = 0; n < tours; n++) { let m = 0; if (n) { O.fill(0); vu.fill(0); }
    for (let a = 0; a < M; a++) for (let b = a + 1; b < M; b++) { let p = 2 * a * S, q = 2 * b * S; const ca = cede[a], cb = cede[b]; for (let i = 0; i < S; i++, p += 2, q += 2) { const dx = pos[q] - pos[p]; if (dx > d || dx < -d) continue; const dz = pos[q + 1] - pos[p + 1]; if (dz > d || dz < -d) continue; const l = Math.sqrt(dx * dx + dz * dz); if (l >= d) continue; const u = l > .02 ? dx / l : 0, v = l > .02 ? dz / l : 1, wa = ca[i], wb = cb[i], w = wa + wb || 1, k = (d - l) * 1.1; O[p] -= u * k * wa / w; O[p + 1] -= v * k * wa / w; O[q] += u * k * wb / w; O[q + 1] += v * k * wb / w; vu[a * S + i] = vu[b * S + i] = 1; m++; } }
    if (!m) return;
    for (let a = 0; a < M; a++) { let der = -99, pro = -1; const L = a * S; for (let i = 0; i < S; i++) { if (pro < i) { pro = i; while (pro < S && !vu[L + pro]) pro++; } if (vu[L + i]) der = i; if (i - der > 7 && pro - i > 7) continue; let x = 0, z = 0; for (let j = -7; j <= 7; j++) { const q = 2 * (L + min(S - 1, max(0, i + j))), k = 8 - abs(j); x += O[q] * k; z += O[q + 1] * k; } const p = 2 * (L + i), k = cede[a][i] / 64; pos[p] += x * k; pos[p + 1] += z * k; } } }
}
/* Personne ne dépasse la vitesse d'une vraie course : chaque écart trop grand entre deux images se répartit sur ses voisines ; les touches de balle, le début et la fin ne bougent pas */
function limiter(R, L, dep, arr, S, lim) {
  const fixe = new Uint8Array(S); if (!L.some(a => a.t < .1)) R[0] = [...dep]; if (!L.some(a => a.t > S / HZ - .2)) R[S - 1] = [-arr[0], -arr[1]]; fixe[0] = fixe[S - 1] = 1; L.forEach((a, k) => { const i = min(S - 1, round(a.t * HZ)); fixe[i] = 1; if (a.lie && L[k + 1]) for (let j = i; j <= min(S - 1, round(L[k + 1].t * HZ)); j++) fixe[j] = 1; });
  const X = Float64Array.from(R, p => p[0]), Z = Float64Array.from(R, p => p[1]), l2 = lim * lim;
  const paire = (i, j) => { const dx = X[j] - X[i], dz = Z[j] - Z[i], q = dx * dx + dz * dz; if (q <= l2 || (fixe[i] && fixe[j])) return 0; const k = 1 - lim / Math.sqrt(q), w = fixe[i] ? 0 : fixe[j] ? 1 : .5; X[i] += dx * k * w; Z[i] += dz * k * w; X[j] -= dx * k * (1 - w); Z[j] -= dz * k * (1 - w); return 1; };
  for (let n = 0; n < 160; n++) { let m = 0; for (let i = 0; i + 1 < S; i++) m += paire(i, i + 1); if (!m) break; for (let i = S - 2; i >= 0; i--) paire(i, i + 1); }
  for (let i = 0; i < S; i++) { R[i][0] = X[i]; R[i][1] = Z[i]; }
}
/* Dernier réglage du football et du rugby : on parcourt la course dans un sens puis dans l'autre, et personne ne fait un pas plus long que lim ; qui a du retard part plus tôt ou arrive plus tard, sans déplacer ses touches de balle */
function freiner(pos, k, L, S, lim) {
  const fixe = new Uint8Array(S); fixe[0] = fixe[S - 1] = 1; L.forEach((a, n) => { const i = min(S - 1, round(a.t * HZ)); fixe[i] = 1; if (a.lie && L[n + 1]) for (let j = i; j <= min(S - 1, round(L[n + 1].t * HZ)); j++) fixe[j] = 1; });
  const pas = (i, j) => { if (fixe[j]) return 0; const a = 2 * (k + i), b = 2 * (k + j), dx = pos[b] - pos[a], dz = pos[b + 1] - pos[a + 1], d = hypot(dx, dz); if (d <= lim) return 0; const u = lim / d; pos[b] = pos[a] + dx * u; pos[b + 1] = pos[a + 1] + dz * u; return 1; };
  for (let n = 0; n < 6; n++) { let m = 0; for (let i = 0; i + 1 < S; i++) m += pas(i, i + 1); for (let i = S - 1; i > 0; i--) m += pas(i, i - 1); if (!m) break; }
}
/* ---------- Le tournage : positions, regards et foulées de chacun, image par image ---------- */
export function filmer(o, c) {
  const { e, s, tau } = o, N = o.n, S = round(c.T * HZ) + 1, F = new Float32Array(2 * N * S * NC), m = s / e; // m : taille de joueur en mètres du terrain
  const T = c.touches.map(([t, r, x, z, g, p = {}]) => { const G = GESTES[g]; return { t, r, x, z, geste: g, garde: p.garde, vol: p.vol || 0, y: p.y !== undefined ? p.y : G ? G.y * s : o.rb, f: p.f, off: p.off ?? G?.off ?? .2, cote: p.cote || 0, ecart: p.ecart || [0, 0] }; });
  const balle = t => { let k = 0; while (k < T.length - 2 && t >= T[k + 1].t) k++; const A = T[k], Z = T[k + 1], u = min(1, max(0, (t - A.t) / (Z.t - A.t || 1))); return [A.x + (Z.x - A.x) * u, A.z + (Z.z - A.z) * u]; };
  const lente = t => { const a = balle(max(0, t - 1.1)), b = balle(max(0, t - .5)), d = balle(t); return [(a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3]; };
  /* ancres : où sont les pieds de chaque joueur quand il touche la balle */
  const A = Array.from({ length: 2 * N }, () => []); T.forEach((a, i) => { if (a.r < 0) return; const G = GESTES[a.geste]; let j = i + (G?.vers === 'arriere' ? -1 : 1); while (T[j] && hypot(T[j].x - a.x, T[j].z - a.z) < .35) j += G?.vers === 'arriere' ? -1 : 1; const q = T[j], sens = G?.vers === 'arriere' ? 1 : 1; let f = a.f !== undefined ? a.f * PI / 180 : q ? atan2(q.x - a.x, q.z - a.z) : (a.r < N ? PI / 2 : -PI / 2);
    if (G?.cote) { const v = a.r < N ? 1 : -1, l = q ? Math.sign(q.z - a.z) * v : 1; a.cote = -l; f = atan2(v * .9, (q ? Math.sign(q.z - a.z) : 0) * .75); } // passe de rugby : on court vers l'avant, buste tourné vers le partenaire
    a.cap = f; A[a.r].push({ t: a.t, x: a.x - sin(f) * a.off * m + a.ecart[0], z: a.z - cos(f) * a.off * m + a.ecart[1], cap: f, lie: T[i + 1]?.r === a.r && !!a.garde }); });
  for (const [r, L] of Object.entries(c.courses || {})) for (let i = 0; i < L.length; i++) A[r].push({ t: L[i][0], x: L[i][1], z: L[i][2], lie: i + 1 < L.length }); for (const L of A) L.sort((a, b) => a.t - b.t);
  const pos = new Float32Array(2 * N * S * 2), vu = (r, t) => { const i = min(S - 1, max(0, round(t * HZ))) + r * S; return [pos[2 * i], pos[2 * i + 1]]; }, [d0, d1] = c.debut, [f0, f1] = c.fin, ctx = { balle, lente, vu };
  for (let r = 0; r < 2 * N; r++) { const att = r < N, q = r % N, dep = att ? c.D[q] : c.F[q].map(v => -v), arr = att ? c.F[q].map(v => -v) : c.D[c.suivant ? c.suivant(q) : q], L = A[r], B = [];
    for (let i = 0; i < S; i++) { const t = i / HZ, J = (att ? c.attaque : c.defense)(q, t, ctx), a = lisse(d0, d1, t), b = lisse(f0, f1, t); let x = dep[0] + (J[0] - dep[0]) * a, z = dep[1] + (J[1] - dep[1]) * a; x += (-arr[0] - x) * b; z += (-arr[1] - z) * b; B.push([x, z]); }
    const lis = B.map((_, i) => { let x = 0, z = 0, w = 0; for (let j = -4; j <= 4; j++) { const p = B[min(S - 1, max(0, i + j))], k = 5 - abs(j); x += p[0] * k; z += p[1] * k; w += k; } return [x / w, z / w]; }), R = []; for (const a of L) { const p = lis[min(S - 1, round(a.t * HZ))]; a.tau = min(9, max(tau, .29 * hypot(a.x - p[0], a.z - p[1]))); } // assez de temps pour venir de loin sans dépasser 6,5 m/s
    for (let i = 0; i < S; i++) { const t = i / HZ; let k = -1; while (k + 1 < L.length && L[k + 1].t <= t) k++; const a = L[k], b = L[k + 1]; let [x, z] = lis[i]; if (a && a.lie && b) { const u = (t - a.t) / (b.t - a.t || 1); x = a.x + (b.x - a.x) * u; z = a.z + (b.z - a.z) * u; } else { const ec = a && b ? b.t - a.t : 99; let wa = a ? bosse((t - a.t) / min(a.tau, ec)) : 0, wb = b ? bosse((b.t - t) / min(b.tau, ec)) : 0; const w = wa + wb; if (w > 1) { wa /= w; wb /= w; } x = x * (1 - wa - wb) + (a ? a.x * wa : 0) + (b ? b.x * wb : 0); z = z * (1 - wa - wb) + (a ? a.z * wa : 0) + (b ? b.z * wb : 0); } R.push([x, z]); }
    limiter(R, L, dep, arr, S, (o.vmax || 7) / HZ);
    const Q = R.map((_, i) => { let x = 0, z = 0, w = 0; for (let j = -2; j <= 2; j++) { const p = R[min(S - 1, max(0, i + j))], k = 3 - abs(j); x += p[0] * k; z += p[1] * k; w += k; } return [x / w, z / w]; }), e0 = [dep[0] - Q[0][0], dep[1] - Q[0][1]], e1 = [-arr[0] - Q[S - 1][0], -arr[1] - Q[S - 1][1]]; // raccord exact avec l'action d'avant et celle d'après
    for (let i = 0; i < S; i++) { const t = i / HZ, a = bosse(t / .9), b = bosse((c.T - t) / .9); pos[2 * (r * S + i)] = Q[i][0] + e0[0] * a + e1[0] * b; pos[2 * (r * S + i) + 1] = Q[i][1] + e0[1] * a + e1[1] * b; }
  }
  const cede = ceder(A, S, c.T), ecart = (o.large || .36) * m; if (!o.vfin) ecarter(pos, cede, 2 * N, S, ecart); else for (let n = 0; n < (o.rondes || 2); n++) { ecarter(pos, cede, 2 * N, S, ecart, o.tours || 3); for (let r = 0; r < 2 * N; r++) freiner(pos, r * S, A[r], S, o.vfin / HZ); }
  for (let r = 0; r < 2 * N; r++) { const att = r < N, L = A[r];
    /* regard : le sens de la course, sinon la balle ; vers la cible au moment d'une touche */
    const D = []; for (let i = 0; i < S; i++) { const t = i / HZ, p = vu(r, t), a = vu(r, t - .13), b = vu(r, t + .13), vx = (b[0] - a[0]) / .26, vz = (b[1] - a[1]) / .26, v = hypot(vx, vz), bl = balle(t), k = lisse(o.seuil, o.seuil + 2, v); let dx = bl[0] - p[0], dz = bl[1] - p[1], l = hypot(dx, dz) || 1; dx = dx / l * (1 - k) + (v > .1 ? vx / v : 0) * k; dz = dz / l * (1 - k) + (v > .1 ? vz / v : 0) * k;
      for (const q of L) if (q.cap !== undefined) { const w = bosse(abs(t - q.t) / .55); if (w > 0) { dx += (sin(q.cap) - dx) * min(1, w * 1.6); dz += (cos(q.cap) - dz) * min(1, w * 1.6); } } const w = max(bosse(t / .7), bosse((c.T - t) / .7)); dx += ((att ? 1 : -1) - dx) * w; dz += -dz * w; l = hypot(dx, dz) || 1; D.push([dx / l, dz / l, vx, vz, v]); }
    let phi = r * 2.1, av = 0; for (let i = 0; i < S; i++) { let x = 0, z = 0; for (let j = -2; j <= 2; j++) { const d = D[min(S - 1, max(0, i + j))]; x += d[0] * (3 - abs(j)); z += d[1] * (3 - abs(j)); } let cap = atan2(x, z); if (i) { while (cap - av > PI) cap -= TAU; while (cap - av < -PI) cap += TAU; } av = cap; const [, , vx, vz, v] = D[i], k = (r * S + i) * NC, sx = sin(cap), cx = cos(cap); if (i) phi += v / HZ / (o.foulee * m * (.62 + .1 * min(6, v))) * PI; F[k] = pos[2 * (r * S + i)]; F[k + 1] = pos[2 * (r * S + i) + 1]; F[k + 2] = cap; F[k + 3] = phi; F[k + 4] = vx * sx + vz * cx; F[k + 5] = vx * cx - vz * sx; }
  }
  const G = Array.from({ length: 2 * N }, () => []); for (const a of T) if (a.r >= 0 && GESTES[a.geste]) G[a.r].push([a.t, GESTES[a.geste], a.cote]); for (const [t, r, g, p = {}] of c.gestes || []) G[r].push([t, GESTES[g], p.cote || 0]); for (const L of G) L.sort((a, b) => a[0] - b[0]);
  return { S, F, T, G, pos, lente, balle };
}
