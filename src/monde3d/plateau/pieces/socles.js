/* CASES DU JEU (rayon 0,85, dessus à 0,16) et CRISTAL DE SAUVEGARDE. Les gravures lumineuses sont dessinées dans la carte graphique. */
import { memoire } from '../../socle/memoire.js';
import { THREE, U, Kit, hasard, coul, BRUIT, mat } from '../../socle/index.js';
import { V3, cercle, adoucir, bloc, dalle, couronne, corne, mousse, herbe, gemme, matGemme, finir, etoile, toile, rayon, scintilles, pavage, caillou } from './formes.js';
export const HAUT = .16;
const DEBUT = `uniform float uT,uA;uniform vec3 c,c2;varying vec2 v;${BRUIT}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
mat2 tourne(float a){float s=sin(a),k=cos(a);return mat2(k,s,-s,k);}
float px,g=0.,h=0.,s=0.;                                       // g trait, h halo, s sillon sombre
void T(float d,float w,float i){g=max(g,smoothstep(w+px,w-px,d)*i);h+=exp(-max(d-w,0.)*34.)*i*.3;s=max(s,smoothstep(w+.016+px,w+.004,d));}
vec2 secteur(vec2 p,float n,out float id){float a=atan(p.y,p.x),t=6.28318/n;id=floor(a/t+.5);a-=id*t;id=mod(id,n);return length(p)*vec2(cos(a),sin(a));}
float rune(vec2 q,float k){float a=h21(vec2(k,1.7)),b=h21(vec2(k,5.3)),e=h21(vec2(k,9.1));float d=seg(q,vec2(0.,-1.),vec2(0.,1.));d=min(d,seg(q,vec2(0.,a>.5?1.:.3),vec2(.62,a>.5?.45:.9)));d=min(d,seg(q,vec2(0.,b>.5?.1:-.3),vec2(b>.3?.62:-.62,b>.6?-.5:.1)));if(e>.45)d=min(d,seg(q,vec2(-.6,e>.7?-.9:.6),vec2(0.,e>.7?-.35:.1)));return d;}
void runes(vec2 p,float r,float n,float t,float i){float k;vec2 q=secteur(p,n,k);q=vec2(q.y,q.x-r)/t;T(rune(q,k+n)*t,.0075,i*(.5+.6*pow(.5+.5*sin(uT*1.3-k*1.7),2.)));}
float etoileD(vec2 p,float n,float R,float r){float k;vec2 q=secteur(p,n,k);q.y=abs(q.y);vec2 A=vec2(R,0.),B=r*vec2(cos(3.14159/n),sin(3.14159/n)),e=B-A,w=q-A;float t=length(w-e*clamp(dot(w,e)/dot(e,e),0.,1.));return t*sign(e.x*w.y-e.y*w.x)*-1.;}
`, FIN = `g*=uA;h*=uA;vec3 k=mix(c,c2,m);vec3 o=k*g*1.75+k*h*.4+vec3(1.)*g*g*.14;float al=max(clamp(s*.72,0.,.72),clamp(g,0.,1.)*.85);o=max(o,0.);gl_FragColor=vec4(o,al*bord);`;
const DESSINS = {
  normale: `T(abs(r-.545),.011,.75);T(abs(r-.36),.007,.5);runes(p,.452,12.,.05,.75);s=max(s,smoothstep(.585,.575,r)*.5);{float d=etoileD(p,8.,.25,.105);T(abs(d),.008,.85);}T(r-.05,0.,.8);{float k;vec2 q=secteur(p*tourne(.7854),4.,k);T(max(abs(q.y),max(.55-q.x,q.x-.64)),.012,.9);}`,
  depart: `{float d=etoileD(p,4.,.42,.055);T(d,0.,1.);float e=etoileD(p*tourne(.7854),4.,.27,.05);T(e,0.,.75);}T(abs(r-.455),.017,1.);T(abs(r-.6),.009,.7);{float k;vec2 q=secteur(p,8.,k);float f=.485+.09*fract(uT*.5);T(abs(q.x+abs(q.y)*.8-f-.03)+max(0.,abs(q.y)-.06)*3.,.012,1.-abs(fract(uT*.5)*2.-1.)*.75);}h+=.7*exp(-r*r*14.)*(.8+.2*sin(uT*2.));s=max(s,smoothstep(.45,.44,r)*.95);`,
  arrivee: `{float a=atan(p.y,p.x)+uT*.12,l=step(.555,r),e=step(0.,sin(a*12.+l*3.14159));float z=smoothstep(.49-px,.49+px,r)*smoothstep(.62+px,.62-px,r);g=max(g,z*e*.62);s=max(s,z*(1.-e));}T(abs(r-.475),.009,1.);T(abs(r-.635),.009,1.);{float d=etoileD(p*tourne(1.5708),5.,.37,.165);T(d,0.,.62+.12*sin(uT*2.-r*14.));T(abs(d-.032),.008,.9);}m=smoothstep(.0,.4,r)*.6;`,
  evenement: `{float a=atan(p.y,p.x),l=log(max(r,.01));float b=fb3(vec3(p*9.,uT*.1));float sp=.5+.5*sin(a*2.+l*5.5+uT*1.1+b*2.);float z=smoothstep(.3,.27,r);g=max(g,z*(pow(sp,2.5)*.75*smoothstep(.0,.12,r)+exp(-r*r*160.)*1.2+step(.93,h21(floor(p*70.)))*.8));s=max(s,z);m=smoothstep(.02,.24,r);}T(abs(r-.305),.011,1.);T(abs(r-.63),.011,.9);{float k;vec2 q=secteur(p*tourne(.5236),6.,k);T(max(abs(q.y),max(.31-q.x,q.x-.63)),.007,.7);}
{float k;vec2 q=secteur(p*tourne(1.5708),6.,k);q=vec2(-q.y,q.x-.468);q*=tourne(-(k*1.0472)+0.);q*=1.;float d=9.;q/=.105;
if(k<.5){d=min(abs(length(q-vec2(0.,.42))-.42)+step(q.y,.35)*step(q.x,.05)*9.,seg(q,vec2(.36,.18),vec2(0.,-.22)));d=min(d,length(q-vec2(0.,-.75))-.05);}
else if(k<1.5){d=min(seg(q,vec2(.3,.9),vec2(-.3,.05)),min(seg(q,vec2(-.3,.05),vec2(.3,.05)),seg(q,vec2(.3,.05),vec2(-.25,-.9))));}
else if(k<2.5){d=min(abs(length(q)-.45),abs(length(q*tourne(.4)*vec2(1.,3.2))-.98)*.45);}
else if(k<3.5){d=abs(max(abs(q.x)-.75,abs(q.y)-.5));d=min(d,max(abs(q.y-.1),abs(q.x)-.75));d=min(d,length(q)-.12);}
else if(k<4.5){d=length(q-vec2(-.4,-.4))-.3;d=min(d,min(seg(q,vec2(-.1,-.1),vec2(.75,.75)),min(seg(q,vec2(-.35,.05),vec2(.25,.75)),seg(q,vec2(.05,-.4),vec2(.75,.2)))));}
else{d=abs(max(length(q-vec2(0.,-.65))-1.05,length(q-vec2(0.,.65))-1.05));d=min(d,length(q)-.2);}
T(d*.105,.0095,.75+.35*sin(uT*1.6+k*2.));}`,
  piege: `{vec2 w=p*5.2+vec2(fb3(vec3(p*6.,1.)),fb3(vec3(p*6.,7.)))*1.1;vec3 e=vor(w);float d=(e.y-e.x)*.16;float z=smoothstep(.27,.33,r)*smoothstep(.72,.6,r)*step(.3,vn3(vec3(p*5.,3.))+.18);if(z>0.)T(d,.006,z*(.75+.35*sin(uT*2.2+r*18.)));}
s=max(s,smoothstep(.3,.29,r));T(abs(r-.31),.012,1.);{vec2 q=p*1.05;q.y=q.y;float d=length(q-vec2(0.,.045))-.165;d=min(d,max(abs(q.x)-.085,abs(q.y+.135)-.065));float o=min(length((vec2(abs(q.x),q.y)-vec2(.068,.02))*vec2(1.,.92))-.047,max(abs(q.x)*1.6+q.y*.7+.045,-.105-q.y));d=max(d,-o);d=max(d,-max(min(abs(q.x),abs(abs(q.x)-.045))-.007,q.y+.13));T(d,0.,.92+.15*sin(uT*2.2));}{float k;vec2 q=secteur(p*tourne(uT*-.15),3.,k);}m=smoothstep(.3,.7,r);`,
  coffre: `T(abs(r-.62),.011,.9);T(abs(r-.43),.008,.8);{float k;vec2 q=secteur(p,16.,k);T(max(abs(q.y)-.022,abs(q.x-.52)-.03),0.,.55+.3*sin(uT*2.+k*.785));}{float d=etoileD(p,8.,.33,.13);T(abs(d),.009,.9);T(etoileD(p,4.,.2,.05),0.,.7);}{float k;vec2 q=secteur(p,24.,k);T(length(q-vec2(.665,0.)),.009,.5+.5*sin(uT*2.5-k*.785));}`,
  sauvegarde: `{vec2 q=p*tourne(.2+uT*.05);float z=smoothstep(.6,.57,r);vec2 f=abs(fract(q*4.)-.5);float d=(.5-max(f.x,f.y))/4.;if(z>0.)T(d,.004,z*.42*(.6+.6*vn3(vec3(q*5.,uT*.5))));float k;vec2 o=secteur(p*tourne(-uT*.12),6.,k);T(seg(o,vec2(.0,0.),vec2(.56,0.)),.006,.75);vec2 o2=secteur(p*tourne(-uT*.12+.5236),6.,k);T(seg(o,vec2(.56,0.),.56*vec2(cos(2.0944),sin(2.0944))),.005,.55);}h+=.9*exp(-r*r*12.)*(.85+.15*sin(uT*2.));T(abs(r-.57),.014,1.);T(abs(r-.3-.012*sin(uT)),.008,.9);s=max(s,smoothstep(.6,.58,r)*.9);m=smoothstep(.0,.6,r)*.5;`,
  arche: `{float a=atan(p.y,p.x);if(p.y>-.02){vec2 q=p*tourne(uT*.05);runes(q,1.,34.,.055,1.);T(abs(r-.905),.006,.6);T(abs(r-1.095),.006,.6);}}`,
};
export function gravure(type, couleur, couleur2 = couleur, taille = .72, u = { value: 1 }, etendue = 1) { // taille réelle du demi-côté ; etendue : demi-côté dans le dessin
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uT: U.t, uA: u, c: { value: coul(couleur) }, c2: { value: coul(couleur2) } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `${DEBUT}void main(){vec2 p=(v*2.-1.)*${etendue.toFixed(3)};float r=length(p),m=0.,bord=1.;px=length(fwidth(p))*.6;${DESSINS[type]}${FIN}}` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(taille * 2, taille * 2), m); o.renderOrder = 2; o.userData.cote = taille; return o;
}
/* pierre : trois teintes ; lueur : couleur des gravures ; c2 : seconde lueur */
export const TYPES = {
  normale: { pierre: ['#c6ae8a', '#b89f7b', '#d0ba98'], coeur: '#9b8464', lueur: '#4cc4ff' },
  depart: { pierre: ['#aeb4c4', '#9aa2b8', '#bcc2d0'], coeur: '#4a5a86', lueur: '#38b0ff', c2: '#38b0ff' },
  arrivee: { pierre: ['#e0cfa8', '#d2bd90', '#e8dab8'], coeur: '#7a5a3c', lueur: '#ffb52a', c2: '#ffd98a' },
  evenement: { pierre: ['#a893bd', '#9681b0', '#b7a4c9'], coeur: '#4a3a72', lueur: '#ffe2ff', c2: '#b45cff' },
  piege: { pierre: ['#5a4c55', '#4b3f4a', '#665560'], coeur: '#372c38', lueur: '#ff4a26', c2: '#ff7a1e' },
  coffre: { pierre: ['#3f5490', '#354880', '#4a609c'], coeur: '#2b3b70', lueur: '#ffd05a', c2: '#ffd05a' },
};
const faits = memoire({});
function corps(type, couleur) { // maçonnerie commune, mise en mémoire : les cases identiques partagent leur géométrie
  return (faits[type + couleur] ||= (() => {
    const T = TYPES[type], k = new Kit(type.length * 7 + 1), r = k.r; k.varie = .07; const p = T.pierre, or = '#ffc85a';
    k.cyl('platre', '#5a4c48', .8, .84, .1, 40); couronne(k, 'platre', 0, .655, .85, type === 'arrivee' ? 20 : 18, 0, HAUT, { b: .024, inegal: .14, ecart: .005, joint: .022, teintes: p });
    couronne(k, 'platre', 0, .435, .655, 13, .08, HAUT - .004, { b: .012, dec: .3, inegal: .2, ecart: .002, joint: .014, teintes: [p[1], p[0], p[2]] }); for (const q of pavage(9, cercle(.435, 24), type === 'evenement' || type === 'depart' ? 1 : 9, .014, 3)) dalle(k, 'platre', T.coeur, q, .08, HAUT - .004, .008);
    for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + r(-.09, .09), d = r(.85, .94), s = r(.045, .1); if (r() < .72) caillou(k, r.de([p[0], '#a08a70', '#8f8078']), s, Math.cos(a) * d, s * .3, Math.sin(a) * d, i); if (type !== 'piege' && r() < .72) herbe(k, r.de(['#86a63c', '#6d9636', '#9fb048']), r(.12, .2), Math.cos(a) * d * 1.02, 0, Math.sin(a) * d * 1.02, 5); }
    const quatre = f => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; k.pousse(Math.cos(a) * .755, HAUT, Math.sin(a) * .755, -a); f(i); k.tire(); } };
    k.eclat = 1.5;
    if (type === 'normale') { quatre(() => { k.boite('platre', p[2], .13, .05, .15, 0, -.012, 0); k.boite('lumineux', couleur, .06, .02, .08, 0, .034, 0); }); for (let i = 0; i < 5; i++) { const a = r(0, 6.28); mousse(k, '#7a9a38', .07, Math.cos(a) * .8, HAUT - .015, Math.sin(a) * .8, i, { sy: .03 }); } }
    if (type === 'depart') quatre(() => { k.boite('platre', p[0], .17, .16, .19, 0, -.02, 0); k.boite('platre', p[2], .2, .05, .22, 0, .13, 0); k.boite('lumineux', couleur, .175, .085, .08, 0, .025, 0); k.boite('lumineux', couleur, .07, .09, .195, 0, .02, 0); gemme(k, couleur, .06, .24, 0, .27, 0, { double: true }); });
    if (type === 'arrivee') { k.tore('metal', or, .845, .022, 0, HAUT - .035, 0, { rx: Math.PI / 2, n: 56 }); quatre(() => { k.cyl('platre', p[2], .075, .095, .1, 12); k.cyl('metal', or, .018, .022, .98, 8, 0, .08, 0); k.boule('metal', or, .042, 0, 1.08, 0, { n: 12 }); k.tore('metal', or, .05, .014, 0, .11, 0, { rx: Math.PI / 2 }); }); }
    if (type === 'evenement') { k.tore('metal', '#d9a0ff', .845, .014, 0, HAUT - .035, 0, { rx: Math.PI / 2, n: 56 }); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; k.pousse(Math.cos(a) * .755, HAUT, Math.sin(a) * .755, -a); k.boite('platre', p[1], .12, .05, .13, 0, -.012, 0); gemme(k, i % 2 ? '#ff7ad0' : '#a35cff', .036, .15, 0, .02, 0); k.tire(); } }
    if (type === 'piege') { for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + .28, h = i % 2 ? .34 : .46, x = Math.cos(a), z = Math.sin(a); corne(k, 'metal', '#6d5a6c', [[x * .78, .1, z * .78], [x * .88, HAUT + h * .42, z * .88], [x * .8, HAUT + h * .82, z * .8], [x * .68, HAUT + h, z * .68]], .062, .004, 9, 7); caillou(k, p[2], .08, x * .82, HAUT, z * .82, i); } }
    if (type === 'coffre') { k.tore('metal', or, .845, .022, 0, HAUT - .035, 0, { rx: Math.PI / 2, n: 56 }); k.tore('metal', or, .655, .009, 0, HAUT - .002, 0, { rx: Math.PI / 2, n: 56 }); quatre(() => { k.boite('metal', or, .17, .07, .24, 0, -.02, 0); k.boite('lisse', '#24356e', .11, .03, .17, 0, .035, 0); k.pousse(0, .066, 0, 0, 1, -Math.PI / 2, 0); k.plaque('metal', or, etoile(.055, .024, 4), .012); k.tire(); }); }
    return finir(k);
  })()).clone();
}
const icone = (t, c) => { const k = new Kit(2); k.eclat = 1.7; if (t === 0) { corne(k, 'lumineux', c, [[-.075, .1, 0], [-.05, .17, 0], [.02, .19, 0], [.08, .13, 0], [.05, .05, 0], [0, 0, 0], [0, -.06, 0]], .026, .024, 22, 8, { bouts: true }); k.boule('lumineux', c, .032, 0, -.14, 0); } else if (t === 1) k.plaque('lumineux', c, [[.03, .19], [-.09, -.01], [-.01, -.01], [-.04, -.18], [.1, .05], [.02, .05], [.08, .19]], .045); else { k.boule('lisse', '#5fc3ff', .085, 0, 0, 0, { n: 16 }); k.eclat = 1.2; k.tore('lumineux', c, .145, .011, 0, 0, 0, { rx: 1.25, rz: .3 }); } return finir(k, { ombre: false }); };
export function socle(type = 'normale', couleur) {
  const T = TYPES[type] || TYPES.normale, c = couleur || T.lueur, G = new THREE.Group(), F = []; if (!TYPES[type]) type = 'normale'; G.add(corps(type, c)); G.userData.dessus = HAUT;
  const g = gravure(type, c, T.c2 || c); g.rotation.x = -Math.PI / 2; g.position.y = HAUT + .004; G.add(g);
  const lueur = (r, h, f, k = c, o) => { const m = rayon(r, h, k, { force: f, ...o }); m.position.y = HAUT; G.add(m); return m; }, etincelles = (n, r0, r1, o) => { const r = hasard(n); const p = scintilles(Array.from({ length: n }, () => { const a = r(0, 6.283), d = r(r0, r1); return [Math.cos(a) * d, HAUT + r(0, .1), Math.sin(a) * d]; }), { couleur: c, ...o }); G.add(p); return p; };
  if (type === 'depart') { lueur(.46, 1.4, .5); etincelles(16, .2, .5, { monte: 1.5, taille: .11 }); }
  if (type === 'arrivee') { lueur(.63, 2.1, .3); etincelles(22, .1, .75, { monte: 2.1, taille: .13 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, x = Math.cos(a) * .755, z = Math.sin(a) * .755, s = x > 0 ? 1 : -1, f = toile(6, 4, (u, w) => (u + w) % 2 ? '#fff8e8' : '#2b2433', (u, w, t, o) => { const q = Math.sin(t * 4.2 - u * 5 + i) * .05 * u; o.set(x + s * (.02 + u * .34 * (1 - .03 * u)), HAUT + 1.0 - w * .26 * (1 - .12 * u) - .03 * u * u, z + q); }); G.add(f.mesh); F.push(f.maj); } }
  if (type === 'evenement') { lueur(.3, .9, .7, T.c2); etincelles(16, .1, .7, { monte: 1.2, taille: .11, couleur: '#e6a8ff' }); const o = [0, 1, 2].map(i => { const m = icone(i, ['#ffd24a', '#7fe6ff', '#ff9ae0'][i]); G.add(m); return m; }); F.push(t => o.forEach((m, i) => { const a = t * .45 + i * 2.0944; m.position.set(Math.cos(a) * .8, .66 + .07 * Math.sin(t * 1.7 + i * 2), Math.sin(a) * .8); m.rotation.y = Math.sin(t * .8 + i) * .5; })); }
  if (type === 'piege') { lueur(.62, .55, .8); etincelles(18, .3, .8, { monte: .9, taille: .09, couleur: '#ff8a3a' }); }
  if (type === 'coffre') { lueur(.64, .5, .45); etincelles(12, .5, .8, { monte: 1, taille: .1 }); }
  return { groupe: G, maj(t) { for (const f of F) f(t); } };
}
/* Point de sauvegarde. groupe.userData.allume = true / false : passage progressif. */
export function cristalSauvegarde(allume = true, couleur = null) { // couleur : celle de l'équipe qui a posé le cristal
  const B = c => couleur ? '#' + new THREE.Color(c).lerp(new THREE.Color(couleur), .88).getHexString() : c;
  const G = new THREE.Group(), u = { value: allume ? 1 : .0 }, uG = { value: 1 }, k = new Kit(12), r = k.r, S = ['#8a8794', '#7b7887', '#9895a2'], bleu = B('#46b8ff'); k.varie = .06; G.userData.allume = allume;
  k.cyl('platre', '#4d4a5c', .83, .87, .08, 40); k.cyl('platre', '#2c3152', .62, .62, .1, 40);
  for (let q = 0; q < 4; q++) couronneArc(k, S, q); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + r(-.09, .09), d = r(.88, .97), s = r(.045, .1); caillou(k, r.de(['#8f8078', S[1]]), s, Math.cos(a) * d, s * .3, Math.sin(a) * d, i); if (r() < .7) herbe(k, r.de(['#86a63c', '#6d9636']), r(.12, .2), Math.cos(a) * d * 1.02, 0, Math.sin(a) * d * 1.02, 5); }
  const L = new Kit(3); L.varie = 0; L.eclat = 1.55;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, x = Math.cos(a) * .755, z = Math.sin(a) * .755; for (const q of [k, L]) q.pousse(x, 0, z, -a); k.boite('platre', S[1], .3, .24, .3); k.boite('platre', S[2], .24, .38, .24, 0, .2, 0); k.boite('metal', '#ffc85a', .265, .035, .265, 0, .25, 0); k.boite('platre', S[0], .29, .07, .29, 0, .56, 0); k.boite('metal', '#ffc85a', .2, .03, .2, 0, .625, 0); for (const s of [-1, 1]) { L.boite('lumineux', bleu, .06, .2, .012, 0, .32, s * .121); L.boite('lumineux', bleu, .012, .2, .06, s * .121, .32, 0); } gemme(L, bleu, .068, .26, 0, .77, 0, { double: true }); for (const q of [k, L]) q.tire(); }
  G.add(finir(k)); const gl = matGemme(u), lum = mat('lumineux').clone(), a = finir(L, { matieres: { gemme: gl, lumineux: lum } }); G.add(a);
  const s = gravure('sauvegarde', B('#35a8ff'), B('#8fe4ff'), .62, u, .62); s.rotation.x = -Math.PI / 2; s.position.y = .106; G.add(s);
  const C = new Kit(5); C.varie = .02; gemme(C, B('#1c86ff'), .27, 1.0, 0, 0, 0, { double: true }); const c = finir(C, { matieres: { gemme: gl } }); G.add(c); // grand cristal
  const E = new Kit(6); for (let i = 0; i < 5; i++) { const b = i * 1.2566; gemme(E, i % 2 ? B('#5cc4ff') : B('#8fdcff'), .05, .2, Math.cos(b) * .44, .1 * Math.sin(i * 2.3), Math.sin(b) * .44, { double: true, rz: -Math.cos(b) * .3, rx: Math.sin(b) * .3 }); } const e = finir(E, { matieres: { gemme: gl } }); G.add(e);
  const v = rayon(.55, 2.3, B('#3aa6ff'), { force: .5, evase: .82 }, u); v.position.y = .1; G.add(v); const w = rayon(.2, 1.1, B('#9fe6ff'), { force: .6, evase: .4 }, u); w.position.y = .1; G.add(w);
  const p = scintilles(Array.from({ length: 46 }, () => { const b = r(0, 6.283), d = r(.15, .62); return [Math.cos(b) * d, .15 + r(0, .5), Math.sin(b) * d]; }), { couleur: B('#7fd8ff'), taille: .15, monte: 1.9 }, u); G.add(p);
  let f = allume ? 1 : 0; const maj = (t, dt = 0) => { f += ((G.userData.allume ? 1 : 0) - f) * Math.min(1, dt * 3); u.value = .05 + .95 * f; lum.color.setScalar(.12 + .88 * f); c.position.y = .62 + f * (.28 + .05 * Math.sin(t * 1.4)); c.rotation.y = t * .35 * (.15 + .85 * f); e.position.y = c.position.y + .3; e.rotation.y = -t * .6; e.scale.setScalar(.55 + .45 * f); v.visible = w.visible = p.visible = f > .02; }; maj(0); return { groupe: G, maj };
}
function couronneArc(k, S, q) { const a0 = q * Math.PI / 2 + Math.PI / 4 + .2, l = Math.PI / 2 - .4; for (let i = 0; i < 4; i++) { const a = a0 + l * i / 4 + .012, b = a0 + l * (i + 1) / 4 - .012, P = [...[a, (a + b) / 2, b].map(t => [Math.cos(t) * .86, Math.sin(t) * .86]), ...[b, (a + b) / 2, a].map(t => [Math.cos(t) * .62, Math.sin(t) * .62])]; dalle(k, 'platre', S[(i + q) % 3], P, 0, .21 + k.r(-.006, .006), .028); } }
