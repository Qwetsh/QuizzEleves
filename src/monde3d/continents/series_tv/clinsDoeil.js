/* Clins d'œil lisibles sur l'île : objets sculptés, pas de textures ou de visuels externes.
   Les accessoires posés au sol suivent la vraie hauteur, et évitent les socles de jeu. */
import { PI, TAU, sin, cos, K, perche, barre, ecrire, tasse, eclat, THREE } from './outils.js';
import { PORTE, TRONE, VILLE, SOUCOUPE, LAC, TABLE, CABINE, SAS, BERCEAU, BAQUET } from './plan.js';
import { quidam } from './gens.js';
const b=(k,c,w,h,d,x,y,z)=>k.boite('lisse',c,w,h,d,x,y,z);
const carton = (k,x,y,z,c='#d8b881')=>{b(k,c,.36,.25,.28,x,y,z);b(k,'#f3dbb3',.055,.012,.29,x,y+.25,z);};
function radio(k,x,y,z){k.dans(x,y,z,.2,1,()=>{b(k,'#403d49',.15,.28,.10,0,0,0);b(k,'#a5cf88',.09,.06,.02,0,.17,.061);for(let i=0;i<4;i++)b(k,'#797688',.09,.013,.02,0,.07+i*.024,.061);perche(k,'#30303b',[.045,.24,0],[.045,.47,0],.014);});}
function dice(k,x,y,z){ k.dans(x,y,z,.35,1,()=>{k.add('lisse',new THREE.IcosahedronGeometry(.15,0),'#e03d66',{y:.17}); ecrire(k,'20',-.065,.17,.128,.071,'#fff6df',{e:.17,p:.009});}); }
function slice(k,x,y,z,s=1){k.dans(x,y,z,0,s,()=>{k.cyl('lisse','#c68c48',.29,.29,.035,26,0,0,0);k.cyl('lisse','#e5b348',.255,.255,.02,24,0,.035,0);for(let i=0;i<7;i++)k.cyl('lisse','#c25242',.048,.048,.009,10,.17*cos(i*TAU/7),.056,.17*sin(i*TAU/7));});}
/* Breaking Bad : le camping-car de tournage et une pizza entière sur le toit. */
export function campingCar(k){
  k.boite('pierre','#b8aeb6',2.92,.1,1.77,0,-.08,0);
  for(const x of [-.88,.84])for(const z of [-.47,.47]){k.cyl('lisse','#36323b',.26,.26,.18,16,x,.24,z,{rx:PI/2});k.cyl('metal','#b5bdcc',.118,.118,.185,12,x,.24,z,{rx:PI/2});}
  b(k,'#bbad8a',2.54,.18,.97,0,.24,0);b(k,'#f2e7cb',2.56,.90,1.02,0,.4,0);b(k,'#e9dfc9',2.35,.15,.99,-.04,1.3,0);
  b(k,'#9b7955',2.55,.13,.025,0,.68,.52);b(k,'#ae935f',2.54,.055,.025,0,.60,.52);
  b(k,'#424d5c',.55,.41,.035,1.02,.87,.53); b(k,'#819caf',.45,.32,.02,1.02,.91,.554); b(k,'#424d5c',.65,.43,.045,-.80,.87,.53);b(k,'#819caf',.53,.32,.025,-.80,.92,.557);
  b(k,'#ddcfa9',.48,.78,.045,.02,.47,.538);b(k,'#4e5864',.27,.24,.03,.02,.92,.566);b(k,'#33313b',.045,.12,.04,.17,.74,.565);
  b(k,'#9eb7c2',.04,.39,.80,1.29,.87,0);b(k,'#6a6270',.045,.15,.73,1.30,.53,0);
  for(const z of [-.32,.32]) { b(k,'#f1e3be',.05,.10,.14,1.32,.76,z);eclat(k,1.15,()=>b(k,'#ffe9a8',.06,.08,.105,1.35,.77,z)); }
  slice(k,-.36,1.46,.11,1.15); // pizza restée sur le toit
  b(k,'#d7c7a6',.4,.15,.42,.65,1.43,-.11); b(k,'#7f8893',.26,.05,.31,.65,1.58,-.11);
  carton(k,-.82,0,.90); for(let i=0;i<5;i++) k.roc('cristal','#74d9ed',.09,-.93+.055*i,.27,.87+.04*sin(i*3),i,{sy:.75}); // sucre bleu, accessoire de plateau
  quidam(k,.06,0,.98,.15,{s:.86,haut:{t:'combi',c:'#e6c447'},bas:{c:'#e6c447'},coif:'court',ch:0,humeur:'blase',d:'hanche',g:'hanche'});
}
function rover(k){ // Stargate : petit robot d'exploration, caméra et roues disproportionnées
  b(k,'#6d785e',.46,.20,.72,0,.20,0);
  for(const x of [-.25,.25])for(const z of [-.26,0,.26])k.cyl('lisse','#343640',.13,.13,.10,12,x,.12,z,{rz:PI/2});
  perche(k,'#687485',[0,.36,0],[0,.66,0],.03);b(k,'#87969b',.24,.15,.20,0,.60,0);b(k,'#303b4e',.16,.08,.03,0,.65,.115);
  perche(k,'#48444d',[-.15,.36,0],[-.15,.83,0],.012);k.boule('lumineux','#ff9a4e',.035,-.15,.83,0,{n:7});
}
function oeufs(k){ // Game of Thrones : œufs de dragon en panier, une tasse moderne oubliée
  k.cyl('bois','#a87c4f',.27,.21,.17,12,0,0,0);k.tore('bois','#d8b680',.26,.025,0,.17,0,{rx:PI/2,n:16});
  for(let i=0;i<3;i++){const a=i*TAU/3;k.boule('lisse',['#8ab59d','#be725a','#e4d8b5'][i],.11,cos(a)*.12,.25,sin(a)*.11,{n:12,sy:1.55});}
  k.cyl('lisse','#eee7d9',.075,.064,.16,12,.34,0,.06);k.cyl('lisse','#513640',.079,.079,.023,12,.34,.155,.06);b(k,'#886749',.12,.056,.03,.34,.06,.12);
}
function alien(k){ // X-Files : affiche dessinée et une soucoupe miniature dans la boîte des preuves
  b(k,'#48434f',.55,.72,.07,0,.34,0);b(k,'#aac4bd',.46,.61,.02,0,.39,.05);k.boule('lisse','#4f6773',.13,0,.72,.074,{n:12,sx:1.3,sy:.30,sz:.12});k.dome('lisse','#829a93',.08,0,.75,.075,{n:12,sz:.23});ecrire(k,'I WANT',-.20,.47,.079,.07,'#364452',{e:.15}); ecrire(k,'TO BELIEVE',-.20,.39,.079,.042,'#364452',{e:.16});
  for(const x of [-.22,.22])perche(k,'#705644',[x,.32,0],[x,0,-.15],.025);carton(k,.44,0,.18);
}
function lost(k){ // valise de naufragé et pot de beurre de cacahuète (le trésor du camp)
  b(k,'#8e775d',.56,.38,.20,0,0,0);for(const x of [-.17,.17])b(k,'#dbc5a1',.055,.40,.23,x,.0,0);k.tore('lisse','#635140',.08,.025,0,.41,0,{arc:PI,n:12});
  k.cyl('lisse','#d5a967',.095,.095,.16,12,.43,0,.10);k.cyl('lisse','#cf5545',.10,.10,.035,12,.43,.16,.10);b(k,'#f1e3bd',.14,.085,.025,.43,.04,.195);
}
function kaamelott(k){ // jeu de dés autour d'une table et une réserve de saucissons
  k.cyl('bois','#ad7747',.38,.33,.15,18,0,0,0); for(let i=0;i<3;i++)k.boite('lisse','#f2e0be',.13,.13,.13,-.17+i*.17,.15,.02,.2*i);for(let i=0;i<3;i++)k.boule('lisse','#48323b',.018,-.17+i*.17,.287,.02,{n:6,sy:.35});for(let i=0;i<3;i++)k.boule('lisse','#a75739',.09,-.15+i*.15,.22,-.20,{n:8,sz:1.8,sy:.65});
}
function docteur(k){ // longue écharpe rayée et tournevis sonique posé sur une malle
  carton(k,0,0,0,'#a2724e');const cs=['#b94c43','#e4b54e','#668297','#98825b','#b98d75'];for(let i=0;i<12;i++){const v=i<5?i:10-i; b(k,cs[i%5],.15,.03,.085,-.18+v*.055,.265+(i>5?.025:0),-.11+i*.020);}for(let i=0;i<5;i++)b(k,cs[i%5],.12,.08,.035,.16,.25-i*.048,.16);k.penche(-.11,.29,.02,PI/2,0,.55,()=>{k.cyl('metal','#c7cad5',.028,.028,.23,8,0,0,0);k.cyl('lumineux','#6bf1dc',.03,.024,.065,8,0,.22,0);});
}
function tribbles(k){ // Star Trek : peluches envahissantes au pied du téléporteur
  const cs=['#b58e66','#eee0c6','#a38273'];for(let i=0;i<7;i++){const a=i*2.39; k.boule('tissu',cs[i%3],.13+.035*(i%3),cos(a)*.24,.125+(i===5?.13:0),sin(a)*.24,{n:10,sy:.75});}
}
function grenouille(k){ // le goûter du petit voyageur spatial : grenouille et macarons bleus
  k.cyl('verre','#a5d9d4',.19,.16,.31,14,0,0,0);k.cyl('metal','#9f9eae',.20,.20,.055,14,0,.31,0);k.boule('lisse','#4fa85c',.10,0,.15,.02,{n:9,sy:.65});for(const x of [-.057,.057]){k.boule('lisse','#6cb96a',.046,x,.214,.054,{n:8});k.boule('lisse','#313f35',.018,x,.228,.088,{n:6,sz:.6});}for(let i=0;i<3;i++){k.cyl('lisse','#5bbbd7',.07,.07,.035,10,.26,.023+i*.043,.07);k.cyl('lisse','#eae8d9',.065,.065,.01,10,.26,.058+i*.043,.07);}
}
function sorceleur(k){ // luth et chopes près du baquet ; le barde a encore oublié son instrument
  k.penche(0,.01,0,0,0,-.2,()=>{k.boule('bois','#d9a25f',.18,0,.22,0,{n:14,sy:1.35,sz:.55});b(k,'#8e5736',.05,.46,.085,0,.31,0);k.boule('lisse','#4f3026',.05,0,.25,.095,{n:10,sz:.2});for(let i=0;i<3;i++)b(k,'#f5e7cc',.008,.43,.009,-.018+i*.018,.20,.105);}); tasse(k,.25,0,.11,'#bd9461',1.8);
}
export function exterieurs(k,ile){
  const H=ile.hauteur;
  // Offsets locaux par décor, puis test terrain pour ne jamais empiéter sur le parcours.
  const poser=(point,dx,dz,r,f,s=1)=>{const [cx,cz,,a=0]=point,x=cx+dx*cos(a)+dz*sin(a),z=cz-dx*sin(a)+dz*cos(a);if(ile.dedans(x,z)<.06 || ile.route.dist(x,z)<1.25+r || ile.distEau(x,z)<r*.7)return;ile.reserver(x,z,r);k.dans(x,H(x,z),z,a,s,()=>f(k));};
  poser(PORTE,-1.92,2.25,.45,rover,1.15);
  poser(TRONE,2.45,1.55,.40,oeufs,1.2);
  poser(VILLE,-1.65,2.33,.30,q=>{dice(q,-.10,.02,0);radio(q,.14,0,.08);});
  poser(SOUCOUPE,-2.35,1.10,.40,alien,1.1);
  poser([LAC[0],LAC[1],0],3.40,2.05,.42,lost);
  poser(TABLE,-2.30,1.34,.40,kaamelott);
  poser(CABINE,.86,.54,.32,docteur);
  poser(SAS,-1.24,.88,.36,tribbles);
  poser(BERCEAU,.95,.48,.30,grenouille);
  poser(BAQUET,1.12,.6,.35,sorceleur);
}
