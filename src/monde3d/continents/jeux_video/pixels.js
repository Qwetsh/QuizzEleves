/* PIXELS : police 5×7, sprites en cubes, néons, écrans animés, halos au sol et faisceaux du continent « Jeux vidéo ». */
import { oublier } from '../../socle/memoire.js';
import { THREE, U, coul, enrichir, BRUIT } from '../../socle/index.js';
export const PI = Math.PI, CUBE = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
/* Pavé simple (12 triangles) : y = bas, comme dans le Kit */
export const cube = (k, m, c, l, h, p, x = 0, y = 0, z = 0, t = {}) => k.add(m, CUBE, c, { ...t, x, y: y + h / 2, z, sx: l, sy: h, sz: p });
export const lum = (k, e, c, l, h, p, x, y, z, t) => { k.eclat = e; return cube(k, 'lumineux', c, l, h, p, x, y, z, t); };
const POL = {
  A: '0E11111F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101711110F', H: '1111111F111111', I: '0E04040404040E', J: '0702020202120C', K: '11121418141211', L: '1010101010101F', M: '111B1515111111', N: '11111915131111', O: '0E11111111110E', P: '1E11111E101010',
  Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404', U: '1111111111110E', V: '11111111110A04', X: '11110A040A1111', Y: '11110A04040404', Z: '1F01020408101F', 0: '0E11131519110E', 1: '040C040404040E', 2: '0E11010204081F', 3: '1F02040201110E', 4: '02060A121F0202', 5: '1F101E0101110E', 6: '0608101E11110E', 7: '1F010204080808', 8: '0E11110E11110E', 9: '0E11110F01020C', '!': '04040404000004', '?': '0E110102040004','-': '0000001F000000', '>': '10181C1E1C1810', '+': '0004041F040400',
};
/* Regroupe les pixels voisins en rectangles : lettres pleines et peu de triangles. f(x, y, l, h), y vers le haut */
function rectangles(L, H, plein, f) { const vu = {}; for (let j = 0; j < H; j++) for (let i = 0; i < L; i++) { const c = plein(i, j); if (!c || vu[i + ',' + j]) continue; let l = 1, h = 1; while (i + l < L && plein(i + l, j) === c && !vu[i + l + ',' + j]) l++; b: while (j + h < H) { for (let a = 0; a < l; a++) if (plein(i + a, j + h) !== c || vu[i + a + ',' + (j + h)]) break b; h++; } for (let a = 0; a < l; a++) for (let b = 0; b < h; b++) vu[i + a + ',' + (j + b)] = 1; f(i, H - j - h, l, h, c); } }
/* Texte en relief, centré en x ; y = bas ; px = taille d'un pixel */
export function texte(k, s, px, x, y, z, { c = '#fff', m = 'lumineux', ep = px * .8, e = 1.25 } = {}) {
  k.eclat = e;
  const N = s.length * 6 - 1; [...s].forEach((l, n) => { const acc = l === 'É' || l === 'È', g = POL[acc ? 'E' : l]; if (!g) return; const X = x + (n * 6 - N / 2) * px, col = Array.isArray(c) ? c[n % c.length] : c;
    rectangles(5, 7, (i, j) => parseInt(g.substr(j * 2, 2), 16) >> (4 - i) & 1, (i, j, w, h) => cube(k, m, col, w * px, h * px, ep, X + (i + w / 2) * px, y + j * px, z)); if (acc) { cube(k, m, col, px, px, ep, X + 2.5 * px, y + 7.6 * px, z); cube(k, m, col, px, px, ep, X + 3.5 * px, y + 8.6 * px, z); } });
}
/* Dessin en pixels : lignes de haut en bas, pal = { lettre: couleur }. voxel=true : un cube biseauté par pixel */
export function sprite(k, lignes, pal, px, x, y, z, { m = 'brillant', ep = px, voxel = false, eclat = null } = {}) {
  const H = lignes.length, L = Math.max(...lignes.map(l => l.length)); if (eclat) { k.eclat = eclat; m = 'lumineux'; }
  if (voxel) lignes.forEach((l, j) => [...l].forEach((q, i) => { if (pal[q]) k.boite(m, pal[q], px * .97, px * .97, ep, x + (i + .5 - L / 2) * px, y + (H - 1 - j) * px, z); }));
  else rectangles(L, H, (i, j) => pal[lignes[j][i]] ? lignes[j][i] : 0, (i, j, w, h, q) => cube(k, m, pal[q], w * px, h * px, ep, x + (i + w / 2 - L / 2) * px, y + j * px, z));
}
export const DESSINS = {
  coeur: ['..aa...aa..', '.abba.accca', 'abwbbaccccc', 'abwbbbccccc', 'abbbbbccccc', '.abbbbcccc.', '..abbbccc..', '...abbcc...', '....abc....', '.....a.....'].map(l => l.replace(/a/g, 'r').replace(/c/g, 'r').replace(/b/g, 'c')),
  etoile: ['.....j.....', '....jjj....', '....jjj....', 'jjjjwjjjjjo', '.jjwwjjjjo.', '..jwjjjjo..', '..jjjjjjo..', '.jjjjjjjoo.', '.jjjo.ojoo.', '.oo.....oo.'],
  eclair: ['...jjj', '..jjj.', '.jjj..', 'jjjjjj', '...jj.', '..jj..', '.jj...', '.j....'],
  bete: ['......ll...', '.....l.....', '..vvvvvvv..', '.vvwwwwwvv.', '.vwwwnnwwv.', '.vwwwnnwwv.', '.vvwwwwwvv.', '.vvvvvvvvv.', '.vnwnwnwnv.', '..vv...vv..'],
  vaisseau: ['.....c.....', '.....c.....', '....www....', '....wbw....', '...wwbww...', 'm..wwwww..m', 'mm.wwwww.mm', 'mmwwwwwwwmm', 'mwwwcwcwwwm', 'm...o.o...m', '....j.j....'],
  piece: ['..jjjj..', '.jjwwjj.', 'jjwjjojj', 'jjwjjojj', 'jjwjjojj', 'jjwjjojj', '.jjoojj.', '..jjjj..'],
  V: ['aa...aa', 'aa...aa', 'aa...aa', 'aa...aa', '.aa.aa.', '.aa.aa.', '..aaa..', '...a...'],
  S: ['.aaaaa.', 'aa...aa', 'aa.....', '.aaaaa.', '.....aa', '.....aa', 'aa...aa', '.aaaaa.'],
  manette: ['..aaaaaaaaa..', '.aanaaaaaraa.', 'aannnaaacaraa', 'aaanaaaaajaaa', 'aaaaaaaaaaaaa', 'aaa.......aaa', '.a.........a.'],
};
export const PAL = { r: '#e3123c', c: '#ff3f5f', w: '#f3efff', j: '#ffbe1c', o: '#f5820f', v: '#9d5bff', n: '#1b1640', m: '#ff3fc0', b: '#2fd6ff', a: '#cfd3f2', l: '#3fe08a' };
/* Tube de néon : suite de points [[x,y,z],…] */
const Y = new THREE.Vector3(0, 1, 0), BILLE = new THREE.IcosahedronGeometry(1, 1);
export function neon(k, c, pts, r = .04, { ferme = false, e = 1.45 } = {}) {
  k.eclat = e; const P = pts.map(p => new THREE.Vector3(...p)); if (ferme) P.push(P[0].clone());
  for (let i = 0; i < P.length; i++) { k.add('lumineux', BILLE, c, { x: P[i].x, y: P[i].y, z: P[i].z, sx: r, sy: r, sz: r }); if (i) { const d = P[i].clone().sub(P[i - 1]), l = d.length(); if (l < 1e-4) continue; k.add('lumineux', new THREE.CylinderGeometry(r, r, l, 6, 1, true).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d.normalize())).translate((P[i].x + P[i - 1].x) / 2, (P[i].y + P[i - 1].y) / 2, (P[i].z + P[i - 1].z) / 2), c); } }
}
export const cadre = (k, c, l, h, x, y, z, r = .03, e = 1.4) => neon(k, c, [[x - l / 2, y, z], [x + l / 2, y, z], [x + l / 2, y + h, z], [x - l / 2, y + h, z]], r, { ferme: true, e });
/* Barre ronde entre deux points (métal, bois…) */
export function barre(k, m, c, a, b, r = .04, n = 7) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length(); k.add(m, new THREE.CylinderGeometry(r, r, l, n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize())).translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2), c); }
/* « brillant » : plastique légèrement lumineux, garde ses ombres. À appliquer au groupe sorti du Kit. */
let mb; oublier(() => { mb = undefined; }); export const matBrillant = () => mb ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }), { cle: 'jv-brillant', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.2;' });
/* Pièce mobile dont l'échelle s'anime (elle naît, disparaît) : on donne son vrai rayon, sinon l'allègement la pèserait au mauvais moment et la cacherait pour de bon */
export const gabarit = (g, t) => { g.traverse(m => { if (m.isMesh) m.userData.taille = t; }); return g; };
export function fini(k, o) { const g = k.groupe(o); g.traverse(m => { if (m.name === 'brillant') m.material = matBrillant(); }); return g; }
/* ÉCRANS : un seul maillage pour tous. ec.pose(k, v, l, h, x, y, z, {rx, ry}) ; y = bas. v : 0 tir, 1 collines, 2 blocs, 3 balle, 4 spirale, 5 barres, 6 labyrinthe, 7 score, 8 duel VS */
const GL = `const int A0[7]=int[7](16,126,231,231,126,90,66);const int A1[7]=int[7](195,231,255,60,255,231,66);const int A2[7]=int[7](60,126,219,255,126,60,24);
const int V0[8]=int[8](16,16,56,40,186,254,214,146);const int C3[10]=int[10](31599,9362,29671,29647,23497,31183,31215,29257,31727,31695);
bool bit(int r,int i,int n){return i>=0&&i<n&&((r>>(n-1-i))&1)==1;}
bool chiffre(int d,ivec2 q){return q.x>=0&&q.x<3&&q.y>=0&&q.y<5&&((C3[d]>>(q.y*3+2-q.x))&1)==1;}`;
export function creerEcrans() {
  const P = [], V = [], A = [], g = new THREE.PlaneGeometry(1, 1).toNonIndexed(), o = new THREE.Object3D(), v = new THREE.Vector3();
  return {
    pose(k, va, l, h, x, y, z, t = {}) { o.position.set(x, y + h / 2, z); o.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0, 'YXZ'); o.scale.set(l, h, 1); o.updateMatrix(); const M = k.M.at(-1).clone().multiply(o.matrix), s = A.length * .37 % 17; for (let i = 0; i < 6; i++) { v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(M); P.push(v.x, v.y, v.z); V.push(g.attributes.uv.getX(i), g.attributes.uv.getY(i)); A.push(va, s, l / h); } },
    maille() {
      const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); b.setAttribute('aV', new THREE.Float32BufferAttribute(A, 3));
      const m = new THREE.ShaderMaterial({ uniforms: { uT: U.t }, vertexShader: 'attribute vec3 aV;varying vec2 v;varying vec3 w;void main(){v=uv;w=aV;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uT;varying vec2 v;varying vec3 w;${BRUIT}${GL}
vec3 mini(int n,float s,vec2 u,float T){vec2 G=vec2(floor(20.*w.z),20.);vec2 p=floor(u*G);float x=p.x,y=p.y;vec3 c=vec3(.04,.04,.17);
if(n==0){c+=step(.965,h21(p+floor(vec2(0.,T*6.))))*vec3(.5,.6,1.);float sx=floor(G.x*(.5+.32*sin(T*.9)));if(abs(x-sx)<=2.-abs(y-3.)&&y<6.)c=vec3(.3,.9,1.);if(x==sx&&y>5.&&mod(y-floor(T*18.),7.)<2.)c=vec3(1.,.9,.3);for(int i=0;i<3;i++){float ex=floor(G.x*(.2+.3*float(i))+2.*sin(T+float(i)));vec2 d=abs(p-vec2(ex,14.+floor(1.5*sin(T*2.+float(i)*2.))));if(d.x<3.&&d.y<2.&&!(d.x==1.&&d.y==0.))c=vec3(1.,.25,.7);}}
else if(n==1){c=mix(vec3(.55,.16,.5),vec3(.08,.06,.35),u.y);if(length(p-vec2(G.x*.7,14.))<3.5)c=vec3(1.,.75,.3);float a=floor(5.+3.*sin((x+floor(T*4.))*.22)+1.5*sin((x+floor(T*4.))*.51));if(y<a+3.)c=vec3(.18,.1,.42);a=floor(3.+1.5*sin((x+floor(T*9.))*.35));if(y<a)c=y>a-2.?vec3(.15,.75,.45):vec3(.25,.16,.3);float h=floor(4.+5.*abs(sin(T*2.6)));if(abs(x-6.)<2.&&y>=h&&y<h+4.)c=vec3(1.,.85,.25);}
else if(n==2){float k=floor(x/2.),t=floor(T*2.5),col=floor(h21(vec2(floor(t/9.),s))*G.x*.5),hh=floor(h21(vec2(k,s))*5.+2.);vec2 f=vec2(mod(x,2.),mod(y,2.));float r=floor(y/2.);if(r<hh)c=.5+.5*cos(6.28*(h21(vec2(k,r)+s)+vec3(0.,.33,.67)));if((k==col||k==col+1.)&&(r==9.-mod(t,9.)||(k==col&&r==10.-mod(t,9.))))c=vec3(.2,1.,.9);c*=f.x*f.y>.5?.65:1.;}
else if(n==3){float bx=G.x*.5+(G.x*.5-3.)*(abs(fract(T*.22)*4.-2.)-1.),by=10.+7.*(abs(fract(T*.31+.2)*4.-2.)-1.);if(abs(x-floor(bx))<1.&&abs(y-floor(by))<1.)c=vec3(1.);if(x==1.&&abs(y-floor(by*.8+2.))<3.)c=vec3(.2,.9,1.);if(x==G.x-2.&&abs(y-floor(by*.75+2.5))<3.)c=vec3(1.,.3,.7);if(x==floor(G.x*.5)&&mod(y,4.)<2.)c=vec3(.3,.3,.6);}
else if(n==4){vec2 q=(p+.5-G*.5)/10.;float a=atan(q.y,q.x),r=length(q);float k=sin(a*3.+r*9.-T*3.);c=mix(vec3(.12,.02,.3),mix(vec3(1.,.2,.75),vec3(.1,.8,1.),r),step(.1,k));}
else if(n==5){float k=floor(x/3.),h=floor(3.+14.*abs(sin(T*(1.3+h21(vec2(k,s)))+k*1.7)));if(mod(x,3.)<2.&&y<h&&mod(y,2.)<1.5)c=mix(vec3(.1,.95,.7),vec3(1.,.2,.6),y/18.);}
else if(n==6){vec2 q=floor(p/2.);bool mur=(mod(q.x,2.)==0.&&h21(q+s)>.45)||(mod(q.y,3.)==0.&&h21(q+s+4.)>.3);if(mur)c=vec3(.16,.22,.95);else if(mod(p.x,2.)==0.&&mod(p.y,2.)==0.)c=vec3(.75,.6,.35);vec2 e=vec2(mod(floor(T*7.+s),G.x),9.);if(length(p-e)<2.2)c=vec3(1.,.5,.15);}
else {float k=floor((G.y-1.-y)/7.);int d=int(mod(floor(T*(k==0.?7.:.4)*pow(10.,floor(x/4.)-4.)+h21(vec2(k,floor(x/4.))+s)*10.),10.));if(chiffre(d,ivec2(int(mod(x,4.)),4-int(mod(G.y-1.-y,7.))+1)))c=k==0.?vec3(1.,.85,.2):k==1.?vec3(.2,.95,1.):k==2.?vec3(1.,.3,.7):vec3(.4,1.,.5);}
return c*(.86+.14*sin(u.y*G.y*6.283));}
vec3 duel(vec2 u,float T){vec2 q=(u-.5)*vec2(w.z,1.);float z=.09*(abs(fract(u.y*3.2+floor(T*7.)*.31)*2.-1.)-.5)+.13*(u.y-.5),d=q.x-z;vec2 c0=q-vec2(d<0.?-.62:.62,-.02);float a=atan(c0.y,c0.x),r=length(c0);float ray=smoothstep(.0,.25,sin(a*9.+T*(d<0.?1.:-1.)));vec3 c=d<0.?mix(vec3(.01,.07,.32),vec3(.03,.32,.95),ray*.6+.35*(1.-r)):mix(vec3(.36,.01,.05),vec3(1.,.08,.13),ray*.6+.35*(1.-r));c+=vec3(1.,.9,.6)*smoothstep(.035,.0,abs(d))*1.6;
float b=.5+.5*sin(T*.35);vec2 e=vec2(abs(u.x-.5)*2.,u.y);if(e.y>.86&&e.y<.94&&e.x>.12&&e.x<.94){float f=(e.x-.12)/.82,vie=u.x<.5?.35+.6*b:.95-.6*b;c=f<vie?mix(vec3(1.,.35,.1),vec3(1.,.95,.25),f):vec3(.05,.03,.1);}return c;}
void main(){int n=int(w.x+.5);float s=floor(w.y*100.+.5)/100.;vec3 c=n==8?duel(v,uT):mini(n,s,v,uT+s*3.);vec2 e=abs(v*2.-1.);c*=1.-.45*pow(max(e.x,e.y),6.);c+=.05*vec3(.6,.7,1.)*smoothstep(.02,.0,abs(v.x+v.y*.3-.95)-.06);gl_FragColor=vec4(c*(n==8?2.1:2.1),1.);}` });
      const e = new THREE.Mesh(b, m); e.name = 'ecrans'; return e;
    },
  };
}
/* Grand écran de la borne : un jeu de tir inventé, qui se joue tout seul (le vaisseau vise, tire, la vague se vide puis revient). */
export function matTir() {
  return new THREE.ShaderMaterial({ uniforms: { uT: U.t }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float uT;varying vec2 v;${BRUIT}${GL}
const float D=.8;float colonne(float k){float r=floor(k/5.);return mod((k-r*5.)*3.+r*2.,5.);}float cibleX(float k){return 7.+10.*colonne(clamp(k,0.,14.))+4.;}float cibleY(float k){return 17.+8.*floor(clamp(k,0.,14.)/5.);}
vec3 jeu(vec2 u){vec2 G=vec2(60.,47.),p=floor(u*G);float C=15.*D+3.,t=mod(uT,C),k=floor(t/D),f=fract(t/D),fin=step(15.,k),e=clamp((t-15.*D)/2.4,0.,1.);vec3 c=mix(vec3(.03,.02,.14),vec3(.08,.03,.30),u.y);
for(int i=0;i<3;i++){float q=float(i);vec2 s=p+vec2(0.,floor(uT*(3.+q*6.)));if(h21(s+q*40.)>.982)c+=vec3(.35,.4,.7)*(.4+.4*q);}
float pl=length(p-vec2(47.,6.));if(pl<13.){c=mix(vec3(.30,.08,.42),vec3(.65,.18,.5),step(0.,sin(p.y*.9+p.x*.25)))*(.45+.55*smoothstep(13.,2.,length(p-vec2(43.,11.))));}
if(abs(length((p-vec2(47.,6.))*vec2(.62,2.2)+vec2(0.,(p.x-47.)*.5))-12.)<1.&&(pl>13.||p.y<6.))c=vec3(.7,.45,.85)*.7;
float sx=floor(mix(cibleX(k-1.),cibleX(k),smoothstep(0.,.42,f)));if(fin>.5)sx=floor(mix(cibleX(14.),cibleX(0.),smoothstep(0.,1.,e)));
for(int r=0;r<3;r++){float R=float(r),y0=17.+8.*R+(fin>.5?floor((1.-e)*34.):0.);if(p.y<y0||p.y>=y0+7.)continue;float cx=floor((p.x-7.)/10.);if(cx<0.||cx>4.)continue;float o=R*5.+mod((cx-R*2.+10.)*2.,5.);bool vif=fin>.5||o>k||(o==k&&f<.86);float bouge=floor(mod(uT*2.+cx,2.));int j=6-int(p.y-y0),i=int(p.x-7.-cx*10.);if(vif){int l=r==0?A0[j]:r==1?A1[j]:A2[j];if(bouge>.5&&j>4)l=((l<<1)&254)|(l>>7);if(bit(l,i,8))c=r==0?vec3(.1,.95,1.):r==1?vec3(1.,.8,.12):vec3(1.,.22,.68);}
float dt=(k-o)+f-.86;if(fin<.5&&dt>0.&&dt<.42){float d=length(p-vec2(11.+cx*10.,y0+3.)),q=dt*17.;if(abs(d-q)<1.3&&h21(p)>.35)c=mix(vec3(1.,.95,.6),vec3(1.,.3,.1),dt*2.4);}}
if(fin<.5&&f>.42&&f<.86){float by=mix(10.,cibleY(k),(f-.42)/.44);if(p.x==sx&&abs(p.y-by)<2.5)c=vec3(1.,1.,.55);}
int j=9-int(p.y),i=int(p.x-sx)+4;if(j>=0&&j<8&&bit(V0[j],i-1,8))c=j<4?vec3(.55,.95,1.):vec3(.92,.95,1.);if(p.y<2.&&p.y>=0.&&abs(p.x-sx)<=1.&&mod(floor(uT*14.)+p.y,2.)<1.)c=vec3(1.,.6,.1);
int ch=int(floor((p.x-2.)/4.)),cy=int(p.y)-41;float sc=floor((uT)/D)*10.;if(ch>=0&&ch<5&&cy>=0&&cy<5){int d=int(mod(floor(sc/pow(10.,4.-float(ch))),10.));if(((C3[d]>>(cy*3+2-(int(p.x)-2-ch*4)))&1)==1&&(int(p.x)-2-ch*4)<3)c=vec3(1.);}
for(int q=0;q<3;q++){vec2 h=p-vec2(55.-6.*float(q),43.);h.x=abs(h.x);if(h.x+max(0.,-h.y)<=2.&&h.y<=1.&&!(h.y==1.&&h.x==0.))c=vec3(1.,.15,.3);}
return c;}
void main(){vec2 q=v*2.-1.;q*=1.+.035*dot(q.yx,q.yx);vec2 u=q*.5+.5;vec3 c=u.x<0.||u.x>1.||u.y<0.||u.y>1.?vec3(0.):jeu(u);vec2 g=abs(fract(u*vec2(60.,47.))-.5);c*=1.-.28*smoothstep(.36,.5,max(g.x,g.y));c*=.94+.06*sin(u.y*9.-uT*3.);c*=1.-.4*pow(max(abs(q.x),abs(q.y)),7.);c+=vec3(.05,.06,.1)*smoothstep(.12,.0,abs(v.x-.16-v.y*.22)-.04)*v.y;gl_FragColor=vec4(c*1.35,1.);}` });
}
/* Halos doux posés sur le sol : [x, z, rayon, couleur, force]. Un seul maillage, épouse le relief. */
export function halos(ile, L) {
  const P = [], C = [], D = [], I = [], NA = 20, NR = 6; for (const [x, z, r, c, f = 1] of L) { const b = P.length / 3, q = coul(c); for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const a = j / NA * 2 * PI, X = x + Math.cos(a) * r * i / NR, Z = z + Math.sin(a) * r * i / NR; P.push(X, ile.dedans(X, Z) > 0 ? ile.hauteur(X, Z) + .05 : ile.hauteur(X, Z) - .5, Z); C.push(q.r * f, q.g * f, q.b * f); D.push(ile.dedans(X, Z) > .01 ? i / NR : 1); if (i < NR && j < NA) { const k = b + i * (NA + 1) + j, m = k + NA + 1; I.push(k, k + 1, m, k + 1, m + 1, m); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(D, 1)); g.setIndex(I);
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'attribute vec3 color;attribute float aD;varying vec3 c;varying float d;void main(){c=color;d=aD;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 c;varying float d;void main(){float a=1.-d;gl_FragColor=vec4(c*a*a*.55,1.);}' })); o.name = 'halos'; o.renderOrder = 1; return o;
}
/* Faisceaux de projecteurs : [depuis, vers, rayon, couleur] */
export function faisceaux(L) {
  const P = [], C = [], D = [], N = []; for (const [a, b, r, c, f = 1] of L) { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length(), g = new THREE.CylinderGeometry(r, .06, l, 20, 1, true).toNonIndexed(), q = coul(c); g.translate(0, l / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d.clone().normalize())).translate(A.x, A.y, A.z); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) { C.push(q.r * f, q.g * f, q.b * f); D.push(g.attributes.uv.getY(i)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(D, 1)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec3 color;attribute float aD;varying vec3 c,n,e;varying float d;void main(){c=color;d=aD;n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);e=-q.xyz;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec3 c,n,e;varying float d;void main(){float k=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(c*k*k*(1.-d)*(1.-d)*.5,1.);}' })); o.name = 'faisceaux'; o.renderOrder = 3; return o;
}
/* Petit personnage de 1,1 de haut */
export function perso(k, x, y, z, ry, c = '#38b6ff', o = {}) {
  const { bas = '#2c2f5a', peau = '#e8b48c', cheveux = '#3b2430', bras = 0, casque = null } = o; k.dans(x, y, z, ry, o.s || 1, () => {
    for (const s of [-1, 1]) { k.boite('lisse', bas, .12, .38, .14, s * .08, .04, 0); k.boite('lisse', '#f3f3ff', .13, .08, .22, s * .08, 0, .03); k.cyl('lisse', c, .045, .055, .34, 7, s * .2, bras ? .62 : .4, bras ? .1 : 0, { rx: bras ? -.9 - bras : 0, rz: s * .16 }); }
    k.cyl('lisse', c, .13, .17, .38, 10, 0, .4, 0); k.boule('lisse', peau, .155, 0, .93, 0, { n: 12 }); for (const s of [-1, 1]) cube(k, 'lisse', '#241a33', .03, .05, .02, s * .055, .9, .148); if (casque) { k.dome('brillant', casque, .175, 0, .93, 0, { n: 12 }); k.boite('verre', '#9fe8ff', .22, .08, .06, 0, .9, .14); } else { k.dome('lisse', cheveux, .17, 0, .945, -.02, { n: 12 }); }
  });
}
