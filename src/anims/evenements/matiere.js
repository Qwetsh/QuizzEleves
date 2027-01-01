// La matière peinte en mouvement : un petit rendu WebGL2, partagé par toutes les scènes, qui anime le DÉCOR d'une peinture.
// Ce qu'il sait faire, réglé scène par scène (voir peinture.js → decor) :
//   tourbillon  la matière tourne autour d'un centre, de plus en plus vite vers l'intérieur (trou noir, portail, galaxie)
//   coulée      la matière coule dans la direction notée sur la carte (cascade, rayon, fumée)
//   zones       des lumières peintes qu'on éteint, rallume, teinte ou pousse ; elles peuvent aussi FRÉMIR (tissu, flamme, eau, hologramme)
//   ondes       une onde de choc qui déforme l'image comme une loupe
//   vie         les points brillants scintillent
// Une seule toile WebGL hors écran pour tout le monde (les navigateurs limitent le nombre de contextes) : on y rend le
// décor puis on le recopie aussitôt dans la toile 2D de la scène. Sans WebGL2, peindreDecor renvoie null : décor fixe.

const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D img, cartes;
uniform float t, vie, cartesOk; uniform vec3 cam, teinte;
uniform vec4 tourb, tourb2;            // centre x y (0-1), rayon de l'horizon, angle ; aspiration, période, aplatissement, inclinaison
uniform float rigide;                  // 1 : le disque tourne d'un bloc (roue, plateau gravé), angle = radians par seconde
uniform float frissons[16];
uniform float coulee;
uniform vec3 gains[16];
uniform vec4 ondes[3];                 // x, y, rayon, force (unités de scène 640 × 480)
const vec2 E = vec2(640., 480.);
vec4 lis(sampler2D s, vec2 q){ return textureLod(s, q, 0.); }   // sans gradient : bien plus rapide à compiler sous Windows
float h(vec2 q){ q = fract(q*vec2(123.34,456.21)); q += dot(q,q+45.32); return fract(q.x*q.y); }
vec3 carte(vec2 u){ return lis(cartes, vec2(u.x, clamp(u.y,.002,.998)*.5)).rgb; }
// une phase du tourbillon : on lit la peinture là où se trouvait cette matière
vec2 recule(vec2 u, float ph){
  vec2 d = (u - tourb.xy)*E; float ci = cos(tourb2.w), si = sin(tourb2.w);
  d = vec2(d.x*ci + d.y*si, (d.y*ci - d.x*si)/tourb2.z); float r = length(d)+.001;   // on redresse le disque vu de biais
  float w = rigide>.5 ? tourb.w*ph : tourb.w * pow(tourb.z/max(r,tourb.z*.55), 1.35) * ph;
  float k = 1. + tourb2.x * ph * smoothstep(tourb.z*.9, tourb.z*2.2, r);
  float c = cos(w), s = sin(w);
  d = vec2(d.x*c - d.y*s, (d.x*s + d.y*c)*tourb2.z)*(rigide>.5 ? 1. : k);
  return tourb.xy + vec2(d.x*ci - d.y*si, d.x*si + d.y*ci)/E;
}
void main(){
  vec2 u = (v-.5)/cam.z + .5 + cam.xy/E;
  for(int i=0;i<3;i++){ if(ondes[i].w==0.) continue;
    vec2 d = u*E-ondes[i].xy; float r = length(d)+.001; float b = (r-ondes[i].z)/26.;
    u -= d/r*exp(-b*b)*b*ondes[i].w/E; }
  if(cartesOk>.5){
    vec3 q = lis(cartes, vec2(u.x, .5+clamp(u.y,.002,.998)*.5)).rgb; int k = int(q.r*255./16.+.5);
    if(k>0 && k<16 && frissons[k]!=0.){ vec2 m = u*E; u += frissons[k]*q.g*vec2(sin(m.y*.085+t*2.7)+.5*sin(m.y*.21-t*4.1+m.x*.03), .45*sin(m.x*.07+t*2.1))/E; }
  }
  vec3 c = lis(img,u).rgb;
  if(cartesOk>.5){
    vec3 f = carte(u); vec2 bloc = floor(u*vec2(360.,270.));
    float n = h(bloc);
    vec2 fl = (f.rg-.50196)*127.5/vec2(1440.,1080.)*coulee;
    bool tourne = tourb.w!=0. && f.b>.01;
    if(tourne && rigide>.5){ vec2 ua = recule(u,t); c = mix(c, lis(img,ua).rgb, f.b*carte(ua).b); }
    else if(tourne || dot(fl,fl)>1e-7){
      float P = tourb2.y, a = fract(t/P), b = fract(t/P+.5);
      vec2 ua, ub; float ma = 1., mb = 1.;
      if(tourne){ ua = recule(u,a-.5); ub = recule(u,b-.5); ma = carte(ua).b; mb = carte(ub).b; }
      else { ua = u - fl*(a-.5)*2.; ub = u - fl*(b-.5)*2.; }
      // passage d'une phase à l'autre : fondu grain par grain, pour garder des pixels francs
      float w = smoothstep(n-.38, n+.38, mix(-.38, 1.38, 1.-abs(a*2.-1.)));
      float wa = w*ma, wb = (1.-w)*mb; float s = wa+wb;
      vec3 m = (lis(img,ua).rgb*wa + lis(img,ub).rgb*wb)/max(s,.001);
      c = mix(c, m, (tourne? f.b : 1.)*smoothstep(.02,.25,s));
    }
    vec3 z = lis(cartes, vec2(u.x, .5+clamp(u.y,.002,.998)*.5)).rgb;
    int id = int(z.r*255./16.+.5);
    if(id>0 && id<16) c *= mix(vec3(1.), gains[id], z.g);
    float l = dot(c,vec3(.3,.59,.11));
    float sc = sin(t*(1.5+3.*n)+n*40.)*.5+.5;
    c *= 1. + vie*(sc-.45)*smoothstep(.22,.8,l)*step(.35,n);
  }
  o = vec4(c*teinte,1.);
}`;

let moteur = null;
let limite = 3;
/** Nombre de décors gardés en mémoire vidéo (la grille d'aperçu en montre beaucoup à la fois). */
export const garderDecors = (n) => { limite = n; };

// La compilation du programme graphique peut prendre plus d'une seconde la première fois : on la lance pendant le chargement
// des images (prechauffer), en tâche de fond quand le navigateur le permet, pour que l'animation ne démarre jamais figée.
function ouvrir() {
  if (typeof document === 'undefined') return null;
  const toile = document.createElement('canvas'); toile.width = 960; toile.height = 720;
  const gl = toile.getContext && toile.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const fond = gl.getExtension('KHR_parallel_shader_compile');
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const p = gl.createProgram(); const sv = sh(gl.VERTEX_SHADER, VS); const sf = sh(gl.FRAGMENT_SHADER, FS);
  gl.attachShader(p, sv); gl.attachShader(p, sf); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
  return { toile, gl, p, sv, sf, pret: () => !fond || gl.isContextLost() || gl.getProgramParameter(p, fond.COMPLETION_STATUS_KHR) };
}
function finir({ toile, gl, p, sv, sf }) {
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(sf) || gl.getShaderInfoLog(sv) || gl.getProgramInfoLog(p));
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = {}; for (const n of ['img', 'cartes', 't', 'vie', 'cartesOk', 'cam', 'teinte', 'tourb', 'tourb2', 'coulee', 'gains', 'ondes', 'rigide', 'frissons']) u[n] = gl.getUniformLocation(p, n);
  gl.uniform1i(u.img, 0); gl.uniform1i(u.cartes, 1);
  const m = { toile, gl, u, textures: new Map() };
  // mémoire vidéo reprise par le système : on repart d'une toile neuve à l'image suivante
  toile.addEventListener('webglcontextlost', () => { if (moteur === m) { moteur = null; chauffe = null; } });
  return m;
}
let chauffe = null; let essais = 0;
const rate = (e) => { essais = 99; if (import.meta.env?.DEV) console.error('[anim matière]', e); };
/** Prépare le rendu graphique sans bloquer la page. Promesse toujours tenue, même sans WebGL2. */
export function prechauffer() {
  if (moteur || essais > 4) return Promise.resolve();
  if (!chauffe) {
    chauffe = (async () => {
      try {
        essais += 1; const o = ouvrir(); if (!o) return;
        for (let i = 0; i < 400 && !o.pret(); i++) await new Promise((ok) => { setTimeout(ok, 16); });
        if (moteur) return;
        const m = finir(o); moteur = m; essais = 0;
        m.gl.viewport(0, 0, 1, 1); m.gl.drawArrays(m.gl.TRIANGLES, 0, 3); // premier tracé à vide : le pilote termine ses préparatifs
      } catch (e) { rate(e); }
    })();
  }
  return chauffe;
}

function texture(gl, image, filtre) {
  const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, filtre], [gl.TEXTURE_MAG_FILTER, filtre], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
  return tx;
}

// envoie (ou retrouve) les images d'un décor en mémoire vidéo ; le dernier utilisé passe en fin de file
function envoyer(cle, decor, cartes) {
  const { gl, textures } = moteur;
  let tx = textures.get(cle);
  if (!tx) {
    while (textures.size >= limite) { const [k, v] = textures.entries().next().value; gl.deleteTexture(v.a); if (v.b) gl.deleteTexture(v.b); textures.delete(k); }
    tx = { a: texture(gl, decor, gl.LINEAR), b: cartes ? texture(gl, cartes, gl.LINEAR) : null };
  } else textures.delete(cle);
  textures.set(cle, tx);
  return tx;
}
/** Envoie d'avance un décor en mémoire vidéo, s'il reste de la place : la première image part sans à-coup. */
export function preparerDecor(cle, decor, cartes) { if (moteur && moteur.textures.size < limite) envoyer(cle, decor, cartes); }

/** Peint le décor d'une peinture à l'instant t ; renvoie la toile à recopier aussitôt, ou null (pas de WebGL2, ou pas encore prêt). */
export function peindreDecor(cle, decor, cartes, t, o) {
  if (!moteur) { prechauffer(); if (!moteur) return null; }
  const { gl, u, toile } = moteur;
  const tx = envoyer(cle, decor, cartes);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx.a);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tx.b || tx.a);
  gl.viewport(0, 0, toile.width, toile.height);
  gl.uniform1f(u.t, t % 3600); gl.uniform1f(u.vie, o.vie ?? 0.5); gl.uniform1f(u.cartesOk, tx.b ? 1 : 0); gl.uniform1f(u.coulee, o.coulee ?? 1);
  gl.uniform3f(u.cam, o.dx || 0, o.dy || 0, o.zoom || 1);
  const g = o.lumiere ?? 1; const te = o.teinte || [1, 1, 1]; gl.uniform3f(u.teinte, g * te[0], g * te[1], g * te[2]);
  const q = o.tourbillon; gl.uniform4f(u.tourb, q ? q.x / 640 : 0, q ? q.y / 480 : 0, q ? q.r : 1, q ? q.angle : 0);
  gl.uniform4f(u.tourb2, q ? q.aspire ?? 0.25 : 0, o.periode ?? (q ? q.periode ?? 5 : 2.4), q?.aplat ?? 1, q?.incl ?? 0); gl.uniform1f(u.rigide, q?.rigide ? 1 : 0);
  const gains = new Float32Array(48).fill(1);
  for (const [i, val] of Object.entries(o.zones || {})) { const k = Number(i) * 3; const v3 = Array.isArray(val) ? val : [val, val, val]; gains.set(v3, k); }
  gl.uniform3fv(u.gains, gains);
  const fr = new Float32Array(16); for (const [i, val] of Object.entries(o.frissons || {})) fr[i] = val; gl.uniform1fv(u.frissons, fr);
  const on = new Float32Array(12); (o.ondes || []).slice(0, 3).forEach((w, i) => on.set(w, i * 4)); gl.uniform4fv(u.ondes, on);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return gl.isContextLost() ? null : toile;
}
