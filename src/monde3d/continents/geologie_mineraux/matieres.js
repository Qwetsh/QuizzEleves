/* MATIÈRES de l'île : roches en coupe dessinées au pixel près (aucune image). Chaque maille porte sa position dans la série, pas seulement sa couleur :
   le même banc garde donc le même dessin de part et d'autre de la faille, dans les fouilles et dans les carottes du forage. */
import { THREE, coul, enrichir } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
/* LA SÉRIE, de la plus ancienne (en bas) à la plus récente. h = sommet de la couche ; d = dureté (les bancs durs ressortent, les tendres se creusent) ; m = dessin */
export const COUCHES = [
  { h: -.27, a: '#3f3d4d', b: '#6b687f', m: 0, d: -.02 },  // schistes à trilobites, les plus vieux
  { h: 0, a: '#121117', b: '#2b2933', m: 1, d: -.1 },      // veine de charbon
  { h: .42, a: '#8a5c4c', b: '#cfa282', m: 2, d: .1 },     // conglomérat à galets
  { h: 1.3, a: '#9c4534', b: '#c98260', m: 3, d: .12 },    // grès rouge
  { h: 1.8, a: '#7b4470', b: '#7f9a78', m: 4, d: -.1 },    // argiles bariolées
  { h: 2.55, a: '#51697f', b: '#8ba3b1', m: 5, d: -.12 },  // marnes à ammonites
  { h: 2.92, a: '#4f2013', b: '#87432a', m: 6, d: .04 },   // minerai de fer à oolithes
  { h: 5.2, a: '#d9bd82', b: '#f1dfb0', m: 7, d: .16 },    // calcaire en gros bancs
  { h: 5.65, a: '#b9791f', b: '#dda848', m: 5, d: -.1 },   // marnes ocre
  { h: 6.7, a: '#ded6c4', b: '#f4efe2', m: 8, d: .06 },    // craie à silex
  { h: 99, a: '#8a5a38', b: '#b8875a', m: 9, d: -.04 },    // limons
];
export const durete = s => { let r = COUCHES[0].d; for (let i = 0; i + 1 < COUCHES.length; i++) { const t = Math.max(0, Math.min(1, (s - COUCHES[i].h) / .2 + .5)); r += (COUCHES[i + 1].d - COUCHES[i].d) * t * t * (3 - 2 * t); } return r; };
const v3 = c => { const q = coul(c); return `vec3(${[q.r, q.g, q.b].map(v => v.toFixed(4)).join()})`; };
const choix = COUCHES.map((c, i) => `if(s<${c.h.toFixed(3)}){a=${v3(c.a)};b=${v3(c.b)};ty=${c.m}.;ba=${(i ? COUCHES[i - 1].h : -9).toFixed(3)};ha=${c.h.toFixed(3)};}`).join('else ');
const M = memoire({});
/* aS = (position dans la série, position le long de la couche, distance à la faille, profondeur sous le sol) */
export const matStrates = () => M.s ||= enrichir(new THREE.MeshStandardMaterial({ roughness: .94 }), {
  cle: 'gm-strates', teteV: 'attribute vec4 aS;varying vec4 vS;', sommet: 'vS=aS;', tete: 'varying vec4 vS;',
  couleur: `{vec3 p=vLoc,n=normalize(vLocN);float s=vS.x+.045*(vn3(p*1.7)-.5),u=vS.y,px=length(fwidth(vS.xy)),f=fb3(p*2.7),g=fb3(p*8.5),h=.45*f+.2*g,ty=0.,ba=0.,ha=1.;vec3 a=vec3(0.),b=a;${choix}
vec3 k=mix(a,b,.25+.5*f);float A=loinPx(px,4.),B=loinPx(px,12.);
if(ty<.5){float l=vn3(vec3(u*1.1,s*22.,3.)),m=vn3(vec3(u*5.,s*52.,1.))*loinPx(px,40.);k=mix(a,b,.12+.62*l+.18*m);h+=.55*l+.3*m;}
else if(ty<1.5){float m=vn3(vec3(u*7.,s*11.,2.));k=mix(a,b,smoothstep(.45,.6,m));h+=.5*m;gR=-.5;}
else if(ty<2.5){vec3 v=vor(vec2(u,s*1.15)*5.2);float e=smoothstep(.03,.2,v.y-v.x);k=mix(a*.62,mix(mix(b,vec3(.62,.55,.5),fract(v.z*7.)),vec3(.42,.12,.08),step(.72,fract(v.z*13.)))*(.75+.4*v.z),e);h+=.9*e*(1.-v.x);}
else if(ty<3.5){float y=(s-ba)/.293,l=floor(y),e=fract(y),d=h21(vec2(l,3.))>.5?1.:-1.;float w=.5+.5*sin((u*d*.55+s*2.1)*24.);k=mix(a,b,.25+.4*f+.3*w*B)*mix(.66,1.,smoothstep(0.,.07+px*3.,min(e,1.-e)));h+=.3*w*B+.5*smoothstep(0.,.1,min(e,1.-e));}
else if(ty<4.5){float l=smoothstep(.42,.58,vn3(vec3(u*.8,s*8.,1.))+.3*(g-.5));k=mix(a,b,l)*(.8+.35*g);h+=.3*l;}
else if(ty<5.5){float l=smoothstep(.36,.64,vn3(vec3(u*.3,s*9.,4.)));k=mix(a,b,l*.8+.2*g);h+=.4*l;}
else if(ty<6.5){vec3 v=vor(vec2(u,s)*13.);float o=(1.-smoothstep(.2,.42,v.x))*loinPx(px,13.);k=mix(a,b,.35+.4*f+.45*o*v.z);h+=.4*o;}
else if(ty<7.5){float y0=(s-ba)/.33,y=y0+.42*sin(y0*2.1+.6)+.1*(f-.5),l=floor(y),x=u*.52+7.3*h21(vec2(l,2.))+.22*(vn3(p*2.3)-.5);vec2 c=vec2(floor(x),l),e=fract(vec2(x,y));float jx=min(e.x,1.-e.x)/.52+.05*(g-.5)+.03,jn=h21(vec2(floor(x+.5),l+9.)),jy=min(e.y,1.-e.y)*.33+.02*(g-.5),Jy=mix(.88,smoothstep(.0,.045+px,jy),A),Jx=mix(1.,smoothstep(.0,.035+px,jx),A*step(.35,jn)),J=min(Jy,mix(1.,Jx,.75));k=mix(a,b,.12+.5*h21(vec2(l,3.))+.35*f)*mix(.66,1.,J);h+=.75*J+.3*smoothstep(0.,.14,jy)+.5*(f-.5);}
else if(ty<8.5){float y=(s-ba)/.262,l=floor(y);vec2 c=vec2(u*1.9+3.7*h21(vec2(l,5.)),y),e=fract(c)-.5;float id=h21(floor(c)+2.);e.x+=.4*(fract(id*7.)-.5);float o=(1.-smoothstep(.1,.15+px,length(e*vec2(.62,.6)*(1.+.7*fract(id*13.)))+.05*(g-.5)))*step(.42,id);k=mix(a,b,.3+.6*f)*mix(1.,.86,smoothstep(.1,0.,min(fract(y+.5),1.-fract(y+.5))));k=mix(k,vec3(.075,.065,.075)*(1.+fract(id*31.)),o);h+=.5*o;gR-=.35*o;}
else k=mix(a,b,.2+.7*g);
k*=mix(.6,1.,smoothstep(0.,.028+px*1.5,min(s-ba,ha-s)));
k=mix(k,k*vec3(.95,.42,.2),.62*smoothstep(1.7,2.5,s)*step(s,2.55)*smoothstep(.5,.72,vn3(vec3(u*3.2,p.y*.5,7.))));
{float q=1.-smoothstep(.085,.125,vS.z+.06*(g-.5));k=mix(k,mix(vec3(.055,.045,.05),vec3(.2,.16,.15),smoothstep(.45,.75,vn3(p*13.)))*(.7+.6*g),q);h-=.5*q;}
k*=(.74+.42*f)*(.86+.28*g)*mix(1.,.72,smoothstep(.55,.75,vn3(vec3(u*2.1,p.y*.35,2.)))*.7);
{float d=vS.w+.09*(vn3(p*3.3)-.5)+.03*(g-.5);vec3 so=mix(vec3(.21,.105,.05),vec3(.06,.035,.022),smoothstep(.24,.08,d))*(.7+.7*g);k=mix(so,k,smoothstep(.27,.33,d));
float ar=step(8.5,vS.z),t=smoothstep(mix(.42,-.15,ar),mix(.72,.3,ar),n.y+.25*(f-.5))*(1.-smoothstep(.12,.3,vS.w));vec3 he=mix(mix(vec3(.155,.19,.045),vec3(.33,.27,.085),smoothstep(.35,.68,fb3(p*1.3))),vec3(.24,.15,.09),.7*smoothstep(.55,.72,fb3(p*1.9+8.)))*(.62+.7*g);k=mix(k,he,t);h=mix(h,.5*g+.3*f,t);}
diffuseColor.rgb=k;gH=h;}`, normale: 'normal=bosse(-vViewPosition,normal,gH,.062,faceDirection);' });
/* Volcan ouvert. aV = (écart à la cheminée, altitude, 1 sur la coupe / 0 dehors, profondeur sous la pente) */
const magma = `float bz=.16*(vn3(vec3(X*1.7,Y*1.7,3.))-.5)+.07*(vn3(vec3(X*5.,Y*5.,8.))-.5);float ch=(1.-length(vec2((X-.1)/2.35,(Y-1.12)/.66)))*.68+bz;float cd=mix(.19,.4,smoothstep(1.9,1.2,Y))+.16*smoothstep(4.9,6.,Y)+.5*bz-abs(X-.13*sin(Y*1.9));cd=mix(-1.,cd,step(1.1,Y));
vec2 dA=vec2(X,Y)-vec2(-.1,2.75),dB=vec2(-2.35,4.75)-vec2(-.1,2.75);float dt=clamp(dot(dA,dB)/dot(dB,dB),0.,1.);float dy=.085+.3*bz-length(dA-dB*dt-vec2(0.,-.22*sin(3.14*dt)));vec2 sB=vec2(X-1.5,Y-2.62+.1*sin(X*2.));float si=.075+.3*bz-length(vec2(max(abs(sB.x)-1.35,0.)*1.,sB.y));float m=max(max(ch,cd),max(dy,si));`;
export const matVolcan = () => M.v ||= enrichir(new THREE.MeshStandardMaterial({ roughness: .94 }), {
  cle: 'gm-volcan', teteV: 'attribute vec4 aV;varying vec4 vV;', sommet: 'vV=aV;', tete: 'varying vec4 vV;float feu;vec3 cfe;',
  couleur: `{vec3 p=vLoc,n=normalize(vLocN);float X=vV.x,Y=vV.y,px=length(fwidth(p)),f=fb3(p*2.4),g=fb3(p*7.5),h=.6*f+.3*g;${magma}
float d=vV.w/.27+.62*sin(vV.w*7.3)+.7*(vn3(vec3(X*1.3,Y*1.3,5.))-.5),l=floor(d),e=fract(d),id=h21(vec2(l,9.)),la=mod(l,2.),lm=mix(la,1.-la,smoothstep(.93,1.,e)*.5+.5*smoothstep(.07,0.,e));
vec3 cen=mix(mix(vec3(.24,.085,.05),vec3(.33,.2,.11),id),vec3(.25,.225,.235),step(.6,id));vec3 v=vor(vec2(X,Y)*9.);cen*=.72+.5*g+.25*(1.-smoothstep(.1,.4,v.x))*v.z*loinPx(px,9.);
vec3 cou=mix(vec3(.075,.066,.085),vec3(.15,.13,.15),f);cou*=1.-.5*(1.-smoothstep(.1,.24,vor(vec2(X,Y)*6.).x))*loinPx(px,8.);
vec3 k=mix(cou,cen,la)*mix(.6,1.,smoothstep(0.,.1+px*3.,min(e,1.-e)));h+=.45*(1.-lm);
float so=smoothstep(.02,-.02,Y-2.35+.1*(f-.5)+.16*smoothstep(3.,4.4,abs(X))*2.35);
{vec3 w=vor(vec2(X,Y)*15.);float A=loinPx(px,12.);h=mix(h,.5*f+.3*g,so);vec3 gr=mix(vec3(.34,.27,.27),mix(mix(vec3(.50,.33,.28),vec3(.44,.41,.41),step(.45,w.z)),vec3(.09,.08,.095),step(.82,w.z)),.7*A)*(.7+.5*f);float fr=pow(1.-abs(2.*vn3(vec3(X*1.1,Y*.8,2.))-1.),12.);gr*=1.-.45*fr;k=mix(k,gr,so);}
float cui=smoothstep(-.42,-.02,m);k=mix(k,mix(vec3(.13,.045,.035),vec3(.3,.09,.04),g),cui*(.8+.1*so));
vec3 ex=mix(mix(vec3(.11,.085,.1),vec3(.3,.12,.075),smoothstep(.45,.75,fb3(p*1.2)+.22*smoothstep(3.,6.,Y))),vec3(.2,.165,.16),.5*g);ex=mix(ex,mix(vec3(.17,.2,.05),vec3(.32,.26,.09),f)*(.7+.6*g),smoothstep(3.7,2.6,Y+.8*(f-.5))*smoothstep(.5,.8,n.y));
k=mix(ex*(.6+.7*g),k,smoothstep(.4,.6,vV.z));diffuseColor.rgb=k*(.8+.35*f);gH=h;
feu=smoothstep(.0,.05,m)*smoothstep(.4,.6,vV.z);vec2 q=vec2(X*1.1,Y*1.3-uT*.1*smoothstep(.9,1.8,Y));float ce=fb3(vec3(q*1.4,uT*.06)),cr=smoothstep(.3,.72,fb3(vec3(q*vec2(1.3,2.4)+1.7*ce,uT*.08+4.))),co=smoothstep(.0,.5,m);
cfe=mix(vec3(.72,.045,.006),vec3(1.,.27,.02),co)*(.5+.55*co)*mix(1.25,.62,cr)+vec3(.5,.24,.02)*co*(1.-cr)*.7;diffuseColor.rgb*=1.-feu;gH*=1.-feu;feu=max(feu,0.);cfe=cfe*feu+vec3(.5,.07,.01)*cui*(1.-feu)*.35*smoothstep(.4,.6,vV.z);}`,
  normale: 'normal=bosse(-vViewPosition,normal,gH,.06,faceDirection);', emission: 'totalEmissiveRadiance+=cfe;' });
/* Lave en surface : croûte sombre fendue. aL = (travers -1..1, le long, chaleur 0..1) */
export const matLave = () => M.l ||= enrichir(new THREE.MeshStandardMaterial({ roughness: .9 }), {
  cle: 'gm-lave', teteV: 'attribute vec3 aL;varying vec3 vL;', sommet: 'vL=aL;', tete: 'varying vec3 vL;',
  couleur: `{vec3 p=vLoc;float g=fb3(p*7.);diffuseColor.rgb=mix(vec3(.05,.04,.05),vec3(.14,.11,.12),g);gH=g;}`, normale: 'normal=bosse(-vViewPosition,normal,gH,.07,faceDirection);',
  emission: `{vec2 q=vec2(vL.x*1.3,vL.y*1.7-uT*.09*vL.z);float ce=fb3(vec3(q*1.5,uT*.05));vec3 w=vor(q*vec2(1.9,1.3)+.9*ce);float fi=(1.-smoothstep(.0,.13+.2*ce,w.y-w.x))*smoothstep(.2,.6,ce+.35*vL.z);float mi=1.-smoothstep(.35,1.,abs(vL.x));float ch=vL.z*(.25+.75*mi);totalEmissiveRadiance+=vec3(1.,.16,.012)*(1.5*fi*ch+.75*ch*ch*ce)+vec3(1.,.5,.08)*fi*ch*ch*.6;}` });
/* Tranche polie de la géode. aG = (0 dehors → 1 dedans, tour, relief) */
export const matAgate = () => M.a ||= enrichir(new THREE.MeshStandardMaterial({ roughness: .24 }), {
  cle: 'gm-agate', teteV: 'attribute vec3 aG;varying vec3 vG;', sommet: 'vG=aG;', tete: 'varying vec3 vG;',
  couleur: `{vec3 p=vLoc;float a=vG.y,g=fb3(p*6.),on=.5*vn3(vec3(cos(a)*2.6,sin(a)*2.6,2.))+.3*vn3(vec3(cos(a)*7.,sin(a)*7.,5.)),px=fwidth(vG.x);float t=vG.x+.2*(on-.4)*smoothstep(.0,.35,vG.x)*smoothstep(1.02,.7,vG.x);
vec3 k;if(t<.13){k=mix(vec3(.05,.045,.055),vec3(.14,.115,.12),g);gR=.6;gH=1.4*g;}else if(t<.175){k=mix(vec3(.06,.17,.12),vec3(.16,.33,.22),g);gR=.4;}
else{float y0=(t-.175)/.6*13.,y=y0+.55*sin(y0*1.7+.8*sin(a*2.)),l=floor(y),e=fract(y),id=h21(vec2(l,4.));float s4=mod(l,6.);vec3 c1=s4<.5?vec3(.31,.26,.21):s4<1.5?vec3(.11,.135,.22):s4<2.5?vec3(.34,.29,.25):s4<3.5?vec3(.235,.085,.035):s4<4.5?vec3(.17,.19,.27):vec3(.12,.022,.014);c1*=.8+.4*id;float fi=.5+.5*sin(e*18.85+id*9.);gR=.3;k=c1*(.86+.16*fi*loinPx(px*22.,1.)+.22*(vn3(vec3(a*3.,y*2.,1.))-.5))*mix(.62,1.,smoothstep(0.,.12+px*22.,e));
k=mix(k,mix(vec3(.29,.265,.36),vec3(.15,.055,.36),smoothstep(.84,1.,t))*(.75+.4*g),smoothstep(.775,.8,t));}
diffuseColor.rgb=k*(.86+.25*g);}`, normale: 'normal=bosse(-vViewPosition,normal,gH,.06,faceDirection);',
  emission: 'totalEmissiveRadiance+=vec3(.05,.015,.13)*smoothstep(.8,1.05,vG.x)*(.6+.12*sin(uT*.8));' });
/* Améthyste : facettes nettes, couleur plus forte vers la pointe (comme dans la nature), lueur douce du fond de la cavité. couleur du sommet = teinte ; aA = (lueur ou -1 sur la paroi nue, part de jour qui entre jusque-là) */
export const matAmethyste = () => M.m ||= enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3 }), {
  cle: 'gm-amethyste', teteV: 'attribute vec2 aA;varying vec2 vA;', sommet: 'vA=aA;', tete: 'varying vec2 vA;', couleur: 'diffuseColor.rgb*=.82+.3*vn3(vLoc*4.);if(vA.x<-.5)gR=.7;', // paroi nue : mate
  emission: `{vec3 V=normalize(vViewPosition),r=reflect(-V,normal);r=inverseTransformDirection(r,viewMatrix);float ci=smoothstep(.1,.95,r.y),ra=smoothstep(.72,.98,dot(r,normalize(vec3(-.5,.62,.6))));float sc=pow(max(0.,sin(uT*1.1+h31(floor(vLoc*2.3))*40.)),24.)*step(.72,h31(floor(vLoc*2.3)+5.));totalEmissiveRadiance+=diffuseColor.rgb*max(vA.x,0.)*(1.+.3*sin(uT*.7))+vA.y*vA.y*(vec3(.16,.10,.42)*ci*.07+vec3(1.,.86,1.)*ra*(.10+.45*sc));}` });
/* Terrasses de silice : bassins d'eau chaude retenus par des rebords clairs. aT = (0 fond du bassin → 1 sommet du rebord, eau 0/1, chaleur) */
export const matTerrasse = () => M.t ||= enrichir(new THREE.MeshStandardMaterial({ roughness: .8 }), {
  cle: 'gm-terrasse', teteV: 'attribute vec3 aT;varying vec3 vT;', sommet: 'vT=aT;', tete: 'varying vec3 vT;',
  couleur: `{vec3 p=vLoc,n=normalize(vLocN);float g=fb3(p*7.),f=fb3(p*2.),st=vn3(vec3(p.x*9.,p.y*1.2,p.z*9.));float ch=clamp(vT.z+.22*(f-.5),0.,1.),mur=1.-smoothstep(.45,.85,n.y);vec3 k=mix(vec3(.56,.46,.34),vec3(.74,.68,.58),g),bac=mix(mix(vec3(.42,.115,.035),vec3(.62,.27,.06),st),mix(vec3(.60,.40,.13),vec3(.70,.60,.38),st),smoothstep(.1,.75,ch));k=mix(k,bac,clamp(mur*(.55+.5*f)+.55*(1.-ch)*smoothstep(.3,.7,f),0.,1.)*(1.-.35*ch));k*=mix(1.,.72+.45*st,mur);
float e=smoothstep(.35,.65,vT.y);vec2 q=p.xz*2.2;float o=fb3(vec3(q+uT*.12,uT*.25));vec3 ea=mix(vec3(.55,.24,.03),vec3(.60,.50,.08),smoothstep(.05,.3,ch));ea=mix(ea,vec3(.12,.50,.36),smoothstep(.25,.5,ch));ea=mix(ea,vec3(.03,.36,.60),smoothstep(.45,.85,ch));ea*=.75+.5*o;ea=mix(ea,ea*1.3+.12,.4*smoothstep(.6,.72,o));diffuseColor.rgb=mix(k,ea,e);gH=mix(.7*g+.7*st*mur,.35*o,e);gR=-.66*e-.2*(1.-e)*smoothstep(.5,1.,n.y);}`,
  normale: 'normal=bosse(-vViewPosition,normal,gH,.045,faceDirection);', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.07;' });
/* Maille à partir de listes ; attrs = { aS: [liste, taille] } */
export function maille(P, I, attrs, m, nom, N = null) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); for (const [k, [l, t]] of Object.entries(attrs)) g.setAttribute(k, new THREE.Float32BufferAttribute(l, t)); if (I) g.setIndex(I); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.name = nom; return o; }
