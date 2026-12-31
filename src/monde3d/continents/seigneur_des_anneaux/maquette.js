/* LA MAQUETTE DE LA TERRE DU MILIEU : les pièces fines de l'île « Le Seigneur des anneaux » (figurines, chevaux, créatures, maisons, ruines, relief, paysage).
   C'est la version retouchée à la main dans la page autonome de l'île (ile-seigneur-des-anneaux-v2.html), reportée ici depuis le code construit : les noms
   tdXxx sont les siens. Les pièces s'ajoutent aux mêmes lots que le reste de l'île (un kit par matière) et aux mêmes articulations (la troupe) ; les communs
   de l'île (seigneur_des_anneaux/communs.js) en font leurs costumes, leur figurine et leur cheval, sans toucher à ceux des autres îles de cinéma. */
import { THREE, coul, allege, hasard, lisse, mix } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
import { PI, TAU, sin, cos, sqrt, bx, barre, corde, arche, lum, etoffe, CUIR, BORDEAUX2, ROHAN, NOIRC, fuseau } from './communs.js';
import { DESTIN, VENTEUX, MARAIS } from './plan.js';
/* Les petites formes du cinéma (cinema/communs.js), refaites ici : boules à facettes douces, trait le long d'un segment */
const PERLE = new THREE.IcosahedronGeometry(1, 1), MINI = new THREE.IcosahedronGeometry(1, 0), OCTET = new THREE.OctahedronGeometry(1, 0), HAUT = new THREE.Vector3(0, 1, 0);
for (const g of [PERLE, MINI]) { const n = g.attributes.normal, p = g.attributes.position; for (let i = 0; i < p.count; i++) n.setXYZ(i, p.getX(i), p.getY(i), p.getZ(i)); }
const formes = memoire({}), forme = (cle, f) => formes[cle] ||= (g => (g.index ? g.toNonIndexed() : g))(f());
/* Les teintes et les poses de l'équipe de tournage (cinema/communs.js, film_sf_fantastique/communs.js) ; RENTRE = bras le long du corps, à part (bras articulé) */
export const PEAUX = ['#e8b48c', '#8a5a40', '#f2cba8', '#b87c58', '#5f3b2c', '#d99a6c'], RENTRE = [[.05, .62, 0], [.05, .56, 0]];
const CHEV = ['#3b2430', '#8a5a2a', '#e2b45a', '#20181c', '#b0482a', '#c9c2bd', '#5a3a28'];
const POSES = { bas: [[.17, .5, .01], [.17, .37, .05]], leve: [[.22, .76, .02], [.2, .98, .05]], devant: [[.17, .5, .06], [.1, .53, .22]], hanche: [[.25, .52, -.02], [.13, .42, .04]], montre: [[.2, .62, .12], [.2, .68, .32]], bouche: [[.2, .55, .1], [.07, .84, .22]] };
const PIERRE2 = '#8a8474', CREME = '#efe4cc'; // les pierres des rois (argonath.js), le crème de Fondcombe (fondcombe.js)
/* --- Outils de modelage ---
   Les ajouts utilisent les mêmes lots de géométrie et les mêmes articulations que l'île. */
export function tdTone(c,v,w=0){
  const k=coul(c).clone().multiplyScalar(v);
  return w?k.lerp(coul("#ffe295"),w):k;
}
export function tdBall(n,c,x,y,z,a,b=a,d=a,m="lisse",rot={}){
  const tiny=allege()&&Math.max(a,b,d)<.066;
  const g=tiny?OCTET:(a>.042&&!allege()&&a+b+d>.29)?PERLE:MINI;
  return n.add(m,g,c,{x,y,z,sx:a,sy:b,sz:d,...rot});
}
export function tdRod(n,c,p,q,r=.022,end=r,m="lisse",s=5){return barre(n,m,c,p,q,r,allege()?Math.min(s,Math.max(r,end)<.056?3:5):s,end)}
export function tdLine(n,c,p,r=.018,m="lisse",s=4){
  const sides=allege()?3:s,dir=new THREE.Vector3,quat=new THREE.Quaternion;
  const ring=forme("trait"+sides,()=>new THREE.CylinderGeometry(.5,.5,1,sides,1,true));
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i];
    dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);let h=dir.length();
    if(h<1e-6)continue;
    const turn=new THREE.Euler();turn.setFromQuaternion(quat.setFromUnitVectors(HAUT,dir.normalize()),"YXZ");
    n.add(m,ring,c,{x:(a[0]+b[0])*.5,y:(a[1]+b[1])*.5,z:(a[2]+b[2])*.5,rx:turn.x,ry:turn.y,rz:turn.z,sx:r,sz:r,sy:h+.24*r})
  }
}
export function tdArc(n,c,x,y,z,rx,ry,r,lo=0,hi=Math.PI,steps=12,m="lisse"){
  const pts=[];
  for(let k=0;k<=steps;k++){const a=lo+(hi-lo)*k/steps;pts.push([x+rx*Math.cos(a),y+ry*Math.sin(a),z])}
  tdLine(n,c,pts,r,m,4)
}
export function tdRim(n,c,x,y,z,r,h=.026,m="lisse",q=14,sz=1){
  n.cyl(m,c,r,r,h,q,x,y-h/2,z,{sz,ouvert:true})
}
export function tdRing(n,c,x,y,z,r,t=.015,m="lisse",q=16,sz=1){
  if(allege()){n.tour(m,c,[[r-t,0],[r+t,0],[r,t],[r-t,0]],q,x,y,z,{sz});return}
  n.tour(m,c,[[r-t,-t*.5],[r+t,-t*.7],[r+t,t*.25],[r,t],[r-t,t*.5],[r-t,-t*.5]],q,x,y,z,{sz})
}
export function tdDisc(n,c,x,y,z,r,d=.02,m="lisse",q=12,rot=0){
  n.cyl(m,c,r,r,d,q,x,y-d/2,z,{rx:PI/2,ry:rot})
}
export function tdAround(n,x,y,z,rad,angle,f,scale=1){
  n.dans(x+Math.sin(angle)*rad,y,z+Math.cos(angle)*rad,angle,scale,f)
}
export function tdBand(n,c,p,q,t,m="lisse"){return barre(n,m,c,p,q,t,0,t)}
export function tdDiamond(n,c,x,y,z,w,h,m="lisse",a=0){
  n.plaque(m,c,[[0,h],[w,0],[0,-h],[-w,0]],.009,x,y,z,{ry:a})
}
// Une seule surface continue pour les tissus, barbes, casques et toitures, avec couture refermée.
export function tdSpin(n,mat,c,levels,steps=12,folds=0,wave=0){
  if(allege()&&steps>10)steps=Math.max(9,Math.ceil(steps*.68));
  const p=[],t=[],rgb=[],b=new THREE.BufferGeometry;
  for(let k=0;k<levels.length;k++){
    const [y,rx,rz=rx,cz=0,cx=0,v=1,ft=1]=levels[k];
    for(let i=0;i<steps;i++){
      const u=TAU*i/steps,F=1+folds*ft*cos(u*5+.35*sin(k*.72)),h=ft*wave;
      p.push(cx+rx*F*sin(u),y+h*(sin(3*u)+.43*sin(5*u+.7)),cz+rz*F*cos(u));
      rgb.push(v*(1+folds*cos(u*5)*.8));
      if(k){let a=(k-1)*steps+i,d=(k-1)*steps+(i+1)%steps;t.push(a,d,a+steps,d,d+steps,a+steps)}
    }
  }
  b.setAttribute("position",new THREE.Float32BufferAttribute(p,3));b.setIndex(t);b.computeVertexNormals();
  n.add(mat,b,c);
  let lot=n.lots[mat]?.c;
  if(lot){let offset=lot.length-3*t.length;for(let i=0;i<t.length;i++){let gain=rgb[t[i]];for(let a=0;a<3;a++)lot[offset++]*=gain}}
}
export function tdLeaf(n,c,p,q,w,mat="feuille",twist=0){
  const a=new THREE.Vector3(...p),b=new THREE.Vector3(...q),d=b.clone().sub(a).normalize(),u=new THREE.Vector3(0,0,1);
  if(Math.abs(d.z)>.91)u.set(0,1,0);
  u.cross(d).normalize().applyAxisAngle(d,twist);
  const mid=a.clone().lerp(b,.45),r=mid.clone().addScaledVector(u,w),l=mid.clone().addScaledVector(u,-w),v=mid.clone().addScaledVector(d.clone().cross(u),w*.45);
  const g=new THREE.BufferGeometry;g.setAttribute("position",new THREE.Float32BufferAttribute([a,r,b,l,v].flatMap(h=>h.toArray()),3));g.setIndex([0,1,4,1,2,4,2,3,4,3,0,4,0,3,2,2,1,0]);g.computeVertexNormals();n.add(mat,g,c)
}
export function tdFooting(n,x,y,z,sx,sz,c="#737777",mat="pierre"){
  n.cyl(mat,c,1,.96,.095,14,x,y-.09,z,{sx,sz})
}
// Les pièces ont été assemblées en triangles indépendants. Ne partager les sommets
// qu'à couleur, normale et articulation identiques pour garder plis et arêtes nets.
export function tdIndex(geo){
  if(geo.index||geo.morphAttributes.position)return;
  const {position:p,normal:n,color:c,skinIndex:b,skinWeight:w}=geo.attributes;
  if(!p||!n||!c||p.count<320||p.itemSize!==3||c.itemSize!==3||Object.keys(geo.attributes).length!==(b?5:3))return;
  const N=p.count,P=p.array,V=n.array,C=c.array,B=b?.array,W=w?.array;
  const mask=(1<<Math.ceil(Math.log2(N*1.72)))-1,hash=new Uint32Array(mask+1),ix=new Uint32Array(N);
  let u=0;
  for(let i=0;i<N;i++){
    const a=3*i;
    let h=(Math.imul(P[a]*65536,73856093)^Math.imul(P[a+1]*65536,19349663)^Math.imul(P[a+2]*65536,83492791)^Math.imul(V[a]*8192,60493)^Math.imul(V[a+1]*8192,1664525)^(b?Math.imul(B[4*i],15485863):0))&mask;
    for(;;h=(h+1)&mask){
      const k=hash[h]-1;
      if(k<0){
        hash[h]=u+1;ix[i]=u;
        if(i!==u){
          for(let j=0;j<3;j++){P[u*3+j]=P[a+j];V[u*3+j]=V[a+j];C[u*3+j]=C[a+j]}
          if(b)for(let j=0;j<4;j++){B[u*4+j]=B[i*4+j];W[u*4+j]=W[i*4+j]}
        }
        u++;break
      }
      const d=3*k;
      if(P[d]!==P[a]||P[d+1]!==P[a+1]||P[d+2]!==P[a+2]||V[d]!==V[a]||V[d+1]!==V[a+1]||V[d+2]!==V[a+2]||C[d]!==C[a]||C[d+1]!==C[a+1]||C[d+2]!==C[a+2])continue;
      if(b){
        let diff=false;
        for(let j=0;j<4;j++)if(B[k*4+j]!==B[i*4+j]||W[k*4+j]!==W[i*4+j]){diff=true;break}
        if(diff)continue
      }
      ix[i]=k;break
    }
  }
  for(const [name,attr] of Object.entries(geo.attributes))geo.setAttribute(name,new THREE.BufferAttribute(attr.array.slice(0,u*attr.itemSize),attr.itemSize,attr.normalized));
  geo.setIndex(new THREE.BufferAttribute(u<65535?new Uint16Array(ix):ix,1))
}

/* Figurines. Repères communs en unités de la figurine, avant application de sa taille. */
export function tdFigure(n,o){
 const skin=o.peau||PEAUX[(o.p||0)%6],hair=o.chev||CHEV[(o.ch||0)%7],top=o.haut||BORDEAUX2,coat=o.veste||top,pants=o.bas||"#34355a",boot=o.pieds||"#38272a";
 const h=o.assis?-.14:0,T=.9+h,hob=o.coupe==="boucles",role=o.role,elf=["elrond","legolas","arwen","galadriel"].includes(role),wiz=["gandalf","saroumane","blanc"].includes(role),dwarf=role==="gimli";
 const gold=elf?"#eac879":dwarf?"#e3a042":"#dba850",seam=wiz?tdTone(top,.66):tdTone(coat,.6),trim=elf||dwarf?gold:wiz?tdTone(top,1.24):"#e6c793";
 let C=(role==="legolas"?"#d6a64c":role==="galadriel"?"#cf9951":role==="eowyn"?"#ad7945":role==="arwen"?"#301f22":hair);
 if(o.robe&&!o.assis){
  tdSpin(n,"tissu",top,[[.025,.214,.203,0,0,.62],[.06,.228,.215,0,0,.96],[.18,.19,.172,0,0,1.02],[.4,.124,.116,0,0,.82],[.49,.117,.11]],20,.074,.008);
  for(let k of [-1,1]){tdRod(n,trim,[k*.033,.48,.106],[k*.063,.06,.202],.013,.018);tdBall(n,boot,k*.069,.042,.105,.065,.037,.106)}
  tdRing(n,trim,0,.061,0,.215,.009,"tissu",20,.96)
 }else for(let k of [-1,1]){
  const knee=o.monte?[k*.29,.16,.154]:o.assis?[k*.074,.267,.233]:[k*.071,.243,k*(o.pas||0)*.5],foot=o.monte?[k*.325,-.18,.068]:o.assis?[k*.074,.022,.256]:[k*.072,.02,k*(o.pas||0)];
  tdRod(n,pants,[k*.067,.432+h,0],knee,.138,.119,"tissu",7);
  tdBall(n,pants,...knee,.061,.061,.063);
  tdRod(n,hob?skin:boot,knee,foot,.095,.074,"lisse",7);
  const mid=knee.map((v,i)=>v*.82+foot[i]*.18);
  tdRod(n,hob?tdTone(pants,1.24):tdTone(boot,1.6),knee,mid,.13,.133,"lisse",7);
  const [x,y,z]=foot;
  if(hob){
   tdBall(n,skin,x,y+.019,z+.042,.066,.044,.116);
   for(let j=0;j<3;j++)tdBall(n,skin,x+k*(j-1)*.037,y+.015,z+.14-j*.012,.025,.026,.037);
   for(let j=-1;j<2;j++)tdBall(n,tdTone(hair,1.14),x+j*.029,y+.06,z+.062+.01*cos(j*3),.023,.014,.032)
  }else{
   tdBall(n,"#2b1d20",x,y+.004,z+.03,.062,.025,.115);
   tdBall(n,boot,x,y+.037,z+.022,.06,.056,.112);
   if(!allege())tdBall(n,tdTone(boot,1.42),x,y+.07,z+.042,.05,.018,.023)
  }
 }
 const w=dwarf?1.13:1;
 tdSpin(n,"tissu",coat,[[.369+h,.124*w,.09,0,0,.66],[.395+h,.134*w,.103],[.48+h,.119*w,.091],[.63+h,.147*w,.116],[.696+h,.153*w,.094],[.736+h,.097,.079],[.756+h,.047,.045]],12);
 if(o.veste||hob||elf){
  n.plaque("tissu",top,[[-.073,.711],[0,.54],[.073,.711],[0,.746]],.014,0,h,.106);
  for(let k of [-1,1]){
   tdRod(n,trim,[k*.076,.719+h,.113],[k*.012,.543+h,.126],.021,.013);
   if(!allege()&&o.veste)for(let f=0;f<3;f++)tdBall(n,gold,k*.048,.504+f*.044+h,.113,.009,.009,.009)
  }
 }
 n.cyl("lisse",wiz&&role!=="gandalf"?"#bfad95":"#5d3823",.131*w,.131*w,.047,12,0,.444+h,0,{sz:.78});
 bx(n,"lisse",gold,.06,.044,.021,0,.445+h,.102);
 bx(n,"lisse","#6c4225",.033,.021,.023,0,.456+h,.105);
 if(o.sac||role==="aragorn"||role==="legolas"||role==="boromir"||role==="gandalf"){
  tdBand(n,"#71432c",[.122,.711+h,.075],[-.094,.469+h,.101],.032);
  tdBall(n,"#9c6337",-.127,.437+h,.043,.046,.054,.04);
  tdDiamond(n,gold,-.125,.451+h,.08,.019,.016)
 }
 n.cyl("lisse",skin,.051,.056,.12,8,0,.729+h);
 tdRing(n,hob?"#e9d8b8":seam,0,.727+h,0,.088,.021,"tissu",10,.85);
 if(o.capeC||elf||wiz||role==="aragorn"||role==="boromir"||dwarf){
  tdBall(n,gold,0,.704+h,.122,.027,.027,.013);
  tdDiamond(n,wiz?"#95ccdc":elf?"#a4e4cc":"#478364",0,.704+h,.137,.014,.024);
  if(role==="frodon")tdArc(n,"#f8b840",0,.635+h,.139,.028,.027,.013,0,TAU,10)
 }
 const hand=(k,p)=>{
  const [a,b]=(POSES[p]||p).map(([x,y,z])=>[k*x,h+y,z]);
  if(p!==RENTRE)tdArm(n,o,k,[k*.126,.688+h,0],a,b,skin);return b
 };
 const mg=hand(-1,o.g||"bas"),md=hand(1,o.d||"bas");
 n.boule("lisse",skin,.129,0,T,.008,{n:allege()?10:14,sx:1.04,sy:1.075,sz:1.02});
 const eye=role==="frodon"?"#28435a":role==="legolas"?"#375660":"#291a22",brow=tdTone(C,wiz?.31:.72);
 for(let k of [-1,1]){
  if(!elf)tdBall(n,skin,k*.127,T+.002,0,.027,.039,.025);
  else if(role!=="legolas")JLsingle(n,k,T,skin);
  tdBall(n,eye,k*.049,T+.009,.13,.0165,.022,.010);
  tdBall(n,"#fff8dd",k*.049-.004,T+.017,.14,.006,.006,.004);
  tdRod(n,brow,[k*.026,T+(wiz?.029:.045),.134],[k*.073,T+(wiz?.047:.042),.117],wiz?.019:.012,.008);
  if(hob||elf)tdBall(n,coul(skin).clone().lerp(coul("#d57456"),.49),k*.079,T-.025,.112,.024,.012,.007,"lisse",{ry:k*.66});
 }
 tdBall(n,tdTone(skin,.94),0,T-.016,.137,.019,.018,.018);
 if(!wiz&&!dwarf&&role!=="aragorn"){
  const lip=coul(skin).clone().lerp(coul("#652727"),.76),s=hob?.008:0;
  tdLine(n,lip,[[-.024,T-.053+s,.127],[0,T-.054,.131],[.024,T-.053+s,.127]],.009)
 }
 if(o.coupe!=="aucun"){
  if(o.coupe==="long")tdLong(n,T,hair,wiz?.38:.233);
  else{
   n.boule("lisse",hair,.146,0,T+.047,-.034,{n:10,sy:.93,sz:.96});
   if(hob){
    const R=hasard(({frodon:15,sam:32,merry:46,pippin:12})[role]||8);
    for(let i=0;i<13;i++){
     let a=TAU*i/13,f=cos(a),r=R(.045,.065),y=.04+.048*f+.011*sin(i*2);
     tdBall(n,tdTone(hair,R(.82,1.35)),sin(a)*.12,T+y,.109*f-.014,r,r*.995,r);
     if(i%2===0)tdBall(n,tdTone(hair,R(1,1.32)),sin(a+.35)*.081,T+.119+.015*sin(i),.088*cos(a+.35)-.016,.063,.058,.061);
    }
   }else for(let i of [-1,1])tdBall(n,hair,i*.105,T+.043,-.021,.046,.067,.067);
  }
 }
 o.plus?.(n,{T,mg,md,h});
 if(dwarf&&!o.hacheMobile)tdAxe(n,.219,.52+h,.129,false);
 if(o.haut===ROHAN||o.haut==="#3a3a44"){
  tdRing(n,"#bca472",0,T+.027,0,.147,.012,"lisse",12);
  for(let k of [-1,1]){
   tdBall(n,"#988c75",k*.119,T-.013,.054,.026,.058,.043);
   tdBall(n,"#bdb19a",k*.15,.689+h,0,.075,.05,.093)
  }
  tdBand(n,"#c4ab70",[0,T+.102,.104],[0,T-.029,.153],.019)
 }
 if(elf){tdDiamond(n,"#eacc82",0,T+.069,.136,.021,.04);tdArc(n,"#dbbb79",0,T+.106,.13,.11,.041,.01,PI,2*PI,8)}
}
function JLsingle(n,k,y,c){tdRod(n,c,[k*.103,y,0],[k*.189,y+.079,-.027],.064,.004)}
export function tdArm(n,o,k,a,b,d,skin){
 const c=o.veste||o.haut||BORDEAUX2,r=o.robe,leather=o.coupe==="long"&&!r,lt=tdTone(c,1.27);
 tdBall(n,c,...a,.054,.056,.055);
 tdRod(n,c,a,b,.101,.082,"tissu",7);
 tdBall(n,c,...b,.043,.043,.043);
 let cuff=b.map((v,i)=>v*.21+d[i]*.79);
 tdRod(n,leather?"#71442b":c,b,cuff,.081,r?.113:.067,"tissu",7);
 tdRod(n,leather?"#bb8447":lt,cuff,d,r?.116:.075,r?.12:.071,"tissu",7);
 tdBall(n,skin,...d,.045,.049,.043);
 if(!allege())tdBall(n,skin,d[0]-k*.027,d[1]+.014,d[2]+.025,.021,.028,.018)
}
export function tdHat(n,y,c){
 n.pousse(0,y+.088,-.005,0,1,-.085,.024);
 tdSpin(n,"tissu",c,[[-.009,.122,.122,0,0,.65,0],[-.03,.319,.316,0,0,.74],[.001,.32,.317,0,0,.95],[.022,.215,.21,0,0,1.06],[.044,.16,.161,0,0,.8,0],[.112,.14,.136,-.022,0,.96,.2],[.266,.091,.092,-.069,-.009,1.05,.25],[.372,.064,.06,-.113,.011,1.1,.24],[.443,.043,.043,-.185,.033,1,.1],[.5,.022,.023,-.235,.065,1,.1],[.526,.001,.001,-.311,.088]],22,.027,.019);
 tdSpin(n,"tissu",tdTone(c,.6),[[.04,.168,.17,-.001],[.082,.159,.155,-.013]],16);
 tdRod(n,"#9a8056",[-.117,.048,.118],[-.156,.22,.031],.012,.003);n.tire()
}
export function tdLong(n,y,c,len){
 n.boule("lisse",c,.147,0,y+.051,-.04,{n:12,sy:.95,sz:.97});
 tdSpin(n,"lisse",c,[[y-len,.093,.037,-.14,0,.7],[y-len*.73,.151,.058,-.118],[y-.01,.149,.081,-.067],[y+.088,.127,.089,-.035]],16,.069,.012);
 for(let k of [-1,1]){
  tdBall(n,c,.115*k,y+.063,.017,.041,.094,.084,"lisse",{rz:.28*k});
  tdRod(n,tdTone(c,1.14),[k*.121,y+.066,.067],[k*.143,y-len*.9,-.058],.055,.019,"lisse",7);
  tdRod(n,tdTone(c,.86),[k*.081,y+.096,-.095],[k*.074,y-len-.009,-.15],.079,.009,"lisse",6);
 }
}
export function tdBeard(n,y,c,len,w){
 const l=y-.033;
 tdSpin(n,"lisse",c,[[l-len,.012,.016,.155,0,.85],[l-len*.75,w*.64,.049,.142],[l-len*.34,w*.96,.076,.098],[l-.049,w*1.14,.082,.062],[l,w*1.15,.06,.061,0,.78]],14,.063,.006);
 for(let k of [-1,1]){
  tdRod(n,tdTone(c,1.07),[k*.12,y+.015,.055],[k*.08,l-.06,.109],.042,.057);
  tdBall(n,tdTone(c,1.14),k*.04,l-.011,.137,.051,.022,.027,"lisse",{rz:-k*.34});
  if(len>.18)tdRod(n,tdTone(c,1.06),[k*.051,l-.07,.154],[k*.019,l-len*.94,.177],.041,.006);
 }
}
export function tdCape(n,c,len,w,y){
 const L=Math.min(y-.023,len);
 let cloth=(u,v)=>{let a=(u-.5)*3.54,x=w*(.82+v*.49),f=cos(10*PI*u+v*.7);
  return [x*sin(a),y+.02-v*L+v*v*(.013*f-.01)+.02*cos(a),-.025-(.111+v*.145+.019*f)*cos(a)-v*.061]};
 etoffe(n,c,cloth,allege()?10:16,5);
 for(let u of [.012,.988])tdLine(n,tdTone(c,1.45),[0,.33,.7,1].map(v=>cloth(u,v)),.012,"tissu");
 for(let k of [-1,1])tdBall(n,c,.108*k,y-.004,.008,.088,.047,.105,"tissu",{rz:-k*.12});
}
export function tdPack(n,h){
 n.dans(0,h,0,0,1,()=>{
  bx(n,"tissu","#94673a",.261,.286,.151,0,.413,-.175);
  bx(n,"lisse","#b38852",.282,.103,.159,0,.596,-.183);
  for(let k of [-1,1]){
   bx(n,"lisse","#563621",.034,.292,.018,k*.084,.417,-.266);bx(n,"lisse","#d9a964",.046,.036,.023,k*.084,.565,-.279);
   tdRod(n,"#855e32",[k*.081,.68,-.236],[k*.1,.718,.056],.028)
  }
  tdRod(n,"#86936b",[-.183,.711,-.186],[.183,.711,-.186],.112,.112,"tissu",10);
  for(let k of [-1,1])tdRod(n,"#61492f",[k*.095,.711,-.186],[k*.12,.711,-.186],.117,.117,"lisse",10);
  tdDisc(n,"#53606c",0,.522,-.289,.085,.037,"metal");
  tdDisc(n,"#a4acb5",0,.522,-.312,.067,.014,"lisse");
  tdRod(n,"#514239",[0,.48,-.308],[.032,.337,-.315],.027);
 })
}
export function tdDwarf(n,y){
 tdBeard(n,y,"#a53f21",.336,.14);
 const bronze="#bb7841";
 for(let k of [-1,1]){
  for(let i=0;i<5;i++)tdBall(n,i%2?"#b64c29":"#cd5b29",k*(.089-.008*i),y-.098-.047*i,.153,.037,.046,.039);
  tdRim(n,"#e8ae51",k*.056,y-.282,.152,.04,.031,"lisse",8);
  bx(n,"metal","#8c7c70",.04,.13,.09,k*.132,y-.069,.029)
 }
 n.dome("metal","#857974",.16,0,y+.033,0,{n:12,sy:1.05});
 tdRing(n,bronze,0,y+.04,0,.163,.017,"lisse",14);
 tdBand(n,bronze,[0,y+.187,.032],[0,y+.05,.168],.039);
 bx(n,"metal","#bbb6aa",.031,.118,.026,0,y-.054,.157);
 tdDiamond(n,"#da9141",0,y+.069,.174,.046,.061)
}
export function tdAxe(n,x,y,z,moving){
 n.dans(x,y,z,-.75,1,()=>{
  tdRod(n,"#743f25",[0,-.292,0],[0,.446,0],.039);
  for(let k of [-1,1]){
   let blade=[[0,.05],[k*.142,.103],[k*.197,.134],[k*.218,.007],[k*.19,-.126],[k*.133,-.088],[0,-.043]];
   n.plaque("metal","#b4bbc8",blade,.032,0,.341,0);
   n.plaque("lisse","#606174",blade.map(([a,b])=>[a*.78,b*.66]),.035,0,.341,0);
  }
  tdRim(n,"#bc884a",0,.342,0,.035,.149,"lisse",7)
 })
}
export function tdShield(n,x,y,z,a,c,r){
 n.dans(x,y,z,a,r,()=>{
  tdDisc(n,c,0,0,0,1,.18,"lisse",18);
  tdArc(n,"#d4ab67",0,0,.1,.92,.92,.111,0,TAU,16);
  tdBall(n,"#d2ba92",0,0,.12,.28,.28,.141,"metal");
  for(let i=0;i<8;i++){const u=i*PI/4;tdLeaf(n,"#ead1a0",[.34*sin(u),.34*cos(u),.102],[.75*sin(u),.75*cos(u),.102],.086,"lisse")}
 })
}
export function tdStaff(n,p,c,h,s){
 const [x,y,z]=p,b=y+h-.48;
 tdRod(n,c,[x,y-.5,z+.02],[x,b,z-.02],.042,.047,"lisse",7);
 for(let k of [-1,1])tdLine(n,tdTone(c,1.34),[[x,b-.115,z-.02],[x+.057*k,b-.001,z-.02],[x+.034*k,b+.094,z-.022]],.027);
 tdBall(n,s||c,x,b+.044,z-.021,.041,.075,.04,s?"lumineux":"lisse");
 for(let f of [-.16,-.13])tdRim(n,"#b5965d",x,b+f,z-.016,.031,.018,"lisse",7)
}
export function tdSword(n,p,c,h,m){
 const [x,y,z]=p;
 tdRod(n,"#564032",[x,y-.111,z],[x,y,z+.016],.036);
 tdRod(n,"#e0b364",[x-.081,y,z+.016],[x+.081,y,z+.016],.03);
 tdBall(n,"#c9a764",x,y-.115,z,.024);
 tdRod(n,c,[x,y,z+.016],[x,y+h*.88,z+.108],.05,.032,m,4);
 tdRod(n,c,[x,y+h*.88,z+.108],[x,y+h,z+.12],.032,.001,m,4)
}
export function tdBow(n,y){
 const a=[[-.146,y-.727,-.144],[-.23,y-.61,-.12],[-.28,y-.336,-.115],[-.225,y-.085,-.136],[-.142,y+.041,-.16]];
 tdLine(n,"#b0803f",a,.027);tdRod(n,"#e3d6ae",a[0],a[4],.008);
 for(let i=0;i<4;i++)tdLeaf(n,"#dad9c9",[.23+.02*i,.863,-.14],[.276+.02*i,.943,-.14],.018)
}
export function tdWalker(n,c,hair,skin){
 for(let k of [-1,1]){
  tdBall(n,hair,k*.097,.781,.045,.038,.045,.04,"tissu");
  tdBall(n,"#fff3d4",k*.043-.004,.764,.124,.005,.006,.005,"tissu");
  tdRod(n,"#62462c",[k*.055,.556,-.228],[k*.066,.413,-.228],.022,.022,"tissu")
 }
 bx(n,"tissu","#d9a65a",.052,.038,.017,0,.368,.132);
 tdRing(n,tdTone(c,.63),0,.598,0,.093,.032,"tissu",12);
 tdBall(n,"#e8bf72",0,.582,.119,.022,.02,.012,"tissu")
}

/* Animaux et créatures. Les nouveaux volumes sont solidaires des articulations existantes. */
export function tdHorse(n,{c:coat="#7a4a30",crin:mane="#2e1c1a",selle:saddle=CUIR,tapis:rug="#c2452f",tache:spots=null}){
 const black=coat===NOIRC.c,leather=black?"#403545":"#543120",buckle=black?"#9d9290":"#dfaf62",muzzle=black?"#29232b":coul(coat).clone().lerp(coul("#403033"),.48);
 n.boule("lisse",coat,.304,0,.972,-.324,{n:12,sy:1.09,sz:1.07});
 n.boule("lisse",coat,.295,0,.951,.015,{n:12,sy:.956,sz:1.86});
 n.boule("lisse",coat,.287,0,.995,.335,{n:12,sy:1.16,sz:1.02});
 fuseau(n,"lisse",coat,[[0,.892,.259,.175],[0,1.087,.41,.209,.257],[0,1.337,.558,.15,.212],[0,1.536,.724,.129,.15],[0,1.57,.807,.125]],{n:10,nu:10});
 n.boule("lisse",coat,.167,0,1.535,.812,{n:10,sy:.948,sz:1.085});
 tdRod(n,coat,[0,1.589,.849],[0,1.356,1.145],.266,.156,"lisse",9);
 n.boule("lisse",muzzle,.098,0,1.357,1.137,{n:9,sy:.86,sz:1.07});
 for(const k of [-1,1]){
  tdRod(n,coat,[.082*k,1.637,.789],[.127*k,1.815,.751],.094,.008);
  tdRod(n,muzzle,[.088*k,1.667,.823],[.118*k,1.786,.773],.046,.003);
  tdBall(n,black?"#e56231":"#211719",.139*k,1.562,.911,.027,.028,.021);
  tdBall(n,"#fbdfba",.151*k,1.571,.92,.009);
  tdBall(n,"#211722",.056*k,1.38,1.212,.019,.016,.009);
  tdLine(n,leather,[[.114*k,1.65,.807],[.161*k,1.491,.86],[.084*k,1.405,1.094]],.025);
  tdLine(n,leather,[[.084*k,1.405,1.094],[.19*k,1.313,.751],[.166*k,1.28,.222]],.014);
  tdBall(n,buckle,k*.108,1.427,1.063,.024);
  tdLine(n,leather,[[k*.198,1.21,.4],[k*.284,.985,.41],[k*.146,.8,.565]],.043);
  if(saddle){
   n.plaque("tissu",rug,[[-.284,.13],[.226,.15],[.271,-.178],[.026,-.283],[-.241,-.213]],.041,.277*k,1.044,-.029,{ry:PI/2});
   tdLine(n,buckle,[[.303*k,.865,-.282],[.303*k,.79,-.062],[.303*k,.85,.206]],.025);
   tdDiamond(n,buckle,.309*k,.935,-.046,.06,.085,"lisse",PI/2);
  }
 }
 tdLine(n,leather,[[-.088,1.411,1.094],[0,1.491,1.124],[.088,1.411,1.094]],.029);
 if(!black)tdRod(n,"#eadcc2",[0,1.632,.965],[0,1.457,1.126],.051,.02);
 if(spots)for(const [x,y,z,r] of [[.2,1.02,-.3,.17],[-.2,.98,.1,.19],[.18,.95,.32,.16],[0,1.2,.56,.13]])tdBall(n,spots,x,y,z,r);
 for(let i=0;i<8;i++){
  const y=1.697-i*.067,z=.74-i*.063;
  tdBall(n,i%2?mane:tdTone(mane,1.25),0,y,z,.067,.088,.097);
  tdRod(n,mane,[0,y,z],[i%2?.082:-.08,y-.17,z-.077],.087,.022)
 }
 fuseau(n,"lisse",mane,[[0,1.123,-.52,.059],[0,1.115,-.733,.086],[.03,.944,-.871,.097],[.037,.641,-.921,.076],[.094,.427,-1.035,.035]],{n:7,nu:10});
 if(saddle)tdBall(n,saddle,0,1.209,0,.235,.093,.267);
 else n.tore("lisse",leather,.304,.024,0,.985,.379,{n:12});
 if(black)for(let k of [-1,1])tdRod(n,"#665868",[k*.112,1.658,.805],[k*.062,1.591,.999],.042,.011)
}
export function tdHoof(n,c,x,y,z){
 const rear=z<0,k=rear?.092:-.028;
 tdRod(n,c,[0,.15,0],[0,-.29,k],.193,.116,"lisse",7);
 tdBall(n,c,0,-.29,k,.067,.078,.075);
 tdRod(n,c,[0,-.29,k],[0,-.459,rear?-.063:.024],.106,.094);
 tdRod(n,c,[0,-.459,rear?-.063:.024],[0,-.721,-.015],.096,.072);
 tdBall(n,c,0,-.72,-.015,.054,.072,.062);
 tdRod(n,c,[0,-.717,-.026],[0,-.801,.021],.084,.099);
 n.cyl("lisse","#32232b",.053,.066,.081,8,0,-.86,.031,{sz:1.16})
}
export function tdWraith(n,h,riding){
 const y=h*.78;
 tdSpin(n,"tissu","#211d29",[[h-.154,.181,.164,-.036,0,.66],[h-.061,.159,.162,-.022],[h+.032,.158,.15,.012],[h+.134,.133,.122,-.005],[h+.189,.078,.078,-.054],[h+.199,.005,.006,-.158]],14,.04,.01);
 n.plaque("lisse","#07050b",[[-.116,-.11],[-.093,.025],[0,.108],[.093,.025],[.116,-.11],[0,-.158]],.026,0,h,.172);
 tdLine(n,"#403842",[[-.13,h-.102,.174],[-.095,h+.052,.182],[0,h+.122,.177],[.095,h+.052,.182],[.13,h-.102,.174]],.023);
 for(let k of [-1,1]){
  tdBall(n,"#332d3a",k*.143,y+.029,.007,.097,.068,.139);
  tdLine(n,"#4d4754",[[k*.191,y+.074,0],[k*.136,y+.02,.131],[k*.032,y-.032,.155]],.018);
  tdRod(n,"#302b37",[k*.085,y,.13],[k*(riding?.245:.182),riding?.243:.067,.279],.045,.009);
  if(!allege())for(let j=0;j<3;j++)tdBall(n,"#78717a",k*(.03+j*.027),y-.034+j*.014,.161,.011);
 }
}
export function tdUruk(n,pike){
 for(let k of [-1,1]){
  tdBall(n,"#625964",k*.207,.796,0,.103,.08,.114);
  tdRod(n,"#4d4651",[k*.109,.985,-.056],[k*.126,1.022,.135],.056);
  tdBall(n,"#ff9b37",k*.054,1.019,.15,.022,.009,.009);
  tdRod(n,"#716a70",[k*.104,.483,-.083],[k*.147,.161,-.028],.054,.031);
 }
 tdRim(n,"#86664c",0,.501,0,.19,.05,"lisse",8);
 tdBand(n,"#787078",[-.146,.815,-.132],[.136,.519,-.139],.036);
 tdBand(n,"#625c68",[0,1.174,-.086],[0,1.175,.107],.071);
 if(pike)tdRod(n,"#b8b2ae",[.298,1.619,.061],[.303,1.88,.032],.092,.002,"lisse",4);
 else tdDiamond(n,"#d1c9bd",-.26,.61,.201,.066,.143)
}
export function tdWing(n,k){
 const surf=(s,t)=>{const a=s*1.48-.04,r=.11+1.49*t,sc=Math.sin(s*PI*5)**2;
 return [k*sin(a)*r,.057+cos(a)*r*.83-.22*t*t-.186*sc*t**3,-.244-.408*t+.093*sin(t*PI)*sc]};
 etoffe(n,"#39202a",surf,allege()?15:30,5);
 for(let i=0;i<=5;i++){
  const s=i/5,v=surf(s,1);
  tdRod(n,"#1b111a",surf(s,0),v,.088,.031,"lisse",6);
  tdRod(n,"#572d27",v,[v[0]+.05*k,v[1]+(i<3?.081:-.09),v[2]-.018],.037,.002);
  if(i<5)tdLine(n,"#8c3822",[surf(s,.97),surf(s+.1,.965),surf(s+.2,.97)],.018)
 }
}
export function tdDemon(n){
 const blaze="#ec5316",coal="#21181f";
 tdBall(n,coal,0,1.974,.415,.245,.224,.258);
 tdBall(n,"#22141b",0,1.85,.58,.188,.128,.17);
 tdBall(n,"#090911",0,1.819,.694,.148,.061,.078);
 for(let k of [-1,1]){
  fuseau(n,"lisse","#23161b",[[.11*k,2.053,.457,.109],[.299*k,2.19,.413,.094],[.446*k,2.11,.354,.07],[.454*k,1.973,.369,.05],[.382*k,1.915,.464,.034],[.329*k,2.008,.512,.008]],{n:8,nu:17});
  tdRod(n,coal,[k*.019,1.989,.664],[k*.203,2.075,.566],.067,.095);
  tdRod(n,"#ffc043",[k*.032,1.959,.679],[k*.134,2.001,.642],.034,.046,"lumineux");
  tdRod(n,"#ffd693",[k*.084,1.861,.743],[k*.073,1.78,.764],.039,.002);
  tdBall(n,coal,k*.402,1.639,.18,.179,.176,.204);
  for(let i=0;i<4;i++){
   tdRod(n,i%2?"#4d2723":coal,[k*(.28+.041*i),1.705,.276-.066*i],[k*(.39+.079*i),1.935+.032*i,.213-.082*i],.111,.007);
   tdRod(n,i%2?blaze:"#ff9a19",[k*(.19+.047*i),1.75,.285-.088*i],[k*(.23+.082*i),2.223+.18*sin(i*3.47),.138-.083*i],.139,.004,"lumineux",5);
   tdRod(n,"#342129",[k*.284,.086,.13],[k*(.151+.083*i),0,.323],.068,.022);
  }
  for(let i=0;i<3;i++)tdLine(n,blaze,[[k*.319,1.61-.115*i,.343],[k*.232,1.59-.115*i,.401],[k*.091,1.514-.113*i,.431-i*.04]],.021,"lumineux");
  tdBall(n,coal,k*.272,.661,.121,.133,.159,.128);
 }
 tdRod(n,blaze,[0,1.74,.371],[0,1.292,.314],.036,.022,"lumineux");
}
export function tdFist(n,k){
 tdBall(n,"#301c1b",0,-.056,.027,.138,.152,.137);
 tdBall(n,"#22151a",k*.055,-.555,k>0?.29:.228,.104,.116,.097);
 for(let i=0;i<3;i++)tdBall(n,"#5e3028",k*.066,-.601+i*.052,k>0?.367:.309,.047,.03,.029)
}
export function tdFell(n){
 for(let k of [-1,1]){
  tdRod(n,"#59424a",[k*.085,1.759,.773],[k*.19,1.945,.492],.103,.006);
  tdBall(n,"#e07728",k*.081,1.775,.9,.025,.023,.02,"lumineux");
  for(let j=0;j<4;j++)tdRod(n,"#c6af8b",[k*.049,1.696,.876+j*.043],[k*.042,1.634,.893+j*.043],.023,.002);
  tdLine(n,"#866b53",[[k*.061,1.674,.92],[k*.139,1.47,.669],[k*.266,1.31,.123]],.017);
 }
 tdRod(n,"#50323a",[0,1.632,.782],[0,1.557,1.049],.123,.067);
 for(let i=0;i<6;i++)tdRod(n,"#17121b",[0,1.135+.102*i,.228+.041*i],[0,1.31+.092*i,.067+.042*i],.089,.001);
}
export function tdWingBone(n,f){
 let p=f(0,0);
 for(let j=1;j<=8;j++){let q=f(j/8,0);tdRod(n,"#4e4048",p,q,.056,.038);p=q}
 for(let i=1;i<=4;i++)tdLine(n,"#59424a",[f(.25,0),f(.11+i*.18,.42),f(.25*i,1)],.024)
}
export function tdMumak(n){
 const gold="#e9b64f",cloth="#a32727";
 for(let k of [-1,1]){
  for(let i=-2;i<=2;i++){
   tdDiamond(n,gold,i*.295,2.802,k*1.038,.128,.181);
   tdDiamond(n,cloth,i*.295,2.802,k*1.046,.083,.125);
   tdBall(n,gold,i*.307,2.435,k*1.007,.043,.071,.04);
  }
  for(let i=-3;i<=3;i++){
   tdDiamond(n,"#e99635",i*.213,4.464,k*.796,.105,.17,"tissu");
   bx(n,"bois","#5e3626",.035,.359,.032,i*.235,3.239,k*.764)
  }
  bx(n,"bois","#bf7344",1.669,.053,.061,0,3.554,k*.741);
  bx(n,"bois","#c98447",1.663,.071,.071,0,3.224,k*.756);
  tdRod(n,gold,[1.912,2.16,k*.342],[2.043,2.037,k*.383],.283,.23);
  tdRod(n,"#70452c",[1.761,2.986,k*.347],[2.019,2.27,k*.352],.061);
  tdRod(n,"#634e3e",[1.829,2.776,k*.459],[2.021,2.75,k*.436],.085,.055);
  tdLine(n,gold,[[1.773,3.38,0],[2.105,3.281,k*.191],[2.202,3.093,k*.21],[2.19,2.889,0]],.057)
 }
 n.plaque("tissu",cloth,[[0,-.323],[.226,-.012],[0,.283],[-.226,-.012]],.055,2.204,3.109,0,{ry:PI/2});
 tdDiamond(n,gold,2.245,3.077,0,.107,.166,"lisse",PI/2);
 for(let k of [-1,1])for(let q of [-1,1]){
  tdBall(n,gold,k*.76,4.539,.726*q,.073);
  tdRod(n,"#e6a553",[k*.766,4.577,q*.759],[0,5.057,0],.035);
 }
}
export function tdEar(n,k){
 for(let i=0;i<4;i++){
  const a=i/3*1.9-.81;
  tdLine(n,"#8f7166",[[-.131,.11,.047*k],[-.414,.12-.25*sin(a),.047*k],[-.48-.34*cos(a),-.555*sin(a),.047*k]],.023)
 }
}
export function tdPrecious(n){
 for(let k of [-1,1]){
  n.plaque("lisse","#b9977b",[[0,0],[k*.106,.048],[k*.049,.008]],.009,.122*k,.014,.019,{ry:-k*.45});
  tdLine(n,"#594332",[[k*.031,.123,.013],[k*.081,.122,-.038],[k*.121,.048,-.057],[k*.128,-.035,-.068]],.007);
  tdBall(n,"#926b50",k*.079,.091,.119,.039,.011,.014,"lisse",{rz:k*.34});
  tdRod(n,"#e7d8b8",[k*.026,-.078,.143],[k*.024,-.064,.146],.009,.005)
 }
}
export function tdSpider(n){
 for(let k of [-1,1]){
  tdBall(n,"#2f181b",k*.119,.667,.389,.092,.084,.144);
  tdRod(n,"#a68560",[k*.124,.668,.494],[k*.058,.509,.532],.069,.003);
  tdLine(n,"#965643",[[k*.181,1.252,-.33],[k*.36,1.211,-.598],[k*.316,1.202,-.852],[k*.153,1.203,-1.016]],.059);
  for(let i=0;i<4;i++){
   tdBall(n,"#563337",k*.29,.818,.029-.163*i,.131,.126,.126);
   tdRod(n,"#2d1f24",[k*.16,.701,.247],[k*.373,.573,.531],.073,.015)
  }
 }
}
export function tdSpiderLeg(n,k,i){
 const a=[k*.327,.206,.024],b=[k*.65,.55,0],c=[k*.988,-.074,.039],d=[k*1.15,-.78,0];
 tdRod(n,"#38212a",[0,0,0],a,.139,.108);tdRod(n,"#4b3533",a,b,.108,.073);
 tdBall(n,"#5a3b33",...b,.063);
 tdRod(n,"#301f23",b,c,.09,.062);
 tdRod(n,"#20141c",c,d,.066,.015);
 for(let j=0;j<3;j++)tdRod(n,"#7e5140",[b[0]+k*.061*j,b[1]-.12*j,.005],[b[0]+k*(.063*j+.102),b[1]-.12*j+.092,.01],.026,.001)
}
export function tdWrapped(n){
 tdBall(n,"#34221e",0,.138,.052,.101,.063,.078);
 tdArc(n,"#e9e3ce",0,.102,.164,.057,.032,.011,3.2,6,6);
 for(let k of [-1,1])tdBall(n,"#241b21",k*.029,.111,.16,.008)
}
export function tdEnt(n,q){
 for(let k of [-1,1]){
  tdLine(n,"#534234",[[k*.034,1.987,.315],[k*.126,2.011,.266],[k*.211,2.115,.144]],.039);
  tdRod(n,"#5e4937",[k*.108,1.84,.249],[k*.054,1.501,.235],.081,.008);
  for(let j=0;j<3;j++)tdRod(n,"#624a35",[k*.085,.084,0],[k*(.085+.059*j),.008,.155-.103*j],.077,.026);
  tdRod(n,"#6e5638",[k*.168,1.584,0],[k*.338,1.849,-.024],.091,.02);
  tdBall(n,"#598438",k*.224,1.708,-.058,.136,.083,.142,"feuille")
 }
 tdRod(n,"#ab7e52",[0,1.966,.256],[0,1.857,.355],.061,.026)
}
export function tdEagle(n){
 for(let k of [-1,1]){
  tdBall(n,"#302120",k*.108,.133,.623,.023);
  tdRod(n,"#e7c68c",[k*.052,.193,.641],[k*.155,.164,.561],.031);
  tdRod(n,"#cea054",[k*.117,-.201,.047],[k*.101,-.311,.16],.038)
 }
 tdRod(n,"#d49529",[0,.06,.778],[0,-.036,.769],.082,.011)
}
export function tdPlumes(n,k){
 for(let i=0;i<9;i++){
  const x=.14+i*.206;
  tdLeaf(n,i%2?"#9c7047":"#ad8053",[x*k,.021,.111],[(x+.168)*k,.022,-.409+.179*sin(x*4.2)],.124,"lisse",PI/2);
 }
}
export function tdSuckers(n,s){
 for(let k of [-1,1])for(let i=0;i<6;i++){
  let t=i/5;tdBall(n,"#b4c890",k*.057+.059*sin(t*3),s*(.214+t*.856),.206+t*.17+.28*t*t,.029,.037,.023)
 }
}
export function tdCrows(n){
 tdBall(n,"#282436",0,.029,.076,.033);
 for(let k of [-1,1])for(let j=0;j<3;j++)tdRod(n,"#302d39",[k*.093,0,.003],[k*(.219-.025*j),.035,-.041-.032*j],.041,.014)
}
export function tdEtincelles(n){
  const r=hasard(134);
  for(let k=0;k<36;k++){
    let t=r(0,1.3);
    tdBall(n,k%2?"#ef5f16":"#ffd06a",r(-.282,.282)*t,.065+r(-.175,.242)*t,-.902-t,.034-.018*t,.028,.056,"lumineux")
  }
  for(let s of [-1,1]){
    tdLine(n,"#ffbe35",[[s*.127,.064,-.244],[s*.094,.118,.126],[s*.055,.36,.606]],.038,"lumineux");
    tdLine(n,"#f78a21",[[s*.044,.351,.844],[s*.142,.341,1.028],[s*.097,.407,1.122]],.024,"lumineux");
    tdBall(n,"#a62b17",s*.088,.419,.839,.049,.043,.039,"lisse")
  }
}
export function tdAileDeFeu(n,s){
  for(const [x,z]of[[.366,.18],[.618,.373],[1.132,.242]])tdLine(n,"#ffcf53",[[.058*s,.018,-.226],[s*x*.63,.049,-.123],[x*s,.018,z]],.035,"lumineux");
  tdLine(n,"#ffe87e",[[0,.013,-.273],[s*.497,.019,-.399],[s*1.038,.017,-.141],[s*1.158,.006,.239]],.042,"lumineux")
}
export function tdCasque(n,y,c,rohan){
  tdRim(n,c,0,y+.024,0,.159,.039,"lisse",11);
  for(let k of [-1,1]){
    tdRod(n,c,[k*.133,y+.045,.051],[k*.114,y-.093,.031],.059,.024,"lisse",5);
    tdBall(n,rohan?"#8b815d":"#686675",k*.132,y-.207,.018,.078,.051,.095)
  }
  bx(n,"lisse",c,.023,.104,.022,0,y-.041,.148);
  tdLine(n,c,[[0,y+.033,.15],[0,y+.158,.062],[0,y+.167,-.037],[0,y+.071,-.141]],.047);
  if(rohan)tdRod(n,"#aa8141",[0,y+.177,0],[0,y+.115,-.224],.046,.026);
  else{
    n.plaque("tissu","#343448",[[-.116,.675],[-.154,.311],[-.083,.283],[0,.248],[.137,.299],[.128,.679]],.029,0,0,-.126);
    for(let s of [-1,1])tdLine(n,"#c1c6ce",[[0,.371,-.147],[0,.503,-.147],[.061*s,.565,-.147],[.062*s,.604,-.147]],.014);
    tdDiamond(n,"#edcb84",0,.613,-.15,.016,.028)
  }
}
export function tdFanion(n){
  n.dans(.25,2.48,-.10,PI/2,1,()=>{
    const pale="#faeac3",gold="#e1ae48";
    for(let z of [-.013,.013]){
      tdLine(n,gold,[[.016,-.025,z],[.422,-.025,z],[.376,-.283,z],[.425,-.527,z],[.021,-.527,z]],.022);
      n.plaque("tissu",pale,[[.093,-.159],[.214,-.146],[.272,-.211],[.334,-.323],[.263,-.281],[.299,-.411],[.143,-.411],[.188,-.313],[.179,-.256],[.081,-.301],[.061,-.265],[.131,-.19]],.009,0,0,z);
      tdBall(n,"#473122",.161,-.224,z*1.5,.015,.013,.008)
    }
    tdRod(n,"#85542e",[0,-1.47,0],[0,.072,0],.047,.041,"bois");
    n.cone("lisse",gold,.051,.119,6,0,.052,0)
  })
}

/* La Comté et le pays de Bree */
export function tdLanterne(n,x,y,z,s=1,c="#ffbd56"){
  n.dans(x,y,z,0,s,()=>{
    n.cyl("bois","#543632",.075,.061,.045,6,0,-.135,0);
    n.cyl("lumineux",c,.065,.054,.17,6,0,-.094,0);
    n.cone("bois","#624734",.101,.079,6,0,.076,0);
    if(!allege())for(let i=0;i<3;i++)tdAround(n,0,0,0,.06,TAU*i/3,()=>bx(n,"bois","#664235",.012,.17,.012,0,-.09,0))
  })
}
export function tdMaison(n,r,y,win){
  let R=hasard(405);
  const dark="#694326",ochre="#e2a04b",gold="#ffe09b",w=2*r+.24;
  n.boule("feuille","#67ae37",1,0,y-.032,-.55,{sx:1.49,sz:.49,sy:.88,n:14});
  for(let i=0;i<15;i++){
    const a=PI*(i+.5)/15,f=r+.138;
    bx(n,"pierre",i===7?"#ebcc93":R.de(["#d5a674","#bf905e","#dcbd8a","#cf9e68"]),f*.20,i===7?.173:.123,.19,cos(a)*f,y+f*sin(a)-.064,-.013,0,0,a-PI/2);
    if(i>2&&i<12)tdBall(n,R.de(["#74ac38","#569338","#95c845"]),cos(a)*(f+.13),y+sin(a)*(f+.09),-.024,R(.115,.20),R(.094,.16),.155,"feuille")
  }
  for(const s of [-1,1]){
    bx(n,"pierre","#bd986f",.123,y+.04,.185,s*(r+.138),-.04,-.015);
    for(let i=0;i<4;i++)tdBall(n,i%2?"#508431":"#81b537",s*(r+.18+.085*sin(i*1.7)),y-.13*i,.075,.09,.11,.08,"feuille");
    if(s<0)for(let i of [-1,1]){bx(n,"bois","#302b24",.162,.034,.022,-r*.73,y+i*r*.41,.081);tdDisc(n,ochre,-r*.61,y+i*r*.41,.095,.017,.013)}
  }
  tdDisc(n,"#674929",0,y,.094,.112,.027);
  tdDisc(n,ochre,0,y,.113,.091,.026);
  tdBall(n,gold,0,y+.021,.178,.038,.034,.019);
  bx(n,"bois",dark,.203,.091,.021,0,y-r*.56,.075);
  bx(n,"lisse",ochre,.165,.029,.012,0,y-r*.51,.091);
  for(let i=0;i<13;i++){
    let x=(i-6)*.164,f=sqrt(1-(x/1.26)**2),yy=y+.62+.3*f,z=-.67+.55*f;
    let k=.043*sin(i*1.746);
    tdBall(n,i%3?"#73b536":"#509739",x,yy-.117+k,z-.079,R(.146,.201),R(.081,.123),R(.127,.226),"feuille");
    if(i%3)tdBall(n,i%2?"#ffd9d8":"#fff59d",x,yy+k-.017,z+.012,.044)
    for(let j=0;j<3;j++)tdLeaf(n,j%2?"#84c443":"#6ba332",[x,yy-.13,z-.081],[x+R(-.12,.12),yy+R(-.215,.041),z+.083],.05,"feuille",j)
  }
  for(const s of win){
    const x=s*1.12;
    tdArc(n,"#8a582f",x,.5,.423,.221,.221,.029,0,TAU,14,"bois");
    bx(n,"bois",dark,.554,.061,.18,x,.233,.405);
    bx(n,"bois","#a45c31",.48,.085,.115,x,.254,.49);
    for(let i=-2;i<=2;i++){
      let k=x+i*.097;
      tdLeaf(n,i%2?"#80ad3b":"#498027",[k,.31,.534],[k+.053,.423-.01*i,.51],.048);
      tdBall(n,i%2?"#ef4739":"#ffbb39",k,.36+.025*sin(i*3.4),.546,.044,.042,.049)
    }
  }
  for(let i=0;i<4;i++)bx(n,"pierre",i%2?"#cfbda5":"#e6d3ae",w*.258,.042,.25,(-1.5+i)*w*.26,.006,.56);
  tdLanterne(n,-r-.165,y+.19,.207,.81)
}
export function tdBag(n){
  bx(n,"pierre","#88402a",.33,.16,.33,-.95,1.68,-1.2);
  bx(n,"pierre","#dca970",.388,.068,.388,-.95,1.795,-1.2);
  bx(n,"lisse","#312626",.245,.02,.245,-.95,1.85,-1.2);
  bx(n,"bois","#623728",.21,.028,.28,-1.65,.706,1.25);
  bx(n,"lisse","#ffce6d",.118,.016,.018,-1.65,.656,1.389);
  bx(n,"bois","#ae3b26",.04,.18,.025,-1.773,.63,1.26);
  bx(n,"lisse","#ffd577",.113,.086,.03,-1.814,.765,1.26);
  n.dans(-.3,0,2.3,.08,1,()=>{
    tdRod(n,"#392533",[-.62,.30,-.5],[.62,.30,-.5],.045,.045,"bois",8);
    for(let s of [-1,1]){
      const x=s*.52;
      tdBall(n,"#dea257",s*.605,.3,-.5,.034,.058,.058);
      for(let i=0;i<10;i++){let a=TAU*i/10;tdRod(n,i%2?"#bc8347":"#996135",[x,.3,-.5],[x,.3+.29*cos(a),-.5+.29*sin(a)],.021,.014,"bois")}
      for(let i=0;i<3;i++)bx(n,"bois",["#a86a35","#c58745","#684228"][i],.075,.078,1.34,.455*s,.51+i*.095,-.35);
      for(let u of [-.926,-.15,.24]){
        bx(n,"bois","#55302a",.026,.335,.045,s*.502,.475,u);
        tdBall(n,"#f4b65b",s*.521,.721,u,.015,.022,.022)
      }
      tdLanterne(n,s*.453,.858,.212,.56)
    }
    bx(n,"bois","#965c2d",.87,.26,.066,0,.5,-.976);
    for(let i=0;i<6;i++)tdRim(n,"#ffbe48",-.26+i%3*.28,1.42,-.55-(i/3|0)*.4,.0465,.028,"lisse",8);
  })
}
export function tdTente(n){
  for(let i=0;i<12;i++){
    const a=TAU*(i+.5)/12;
    tdAround(n,0,0,0,1.075,a,()=>{
      const c=i%2?"#ca4232":"#fff2c8";
      n.plaque("tissu",c,[[-.279,.963],[.279,.963],[.245,.886],[0,.76],[-.245,.886]],.015,0,0,.008);
      if(i%2){
        n.pousse(0,.965,.011,0,1,-.923);
        n.plaque("tissu","#da533e",[[-.277,0],[.277,0],[0,1.342]],.009);n.tire()
      }
      tdRod(n,"#ffe2a3",[-.274,.96,.011],[0,1.75,-1.075],.013);
      if(i%2)tdRod(n,"#9f693c",[-.24,.961,-.167],[-.24,.015,-.167],.025,.028,"bois")
    })
  }
  tdRim(n,"#ce4635",0,.125,0,.961,.072,"tissu",12);
  n.plaque("tissu","#51332f",[[-.3,0],[0,.85],[.3,0]],.04,0,0,.95);
  for(const s of [-1,1])tdRod(n,"#eab16b",[0,.898,.974],[s*.31,.018,.971],.019,.051,"tissu",5)
}
export function tdParty(n,posts){
  for(let p of posts)tdLine(n,"#71482b",corde([-.4+p[0]*.25,2.05,-1.3+p[2]*.25],p,.35,7),.009,"bois",3);
  tdLine(n,"#704220",corde([-.8,1.9,.05],[.6,1.9,.05],.25,9),.012,"bois");
  for(let i=0;i<9;i++)bx(n,"bois",i%2?"#c99052":"#b27b46",.16,.045,.93,-.1+(i-4)*.17,.23,.45);
  for(let i=0;i<3;i++)bx(n,"bois",i===1?"#704324":"#e0ad68",1.56,.04,.055,-.1,.048+i*.087,.916);
  for(const s of [-1,1])tdLanterne(n,-.1+s*.703,2.061,.05,.972);
  for(let i=0;i<14;i++){let a=TAU*i/14;tdBall(n,i%2?"#e85867":"#ffacc4",1.25+.21*sin(a),.632,1.1+.21*cos(a),.033)}
  tdRim(n,"#e58083",1.25,.714,1.1,.185,.037);
  tdRacines(n,-.4,-1.3,1.12)
}
export function tdRacines(n,x,z,s){
  for(let i=0;i<7;i++)tdAround(n,x,0,z,0,i*TAU/7,()=>{
    tdRod(n,"#65402b",[0,.58,.092],[.04,.125,.41],.115,.086,"bois",6);
    tdRod(n,"#725036",[.04,.126,.41],[-.056,-.055,.61+.15*sin(i*2.7)],.085,.024,"bois",5);
    for(let k=0;k<2;k++)tdLeaf(n,k?"#79aa33":"#54812d",[.08,.032,.51],[.23*k-.12,.17,.67+k*.053],.065)
  },s)
}
export function tdPotager(n){
  for(let i=0;i<4;i++){
    let x=-.8+i*.7,z=1.05+.15*sin(i*2);
    for(let a=0;a<5;a++)tdLeaf(n,a%2?"#416f21":"#8db636",[x,.06,z],[x+sin(a*2.5)*.49,.12,z+.37*cos(a*2.5)],.126,"feuille",a);
  }
  for(let i=0;i<12;i++){
    let x=.5+i%6*.26,z=1.75+(i/6|0)*.28;
    for(let k=0;k<4;k++)tdLeaf(n,k%2?"#89ba48":"#54862f",[x,.04,z],[x+.106*cos(k*1.56+i),.233,z+.106*sin(k*1.56+i)],.063,"feuille",k)
  }
  for(let i=0;i<2;i++)bx(n,"bois","#c39d64",1.87,.03,.044,1.21,.046+.18*i,2.2)
}
export function tdPaille(n){
  n.dans(-.9,0,-.5,.3,1,()=>{
    n.cyl("tissu","#946634",.225,.237,.029,12,0,1.052,0);
    n.cyl("tissu","#b0382a",.135,.145,.05,12,0,.852,0);
    for(let s of [-1,1]){
      tdBall(n,"#372820",.04*s,.995,.108,.015,.017,.014);
      tdRod(n,"#ac683b",[s*.105,.822,.001],[s*.252,.785,0],.075,.063,"tissu");
      for(let k=-2;k<=2;k++)tdRod(n,"#edcc67",[s*.24,.786,0],[s*(.355+.027*sin(k)),.774+.027*k,.03*cos(k)],.012,.007)
    }
    tdLine(n,"#4f3322",[[-.037,.947,.102],[.004,.934,.106],[.039,.943,.1]],.009)
  })
}
export function tdToit(n,w,h,d,y,z,c,chaume=false){
  const rr=hasard(191),b=w*.5,angle=Math.atan2(h,b),long=Math.hypot(b,h),rows=Math.ceil(long/.16),r=long/rows,l=chaume?"#895426":"#492e25",f=d/2;
  for(let side of [-1,1]){
    for(let i=0;i<rows;i++){
      const count=allege()?1:Math.round(d/.27),len=d/count,shift=i%2&&!allege()?.5:0;
      for(let k=0;k<count+shift;k++){
        let A=Math.max(0,k-shift)*len,B=Math.min(d,(k+1-shift)*len);
        const t=(i+.45)/rows;
        bx(n,"bois",tdTone(c,rr(1.05,1.52)),r+.032,.045,B-A-.005,side*b*t,y+h*(1-t)+.014,z-f+(A+B)*.5,0,0,-side*(angle-.139))
      }
    }
    bx(n,"bois",l,.07,.092,d+.081,side*b,y-.043,z);
    for(let a of [-1,1])tdBand(n,l,[side*(b+.038),y-.012,z+a*(f+.035)],[0,y+h+.056,z+a*(f+.035)],.059,"bois");
    const g=z+side*(f+.014);
    n.plaque("platre",chaume?"#fbe1a6":"#eedcb7",[[-b+.064,.01],[b-.064,.01],[0,h-.028]],.016,0,y,g);
    for(let k=-1;k<=1;k++)bx(n,"bois",l,.033,(1-Math.abs(k*.49))*h,.038,b*k*.49,y,g);
    bx(n,"bois",l,w,.055,.05,0,y-.012,g);
    if(!chaume){
      tdDisc(n,l,0,y+h*.38,g+.029*side,.123,.039);
      tdDisc(n,"#ffca6c",0,y+h*.38,g+.047*side,.092,.032,"lumineux");
      bx(n,"bois",l,.018,.193,.018,0,y+h*.38-.096,g+.069*side);
      bx(n,"bois",l,.185,.016,.018,0,y+h*.38,g+.069*side);
    }
  }
  bx(n,"bois",chaume?"#9b682f":"#704639",.103,.094,d+.146,0,y+h,z)
}
export function tdCadre(n,x,y,z,w=.136,h=.15,l="#583421"){
  for(const s of [-1,1]){
    bx(n,"bois",l,.023,h+.024,.035,x+s*(w+.014)/2,y-.013,z);
    bx(n,"bois",s>0?l:"#936537",w+.061,.024,s>0?.033:.076,x,y+h*.5+s*(h+.023)*.5-.013,z)
  }
  bx(n,"bois",l,.013,h,.018,x,y,z+.023);
  bx(n,"bois",l,w,.013,.018,x,y+h*.56,z+.023)
}
export function tdMoulin(n){
  tdToit(n,1.3,.7,1.1,.9,0,"#c09346",true);
  for(let i of [-1,1]){
    tdCadre(n,i*.32,.45,.48,.16,.16);
    bx(n,"bois","#805431",.062,.975,.061,.55*i,0,.443);
    bx(n,"bois","#9c613c",.033,.47,.044,.14*i,0,.48)
  }
  bx(n,"bois","#6a4328",1.14,.073,.96,0,.806,0);
  bx(n,"bois","#ac7746",.39,.06,.139,0,.445,.495);
  bx(n,"pierre","#d4b090",.274,.073,.274,.35,1.665,-.2);
  tdBall(n,"#faad36",.073,.203,.49,.027);
  tdRod(n,"#664227",[-.76,.45,.05],[-.422,.45,.05],.076,.064,"bois",7)
}
export function tdAuberge(n,w,d,h,b,c,win,chim){
  const big=w>1.5, l="#4a2d21",Y=big?1.47:h+b;
  tdToit(n,big?1.95:w+.26,big?.7:.62,big?1.3:d+.22,Y,-d/2,c);
  for(let i of win){
    tdCadre(n,i*w*.30,.20,.027,.13,.14);
    tdCadre(n,i*w*.26,h+.17,.077,.12,.12)
  }
  if(big)for(let i of [-.6,-.2,.2,.6])tdCadre(n,i,1.18,.093,.122,.129);
  for(let s of [-1,1]){
    bx(n,"bois",l,.032,.362,.048,s*.118,-.01,.036);
    bx(n,"bois","#281f24",.178,.026,.016,0,.169+s*.103,.037);
    n.dans(s*(w+.08)/2,0,-d/2,PI/2*s,1,()=>{
      for(let k=-1;k<=1;k++){
        bx(n,"bois",l,.036,Y-h,.032,k*d*.49,h,.014);
        if(k===0)continue;
        tdBand(n,l,[k*d*.46,h+.037,.016],[k*d*.22,h+b-.037,.016],.028,"bois");
        if(big){bx(n,"lumineux","#fac870",.148,.154,.038,k*d*.24,1.169,.022);tdCadre(n,k*d*.24,1.169,.05,.148,.154)}
      }
      for(let h1 of (big?[h,1.035,1.427]:[h,Y-.04]))bx(n,"bois",l,d+.085,.05,.057,0,h1,.016)
    })
  }
  bx(n,"bois",l,.325,.043,.125,0,.342,.066);
  tdBall(n,"#ebb259",.056,.172,.051,.022);
  bx(n,"pierre","#b4a492",.366,.102,.17,0,-.045,.121);
  for(const [x,y,z] of (big?[[-.5,2.3,-.7],[.55,2.25,-.35]]:[[w*.28*chim,Y+.58,-.7*d]])){
    bx(n,"pierre","#a27961",.23,.061,.228,x,y-.029,z);
    bx(n,"lisse","#36282a",.133,.015,.127,x,y+.027,z)
  }
  tdLanterne(n,-.177,.315,.105,.52);
  bx(n,"pierre","#92857a",w+.05,.48,d+.03,0,-.439,-d/2);
  if(big)for(let j of [-1,1])for(let i=0;i<9;i++){
    tdLeaf(n,i%2?"#53852c":"#668e3d",[.722*j,1.473-.07*i,.091],[(.743+.098*cos(i*3.1))*j,1.35-.07*i,.142],.069)
  }
}
export function tdBree(n){
  n.dans(.25,0,1.45,0,1,()=>{
    for(let s of [-1,1]){
      bx(n,"bois","#423029",.865,.072,.052,0,.39+s*.221,.103);
      tdBand(n,"#745032",[.503*s,.19,.014],[1.49*s,.19,-.073],.077,"bois");
      tdBand(n,"#573629",[.499*s,.44,.022],[1.48*s,.44,-.072],.065,"bois");
      for(let i=0;i<5;i++)n.cone("bois","#89613a",.093,.138,5,s*(.65+i*.2),.605+.06*sin(i*3),-.02*i);
      for(let j of [-1,1]){
        bx(n,"bois","#241d20",.192,.048,.045,s*.338,.405+j*.221,.127);
        tdBall(n,"#ca905b",s*.346,.429+j*.221,.155,.018);
      }
      tdLanterne(n,s*.447,1.098,0,.855)
    }
    tdBand(n,"#4f2e21",[-.37,.182,.098],[.37,.623,.098],.044,"bois");
    bx(n,"bois","#945c36",1.22,.043,.223,0,.986,0)
  })
}
export function tdRuines(n){
  const R=hasard(364);
  for(let [a,h] of [[.6,1.25],[2.3,.85],[4.4,1.1]]){
    let x=cos(a)*1.05,z=sin(a)*.98;
    for(let [y,r] of [[-.08,.215],[.087,.17],[h-.169,.147],[h-.06,.172]])
      n.cyl("pierre","#b3a995",r,r*1.04,.074,7,x,y,z);
    for(let k=0;k<4;k++)tdBall(n,"#758139",x+.158*sin(k),.111,z+.15*cos(k),.074,.042,.085,"feuille")
  }
  for(let i=0;i<24;i++){
    let a=TAU*i/24,r=R(1.07,1.29),x=r*cos(a),z=r*sin(a);
    n.roc("pierre",R.de(["#807968","#98917c","#928b75"]),R(.081,.223),x,-.024,z,i%8,{sy:R(.55,.95),ry:a});
    if(i%3)tdBall(n,i%2?"#667032":"#849543",x,.049,z,.109,.055,.089,"feuille")
  }
}
/* Fondcombe, la Moria et le fleuve */
export function tdPavillon(n,r,h){
  const g="#f3bd55", l="#e4b372", w="#fff1d2", a=h+.1;
  n.cyl("pierre","#cebf9f",1.14*r,1.3*r,.38,10,0,-.372,0);
  tdRim(n,l,0,.092,0,1.135*r,.04,"lisse",10);
  tdRim(n,g,0,a-.03,0,r*1.135,.038,"lisse",10);
  for(let i=0;i<10;i++){
    const u=i*TAU/10;
    tdAround(n,0,a,0,0,u,()=>tdLine(n,i%2?"#ce7c38":"#e6a848",[[0,-.04,1.13*r],[0,.01,1.06*r],[0,.225*h,.71*r],[0,.54*h,.392*r],[0,.831*h,.134*r],[0,.9*h,.02]],.015))
  }
  for(let i=0;i<6;i++)tdAround(n,0,0,0,r*.866,i*TAU/6,()=>{
    tdArc(n,w,0,h-.1,0,r*.5,.16,.022,0,PI,7,"pierre");
    n.cyl("pierre",l,.064,.045,.086,6,r*.5,h-.054,0);
    n.cyl("pierre",w,.05,.077,.12,6,r*.5,.09,0);
    tdDiamond(n,g,0,h+.033,.015,.057,.105)
  });
  tdLanterne(n,0,h-.051,0,.66,"#ffe5a0")
}
export function tdGalerie(n,w,d,h,k){
  bx(n,"pierre","#c6b89a",w+.068,.354,d+.048,0,-.35,-d/2);
  bx(n,"lisse","#d4a15b",w+.25,.047,d+.422,0,h+.062,-d*.5);
  for(let i=0;i<k;i++){
    let x=-w*.5+(i+.5)*w/k,v=w/k-.1;
    tdLine(n,"#d4a15c",arche(v,h-.1,8).map(([a,b])=>[a+x,b+.1,.045]),.016);
    n.plaque("bois","#83562e",arche(v*.775,h-.158,8),.025,x,.076,-d+.088);
    n.plaque("lumineux","#ffd282",arche(v*.585,h-.208,8),.018,x,.075,-d+.109);
    bx(n,"bois","#83562e",.017,h-.19,.02,x,.073,-d+.122);
    tdDiamond(n,"#ac6b2b",x,h+.044,.049,.043,.039)
  }
  for(let i=0;i<=k;i++){
    let x=-w*.5+i*w/k;
    n.cyl("pierre","#fff0d0",.055,.069,.11,6,x,.065,.016);
    n.cyl("pierre","#f1dfb5",.063,.041,.067,6,x,h-.1,.017);
    let arch=Array.from({length:9},(_,j)=>{let u=j*.125;return [x*1.113,h+.114+.42*(1-(2*u-1)**2)**.7,(u-.5)*(d+.4)-d/2]});
    tdLine(n,i===0||i===k?"#ffd37c":"#c0763c",arch,.023)
  }
  tdBand(n,"#f2c271",[-w*.61,h+.519,-d*.5],[w*.61,h+.519,-d*.5],.033)
}
export function tdPont(n,A){
  for(let k=1;k<A.length;k++)for(let s of [-1,1]){
    let [x,y,z]=A[k-1],p=A[k];
    tdBand(n,"#e2cb94",[s*.07,y,z],[s*.07,p[1],p[2]],.084,"pierre");
    tdRod(n,CREME,[s*.12,y,z],[s*.12,y+.21,z],.018)
  }
}
export function tdSiege(n){
  bx(n,"tissu","#962c30",.294,.037,.256,0,.196,.006);
  for(let s of [-1,1]){
    bx(n,"bois","#ba8044",.032,.063,.193,.146*s,.284,.008);
    bx(n,"bois","#805030",.028,.116,.039,.146*s,.213,.086);
    tdLeaf(n,"#e6ad58",[0,.347,-.103],[.125*s,.602,-.103],.034,"lisse")
  }
  tdDiamond(n,"#e4ad55",0,.494,-.103,.029,.141)
}
export function tdConseil(n){
  const l="#b28042",m="#e1b45e";
  n.cyl("pierre","#aea18b",1.283,1.39,.19,24,0,-.178,0);
  for(let r of [.229,.68,.721,1.154,1.203])tdRing(n,r>.7?l:m,0,.063,0,r,.009,"lisse",24);
  for(let i=0;i<16;i++)tdAround(n,0,.067,0,0,i*TAU/16,()=>{
    let r=i%2?.475:.657,b=i%2?.049:.096;
    n.pousse(0,0,0,0,1,-PI/2);
    n.plaque("lisse",i%2?"#d6a94e":"#ac8055",[[0,-.221],[-b,-.35],[0,-r],[b,-.35]],.004);
    if(!(i%2))tdDiamond(n,"#fdf1c0",0,-.382,.006,.046,.128);n.tire()
  });
  for(let y of [.119,.423,.534])tdRim(n,m,0,y,0,y>.5?.201:.172-.061*y,.023,"lisse",10);
  n.cyl("tissu","#8b2732",.162,.166,.007,12,0,.552,0)
}
export function tdPorche(n){
  for(let s of [-1,1]){
    n.cyl("pierre","#ffebc5",.108,.145,.143,8,0,-.048,s*.5);
    n.cyl("lisse","#d7a045",.108,.081,.087,8,0,1.067,s*.5);
    for(let k=0;k<8;k++)tdLeaf(n,k%2?"#d38528":"#efbe45",[.034,.215+k*.127,s*.522],[.094,.316+k*.127,s*(.528+.12*sin(k*3.47))],.049)
  }
  n.dans(0,1.149,0,PI/2,1,()=>{
    tdArc(n,"#b68c45",0,0,.038,.587,.481,.024);
    tdDiamond(n,"#e8ae32",0,.476,.017,.106,.157);
    tdDiamond(n,"#fff6bd",0,.472,.027,.059,.087)
  })
}
export function tdMallorn(n,h,y,seed,steps){
  const w="#fff4dd",g="#d3a043";
  for(let i=0;i<8;i++)tdAround(n,0,y,0,0,i*TAU/8,()=>{
    tdLine(n,w,[[0,-.391,.20],[0,-.153,.402],[0,-.028,.624],[0,.03,.761]],.032);
    for(let a of [-1,1])tdLeaf(n,i%2?"#ffda79":"#db9332",[0,-.107,.488],[a*.155,.02,.676],.057,"lisse",.58*a);
    tdDiamond(n,g,0,.113,.746,.055,.086);
    if(i%2===0){tdRod(n,g,[0,-.049,.683],[0,-.156,.683],.01);tdLanterne(n,0,-.218,.683,.481,"#ffe8ac")}
  });
  for(let i=0;i<steps;i++){
    let a=i*.42+seed,x=cos(a)*.514,z=sin(a)*.514,b=y*i/steps;
    if(!(i%2))tdRod(n,g,[x,b,z],[x,b+.198,z],.013);
    bx(n,"lisse","#c99a48",.02,.056,.127,x,b-.034,z,-a)
  }
  tdRim(n,g,0,y+.031,0,.782,.037,"lisse",14);
  for(let i=0;i<7;i++)tdAround(n,0,0,0,0,2.4*i,()=>tdRod(n,"#a99166",[0,.34,.165],[.145,-.057,.583],.081,.04,"bois"))
}
export function tdMiroir(n){
  tdRing(n,"#d3a358",0,.058,0,.789,.016,"lisse",20);
  tdRing(n,"#f6c37a",0,.556,0,.336,.017);
  tdRing(n,"#ddb267",0,.052,0,.966,.018,"lisse",20);
  for(let i=0;i<12;i++){
    let a=PI*.5-(i/12*TAU+.5);
    tdAround(n,0,0,0,0,a,()=>{
      tdLeaf(n,i%2?"#f0ca85":"#fff5cd",[0,.154,.034],[0,.526,.337],.062,"lisse");
      tdLeaf(n,i%2?"#c69451":"#fefad7",[0,.064,.278],[0,.071,.742],.077,"lisse",.12);
      if(!(i%2)){
        n.cyl("lisse","#dba859",.077,.089,.057,6,0,.363,.90);
        tdBall(n,"#fff2bb",0,.484,.90,.048,.077,.048,"lumineux")
      }
    })
  }
}
export function tdArgonath(n){
  const a="#655e54",b="#c2b9a2",d="#a69f8a";
  for(const s of [-1,1]){
    tdBall(n,a,s*.079,2.683,.209,.061,.022,.021);
    tdRod(n,b,[s*.022,2.714,.235],[s*.153,2.751,.164],.031,.021);
    tdBall(n,d,s*.115,2.624,.174,.057,.058,.032);
    tdRod(n,PIERRE2,[s*.018,2.594,.238],[s*.094,2.538,.209],.023,.01);
    tdRod(n,PIERRE2,[s*.179,2.731,.071],[s*.219,2.385,.062],.075,.114);
    tdDisc(n,a,s*.287,2.287,.391,.089,.035);
    tdDisc(n,b,s*.287,2.287,.418,.068,.025);
    tdDiamond(n,a,s*.287,2.287,.438,.044,.061);
    tdLine(n,b,[[s*.358,2.308,.29],[s*.214,2.126,.396],[0,2.05,.47]],.028);
    for(let i=0;i<3;i++)tdRod(n,i===1?b:d,[s*(.026+i*.046),2.56,.214-i*.02],[s*(.023+i*.043),2.268+i*.067,.342-i*.029],.065,.024);
    tdRod(n,d,[s*.265,2.041,.277],[s*.331,.399,.449],.04,.061);
    for(let i=0;i<3;i++)tdLeaf(n,b,[s*.09,2.84,.196],[s*(.18+i*.033),3.01+.045*i,.082],.044,"lisse",.24*s)
  }
  n.cone("lisse",b,.048,.172,4,0,2.606,.238,{rx:-.289});
  tdRim(n,b,0,2.818,0,.238,.039,"lisse",12);
  tdDiamond(n,b,0,2.922,.231,.054,.145);
  tdRim(n,a,0,1.74,0,.44,.106,"lisse",12);
  tdDiamond(n,b,0,1.745,.456,.082,.115);
  tdRim(n,b,0,.357,0,.637,.067,"lisse",8);
  for(let i=0;i<3;i++)tdRod(n,i===1?b:a,[.613,2.877+i*.038,.279],[.652,2.863+i*.038,.323],.108,.111);
  tdBall(n,d,-.539,1.524,.347,.12,.099,.085);
  for(let i=0;i<4;i++)tdBand(n,PIERRE2,[-.617,1.468+i*.041,.411],[-.475,1.472+i*.041,.411],.025);
  for(let i=0;i<7;i++)tdAround(n,0,0,0,0,i*TAU/7,()=>{
    n.roc("roche",i%2?"#79746a":"#998e79",.3,0,-.038,.69,i,{sy:.47});
    tdBall(n,"#75803d",0,.108,.65,.215,.056,.153,"feuille")
  })
}
export function tdCygne(n,k,c){
  tdBall(n,c,.526,.471,0,.063,.059,.057);
  tdRod(n,"#e5a041",[.49,.47,0],[.395,.452,0],.032,.009);
  for(let s of [-1,1]){
    tdBall(n,"#1d2829",.498,.493,.045*s,.012);
    tdLine(n,"#bf8e49",[[-.55,.195,0],[-.37,.157,.126*s],[0,.149,.17*s],[.377,.168,.135*s],[.55,.215,0]],.018);
    for(let i=0;i<k;i++){
      const x=-.22+i*.38;
      tdBall(n,"#382f29",x+.025*s,.422,.061,.009);
      tdRod(n,i?"#687570":"#566764",[x+.025*s,.311,0],[x+.069*s,.232,.124],.039,.021,"tissu");
      tdBall(n,"#e2b586",x+.069*s,.232,.135,.022)
    }
  }
  tdLeaf(n,"#b07945",[-.163,.23,-.145],[-.283,.048,-.381],.048,"bois",1)
}
export function tdVoute(n){
  for(let k=0;k<9;k++)bx(n,"pierre",k%2?"#b8a896":"#caba9e",.215,.046,.29,(k-4)*.221,.305,-.051);
  for(let s of [-1,1])bx(n,"pierre","#897a69",.142,.53,.352,s*.794,-.236,-.038)
}
export function tdPortes(n,x,z,y){
  const silver="#adddff",s="#6b6977",r=hasard(239);
  tdArc(n,"#9f9ca4",0,1.2,-.282,1.025,.908,.095,0,PI,14,"pierre");
  tdArc(n,"#34303e",0,1.20,-.311,.874,.796,.064,0,PI,14);
  bx(n,"pierre","#362f3f",.027,1.925,.02,0,.109,-.302);
  for(let i=0;i<15;i++){
    let a=(i+.5)*PI/15;
    bx(n,"pierre",i%2?"#8b8995":"#747583",.204,.183,.143,cos(a)*1.111,1.105+sin(a)*1.006,-.28,0,0,a-PI/2);
    lum(n,1.45,()=>tdDiamond(n,silver,cos(a)*.731,1.177+sin(a)*.723,-.274,.022,i%2?.052:.034,"lumineux"))
  }
  for(const a of [-1,1]){
    for(let i=0;i<6;i++)bx(n,"pierre",i%2?"#8b8995":s,.231,.197,.193,a*1.092,i*.204,-.252);
    for(let i=0;i<5;i++){
      let d=r(.27,.57),u=i*.416+.08;
      n.roc("roche",i%2?"#605d6d":"#85808d",d,a*(1.46+r(-.06,.23)),u,-.436,i+1,{sy:1.381,sz:1.187});
      n.roc("roche","#585361",d*.57,a*(1.207+r(-.06,.61)),.039,r(-.011,.266),i+2,{sy:.719})
    }
    for(let j=0;j<4;j++)tdDiamond(n,"#9cbdd5",a*.755,.286+j*.216,-.287,.033,.084);
    lum(n,1.6,()=>{
      tdLine(n,silver,[[.508*a,.17,-.265],[a*.354,.278,-.265],[a*.316,.672,-.265],[a*.411,.868,-.265],[a*.391,1.047,-.265],[a*.287,1.169,-.265]],.018,"lumineux");
      tdLine(n,silver,[[a*.41,.837,-.265],[a*.207,.78,-.265],[a*.13,.602,-.265],[a*.163,.49,-.265]],.014,"lumineux")
    })
  }
  for(let k=0;k<4;k++)tdRing(n,"#4d736a",x+[.54,-.701,.94,-.259][k],y+.023,z+[0,.1,.118,.3][k],.211+.03*k,.012,"lisse",17,.617)
}
export function tdKhazad(n){
  for(const[x,z,h]of[[-.55,-1.5,2.9],[.6,-1.35,3.1],[-.5,1.45,3],[.55,1.6,3.15]]){
    const y=h-2.7;
    n.cyl("pierre","#403b4d",.178,.34,.56,6,x,-2.889,z);
    n.cyl("pierre","#564f64",.26,.19,.142,6,x,y-.176,z);
    for(let k of [-.227,-.354,-1.449])n.cyl("pierre","#40394b",.178,.193,.054,6,x,y+k,z);
    for(let k=0;k<6;k++)tdAround(n,x,y,z,.135,k*PI/3,()=>{
      tdDiamond(n,"#a18c7d",0,-.725,.008,.044,.294);
      tdDiamond(n,"#594c50",0,-.72,.015,.022,.171);
      tdDiamond(n,"#e78e45",0,-.141,.089,.056,.064)
    })
  }
  for(let i=0;i<13;i++){
    let x=(i-6)*.221,h=.1-.05*(x/1.45)**2;
    bx(n,"pierre",i%2?"#7c727e":"#776e7a",.218,.041,.355,x,h-.035,0,0,0,-.041*x);
    for(let s of [-1,1])tdDiamond(n,i%2?"#a59c9a":"#4d4355",x,h-.076,.163*s,.087,.039)
  }
  for(let s of [-1,1])for(let i=0;i<6;i++){
    let x=s*(1.205+.26*cos(i)),z=(i<3?-1:1)*(.38+.41*(i%3));
    n.roc("roche",i%2?"#58525e":"#746978",.297,x,-.186,z,i+1,{sx:.74,sz:1.4,sy:1.435,ry:i*1.3})
  }
}
export function tdLac(n,h,x,z,y,a,b){
  const R=hasard(413);
  for(let i=0;i<24;i++){
    let p=i*2.39,u=x+a*1.018*sin(p),v=z+b*1.027*cos(p);
    n.roc("roche",i%2?"#a09e8a":"#868476",R(.061,.154),u,h(u,v)-.013,v,i%8,{sy:.61,ry:p});
    if(i%3===0)tdLeaf(n,"#8b922d",[u,h(u,v)-.02,v],[u+.084,h(u,v)+.159,v+.061],.055)
  }
  for(let i=0;i<3;i++)tdRing(n,"#637995",x+a*.345,y+.034,z+.186,.08+.089*i,.008,"lisse",16,.58);
  n.dans(-1.22,h(-1.22,-.98),-.98,.8,1,()=>{
    tdLine(n,"#c5b794",[[-.244,.018,.137],[-.244,.409,.137],[-.153,.519,.137],[0,.584,.137],[.153,.519,.137],[.244,.409,.137],[.244,.018,.137]],.032);
    for(let s of [-1,1])tdDiamond(n,"#b19b7d",s*.251,.203,.151,.031,.087)
  })
}

/* Le Rohan et les sept niveaux de Minas Tirith */
export function tdOuverture(n,x,y,z,w,h,c,mat="lisse"){
  const p=w*.5;
  n.plaque(mat,c,[[-p,0],[p,0],[p,h*.73],[p*.64,h*.917],[0,h],[-p*.64,h*.917],[-p,h*.73]],.011,x,y,z)
}
export function tdMur(n,i,y,w,broken){
  if(broken)return;
  bx(n,"pierre","#afa698",w+.029,.043,.559,0,.371,.038);
  bx(n,"pierre","#645f58",w+.028,.056,.474,0,y-.146,.005);
  if(i%3===0){
    bx(n,"pierre","#99958e",.103,y-.036,.19,0,.014,.225);
    n.prisme("pierre","#ccc1aa",.125,.09,.18,0,y-.026,.226)
  }else if(i%3===1)tdOuverture(n,0,y-.487,.226,.041,.203,"#362f33")
}
export function tdFort(n){
  for(let [r,y,h] of [[.833,.312,.093],[.76,1.56,.077],[.52,1.826,.107],[.461,2.638,.044],[.467,3.126,.091]])n.cyl("pierre","#bfb5a0",r,r+.027,h,12,0,y,0);
  for(let i=0;i<12;i++){
    tdAround(n,0,0,0,0,i*TAU/12,()=>{
      tdOuverture(n,0,1.134,.785,.066,.235,"#413c3d");
      tdOuverture(n,0,2.812,.439,.081,.235,i%4?"#312d33":"#ffcb71",i%4?"lisse":"lumineux");
      tdRod(n,"#877464",[0,3.31,.501],[0,3.759,0],.024);
      if(i%2)bx(n,"pierre","#958d80",.121,1.653,.134,0,-.115,.787);
      if(i===1||i===11){
        n.plaque("tissu","#235545",[[-.101,0],[.101,0],[.101,-.47],[0,-.61],[-.101,-.47]],.02,0,1.607,.884);
        tdDiamond(n,"#f3c260",0,1.33,.899,.079,.161);
        tdDiamond(n,"#245143",0,1.33,.907,.043,.105)
      }
    })
  }
  tdOuverture(n,0,-.04,.859,.36,.55,"#534135");
  tdArc(n,"#b09a78",0,.336,.871,.182,.194,.053,0,PI,8,"pierre");
  for(let s of [-1,1])bx(n,"pierre","#b09a78",.067,.46,.085,.189*s,-.09,.859)
}
export function tdBucher(n){
  n.cyl("roche","#39343b",.212,.302,.129,8,0,-.072,0);
  for(let i=0;i<8;i++){
    let a=i*TAU/8;
    n.roc("pierre",i%2?"#9a8b7b":"#6a6060",.077,.244*cos(a),.024,.244*sin(a),i,{sy:.682});
    tdBall(n,i%2?"#ff8b38":"#e74210",.116*cos(a),.079,.116*sin(a),.042,.022,.035,"lumineux")
  }
}
export function tdOrthanc(n){
  const c="#36333c",g="#514650";
  for(let i=0;i<4;i++)tdAround(n,0,0,0,0,i*PI/2,()=>{
    n.plaque("laque",c,[[-.227,.017],[-.13,.702],[-.076,3.72],[0,4.122],[.076,3.72],[.13,.702],[.227,.017]],.11,0,0,.29);
    for(let s of [-1,1]){
      tdLine(n,"#18151e",[[s*.34,.078,.426],[s*.202,.663,.321],[s*.159,3.432,.263],[s*.216,3.943,.267],[s*.234,4.559,.236]],.115,"laque");
      tdRod(n,g,[s*.204,1.276,.327],[s*.192,3.225,.291],.031,.02)
    }
    for(let k=0;k<4;k++)tdOuverture(n,0,1.155+k*.687,.352,.038,.182,k%2?"#d47035":"#f2a94f","lumineux")
  });
  for(let [y,r] of [[.5,.543],[1.083,.478],[3.62,.377],[3.971,.392]])n.cyl("laque","#302a34",r,r+.027,.081,8,0,y,0);
  for(let i=0;i<7;i++)bx(n,"pierre","#48434c",.48,.113,.171,0,.531-i*.106,.441+.124*i)
}
export function tdTerrasse(n,level,r,y,R){
  const edge="#f8efd9",shadow="#999693",blue="#414a60",base="#ece5d5",niche="#676673";
  tdRim(n,shadow,0,y+.336,0,r+.011,.042,"lisse",24);
  tdRim(n,edge,0,y+.408,0,r+.031,.028,"lisse",24);
  let N=level<3?24:level<6?16:12;
  for(let j=0;j<N;j++){
    const a=TAU*(j+.5)/N;
    if(Math.abs(Math.sin(a))*r<.198&&cos(a)>0)continue;
    tdAround(n,0,y,0,r*.997,a,()=>{
      if(!(j%3)){
        const sz=level>3?.07:.097;
        n.cyl("platre",base,sz,sz*1.14,.381,7,0,.048,0);
        n.cyl("platre",edge,sz*1.21,sz*1.13,.044,7,0,.363,0);
        if((j+level)%2)n.cone("lisse",blue,sz*1.23,.13,7,0,.424,0);
        else bx(n,"platre",edge,.103,.071,.061,0,.417,.027);
        bx(n,"lisse",niche,.023,.106,.017,0,.185,sz)
      }else{
        tdOuverture(n,0,.166,.013,.044,.123,j%5===1?"#ffcb6e":niche,j%5===1?"lumineux":"lisse");
        if(!allege())for(let s of [-1,1])bx(n,"platre","#fffcf0",.025,.155,.029,s*.041,.128,.004)
      }
    })
  }
  if(level>5)return;
  const count=level<3?22:14;
  for(let i=0;i<count;i++){
    const a=TAU*(i+.33*(level%2))/count, h=R(.13,.239),w=R(.138,.227);
    if(Math.abs(sin(a))*(r-.125)<.235&&cos(a)>0)continue;
    if(R()>.86)continue;
    tdAround(n,0,y+.415,0,r-.123,a,()=>{
      const roof=R.de(["#627286","#454e66","#86909a","#637480"]);
      bx(n,"platre",i%3?base:"#d3cebc",w,h,.152,0,0,0);
      if(i%3===0){
        n.cyl("platre",edge,.065,.067,h+.124,8,0,0,0);
        n.cone("lisse",roof,.092,.167,8,0,h+.124,0);
        bx(n,"lisse","#515165",.023,.053,.015,0,h+.05,.066)
      }else n.prisme("lisse",roof,w+.037,h*.61,.177,0,h,0,i%3===1?PI/2:0);
      bx(n,"lisse",blue,.042,h*.426,.019,0,.059,.079)
    })
  }
}
export function tdCitadelle(n,y){
  const w="#fff8e6",s="#d1c9b8",g="#af8749",d="#46526c";
  for(let t of [-1,1]){
    tdLine(n,s,[[t*.216,.03,2.263],[t*.216,.59,2.124],[t*.216,1.613,1.522],[t*.216,2.445,.91],[t*.216,2.95,.292]],.047,"pierre");
    for(let i=0;i<4;i++)tdBand(n,"#b0a896",[.216*t,.104,1.113+i*.208],[t*.216,2.161-i*.291,1.109+i*.208],.038,"platre");
    for(let i=0;i<3;i++){
      let x=-.15+t*(.224+.134*i),l=y-.013-.357*Math.max(0,i-1)-.351*(t<0&&i>0);
      n.cyl("platre",w,.065,.11,.555-.092*i,8,x,l,-.222);
      n.cone("lisse",i?d:w,.096,.264,8,x,l+.555-.092*i,-.222);
      tdOuverture(n,x,l+.202,-.127,.027,.146,d)
    }
  }
  for(let i=0;i<10;i++)tdAround(n,-.15,y,-.25,0,i*TAU/10,()=>{
    bx(n,"platre","#fff9ed",.026,1.35,.055,0,.038,.172);
    tdOuverture(n,0,1.064,.204,.039,.249,d);
    n.cone("platre",w,.037,.14,5,0,1.466,.196)
  });
  for(let v of [.292,.935,1.34,1.494])tdRim(n,v===1.34?g:s,-.15,y+v,-.25,.211,.037,"lisse",10);
  tdBall(n,"#f7d875",-.15,y+2.251,-.25,.036);
  n.dans(.55,0,1.92,.28,1,()=>{
    tdOuverture(n,0,-.036,.049,.374,.391,"#32333b");
    tdArc(n,w,0,.232,.054,.202,.178,.047,0,PI,10);
    for(let k=-2;k<=2;k++)bx(n,"lisse",k?"#636371":"#b18c4f",.017,.323,.012,k*.061,.003,.065);
    for(let t of [-1,1]){
      n.cyl("platre",w,.133,.159,.523,8,.244*t,-.067,0);
      n.cyl("platre",s,.151,.152,.073,8,.244*t,.387,0);
      n.cone("lisse",d,.161,.199,8,.244*t,.459,0);
      tdOuverture(n,.244*t,.178,.142,.037,.13,d)
    }
  })
}
/* Marais, vallée de Morgul, Porte Noire et plateau du Mordor */
export function tdEsprit(n,i){
  const c="#5dd1aa",d="#296960",w="#aeffcf",m="lumineux";
  tdSpin(n,m,i%2?"#59bc9e":"#4dba97",[[.061,.239,.179,-.052,0,.7,1],[.499,.163,.143,-.018,0,.91,.7],[.718,.213,.141,0,0,1.14,.36],[.81,.131,.126,0,0,1,0]],10,.126,.055);
  n.dome(m,d,.116,0,.974,0,{n:7,sy:1.04});
  tdRim(n,c,0,.993,0,.123,.039,m,8);
  n.cone(m,w,.036,i%2?.097:.142,5,0,1.043,0);
  for(let s of [-1,1]){
    tdBall(n,d,s*.038,.951,.089,.023,.013,.012,m);
    tdBall(n,c,s*.16,.71,0,.092,.084,.093,m);
    tdRod(n,c,[s*.165,.694,0],[s*.165,.529,.134],.114,.083,m);
    tdRod(n,w,[s*.062,.804,.122],[0,.66,.158],.019,.025,m)
  }
  tdDisc(n,d,-.183,.494,.125,.169,.054,m,9);
  tdDisc(n,c,-.183,.494,.16,.145,.02,m,9);
  tdDiamond(n,w,-.183,.494,.177,.054,.093,m);
  tdRod(n,c,[.092,.635,.151],[.236,.635,.151],.036,.022,m);
  tdRim(n,d,0,.451,0,.175,.064,m,8)
}
export function tdReflet(n){
  tdRing(n,"#43665a",0,.009,0,.179,.005,"laque",12,1.15);
  tdBall(n,"#839d8b",0,.03,.004,.014,.014,.037,"lumineux");
  for(let i=0;i<7;i++){
    let a=(i-3)*.361;
    tdBall(n,i%2?"#566f5f":"#658576",.097*sin(a),.011,.126*cos(a),.038,.017,.041,"lisse")
  }
}
export function tdMarais(n,s,t){
  const R=hasard(44);
  for(let i=0;i<26;i++){
    let a=i*TAU/26,d=R(.71,.972),x=s*d*sin(a),z=t*d*cos(a);
    for(let k=0;k<3;k++){
      let u=x+R(-.12,.12),v=z+R(-.1,.1),r=R(.033,.098);
      n.cyl("feuille",R.de(["#718044","#8c9950","#45583a","#345347"]),r,r*.83,.012,7,u,.018,v,{sz:R(.64,1),ry:i})
    }
    if(i%4===0){
      for(let k=0;k<7;k++){
        const dx=R(-.13,.13),dz=R(-.109,.109);
        tdLeaf(n,k%2?"#84965c":"#54693f",[x+dx,-.02,z+dz],[x+dx*2.35,R(.15,.43),z+dz*2],.026,"feuille",k);
        if(k%3===0){
          const h=R(.24,.45);
          tdRod(n,"#b09d5c",[x+dx,0,z+dz],[x+dx+.035,h,z+dz],.017);
          tdBall(n,"#895834",x+dx+.035,h,z+dz,.023,.071,.023)
        }
      }
    }
  }
  for(let [x,z]of [[-1.5,.1],[-.3,-.6],[.6,1],[1.7,.5],[-.9,.95],[1.2,-.4]])tdRing(n,"#7f9c8a",x,.021,z,.11,.006,"lisse",11,.746)
}
export function tdGrotte(n){
  const c="#443639",d="#2c2229",R=hasard(78);
  for(let s of [-1,1]){
    for(let i=0;i<9;i++){
      let x=s*R(1.35,1.98),z=R(-1.3,1),r=R(.17,.395);
      n.roc("roche",i%2?d:c,r,x,-.021,z,i,{sy:R(.78,1.57),ry:i});
      if(i%3===0)n.cone("roche",c,r*.62,R(.57,1.25),5,x,-.05,z,{rz:-s*.24})
    }
  }
  for(let [x,y,z,tx,ty,tz] of [[-2.33,1.6,-1.3,-2.16,.41,.19],[-1,3,-1.3,-1.71,.89,-.97],[-.073,2.59,-1.3,1.53,1.19,-1.13],[.3,1.6,-1.3,1.49,.94,-1.19],[-1,.244,-1.3,-.408,.185,.338]]){
    tdLine(n,"#aca4a4",corde([x,y,z],[tx,ty,tz],.056,4),.011,"lisse",3)
  }
}
export function tdMorgul(n){
  const dark="#292c36",c="#494e55",v="#88ffb6";
  n.cyl("roche",dark,.912,1.03,.451,14,0,-.565,0);
  for(let i=0;i<14;i++){
    let a=(i+.5)*TAU/14;
    tdAround(n,0,0,0,.904,a,()=>{
      bx(n,"pierre",c,.075,.704,.097,0,-.372,0);
      n.cone("pierre",c,.073,.198,4,0,.306,0);
      tdOuverture(n,0,-.002,.058,.022,.182,v,"lumineux")
    })
  }
  for(let i=0;i<8;i++){
    tdAround(n,0,0,0,0,i*PI/4,()=>{
      tdLine(n,c,[[0,.087,.437],[0,.46,.321],[0,1.271,.237],[0,1.568,.284],[0,1.734,.257]],.055,"pierre");
      n.cone("pierre",dark,.064,i%2?.392:.536,5,0,1.631,.254,{rx:.212});
      tdLine(n,v,[[0,1.478,.254],[0,1.568,.289],[0,1.715,.255]],.025,"lumineux");
      tdDiamond(n,v,0,.901,.311,.031,.173,"lumineux")
    })
  }
  for(let [y,r] of [[.42,.346],[1.371,.251],[1.632,.295]]){
    n.cyl("pierre",c,r,r-.022,.061,8,0,y,0);
    tdRim(n,"#72d9a8",0,y+.056,0,r+.007,.018,"lumineux",8)
  }
  for(let i=0;i<4;i++){
    let a=i*PI/2+.4,x=.85*cos(a),z=.85*sin(a);
    n.cyl("pierre",c,.145,.126,.067,6,x,.471,z);
    tdRim(n,v,x,.523,z,.15,.018,"lumineux",6)
  }
  tdOuverture(n,0,-.322,.943,.259,.507,dark);
  tdLine(n,v,[[-.117,-.309,.962],[-.117,.012,.962],[0,.136,.962],[.117,.012,.962],[.117,-.309,.962]],.017,"lumineux");
  for(let i=0;i<6;i++)for(let s of [-1,1]){
    const q=i/5,h=-.35-.25*q+.12*sin(PI*q),z=.95+q*1.2;
    bx(n,"pierre",c,.048,.131,.247,s*.154,h-.061,z);
    bx(n,"pierre",dark,.044,.18,.043,s*.157,h,z);
    tdBall(n,v,s*.157,h+.187,z,.022,.051,.022,"lumineux")
  }
}
export function tdMorannon(n){
  const d="#17141b",m="#47424b",c="#322e39";
  for(let s of [-1,1]){
    n.dans(s*1.15,0,-.1,0,1,()=>{
      for(let i=0;i<8;i++)tdAround(n,0,0,0,0,i*TAU/8,()=>{
        tdLine(n,m,[[0,-.083,.546],[0,.351,.479],[0,2.217,.334],[0,2.536,.44]],.069,"pierre");
        tdRod(n,d,[0,1.986,.364],[0,2.349,.519],.111,.014,"laque",4);
        tdDiamond(n,"#ef6a24",0,2.578,.424,.028,.083,"lumineux")
      });
      for(let [y,r]of[[.213,.503],[.856,.464],[1.881,.393],[2.399,.402],[2.53,.429]])n.cyl("pierre",c,r,r+.012,.07,8,0,y,0);
      for(let i=0;i<5;i++)tdAround(n,0,0,0,0,i*TAU/5+.28,()=>tdOuverture(n,0,1.212,.394,.033,.305,"#ff7626","lumineux"))
    });
    for(let i=0;i<4;i++){
      let x=(.104+i*.171)*s,y=2.052-.51*Math.abs(x);
      bx(n,"laque",c,.061,y,.083,x,.027,.049);
      n.cone("metal",m,.062,.171,4,x,y,.048);
      bx(n,"pierre",m,.694,.063,.078,.365*s,.27+i*.45,.072)
    }
    tdLine(n,m,[[.068*s,.037,.089],[.68*s,.791,.089],[.103*s,1.418,.089]],.055,"laque");
    tdLine(n,m,[[0,2.04,.086],[s*.362,1.934,.086],[.728*s,1.713,.086]],.088,"laque");
    for(let i=0;i<3;i++)tdDiamond(n,i===1?"#cb4826":"#6d5853",s*.346,.532+i*.452,.093,.083,.15,i===1?"lumineux":"laque");
    tdLine(n,c,corde([s*.09,1.79,.156],[s*.914,2.368,.193],.268,7),.051,"metal");
    bx(n,"pierre",d,.043,2.02,.08,.026*s,0,.097)
  }
}
export function tdOeil(n){
  const r=hasard(433);
  n.boule("lumineux","#ec3708",.323,0,0,0,{n:17,sx:1.307,sy:.84,sz:.44});
  n.boule("lumineux","#ff8313",.281,0,0,.053,{n:15,sx:1.17,sy:.734,sz:.428});
  n.boule("lumineux","#ffca35",.188,0,0,.134,{n:16,sx:.91,sy:1.15,sz:.313});
  for(let i=0;i<29;i++){
    const a=TAU*i/29,x=cos(a),y=sin(a),k=r(.06,.187);
    tdLeaf(n,i%2?"#ff5210":"#cb2905",[x*.316,y*.214,0],[x*(.388+k)+.053,y*(.248+k)+.066,.018],r(.037,.083),"lumineux");
    if(i%2)tdRod(n,i%3?"#ffed82":"#ff6009",[x*.099,y*.131,.18],[x*.265,y*.178,.144],.019,.005,"lumineux")
  }
}
export function tdPupille(n){
  n.plaque("lisse","#140608",[[0,.236],[.05,.11],[.061,0],[.044,-.121],[0,-.231],[-.049,-.091],[-.056,.023],[-.038,.141]],.068,0,0,.204);
  tdBall(n,"#fff8b6",.041,.083,.244,.017,.029,.008,"lumineux")
}
export function tdBarad(n){
  const c="#2c2530",d="#141218",s="#453941",r=hasard(415);
  n.cyl("roche","#31262c",1.197,1.32,.741,13,0,-.879,0);
  for(let i=0;i<14;i++)tdAround(n,0,0,0,0,i*TAU/14,()=>{
    const h=r(.437,1.412),b=r(.116,.219);
    n.roc("roche",i%2?"#43353b":"#30272b",.294,0,-.138,1.096,i%8,{sy:1.35,sz:.967});
    n.cyl("laque",i%2?d:c,b*.823,b*1.22,h+.154,7,0,-.147,.978);
    n.cone("laque",c,b*1.01,.34,7,0,h,.978);
    tdRim(n,s,0,h-.101,.978,b*.927,.059,"lisse",7);
    tdOuverture(n,0,h-.292,.965+b,.037,.149,"#ec561d","lumineux");
    if(!(i%2)){
      tdLine(n,s,[[0,.249,.845],[0,1.57,.702],[0,2.752,.536],[0,3.54,.476],[0,3.766,.524],[0,4,.392],[0,4.835,.351],[0,5.04,.411]],.071,"laque");
      for(let [y,z] of [[1.836,.599],[3.14,.491],[4.29,.369]])tdDiamond(n,"#f36621",0,y,z+.016,.031,.151,"lumineux")
    }
  });
  for(let [y,R] of [[1.54,.72],[2.601,.621],[3.716,.542],[4.911,.413],[5.091,.39]]){
    n.cyl("laque",c,R,R-.091,.119,14,0,y-.095,0);
    tdRim(n,s,0,y+.018,0,R+.006,.047,"lisse",14);
    for(let k=0;k<14;k++)tdAround(n,0,0,0,R*.945,k*TAU/14,()=>{
      n.cone("laque",d,.059,k%2?.224:.364,4,0,y,0,{rx:.47});
      if(!(k%2))tdDiamond(n,"#e97129",0,y-.056,.036,.023,.047,"lumineux")
    })
  }
  for(let a of [-1,1])tdLine(n,s,[[a*.287,5.183,.062],[a*.421,5.64,.121],[a*.48,6.212,.148],[a*.329,6.71,.202],[a*.151,6.96,.233]],.046,"laque")
}
export function tdBasalte(n,rad,y,flows,edge){
  const r=hasard(972);
  for(let i=0;i<76;i++){
    const a=i*2.4,t=r(.67,2.616),[x,z]=rad(t,a),h=y(x,z),b=r(.054,.196);
    if(edge(x,z)<.06||z>DESTIN[1]&&Math.abs(x-DESTIN[0])<.979||h<.28)continue;
    n.roc("roche",r.de(["#231b20","#2a2225","#483837","#392529"]),b,x,h-.056,z,i%8,{sy:r(.802,1.86),ry:a});
  }
  for(let i=0;i<flows.length;i++){
    let f=flows[i];
    for(let k=3;k<f.length-2;k+=5){
      let [x,z]=f[k],p=[[x,y(x,z)+.011,z]];
      for(let j=0;j<4;j++){
        x+=r(-.146,.146);z+=r(.033,.132);
        if(edge(x,z)>.032)p.push([x,y(x,z)+.02,z])
      }
      lum(n,1.31,()=>tdLine(n,i%2?"#f04716":"#ffa626",p,.017,"lumineux",3))
    }
  }
}

// Élargir localement la rive sous la fête, les jardins et les socles orientaux.
export function tdRive(angle,start){
  const west=cos(angle)<0, d=west?Math.atan2(-sin(angle),-cos(angle)):angle;
  const target=west?1.06+.09*lisse(-.09,.24,d)-.065*lisse(.32,.55,d):1.029+.061*lisse(.13,-.17,d);
  const a=west?lisse(-.62,-.33,d)*lisse(.76,.44,d):lisse(-.71,-.32,d)*lisse(.62,.27,d);
  return start+Math.max(0,target-start)*a
}
/* Relief en surplomb des trois cavaliers. La crête et le col restent sur le même axe. */
export function tdRelief(x,z,h){
  if(x>10.23&&x<13.45&&z< -5.8&&z> -9.5){
    const t=(-z-6.24)/1.52,dist=Math.abs(x-(11+.85*t));
    const w=lisse(1.015,.412,dist)*lisse(-.155,.264,t)*lisse(2.02,1.25,t);
    h=mix(h,.092+2.797*lisse(-.052,1.396,t),w*.916)
  }
  return h
}
export function tdRamure(n){
  const c="#876343";
  for(let k=0;k<4;k++)tdAround(n,0,0,0,0,k*2.39,()=>{
    tdRod(n,c,[.034,.718,.01],[.172,1.478,.556],.182,.058,"ecorce");
    tdRod(n,c,[.063,.31,0],[.083,-.031,.339],.165,.081,"ecorce")
  });
  for(let [x,y,z,s] of [[-.625,1.805,-.187,.502],[-.502,2.137,.457,.553],[.179,1.821,-.63,.536],[.265,2.589,-.16,.644]]){
    tdBall(n,y<2?"#dedfd8":"#fffde8",x,y,z,s,s*.83,s,"feuille")
  }
}
export function tdPin(n){
  n.cyl("ecorce","#69412a",.063,.122,1.46,7,0,-.139,0);
  for(let k=0;k<4;k++)n.dans(0,.485+.481*k,0,k*2.86,1,()=>{
    const r=.775-k*.143,h=.935-k*.104;
    tdSpin(n,"feuille",["#2d6d4a","#377d50","#438952","#579755"][k],[[.13,.061,.061,0,0,.49,0],[.006,r,r,0,0,.744],[h*.215,r*.714,r*.714,0,0,.939,.7],[h,.008,.008,0,0,1.254,0]],allege()?9:15,.13,.072);
    if(k<3&&!allege())for(let j=0;j<5;j++)tdAround(n,0,0,0,0,j*TAU/5+.247,()=>tdLeaf(n,"#579956",[0,.031,r*1.024],[0,h*.584,r*.323],.192,"feuille"))
  })
}
export function tdBoisMort(n){
  for(let i=0;i<4;i++)tdAround(n,0,0,0,0,PI/2-1.7*i,()=>{
    let y=.7+i*.25;
    tdRod(n,"#463641",[0,.285,0],[.239,-.113,.339],.113,.037,"ecorce");
    tdLine(n,"#433641",[[0,y+.282,.341],[.108,y+.583,.443],[.108,y+.82,.416]],.041,"ecorce",4);
    tdRod(n,"#433641",[.074,y+.522,.43],[.339,y+.644,.493],.032,.009,"ecorce",4)
  })
}
export function tdFougeres(n){
  for(let [x,z,r] of [[-1.629,-.624,.51],[-1.435,-1.22,.357],[-1.731,.631,.416],[1.718,-.343,.497],[1.475,.757,.417]])
    for(let i=0;i<9;i++){
      let a=i*2.4;
      tdLeaf(n,i%2?"#598c39":"#8cae3c",[x,.012,z],[x+sin(a)*r,r*(.661+.361*sin(i)),z+cos(a)*r],.098,"feuille",a)
    }
}
export function tdPaysage(n,map){
  const r=hasard(558),y=(x,z)=>map.hauteur(x,z),rock=(x,z,b,c,s=1,dy=-.091)=>{
    if(map.dedans(x,z)<.017||map.route.dist(x,z)<1.07+b)return;
    n.roc("roche",c,b,x,y(x,z)+dy*b,z,r(0,9)|0,{sx:r(.798,1.167),sy:s,sz:r(.75,1.139),ry:r(0,TAU)})
  };
  function herbes(x,z,alt,h,palette,t=6){
    for(let i=0;i<t;i++){
      let a=2.39*i+.46*sin(x),v=r(.46,1.19)*h;
      tdLeaf(n,r.de(palette),[x+.044*sin(a),alt-.027,z+.044*cos(a)],[x+sin(a)*v*.69,alt+v,z+cos(a)*v*.69],h*.124,"feuille",a)
    }
  }
  const green=["#748f2f","#95be48","#557e37"],gold=["#eab843","#d6a53c","#b48130"],dry=["#ad8746","#c09a4d","#c0ac58"],rush=["#6b9942","#80a147","#94ad51"];
  // Arêtes massives dans les pentes et éboulis au pied des chaînes.
  for(let [cx,cz,rx,rz,k] of [[-1,-10.567,4.355,3.37,60],[14.365,-10.27,3.253,1.477,24],[VENTEUX[0],VENTEUX[1],1.843,1.64,24],[-6.175,-9.364,2.213,1.48,26],[10.49,-8.166,2.23,1.597,27],[17.375,6.615,.86,1.142,11]]){
    for(let i=0;i<k;i++){
      let a=i*2.4,f=r(.626,1.243),x=cx+sin(a)*f*rx,z=cz+cos(a)*f*rz;
      if(map.dedans(x,z)<.042||map.route.dist(x,z)<1.72||x>10.49&&x<12.663&&z< -6.14&&z> -8.708||Math.hypot(x+6.142,z+10.372)<.462||Math.hypot(x+6.45,z+8.331)<.536||Math.hypot(x+5.592,z+8.5)<.51)continue;
      let p=y(x,z),slope=map.pente(x,z),b=r(.169,.555),s=r(.986,2.456);
      if(p<.252||slope<.323||p>3.32&&cx<0&&cx> -3&&f>.98)continue;
      if(p>3.18||cx===10.49&&(p>1.91||z> -8.13&&x<10.306||z< -8.21&&Math.abs(x-10.5)<.398))continue;
      let shade=cx>16?"#50414b":r.de(["#81777a","#988c88","#746e76","#8a8389"]);
      if(cx< -4||cx===10.49){b*=.734;s*=.913}
      if(slope>1.25){
        b*=.911;s*=1.477;
        if(cx===10.49)s*=.67
      }
      rock(x,z,b,shade,s,-.64*s);
      if(i%2===0&&slope<1.6)rock(x+.204,z+.152,b*.678,shade,1.46,-.71)
    }
  }
  // Rampe en pierre modélisée sous le parapet et à la base des cascades.
  for(let [x,z,b] of [[-6.59,-8.692,.286],[-6.147,-10.754,.183]]){
    for(let side of [-1,1])for(let i=0;i<3;i++){
      let u=x+side*(b+.181+r(.01,.18)),v=z+.36*i;
      rock(u,v,r(.227,.371),i%2?"#8b7b68":"#7f766c",1.21)
    }
  }
  for(const [x,z]of [[-7.25,-9.55],[-3.75,-9.25],[-4.5,-11.55],[-8.1,-11],[-6.05,-7]]){
    for(let k=0;k<6;k++){
      let u=x+.457*sin(k*1.052),v=z+.457*cos(k*1.052),h=y(x,z)-y(u,v);
      if(h>.207)n.cyl("pierre","#d1c09f",.085,.129,h+.209,7,u,y(u,v)-.129,v)
    }
  }
  // Berges découpées, pierres moussues, joncs et filets d'eau.
  for(let river of map.rivieres){
    let A=river.trace;
    for(let i=2;i<A.length-1;i+=2){
      const [x,z]=A[i],b=river.largeur,w=river.alt(i/(A.length-1))-.16;
      if(map.dedans(x,z)<.05||map.route.dist(x,z)<1.21)continue;
      for(let side of [-1,1]){
        let u=x+side*b*r(.423,.563),v=z+r(-.06,.06),p=y(u,v);
        if(map.occupe(u,v,.081)&&r()<.632||map.route.dist(u,v)<1.245)continue;
        if(r()<.48){
          let R=r(.064,.191);
          rock(u,v,R,r.de(["#807968","#9f9b89","#b5aa90","#778473"]),r(.48,.92));
          if(i%6===0&&p>-.13)tdBall(n,"#809145",u,p+.314*R,v,R*.956,R*.24,R*.895,"feuille")
        }
        if(r()<.37&&p>w-.11)herbes(u,v,p,r(.16,.364),rush,allege()?4:7)
      }
      if(i%4===0){
        const u=x+b*r(-.326,.326);
        tdLine(n,i%8?"#8fcad1":"#b9dbe1",[[u,w+.018,z-.128],[u+.029,w+.018,z-.051],[u+.028,w+.016,z+.041],[u+.004,w+.015,z+r(.115,.206)]],r(.013,.029))
      }
    }
  }
  for(let i=0;i<435;i++){
    let x=r(-22.48,21.99),z=r(-12.482,12.77),d=map.route.dist(x,z);
    if(d<1.294||map.dedans(x,z)<.024||map.distEau(x,z)<.241||map.occupe(x,z,.185)||map.pente(x,z)>1.34||!map.libre(x,z,.144)||Math.hypot((x-MARAIS.x)/3,(z-MARAIS.z)/2)<1||z<-3&&x>16.27)continue;
    let h=y(x,z),col=x>15.5?null:(x>8.355&&z<0?dry:(x> -7&&x<6&&Math.abs(z)>4.018?gold:green));
    if(!col){
      for(let k=0;k<4;k++)rock(x+r(-.24,.24),z+r(-.24,.24),r(.043,.195),r.de(["#46383d","#504248","#352e38"]),r(.72,1.597));
      continue
    }
    if(h>1.644)continue;
    let size=r(.093,.264);
    if(i%4===0&&d>1.663){
      let c=col===gold?["#c28921","#d49930","#efb73b"]:col===dry?["#908243","#a59554"]:["#497831","#639434","#91b946"];
      for(let k=0;k<(allege()?3:6);k++){
        let a=k*2.4,zr=size*r(.631,1.24),u=x+size*sin(a),v=z+size*cos(a);
        tdBall(n,r.de(c),u,y(u,v)+.236*zr,v,zr*1.064,zr*.87,zr,"feuille");
        if(k%2===1&&col===green)tdBall(n,i%8?"#ffbb51":"#ff7684",u,y(u,v)+zr,v+.279*zr,.041)
      }
    }else{
      herbes(x,z,h,size,col,allege()?4:7);
      if(i%3===0)rock(x+.07,z+.118,size*.537,r.de(["#9a9488","#c4ad83","#858573"]),.559)
    }
  }
  // Accents latéraux sans changer le tracé ni les positions des socles.
  for(let k=0;k<226;k++){
    let at=r(.012,.988),p=map.route.point(at),s=r()<.5?-1:1,dir=map.route.tangente(at),dist=r(1.156,1.549);
    let x=p.x-s*dir.z*dist,z=p.z+s*dir.x*dist;
    if(map.dedans(x,z)<.035||map.distEau(x,z)<.181||map.route.dist(x,z)<1.128||map.occupe(x,z,.089)||!map.libre(x,z,.018))continue;
    let c=x<16.125?r.de(["#c9b188","#d6bd94","#a09b70"]):"#52454b";
    for(let i=0;i<r(1,3.6);i++){
      const u=x+i*.124,v=z+.067*sin(i),b=r(.027,.078);
      if(map.route.dist(u,v)>1.109)tdBall(n,c,u,y(u,v),v,b*r(1,1.767),b*.516,b,"pierre")
    }
    if(k%2&&x<15.88)herbes(x,z,y(x,z),r(.092,.161),x>10?dry:green,5)
  }
}

