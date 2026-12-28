/* Matières. Toutes sont PBR, colorées par sommet, avec un relief calculé dans la carte graphique (aucune image).
   Les motifs suivent la position LOCALE : une île peut donc flotter sans que la pierre glisse.
   Le détail fin s'efface tout seul avec la distance (px = taille d'un pixel sur la matière) : rien ne scintille de loin.
   En plus des matières du contrat : ecorce mousse brique ardoise marbre galet. */
import { memoire } from './memoire.js';
import { THREE, U, MODE } from './outils.js';
export const BRUIT = /* glsl */`
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb3(vec3 p){return .53*vn3(p)+.27*vn3(p*2.1+5.)+.13*vn3(p*4.3+11.)+.07*vn3(p*8.7+3.);}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h22(i+g)*.8+.1;float d=length(g+o-f);if(d<a){b=a;a=d;id=h21(i+g+7.);}else if(d<b)b=d;}return vec3(a,b,id);}
vec2 plan(vec3 p,vec3 n){vec3 a=abs(n);return a.y>a.x&&a.y>a.z?p.xz:a.x>a.z?p.zy:p.xy;}
`;
/* Outils réservés aux pixels (ils se servent des dérivées). loinPx(px,f) : 1 de près, 0 quand un motif de fréquence f devient plus petit qu'un pixel.
   cote : coordonnée le long d'un mur, quel que soit son angle ; autour d'une tour ou d'un cône, un nombre entier de motifs (f par unité) fait le tour. */
const PIXEL = /* glsl */`
float loinPx(float px,float f){return 1.-smoothstep(.22,.8,px*f);}
float coteMur(vec3 p,vec3 n,float f){vec2 h=n.xz/max(length(n.xz),1e-4),t=vec2(h.y,-h.x),X=dFdx(p.xz),Y=dFdy(p.xz),A=dFdx(h),B=dFdy(h);float a=atan(h.x,h.y),k=length(vec2(dot(A,t),dot(B,t)))/max(length(vec2(dot(X,t),dot(Y,t))),1e-6);return k>.06?a*exp2(floor(log2(6.2832*f/k)+.5))/(6.2832*f):dot(p.xz,t);}
vec2 planMur(vec3 p,vec3 n,float f){return abs(n.y)>.8?p.xz:vec2(coteMur(p,n,f),p.y);}
float grainFin(vec3 p){vec3 q=vec3(.8*p.x+.6*p.z,p.y*.8+.6*(.8*p.z-.6*p.x),.8*(.8*p.z-.6*p.x)-.6*p.y);return .5*vn3(p)+.5*vn3(q*1.37+9.);}
vec3 bosse(vec3 pos,vec3 nn,float hh,float f,float fd){vec3 a=dFdx(pos),b=dFdy(pos);f*=1.-.8*smoothstep(.02,.1,max(length(a),length(b)));vec3 r1=cross(b,nn),r2=cross(nn,a);float d=dot(a,r1)*fd,m=abs(d);vec3 g=sign(d)*(dFdx(hh)*r1+dFdy(hh)*r2)*f;float t=length(g);if(t>.9*m)g*=.9*m/max(t,1e-20);vec3 o=m*nn-g;float l=dot(o,o);return l>1e-24&&l<1e24?o*inversesqrt(l):nn;}
`;
/* Le même fb3, écrit en vraie boucle pour les matières (enrichir). Le nombre de tours arrive par une variable (uQ vaut toujours 4) : sinon le
   traducteur de Windows recopie quatre fois le bruit à chaque appel, et préparer le sol d'une île demande 4 secondes au lieu de 2. */
const BRUIT_B = BRUIT.replace(/float fb3\(vec3 p\)\{.*?\}\n/, 'uniform int uQ;const vec4 FA=vec4(1.,2.1,4.3,8.7),FB=vec4(0.,5.,11.,3.),FK=vec4(.53,.27,.13,.07);float fb3(vec3 p){float s=0.;for(int i=0;i<uQ;i++)s+=FK[i]*vn3(p*FA[i]+FB[i]);return s;}\n'), TOURS = { value: 4 };
/* Mode allégé : mêmes motifs, avec deux fois moins de calculs de bruit par pixel. */
const BRUIT_A = BRUIT.replace(/float fb3\(vec3 p\)\{.*?\}\n/, 'float fb3(vec3 p){return .66*vn3(p)+.34*vn3(p*2.3+5.);}\n'), PIXEL_A = PIXEL.replace(/float grainFin\(vec3 p\)\{.*?\}\n/, 'float grainFin(vec3 p){return vn3(p);}\n');
// Chaque motif écrit : h (relief), k (multiplie la couleur), t (teinte), r (ajoute à la rugosité). p = position locale, n = normale locale, px = taille d'un pixel.
const MOTIFS = {
  lisse: `k=.95+.09*vn3(p*2.6);r=.12*vn3(p*5.)-.05;`,
  platre: `float a=fb3(p*1.3),b=fb3(p*vec3(5.,8.,5.));h=.5*b+.14*vn3(p*34.)*loinPx(px,34.);k=.84+.18*a+.12*b;float fi=1.-smoothstep(.0,.03+px,abs(vn3(p*vec3(1.7,1.1,1.7)+b*1.5)-.5));fi*=smoothstep(.62,.78,vn3(p*.8+30.))*loinPx(px,14.);h-=.4*fi;k*=1.-.16*fi;t=mix(vec3(1.),vec3(1.03,.97,.88),smoothstep(.5,.75,a));`,
  pierre: `vec2 q=planMur(p,n,1.9)*vec2(1.9,3.1);float l=floor(q.y);q.x+=.5*mod(l,2.)+.35*h21(vec2(l,3.));vec2 c=floor(q),f=fract(q);float m=.34+.3*h21(c+5.),gx=min(f.x,1.-f.x),id=h21(c);if(h21(c+17.)>.62){gx=min(gx,abs(f.x-m));id=h21(c+vec2(step(m,f.x)*.5,9.));}
float g=fb3(p*8.),b=min(gx/1.9,min(f.y,1.-f.y)/3.1)+.022*(g-.5),A=loinPx(px,9.),j=mix(.85,smoothstep(.004,.026+px,b),A);h=j*(.55+.3*id)+.75*smoothstep(0.,.12,b)*A+.4*g+.12*grainFin(p*19.)*loinPx(px,19.);k=mix(.52,.8+.34*id,j)*(.84+.3*fb3(p*3.1))*(1.+.1*smoothstep(.05,.0,abs(b-.03))*A);t=mix(vec3(1.),mix(vec3(1.07,.99,.88),vec3(.92,.97,1.08),h21(vec2(id*91.,4.))),.55*j);r=-.08*j;`,
  brique: `vec2 q=planMur(p,n,3.6)*vec2(3.6,7.6);float l=floor(q.y);q.x+=.5*mod(l,2.);vec2 c=floor(q),f=fract(q);float A=loinPx(px,8.),id=h21(c),g=fb3(p*13.),b=min(min(f.x,1.-f.x)/3.6,min(f.y,1.-f.y)/7.6)+.008*(g-.5),j=mix(.8,smoothstep(.006,.016+px,b),A);h=.9*j+.35*g;k=mix(1.12,.74+.42*id,j)*(.86+.26*g);t=mix(vec3(1.02,1.1,1.16),mix(vec3(1.05,.95,.9),vec3(.9,1.,1.06),h21(c+3.)),j);`,
  roche: `float s=fb3(p*vec3(1.1,.55,1.1)),y=p.y*2.1+s*3.2,st=vn3(vec3(3.,y,7.)),c=pow(1.-abs(2.*vn3(p*vec3(2.6,1.1,2.6)+s*2.4)-1.),9.)*smoothstep(.5,.72,vn3(p*1.3+17.));float g=fb3(p*6.);h=1.35*s+.5*st-.5*c+.5*g+.14*grainFin(p*24.)*loinPx(px,24.);k=(.52+.6*s+.24*st+.2*g)*(1.-.22*c);t=mix(vec3(1.06,.99,.92),vec3(.95,.99,1.07),smoothstep(.35,.65,st));r=.05;`,
  galet: `float g=fb3(p*5.);h=.3*g;k=.78+.4*g;r=-.35;`,
  bois: `vec2 q=planMur(p,n,2.);float o=vn3(vec3(q*vec2(3.,.7),2.)),g=fb3(vec3(q.x*15.+o*2.5,q.y*1.2,n.x*3.)),l=vn3(vec3(q.x*46.+o*5.,q.y*2.2,5.))*loinPx(px,46.);h=.55*g+.25*l;k=.66+.5*g+.14*l;`,
  ecorce: `float bl=smoothstep(.32,.55,dot(diffuseColor.rgb,vec3(.333)));float w=vn3(p*2.3),g=fb3(p*vec3(8.,1.5,8.)+w*1.4),c=pow(1.-abs(2.*vn3(p*vec3(7.,1.3,7.)+w*2.)-1.),3.);float tr=smoothstep(.66,.74,vn3(p*vec3(5.,17.,5.)))*smoothstep(.4,.6,vn3(p*vec3(2.,3.,2.)+8.));h=mix(1.1*g-.9*c,.25*g-.4*tr,bl);k=mix((1.2+1.*g)*(1.-.4*c),(.86+.2*g)*(1.-.78*tr),bl);t=mix(vec3(1.),vec3(.86,1.08,.72),.6*smoothstep(.55,.75,vn3(p*1.7+4.))*smoothstep(1.1,.1,p.y)*(1.-bl));`,
  planches: `vec2 q=planMur(p,n,3.6);float e=3.6,c=floor(q.x*e),f=fract(q.x*e),A=loinPx(px,9.),lg=1.7,v=q.y/lg+h21(vec2(c,6.)),b=min(min(f,1.-f)/e,min(fract(v),1.-fract(v))*lg),id=h21(vec2(c,floor(v))),j=mix(.86,smoothstep(.003,.016+px,b),A);float o=vn3(vec3(q.x*4.,q.y*.9,c)),g=fb3(vec3(q.x*24.+o*3.,q.y*1.5,c*3.));vec2 cl=vec2((f-.5)/e,(abs(fract(v)-.5)-.5)*lg+.07);cl.x=abs(cl.x)-.07;float nl=(1.-smoothstep(.008,.014+px,length(cl)))*loinPx(px,22.);h=j*(.8+.35*id)+.45*g+.4*nl;k=mix(.42,(.72+.4*id)*(.76+.42*g),j)*(1.-.55*nl);t=mix(vec3(1.),vec3(.93,1.,1.08),h21(vec2(c,8.))*.6);`,
  tuile: `float ny=abs(n.y),plat=step(length(vec2(dFdx(n.y),dFdy(n.y))),.03*max(px,1e-5)),v=mix(p.y*1.35,p.y/max(.35,sqrt(max(0.,1.-ny*ny))),plat);vec2 q=vec2(coteMur(p,n,4.2)*4.2,v*3.5);float l=floor(q.y);q.x+=.5*mod(l,2.);vec2 c=floor(q),f=fract(q);float id=h21(c+9.),A=loinPx(px,6.);f.y+=.09*(id-.5);float d=length(vec2((f.x-.5)*1.05,max(0.,.47-f.y))),j=mix(.86,1.-smoothstep(.44-px*2.,.53+px*2.,d),A),bo=1.-4.*(f.x-.5)*(f.x-.5),g=fb3(p*9.);h=j*(1.5-1.15*f.y+.5*bo)*A+.25*g;k=mix(.4,(.7+.46*id)*(1.14-.36*smoothstep(.45,1.,f.y)*A)*(.86+.26*g),j);t=mix(vec3(1.),mix(vec3(1.08,.93,.86),vec3(.9,1.02,1.1),h21(c+2.)),.5*j);float li=smoothstep(.62,.74,vn3(p*2.3+12.))*smoothstep(.45,.6,g);t=mix(t,vec3(.86,1.06,.8),.55*li);r=.16*li-.06*id;`,
  ardoise: `float ny=abs(n.y),v=p.y/max(.35,sqrt(max(0.,1.-ny*ny)));vec2 q=vec2(coteMur(p,n,4.8)*4.8,v*4.4);float l=floor(q.y);q.x+=.5*mod(l,2.);vec2 c=floor(q),f=fract(q);float id=h21(c),A=loinPx(px,7.),b=min(min(f.x,1.-f.x)/4.8,(f.y+.1*(id-.5))/4.4),j=mix(.86,smoothstep(.002,.014+px,b),A),g=fb3(p*vec3(9.,16.,9.));h=j*(1.2-.9*f.y)*A+.3*g;k=mix(.42,(.7+.5*id)*(.84+.3*g)*(1.1-.22*f.y),j);t=mix(vec3(1.06,.98,1.02),vec3(.92,1.02,1.1),h21(c+6.));r=-.18*id;`,
  chaume: `float A=loinPx(px,20.),o=vn3(p*2.),g=fb3(vec3(p.x*20.+o*2.,p.y*2.6,p.z*20.+o*2.)),l=p.y*2.5+.35*vn3(vec3(p.x*5.,2.,p.z*5.)),e=fract(l);h=.9*g*mix(.5,1.,A)+.9*e;k=(.62+.6*g)*mix(.62,1.06,smoothstep(.0,.3,e))*(.9+.2*h21(vec2(floor(l),3.)));t=mix(vec3(1.04,1.,.9),vec3(.88,.95,1.02),smoothstep(.45,.75,o));`,
  metal: `float g=fb3(p*3.),f=vn3(p*vec3(5.,40.,5.))*loinPx(px,40.);h=.14*fb3(p*10.)+.05*f;k=.82+.26*g+.05*f;float us=smoothstep(.6,.78,fb3(p*2.1+7.));k*=1.-.22*us;r=.2*g-.06+.22*us;`,
  tissu: `float A=loinPx(px,20.);h=(.12*sin(p.x*60.)*sin(p.y*60.))*A+.25*vn3(p*4.);k=.86+.22*fb3(p*3.);`,
  marbre: `float w=fb3(p*1.6),v=pow(1.-abs(2.*vn3(p*1.3+w*3.)-1.),9.),v2=pow(1.-abs(2.*vn3(p*3.1+w*4.+9.)-1.),12.);h=0.;k=.94+.1*w-.3*v-.16*v2;t=mix(vec3(1.),vec3(.9,.94,1.05),v);r=.08*w;`,
  terre: `float a=fb3(p*4.);vec3 v=vor(plan(p,n)*5.);float g=(1.-smoothstep(.12,.24+px*4.,v.x))*step(.62,v.z)*loinPx(px,7.);h=.8*a+.8*g*(1.-4.*v.x);k=.7+.5*fb3(p*3.)+.22*g;`,
  mousse: `float a=fb3(p*3.),b=grainFin(p*15.)*loinPx(px,15.);h=1.1*a+.5*b;k=.56+.62*a+.34*b;t=mix(vec3(.9,1.02,.86),vec3(1.14,1.05,.74),smoothstep(.4,.7,a));`,
  neige: `h=.45*fb3(p*2.2)+.06*vn3(p*30.)*loinPx(px,30.);k=.76+.1*fb3(p*2.);t=mix(vec3(.93,.97,1.06),vec3(1.),smoothstep(.35,.6,fb3(p*1.4)));r=-.3*smoothstep(.86,.95,vn3(p*38.))*loinPx(px,38.);`,
  os: `float a=fb3(p*3.),c=pow(1.-abs(2.*vn3(p*vec3(3.,1.4,3.)+a)-1.),10.);h=.35*fb3(p*8.)-.4*c;k=.8+.3*a-.18*c;t=mix(vec3(1.),vec3(1.02,.94,.8),smoothstep(.45,.7,a));`,
  cristal: `float a=vn3(p*2.2),v=pow(1.-abs(2.*vn3(p*3.4+a*2.)-1.),6.);k=.72+.5*a+.35*v;`,
};
/* Feuilles : partagé avec les arbres au vent (nature.js). La normale n'est jamais retournée (feuilles = petites facettes à double face) et un peu de soleil les traverse. */
export const FEUILLE = {
  couleur: `{vec3 p=vLoc;float px=length(fwidth(p)),a=fb3(p*3.4);gH=.9*a+.45*vn3(p*13.)*loinPx(px,13.);diffuseColor.rgb*=.74+.46*a;diffuseColor.rgb*=mix(vec3(.93,1.,1.06),vec3(1.08,1.02,.86),smoothstep(.35,.65,vn3(p*1.3+6.)));}`,
  normale: 'normal=bosse(-vViewPosition,normalize(vNormal),gH,.03,1.);',
  emission: `\n#if NUM_DIR_LIGHTS > 0\n{vec3 L=directionalLights[0].direction,V=normalize(vViewPosition);float dos=clamp(.45-.55*dot(normal,L),0.,1.),face=pow(clamp(dot(V,-L)*.5+.5,0.,1.),3.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.15,1.05,.5)*directionalLights[0].color*(.018*dos+.06*dos*face);}\n#endif\n`,
};
const REGL = { // rugosité, métal, force du relief
  lisse: [.55, 0, 0], platre: [.92, 0, .3], pierre: [.9, 0, .55], brique: [.92, 0, .4], roche: [.95, 0, .95], galet: [.8, 0, .3], bois: [.82, 0, .28], ecorce: [.95, 0, .7], planches: [.84, 0, .36], tuile: [.72, 0, .5], ardoise: [.62, 0, .4], chaume: [1, 0, .6], metal: [.34, .9, .12], tissu: [.95, 0, .08], marbre: [.3, 0, 0],
  feuille: [.85, 0, .5], mousse: [1, 0, .6], terre: [1, 0, .5], neige: [.75, 0, .25], os: [.7, 0, .22], cristal: [.12, 0, 0],
};
/* Ajoute un bout de code à un matériau standard. Utilisable par tous : enrichir(mat, { cle, tete, sommet, couleur, normale, emission }) */
export function enrichir(m, { cle, uniforms = {}, teteV = '', sommet = '', tete = '', couleur = '', rugosite = '', normale = '', emission = '' }) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT: U.t, uQ: TOURS }, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uT;varying vec3 vLoc;varying vec3 vLocN;\n${teteV}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvLoc=position;vLocN=normal;\n${sommet}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uT;varying vec3 vLoc;varying vec3 vLocN;\n${MODE.leger ? BRUIT_A : BRUIT_B}\n${MODE.leger ? PIXEL_A : PIXEL}\n${tete}\nfloat gH,gR;`)
      .replace('#include <color_fragment>', `#include <color_fragment>\ngH=0.;gR=0.;\n${couleur}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+gR,.04,1.);\n${rugosite}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${normale}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${emission}`);
  };
  m.customProgramCacheKey = () => cle; return m;
}
const cache = memoire({});
/* mat('pierre') ; mat('lumineux') ; mat('verre'). Une seule instance par nom : à partager, ne pas modifier ; cloner via matUnique. */
export function mat(nom) { return cache[nom] ||= matUnique(nom); }
export function matUnique(nom, o = {}) {
  if (nom === 'lumineux') return new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: true, ...o }); // couleur > 1 = halo (kit.eclat)
  if (nom === 'verre') return new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .06, metalness: 0, transparent: true, opacity: .38, clearcoat: 1, depthWrite: false, ...o });
  const [rug, met, f] = REGL[nom] || REGL.lisse;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rug, metalness: met, side: nom === 'tissu' || nom === 'feuille' ? THREE.DoubleSide : THREE.FrontSide, ...o });
  if (nom === 'feuille') return enrichir(m, { cle: 'm-feuille', ...FEUILLE });
  return enrichir(m, { cle: 'm-' + nom, couleur: `{vec3 p=vLoc,n=normalize(vLocN),t=vec3(1.);float px=length(fwidth(p)),h=0.,k=1.,r=0.;${MOTIFS[nom] || MOTIFS.lisse}\ngH=h;gR=r;diffuseColor.rgb*=k*t;}`, normale: f ? `normal=bosse(-vViewPosition,normal,gH,${(f * .06).toFixed(4)},faceDirection);` : '', emission: nom === 'cristal' ? 'totalEmissiveRadiance+=diffuseColor.rgb*.22;' : '' });
}
