/* Les appartements des sitcoms : accessoires originaux modelés dans le même Kit que le reste
   de l'île. Repère : milieu de la pièce x = 0, mur du fond F, face ouverte vers +z. */
import { PI, TAU, sin, cos, K, barre, perche, canape, tasse, papier, ecrire, mobile, THREE, lisse } from './outils.js';
import { quidam } from './gens.js';
import { FOND } from './immeuble.js';
const F = FOND + .08;
const P = 1.03;
const box = (k,c,w,h,d,x,y,z) => k.boite('lisse',c,w,h,d,x,y,z);
const shelf = (k,x,y,z,w,c='#a87954') => k.boite('bois',c,w,.055,.25,x,y,z);
const table = (k,x,z,w=.75,h=.32,d=.42,c='#93603e') => { k.boite('bois',c,w,.055,d,x,h,z); for(const a of [-1,1]) for(const b of [-1,1]) k.boite('bois',c,.045,h,.045,x+a*(w/2-.055),0,z+b*(d/2-.045)); };
const pic = (k,x,y,w,h,c,back) => { box(k,c,w+.065,h+.065,.04,x,y-.032,F); box(k,back,w,h,.025,x,y,F+.035); };
const rug = (k,c,x,z,w,d) => k.boite('tissu',c,w,.023,d,x,.015,z);
const book = (k,x,y,z,c,h=.25) => { box(k,c,.09,h,.14,x,y,z); box(k,'#fbedd5',.075,h-.035,.025,x,y+.015,z+.074); };
function pizza(k,x,y,z){ k.boite('bois','#f0d7ae',.33,.045,.30,x,y,z); k.cyl('lisse','#d69b50',.13,.13,.025,20,x,y+.046,z); k.cyl('lisse','#eab64d',.11,.11,.015,18,x,y+.07,z); for(let i=0;i<5;i++){const a=i*TAU/5;k.cyl('lisse','#be4e40',.021,.021,.008,8,x+cos(a)*.075,y+.085,z+sin(a)*.075);} }
function umbrella(k,x,y,z){ const c='#ffd21a'; k.penche(x,y,z,0,0,-.17,()=>{ perche(k,'#504035',[0,0,0],[0,.66,0],.025); k.cone('tissu',c,.105,.52,10,0,.07,0); k.tore('lisse','#56433a',.07,.018,.05,.67,0,{arc:PI,n:12}); }); }
function horn(k,x,y,z){ k.penche(x,y,z,0,0,-.35,()=>{ k.tube('lisse','#2e75d4',[[0,0,0],[.09,.12,0],[.2,.12,0],[.23,.02,0],[.06,-.06,0],[0,.02,0]],.026,18,6); k.cyl('lisse','#2e75d4',.09,.025,.13,12,.24,.05,0,{rz:-.65}); k.cyl('lisse','#9ac6fb',.032,.032,.06,8,0,-.04,0); }); }
const sitter = (k,x,z,ry,c,extra={}) => quidam(k,x,.29,z,ry,{s:P,haut:{t:'pull',c},bas:{c:'#4a5063'},jambes:'assis',d:'genou',g:'genou',ombre:false,...extra});

/* HOW I MET YOUR MOTHER : le salon new-yorkais, le cor bleu volé, le parapluie jaune,
   les costumes impeccables et le pari de la gifle (main levée, copain qui se protège). */
export function himym(k, zf){
  box(k,'#a56349',3.04,1.94,.035,0,.02,F);
  for(let i=0;i<7;i++) for(let j=0;j<9;j++){ const x=-1.38+j*.34+(i%2?.13:0); if(x<1.46) box(k,(i+j)%3?'#bd795d':'#9f5e48',.29,.17,.025,x,.085+i*.255,F+.024); }
  shelf(k,-1.0,.90,F+.16,.83); k.dans(-1.0,1.15,F+.3,0,1.55,()=>horn(k,0,0,0)); // French horn
  pic(k,.42,.98,.80,.62,'#6b4c39','#e1b779'); for(let i=0;i<5;i++) box(k,'#a16a49',.08,.12+i*.045,.015,.15+i*.13,1.02,F+.084);
  box(k,'#70513c',.66,1.55,.055,1.19,0,F+.05); box(k,'#ad805b',.5,1.35,.03,1.19,.08,F+.083); k.boule('metal','#d9b76b',.035,.99,.73,F+.12,{n:8});
  rug(k,'#ac654b',0,-.18,2.52,1.5); k.dans(-.17,0,-.58,0,.95,()=>canape(k,'#9b5351',1.64,{c2:'#b16c63'}));
  table(k,.48,.19,.70,.28,.40); pizza(k,.44,.34,.19); tasse(k,.71,.34,.22,'#d7e9ef',1.3);
  umbrella(k,1.30,0,-.3); // posé près de la porte
  sitter(k,-.32,-.44,.15,'#426d89',{coif:'court',ch:0,humeur:'oh',d:'joue'});
  quidam(k,-1.05,0,.32,.52,{s:P,haut:{t:'costume',c:'#353e58',cravate:'#e8a94b',dessous:'#fffaf0'},bas:{c:'#30374c'},ch:4,coif:'raie',humeur:'ravi',d:'haut',g:'hanche'});
  quidam(k,.95,0,.06,-.6,{s:P,haut:{t:'chemise',c:'#757c9f'},bas:{c:'#44546a'},ch:1,coif:'court',humeur:'oh',d:'joue',g:[-.16,.68,.22]});
}

/* SEINFELD : vélo suspendu, cuisine et étagère de céréales, canapé bleu,
   une boîte de soupe et un voisin qui surgit avec son entrée théâtrale. */
export function seinfeld(k,zf){
  box(k,'#c7c7af',3.04,1.93,.035,0,.03,F);
  k.boite('bois','#c4a780',.92,.56,.36,-1.02,0,F+.2); box(k,'#e6d9bb',.96,.07,.42,-1.02,.56,F+.22);
  box(k,'#e3e3da',.43,.88,.34,-1.22,.02,F+.42); box(k,'#a2aab0',.035,.25,.05,-1.10,.4,F+.61); // frigo
  for(const y of [.94,1.28]) { shelf(k,-.98,y,F+.15,.94,'#e9d8b8'); for(let j=0;j<5;j++){const c=['#efb736','#e35e49','#5d91c0','#6fae52','#e5bfa6'][j];box(k,c,.135,.22,.12,-1.34+j*.17,y+.055,F+.18);box(k,'#fff0d4',.098,.07,.012,-1.34+j*.17,y+.15,F+.245);} }
  // vélo accroché au mur de l'appartement, cadre rouge et roues noires
  const r=.21, bx=.45, by=1.48, zz=F+.14;
  for(const v of [-1,1]) k.tore('lisse','#2a2933',r,.027,bx+v*.32,by,zz,{n:20});
  const nodes=[[-.32,0],[.0,.03],[-.10,.31],[.22,.24],[.32,0]];for(const [a,b] of [[0,1],[0,2],[1,2],[1,3],[3,4],[2,3]])perche(k,'#d64c42',[bx+nodes[a][0],by+nodes[a][1],zz],[bx+nodes[b][0],by+nodes[b][1],zz],.018,.018,'lisse');
  box(k,'#342c34',.16,.045,.08,bx-.10,by+.31,zz);perche(k,'#342c34',[bx+.22,by+.24,zz],[bx+.25,by+.36,zz],.023);
  box(k,'#8e735a',.62,1.54,.06,1.2,0,F+.03); box(k,'#bb9a78',.52,1.40,.035,1.2,.06,F+.07); k.boule('metal','#d9b76b',.035,1.0,.74,F+.11,{n:6});
  rug(k,'#aa8968',.15,-.25,2.20,1.05);k.dans(.1,0,-.52,0,.91,()=>canape(k,'#496e95',1.67,{c2:'#7197b8'}));
  table(k,.30,.21,.65,.27,.39);k.cyl('lisse','#de5f41',.075,.075,.15,12,.27,.325,.23);k.cyl('metal','#c9ced8',.075,.075,.013,12,.27,.475,.23);box(k,'#fff5d5',.09,.05,.02,.27,.372,.304); // soupe
  sitter(k,-.18,-.43,.12,'#8d9ba4',{coif:'court',humeur:'oh',d:'joue'});
  quidam(k,1.05,0,.18,-.8,{s:1.13,haut:{t:'chemise',c:'#9b664a'},bas:{c:'#594c41'},ch:0,coif:'afro',humeur:'ravi',penche:.24,jambes:'large',d:'haut',g:'ecarte'});
}

/* MALCOLM : salon de famille, Hal en rollers (roulettes et costume de patinage),
   Dewey au clavier et la pile de linge qui attend toujours. */
function roller(k,x,y,z){ box(k,'#ede7e5',.13,.12,.29,x,y+.065,z);box(k,'#f1b94c',.15,.025,.32,x,y+.03,z); for(const a of [-1,1])for(const b of [-1,1])k.cyl('lisse','#e05a42',.045,.045,.045,10,x+a*.075,y-.005,z+b*.105,{rz:PI/2}); }
export function malcolm(k,zf){
  box(k,'#e1d3b9',3.02,1.94,.03,0,.03,F); for(let i=0;i<12;i++)box(k,'#d3c4a7',.023,1.76,.015,-1.40+i*.255,.11,F+.025);
  pic(k,-.55,1.12,.66,.47,'#936548','#739b85');for(let i=0;i<4;i++){k.boule('lisse','#dfb28b',.065,-.81+i*.17,1.35,F+.072,{n:8,sz:.3});box(k,['#677d98','#ad6855','#d7bb74','#87a965'][i],.10,.13,.015,-.81+i*.17,1.16,F+.08);}
  box(k,'#e2af77',.6,.9,.03,1.01,.75,F+.03);for(const v of [-1,1])box(k,'#9b795a',.13,1.05,.08,1.01+v*.35,.70,F+.06);box(k,'#926d49',.66,.04,.05,1.01,1.18,F+.09);
  rug(k,'#a78462',-.15,-.38,2.35,.84);k.dans(-.15,0,-.66,0,.88,()=>canape(k,'#94785d',1.73,{c2:'#b1987a'}));
  table(k,-1.02,-.04,.73,.45,.32,'#675146');box(k,'#37363f',.69,.09,.26,-1.02,.505,-.04); for(let i=0;i<11;i++){box(k,'#fff8e6',.054,.018,.19,-1.32+i*.06,.59,-.001);if(i%3!==2)box(k,'#26202c',.026,.018,.09,-1.29+i*.06,.605,-.08);}
  quidam(k,-1.04,0,.17,.1,{s:1.08,enfant:true,haut:{t:'pull',c:'#ddab55'},bas:{c:'#3d7590'},ch:1,coif:'court',humeur:'ravi',d:[.15,.52,-.03],g:[-.15,.52,-.03]});
  quidam(k,.04,.065,-.11,-.16,{s:P,haut:{t:'tshirt',c:'#c7ebf7',c2:'#534ca7'},bas:{c:'#5b469c'},ch:1,coif:'raie',humeur:'ravi',jambes:'large',d:'haut',g:'ecarte'}); roller(k,-.15,0,-.11);roller(k,.23,0,-.11);
  // panier à linge débordant, rappel des corvées de Lois
  k.cyl('bois','#ae8358',.25,.19,.27,14,1.27,0,-.09); for(let i=0;i<5;i++)k.boule('tissu',['#a4446e','#65a5b0','#e6cb81','#4e6796','#e8d5bc'][i],.125,1.15+cos(i*2)*.10,.28+sin(i)*.055,-.09+sin(i*2)*.1,{n:8,sy:.48});
}

/* Renforts des trois appartements déjà présents. Les références restent des objets à découvrir. */
export function amis(k){ // guitare, cadre de porte et le fameux trifle de Rachel, en couches... peu appétissantes
  k.penche(-1.38,.05,-.65,0,0,-.12,()=>{k.boule('bois','#c78948',.13,0,.18,0,{n:12,sy:1.35,sz:.36});k.boule('bois','#75452d',.075,0,.30,0,{n:10,sz:.4});box(k,'#7a4c30',.045,.43,.045,0,.25,0);k.boule('lisse','#38291f',.035,0,.20,.044,{n:8,sz:.25});});
  k.dans(1.34,.0,-.88,-.08,.87,()=>{const c='#eee5d9';k.boule('lisse',c,.11,0,.18,0,{n:10,sy:1.55,sz:.8});k.boule('lisse',c,.085,0,.34,.055,{n:9,sy:1.1});k.boule('lisse',c,.06,0,.31,.12,{n:8,sz:1.2});k.boule('lisse','#504438',.023,0,.33,.173,{n:6});for(const v of [-1,1]){k.boule('lisse','#c7b9aa',.047,v*.066,.32,.035,{n:8,sy:1.4});k.boule('lisse',c,.057,v*.057,.055,.055,{n:7,sy:1.15});}});
  const colors=['#ab6e40','#eed6a2','#bc5c52','#e3c56d','#6a4b31','#f1e7d4']; colors.forEach((c,i)=>k.cyl('lisse',c,.095,.085,.027,14,.62,.31+i*.026,.16));k.cyl('lisse','#e8e4dc',.11,.07,.02,14,.62,.29,.16);
}
export function bigbang(k){ // mini sabre laser de collection, boîte de dés, pile BD, panneau de la place réservée
  for(let i=0;i<3;i++){ box(k,['#b74a50','#4d8fe0','#d3ac46'][i],.23,.026,.29,.21,.297+i*.027,.35); }
  k.penche(-1.17,.62,-.48,0,0,-.60,()=>{k.cyl('metal','#adb4c1',.028,.028,.14,8,0,0,0);k.cyl('lumineux','#59d9d5',.016,.016,.28,10,0,.14,0);});
  box(k,'#f0d9a8',.27,.14,.017,-.29,.93,-.90);ecrire(k,'X',-.34,.95,-.884,.105,'#a83f3c',{e:.14});
}
export function simpsons(k){ // beignet rose, bière, poisson à trois yeux et skate
  k.tore('lisse','#d1a063',.10,.038,.90,.09,.55,{rx:PI/2,n:20});k.tore('lisse','#f37dac',.10,.025,.90,.119,.55,{rx:PI/2,n:20});for(let i=0;i<9;i++)box(k,['#e7e85d','#6fcae0','#f5e5bb'][i%3],.019,.009,.014,.90+cos(i*TAU/9)*.10,.143,.55+sin(i*TAU/9)*.10);
  k.cyl('metal','#b84c46',.045,.045,.15,12,1.25,0,.62);k.cyl('metal','#e8e2ce',.045,.045,.012,12,1.25,.15,.62);
  k.boite('bois','#6fae52',.41,.03,.13,-.94,.07,-.15,-.25);for(const a of [-1,1])for(const b of [-1,1])k.boule('lisse','#df6153',.038,-.94+a*.13,.045,-.15+b*.055,{n:8});
  pic(k,.88,1.01,.46,.31,'#af8355','#78b8cf');k.boule('lisse','#f59b46',.095,.88,1.15,F+.073,{n:10,sx:1.4,sz:.3});for(let i=0;i<3;i++){k.boule('lisse','#fff9e2',.026,.83+i*.045,1.17,F+.111,{n:7,sz:.5});k.boule('lisse','#26202c',.013,.83+i*.045,1.17,F+.13,{n:6,sz:.4});}
}

/* Plateau ouvert, pour conserver les trois anciens décors de l'immeuble ailleurs sur l'île.
   La géométrie des appartements est réutilisée sans transformer leurs coordonnées internes. */
export function studio(k, f, color, floor='#aa8b69'){
  k.boite('pierre','#bab1c5',3.42,.16,3.10,0,-.16,-.05);
  k.boite('planches',floor,3.23,.045,2.95,0,-.02,-.05);
  k.boite('platre',color,3.26,2.14,.12,0,0,F-.09);
  k.boite('platre',color,.13,2.14,.95,-1.59,0,-1.07);
  k.boite('metal','#6c6379',3.46,.12,.20,0,2.12,F-.06);
  for(const x of [-1.50,1.50]){ k.boite('metal','#6c6379',.09,2.17,.12,x,0,F+.03); k.boite('lumineux','#ffe0b0',.14,.08,.18,x,2.04,F+.10); }
  f(k,1.43);
}
