/* MATIÈRES DES OBJETS : celles du monde (socle/matieres.js) réglées pour être vues de près, plus le cuir, l'or poli, les gemmes et le miroir.
   Toutes sont colorées par sommet : la couleur vient du modèle, la matière ne donne que le grain et l'éclat.
   monter(kit) : le groupe du kit, chaque lot recevant la matière de son nom. piece(nom, geo) : un maillage sculpté. */
import { THREE, mat, matUnique, enrichir, FEUILLE } from '../socle/index.js';

const cache = {};
/* Garnitures fines (garnitures.js) : leurs maillages portent aPl, des coordonnées propres à la plume ou à la feuille. */
const APL = { teteV: 'attribute vec4 aPl;varying vec4 vPl;', sommet: 'vPl=aPl;', tete: 'varying vec4 vPl;' };
/* Plume : barbes fines obliques vers la pointe, regroupées en mèches qui se séparent près du bord, rachis clair et saillant ;
   la plume douce a des bords frangés et un duvet qui s'effiloche au pied, la plume d'or (orfèvrerie) garde un bord net. */
const plumeShader = metal => `{vec4 q=vPl;float ax=abs(q.y),px=length(fwidth(q.zw));
float s=q.z-abs(q.w)*1.25,S=s*15.,id=floor(S),fs=fract(S),sd=sign(q.y)+2.;
${metal ? '' : 'if(ax>.985-.035*vn3(vec3(s*240.,q.y*3.,0.)))discard;if(q.x<.2&&vn3(vec3(q.z*160.,q.w*160.,4.))>.22+3.6*q.x)discard;'}
if(q.x>.16&&h21(vec2(id,sd))>${metal ? '.8' : '.7'}&&fs<.05+.05*h21(vec2(id,sd+5.))&&ax>.45+.42*h21(vec2(id,sd+9.)))discard;
float b=.5+.5*sin(s*1600.);b=mix(.5,b,loinPx(px,255.));
float rw=.0058*(1.-.8*q.x)+px*.6,ra=1.-smoothstep(rw*.45,rw,abs(q.w)),sil=smoothstep(.14,.0,fs)+smoothstep(.9,1.,fs);
gH=.55*b+1.1*ra-.35*sil;
diffuseColor.rgb*=(.84+.24*b)*(1.-.14*sil);diffuseColor.rgb=mix(diffuseColor.rgb,min(diffuseColor.rgb*1.18+.07,vec3(1.)),ra*.85);}`;
/* Feuille : nervures palmées (lierre), nervures secondaires, réseau fin d'aréoles bombées, bord plus sombre. */
const FEUILLE_FINE = `{vec4 q=vPl;float r=length(q.xy),a=abs(atan(q.x,q.y)),px=length(fwidth(q.xy));
float dv=min(a,min(abs(a-1.05),abs(a-1.95)))*r,w=.013*(1.-.55*min(r,1.))+px*.7,vn=1.-smoothstep(w*.35,w,dv);
float sv=abs(fract(r*6.5-dv*7.)-.5),sec=(1.-smoothstep(.0,.05+px*7.,sv))*smoothstep(.28,.04,dv)*smoothstep(.12,.3,r)*.55;
vec3 vo=vor(q.xy*24.);float ar=smoothstep(.0,.12+px*24.,vo.y-vo.x);
gH=.4*ar-.7*vn-.3*sec;vec3 c=diffuseColor.rgb*(.84+.22*ar);
c=mix(c,c*vec3(1.22,1.28,.8)+vec3(.05,.06,.0),max(vn,sec)*.85);c=mix(c,c*vec3(.74,.66,.6),smoothstep(.8,.99,q.z));diffuseColor.rgb=c;}`;
const FABRIQUES = {
  // cuir patiné : grain fin, plis larges, un vernis léger qui accroche la lampe
  cuir: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .6, clearcoat: .22, clearcoatRoughness: .5 }), { cle: 'o-cuir',
    couleur: '{vec3 p=vLoc;float px=length(fwidth(p)),g=fb3(p*4.),f=vn3(p*70.)*loinPx(px,70.);gH=.35*g+.3*f;diffuseColor.rgb*=.93+.12*g-.05*f;}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.004,faceDirection);' }),
  or: () => matUnique('lisse', { metalness: 1, roughness: .24 }),          // or poli des bijoux
  orTerni: () => matUnique('metal', { roughness: .42 }),                   // or noirci, rayé (couronne maudite)
  acier: () => matUnique('metal', { roughness: .26 }),
  // gemme : facettes nettes, vernis, et un peu de sa propre couleur qui ressort de l'intérieur
  gemme: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .05, metalness: .15, clearcoat: 1, clearcoatRoughness: .03, flatShading: true }), { cle: 'o-gemme', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.38;' }),
  miroir: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 1, roughness: .03, clearcoat: 1 }),
  plume: () => matUnique('lisse', { roughness: .72 }),                  // plumes : mates, douces
  email: () => matUnique('lisse', { roughness: .18, metalness: .05 }),     // émail des blasons
  velours: () => matUnique('tissu', { roughness: 1 }),
  argent: () => matUnique('lisse', { metalness: 1, roughness: .2 }),       // argent poli
  bronze: () => matUnique('metal', { roughness: .36 }),                    // bronze, laiton, cuivre (la couleur fait la différence)
  papier: () => matUnique('platre', { roughness: .92 }),                   // parchemin, pages, papier
  // verre : verres de lunettes, loupes, fioles ; presque transparent, avec un reflet net
  verre: () => new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0, roughness: .03, clearcoat: 1, transparent: true, opacity: .32, depthWrite: false }),
  // --- garnitures fines (garnitures.js) ---
  // cuir fin (bottes) : grain serré de petits galets, pores, ciré : le vernis accroche la lampe, les creux du grain restent mats
  cuirFin: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, clearcoat: .4, clearcoatRoughness: .38 }), { cle: 'o-cuirFin',
    couleur: '{vec3 p=vLoc;float px=length(fwidth(p)),A=loinPx(px,80.),pe=smoothstep(.25,.75,vn3(p*80.))*A,po=vn3(p*170.)*loinPx(px,170.),g=fb3(p*3.5);gH=.4*pe+.18*po+.06*g;gR=.1*(1.-pe)*A-.03;diffuseColor.rgb*=.9+.12*g+.05*pe-.05*po;}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.0016,faceDirection);' }),
  plumeFine: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .6, sheen: .7, sheenRoughness: .4, sheenColor: new THREE.Color('#fff6e8'), side: THREE.DoubleSide }), { cle: 'o-plume', ...APL,
    couleur: plumeShader(false), normale: 'normal=bosse(-vViewPosition,normal,gH,.0016,faceDirection);' }),
  plumeOr: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 1, roughness: .3, side: THREE.DoubleSide }), { cle: 'o-plumeOr', ...APL,
    couleur: plumeShader(true), normale: 'normal=bosse(-vViewPosition,normal,gH,.0022,faceDirection);' }),
  // feuille cirée (lierre, laurier) : vernis léger, un peu de jour qui la traverse
  feuilleFine: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .46, clearcoat: .55, clearcoatRoughness: .32, side: THREE.DoubleSide }), { cle: 'o-feuille', ...APL,
    couleur: FEUILLE_FINE, normale: 'normal=bosse(-vViewPosition,normal,gH,.0014,faceDirection);', emission: FEUILLE.emission }),
  // pétale : fines stries qui rayonnent du cœur, translucide
  petale: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .55, sheen: .5, sheenRoughness: .5, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide }), { cle: 'o-petale', ...APL,
    couleur: '{vec4 q=vPl;float px=length(fwidth(q.xy)),st=.5+.5*sin(q.w*70.+3.*vn3(vec3(q.xy*9.,1.)));st=mix(.5,st,loinPx(px*8.,8.));gH=.4*st;diffuseColor.rgb*=.92+.1*st;diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.,.96,.82),diffuseColor.rgb,smoothstep(.0,.35,q.z));}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.0008,faceDirection);', emission: FEUILLE.emission }),
  // drap : toile tissée (fils dessus-dessous), un duvet qui accroche la lumière rasante
  drap: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .88, sheen: .55, sheenRoughness: .55, sheenColor: new THREE.Color('#ffffff') }), { cle: 'o-drap',
    couleur: '{vec3 p=vLoc,n=normalize(vLocN);float px=length(fwidth(p)),A=loinPx(px,190.);vec2 q=plan(p,n)*190.,c=floor(q),f=fract(q);float th=mod(c.x+c.y,2.)>.5?sin(f.x*3.1416):sin(f.y*3.1416);float fz=vn3(p*70.);gH=.7*th*A+.3*fz;diffuseColor.rgb*=(.86+.18*th*A)*(.9+.16*fb3(p*8.));}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.0012,faceDirection);' }),
  // velours : poil ras, sombre de face, lumineux sur les bords (sa propre couleur qui s'éclaire)
  veloursFin: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 1 }), { cle: 'o-velours',
    couleur: '{vec3 p=vLoc;float px=length(fwidth(p)),g=vn3(p*260.)*loinPx(px,260.),m=fb3(p*6.);gH=.4*g+.5*m;diffuseColor.rgb*=.7+.1*g+.22*m;}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.0012,faceDirection);',
    emission: '{vec3 V=normalize(vViewPosition);float fr=pow(1.-abs(dot(normal,V)),2.2);totalEmissiveRadiance+=diffuseColor.rgb*fr*1.1;}' }),
  // fourrure : touffes et poils fins, plus sombre au creux des mèches, la lumière rasante l'éclaire
  fourrure: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 1, sheen: .8, sheenRoughness: .6, sheenColor: new THREE.Color('#ffffff') }), { cle: 'o-fourrure',
    couleur: '{vec3 p=vLoc;float px=length(fwidth(p)),A=loinPx(px,240.),m=fb3(p*16.),t=vn3(p*70.+m*3.),s=vn3(p*240.)*A;gH=.7*m+.45*t+.45*s;diffuseColor.rgb*=.6+.32*m+.12*t+.16*s;}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.003,faceDirection);',
    emission: '{vec3 V=normalize(vViewPosition);float fr=pow(1.-abs(dot(normal,V)),2.);totalEmissiveRadiance+=diffuseColor.rgb*fr*.55;}' }),
  // spectre : chair de fantôme, presque invisible de face, son contour luit
  spectre: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .3, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }), { cle: 'o-spectre',
    couleur: '{vec3 p=vLoc;diffuseColor.rgb*=.85+.3*fb3(p*9.+uT*.2);}',
    emission: '{vec3 V=normalize(vViewPosition);float fr=pow(1.-abs(dot(normal,V)),1.8);diffuseColor.rgb*=.25;totalEmissiveRadiance+=diffuseColor.rgb*4.*(.06+fr*1.5);}' }),
  // acier fin : brossé dans la hauteur, très légèrement martelé, un vernis qui fait briller les arêtes
  acierFin: () => enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .9, roughness: .34, clearcoat: .25, clearcoatRoughness: .25 }), { cle: 'o-acier',
    couleur: '{vec3 p=vLoc;float px=length(fwidth(p)),br=vn3(vec3(p.x*700.,p.y*4.,p.z*700.))*loinPx(px,700.),ha=fb3(p*20.);gH=.3*br+.55*ha;gR=.14*br-.05+.07*ha;diffuseColor.rgb*=.88+.16*ha;}',
    normale: 'normal=bosse(-vViewPosition,normal,gH,.0014,faceDirection);' }),
};
// Toute autre matière du socle marche aussi par son nom : tissu, bois, os, cristal, pierre, marbre, metal, lisse, ecorce, galet, lumineux…
export const matiere = nom => cache[nom] ||= (FABRIQUES[nom] ? FABRIQUES[nom]() : mat(nom));

export function monter(k) {
  const g = k.groupe();
  for (const o of g.children) { o.material = matiere(o.name); o.castShadow = o.name !== 'lumineux'; o.receiveShadow = o.name !== 'lumineux'; }
  return g;
}
export function piece(nom, geo) { const o = new THREE.Mesh(geo, matiere(nom)); o.name = nom; o.castShadow = o.receiveShadow = true; return o; }
