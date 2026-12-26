/* CAGES D'UN PIRATAGE : tant qu'une équipe est piratée, son pion est pris dans une cage holographique verte. Parois de code qui défilent,
   anneaux qui balaient le pion, parasites, cadenas au-dessus. Contrairement aux sorts, elles durent : accorder([équipes]) dit lesquelles tiennent.
   Animations réduites : tout est là, rien ne bouge. */
import { THREE, Kit, borne, lisse, BRUIT } from '../socle/index.js';
import { finir } from '../plateau/pieces/formes.js';
import { matiereDouce, etoffe, halo, pose, plan, RANG } from './briques.js';

const COTES = 6; const COL = 5; // six parois, cinq colonnes de code sur chacune
const SIGNES = 'アカサタナハマヤラワ0123456789ABCDEF<>/\\|=+*#%&$?'; const G8 = 8; const G4 = 4; // planche de 8 × 4 signes
const NAIT = 0.85; const MEURT = 0.6; // durées, en secondes
const ENTREE = 'varying vec2 v;'; const SORTIE = 'gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);';

/** Où en est une cage : k, de 0 (absente) à 1 (posée). Rend la valeur suivante. */
export const avancer = (k, voulue, dt, calme) => (calme ? (voulue ? 1 : 0) : borne(k + (voulue ? dt / NAIT : -dt / MEURT)));
/** Serrés sur la même case, les pions ont des cages plus étroites : elles ne se traversent pas. */
export const rayonCage = (n = 1) => (n <= 1 ? 0.8 : n === 2 ? 0.6 : n <= 4 ? 0.62 : 0.53);

function planche() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 512, 320); x.fillStyle = '#fff'; x.font = '700 58px Consolas,"Courier New",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 0; i < G8 * G4; i++) x.fillText(SIGNES[i % SIGNES.length], (i % G8) * 64 + 32, Math.floor(i / G8) * 80 + 43);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
function cadenas() {
  const k = new Kit(3); k.varie = 0; const rond = (l, h, r) => [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].flatMap(([a, b, q]) => [0, 1, 2, 3].map((j) => { const w = (q + j / 3) * Math.PI / 2; return [a * (l - r) + Math.cos(w) * r, b * (h - r) + Math.sin(w) * r]; }));
  k.eclat = 0.55; k.plaque('lumineux', '#0a5a36', rond(0.26, 0.2, 0.06), 0.1, 0, 0, 0); k.eclat = 0.95; k.plaque('lumineux', '#2be886', rond(0.3, 0.24, 0.08), 0.08, 0, 0, 0, { trous: [rond(0.245, 0.185, 0.05).reverse()] });
  k.tore('lumineux', '#2be886', 0.17, 0.045, 0, 0.26, 0, { arc: Math.PI, n: 24 }); for (const s of [-1, 1]) k.cyl('lumineux', '#2be886', 0.045, 0.045, 0.1, 10, s * 0.17, 0.18, 0);
  k.eclat = 2.1; for (const z of [-0.055, 0.055]) { k.boule('lumineux', '#d8ffe9', 0.062, 0, 0.035, z, { sz: 0.3, n: 14 }); k.boite('lumineux', '#d8ffe9', 0.05, 0.14, 0.02, 0, -0.12, z); }
  const g = finir(k, { ombre: false }); g.traverse((o) => { if (o.isMesh) pose(o, RANG + 2); }); return g;
}

/** Plusieurs équipes piratées sur la même case : leurs cadenas se partagent la place. Rend, pour l'équipe i, son rang et leur nombre, de gauche à droite.
    L : [{ i, case, x }], x mesuré le long de l'écran. */
export function partager(L, i) { const moi = L.find((q) => q.i === i); const M = L.filter((q) => q.case === moi.case).sort((a, b) => a.x - b.x || a.i - b.i); return { rang: M.indexOf(moi), nombre: M.length }; }

/** @param S scène (voir index.js)  @param E outils d'effets  @param G groupe où poser les cages */
export function creerCages(S, E, G) {
  const { R, pions, calme, cam } = S; let T = 3.7; let signes = null; const uT = { value: T }; const cages = new Map(); const libres = []; const droite = new THREE.Vector3();
  function fabriquer() {
    signes ||= planche(); const u = { t: uT, k: { value: 0 }, m: { value: 0 }, n: { value: Math.random() * 50 }, r: { value: 0.8 }, h: { value: 2 }, y: { value: 0.5 }, tS: { value: signes } }; const groupe = new THREE.Group();
    // Parois : fond sombre derrière le pion pour qu'il ressorte, presque rien devant lui
    const murs = pose(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, COTES, 1, true).translate(0, 0.5, 0), matiereDouce({ side: THREE.DoubleSide, uniforms: u, vertexShader: `${ENTREE}void main(){v=uv;${SORTIE}}`, fragmentShader: `uniform float t,k,m,n,r,h,y;uniform sampler2D tS;${ENTREE}${BRUIT}
void main(){float a=v.x*${COTES}.,f=fract(a),pan=floor(a),H=v.y*h;bool dos=!gl_FrontFacing;
 float L=floor(h/(r/${COL}.*1.25));vec2 g=vec2(f*${COL}.,v.y*L),c=floor(g),q=g-c;float id=pan*${COL}.+c.x+n;
 float s=h21(vec2(id,3.)),tour=L*1.5,tete=tour-mod(t*(3.+5.*s)+s*40.,tour),d=c.y-tete;float pluie=d<0.?0.:exp(-d*(.22+.25*s));float bout=step(0.,d)*step(d,1.);
 float w=floor(h21(vec2(id,c.y+floor(t*(1.+3.*h21(vec2(id,c.y)))))*1.7)*${G8 * G4}.);vec2 p=(vec2(mod(w,${G8}.),${G4 - 1}.-floor(w/${G8}.))+vec2(.08,.04)+q*vec2(.84,.92))/vec2(${G8}.,${G4}.);
 float e=texture2D(tS,p).r;vec3 o=mix(vec3(.02,.62,.28),vec3(.3,1.5,.75),bout)*e*(pluie*1.25+.09);
 float px=fwidth(f)*1.2,ar=1.-smoothstep(.02,.035+px,min(f,1.-f)),bord=1.-smoothstep(.02,.04+fwidth(H),min(H,h-H));o+=vec3(.03,.95,.42)*max(ar*.8,bord);
 o+=vec3(.06,.7,.34)*exp(-min(f,1.-f)*r*22.)*.35;float b=(v.y-y)*h;o+=vec3(.06,1.05,.5)*(exp(-b*b*900.)+.22*exp(-abs(b)*9.));
 float gl=step(.93,h21(vec2(floor(v.y*17.),floor(t*7.)+pan)));o*=1.+gl*.9;
 float monte=1.-smoothstep(k*1.06-.03,k*1.06,v.y),front=exp(-abs(v.y-k*1.06)*26.)*step(k,.995)*step(.01,k);float trou=step(m,.001+h31(vec3(c,pan+n))*.96);
 float vis=max(monte*trou,0.);o=o*vis*(dos?1.:.62)+vec3(.5,1.9,1.1)*front*(1.-m)*.9;o*=1.+3.*m*(1.-m);
 float al=vis*(dos?.5:.1)*(1.-.5*m);gl_FragColor=vec4(o,al);}` })), RANG);
    // Socle : grille et couronne graduée qui tourne
    const sol = pose(new THREE.Mesh(plan().rotateX(-Math.PI / 2), matiereDouce({ uniforms: u, vertexShader: `${ENTREE}void main(){v=position.xz*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*2.9,1.);}`, fragmentShader: `uniform float t,k,m;${ENTREE}void main(){vec2 p=v*1.45;float d=length(p),a=atan(p.y,p.x);if(d>1.44)discard;
 float px=fwidth(d);float an=1.-smoothstep(.014,.024+px,abs(d-1.13)),gr=step(.5,fract((a+t*.35)*${(24 / 6.283185).toFixed(4)}))*step(abs(d-1.25),.05),g2=step(.62,fract((a-t*.22)*${(5 / 6.283185).toFixed(4)}))*(1.-smoothstep(.012,.02+px,abs(d-1.38)));vec2 q=abs(fract(p*5.)-.5);float gri=smoothstep(.44,.5,max(q.x,q.y))*step(d,1.);
 vec3 o=vec3(.03,.8,.36)*(an+gr*.75+g2*.9+gri*.28)+vec3(.02,.35,.17)*smoothstep(1.4,.2,d)*.5;float al=.34*smoothstep(1.3,.8,d);float s=smoothstep(0.,.3,k)*(1.-m);gl_FragColor=vec4(o*s,al*s);}` })), RANG - 1);
    // Deux anneaux qui balaient : plats, ils coupent le pion et dessinent sa silhouette
    const nappes = [0, 1].map(() => pose(new THREE.Mesh(new THREE.CircleGeometry(1, COTES).rotateX(-Math.PI / 2).rotateY(Math.PI / 6), etoffe({ side: THREE.DoubleSide, uniforms: { k: u.k, m: u.m, f: { value: 1 } }, vertexShader: 'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k,m,f;varying vec2 v;void main(){vec2 p=abs(v);float d=max(p.x*.8660254+p.y*.5,p.y)/.8660254;float b=smoothstep(.86,.985,d)*step(d,1.),x=fwidth(d);float l=1.-smoothstep(.012,.03+x,abs(d-.97));gl_FragColor=vec4((vec3(.1,1.,.5)*(b*.5+.07)+vec3(.12,1.3,.62)*l)*f*smoothstep(.6,1.,k)*(1.-m),1.);}' })), RANG));
    // Parasites : barrettes brèves collées au pion, tournées vers nous
    const N = 16; const q = plan(); const gp = new THREE.InstancedBufferGeometry(); gp.index = q.index; gp.attributes.position = q.attributes.position; gp.instanceCount = N; gp.setAttribute('i', new THREE.InstancedBufferAttribute(Float32Array.from({ length: N }, (_, i) => i), 1));
    const parasites = pose(new THREE.Mesh(gp, etoffe({ uniforms: u, vertexShader: 'attribute float i;uniform float t,k,m,n,h,r;varying vec4 c;float H(float a){return fract(sin(a*91.7+n*7.)*43758.5);}void main(){float s=floor(t*(5.+4.*H(i))+H(i+9.)*9.),a=H(i+s*1.3),b=H(i*2.1+s*.7),e=H(i*3.3+s*1.9),vif=step(.52,H(i*1.7+s*2.3))*smoothstep(.7,1.,k)*(1.-m);vec4 p=modelViewMatrix*vec4(0.,h*(.1+.72*a),0.,1.);float z=length(modelViewMatrix[1].xyz);p.x+=((b-.5)*.62*min(1.,r/.62)+position.x*(.06+.2*e))*z;p.y+=position.y*(.014+.03*H(i+s))*z;p.z+=.42*z;c=vec4(e<.18?vec3(1.3,.08,.5):e<.3?vec3(.5,1.4,1.):vec3(.04,1.,.42),vif);gl_Position=vif>0.?projectionMatrix*p:vec4(2.,2.,2.,1.);}', fragmentShader: 'varying vec4 c;void main(){gl_FragColor=vec4(c.rgb*c.a,1.);}' })), RANG + 1);
    const lueur = halo('#1fe07a'); const C = cadenas(); groupe.add(sol, murs, ...nappes, parasites, lueur, C); groupe.visible = false; groupe.traverse((o) => { o.frustumCulled = false; }); G.add(groupe); return { groupe, u, murs, sol, nappes, parasites, lueur, C };
  }
  libres.push(fabriquer()); // une cage d'avance, préparée avec le monde : rien ne se compile au moment du piratage
  const prendre = () => libres.pop() || fabriquer();
  return {
    /** Les équipes dont la cage doit tenir. */
    accorder(liste) {
      const L = new Set(liste); for (const [i, c] of cages) c.voulue = L.has(i);
      for (const i of L) if (!cages.has(i)) cages.set(i, { o: prendre(), k: 0, voulue: true, neuve: true });
    },
    maj(dt) {
      if (!cages.size) return; if (!calme) T += dt; uT.value = T; droite.setFromMatrixColumn(R.camera.matrixWorld, 0).setY(0).normalize();
      const voisins = [...cages].filter(([i, c]) => c.voulue && pions[i]?.p).map(([i]) => ({ i, case: pions[i].pos, x: pions[i].p.dot(droite) }));
      for (const [i, c] of cages) {
        const q = pions[i]; const { o } = c; if (!q?.p) { o.groupe.visible = false; if (!c.voulue) { cages.delete(i); libres.push(o); } continue; }
        const avant = c.k; c.k = avancer(c.k, c.voulue, dt, calme); if (!c.voulue && c.k <= 0) { o.groupe.visible = false; cages.delete(i); libres.push(o); continue; }
        const h = q.h.haut * S.GRAND * 1.12; const voulu = rayonCage(q.nb); c.r = c.r && !calme ? c.r + (voulu - c.r) * Math.min(1, dt * 7) : voulu; const g = q.h.groupe;
        if (c.neuve) { c.neuve = false; if (!calme) E.choc(i, 'pirate', 0.8); } if (!calme && avant < 0.98 && c.k >= 0.98 && c.voulue) E.etincelles.lance({ x: q.p.x, y: q.p.y + h, z: q.p.z }, '#5affa8', { n: 26, force: 3.4, etale: 1, vie: 0.6, poids: 5, taille: 0.14, haut: 0.2, rayon: c.r }); if (!c.voulue && avant >= 1) E.etincelles.lance({ x: q.p.x, y: q.p.y + h * 0.5, z: q.p.z }, '#5affa8', { n: 34, force: 4.2, etale: 1, vie: 0.7, poids: 3, taille: 0.15, haut: 0, rayon: c.r });
        o.u.k.value = c.voulue ? lisse(0, 1, c.k) : 1; o.u.m.value = c.voulue ? 0 : 1 - c.k; o.u.r.value = c.r; o.u.h.value = h; const y = o.u.y.value = 0.5 + 0.46 * Math.sin(T * 1.25 + i * 1.9);
        const e = q.eclipse !== undefined ? borne(g.scale.x / S.GRAND, 0.02, 1) : 1; o.groupe.visible = true; o.groupe.position.set(q.p.x, q.p.y + 0.03, q.p.z); o.groupe.scale.setScalar(e);
        o.murs.scale.set(c.r, h, c.r); o.murs.rotation.y = 0.26; o.sol.scale.setScalar(c.r); o.sol.position.y = 0.03; const y2 = 0.5 - 0.42 * Math.sin(T * 0.8 + i); [y, y2].forEach((v2, j) => { o.nappes[j].position.y = v2 * h; o.nappes[j].scale.set(c.r, 1, c.r); o.nappes[j].rotation.y = 0.26; o.nappes[j].material.uniforms.f.value = j ? 0.4 : 0.9; });
        const vif = c.voulue ? lisse(0.65, 1, c.k) : c.k; const { rang, nombre } = c.voulue ? partager(voisins, i) : { rang: 0, nombre: 1 }; const serre = nombre > 1;
        const loin = borne(cam.d / 22, 0.8, 9) * (serre ? 0.66 : q.nb > 1 ? 0.8 : 1); o.C.visible = vif > 0.01; o.C.scale.setScalar(Math.max(0.001, vif * loin * (1 + 0.5 * Math.sin(Math.PI * vif) * (c.voulue ? 1 : 0)))); o.C.position.set(0, (serre ? h + 0.34 * Math.max(0, loin - 0.6) : h + 0.34 * loin) + (calme ? 0 : 0.05 * Math.sin(T * 2.2 + i)), 0);
        if (serre) { const M = voisins.filter((w) => w.case === q.pos); const milieu = M.reduce((n, w) => n + w.x, 0) / M.length; const ecart = milieu + (rang - (nombre - 1) / 2) * 0.72 * loin - q.p.dot(droite); o.C.position.addScaledVector(droite, ecart * lisse(0.55, 1.3, loin)); } // vus de loin, ils s'alignent côte à côte
        o.C.rotation.y = Math.atan2(R.camera.position.x - q.p.x, R.camera.position.z - q.p.z) + (calme ? 0 : 0.38 * Math.sin(T * 1.1 + i));
        o.lueur.visible = true; o.lueur.position.y = h * 0.5; const w = o.lueur.userData.u; w.z.value = h * 2.3 * e; w.f.value = 0.2 * vif + (c.voulue ? 0.7 * Math.sin(Math.PI * c.k) : 0);
        if (!calme && c.voulue && c.k >= 1 && !q.marche && Math.sin(T * 1.7 + i * 2.1) > 0.86) g.position.x += Math.sign(Math.sin(T * 47)) * 0.035; // petit décrochage de l'image
      }
    },
    get tenues() { return [...cages].filter(([, c]) => c.voulue).map(([i]) => i); }, essai: cages,
  };
}
