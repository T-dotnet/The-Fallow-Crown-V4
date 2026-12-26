// Glassfen's diary portrait. A long, low bridge, a dark ruff and a
// hammered circlet. The blink and the bite still have separate pivots.
import {PI,TAU,cos,sin,rng,lerp,shift,tint,blend,FUR,LEATHER,HORN,METAL,GLOW,ENAMEL}
 from '../../../shrine/forge.mjs';
import {fluted,lock,mirror,both,lozenge} from '../../../shrine/thorn-craft.mjs';
import {nostril,mandible} from '../../../shrine/beast-carving.mjs';
import {direct,remake} from '../../../v2/glassfen/foes-craft.mjs';
import {paintFigure} from '../../scene/figures.mjs';

const ink='100f1a',shadow='20202b',pine='283b40',slate='45565a',ash='809084';
const hide='673f39',umber='412729',bone='eac397',bronze='86502a',gold='d89437',leaf='ffdc85';
const eyeHeight=.056;

// Follow the skull from the ear to the nose. The lower planes turn
// in behind the lip, leaving room for the row of uneven lower teeth.
function bridge(m){
 const rows=[[-.12,.174,.167,.002],[.004,.231,.181,.008],[.089,.21,.17,.012],
  [.151,.172,.142,.012],[.21,.139,.109,.009],[.26,.111,.084,.001],
  [.317,.098,.073,-.008],[.368,.091,.062,-.018],[.393,.092,.06,-.016]];
 let back;
 for(const [z,w,h,y] of rows){
  const row=Array.from({length:20},(_,i)=>{
   const a=TAU*i/20;
   return [w*sin(a)*(1-.085*cos(a)),y+h*cos(a),z];
  });
  if(back)m.join(back,row,i=>{
   const t=cos((i+.5)*TAU/20);
   return tint(z<.24?pine:z<.32?'52413b':hide,.78+.28*t+(i%2?.11:0));
  },FUR);
  back=row;
 }
 m.fan(back,umber,LEATHER);
 // The broad plane under the snout stays dark even in the attack.
 m.oval([0,-.072,.244],[.11,.033,.131],'24101a',LEATHER,12,4);
 for(const s of both){
  const p=mirror(s);
  m.tube([p(.122,-.063,.174),p(.11,-.075,.25),p(.092,-.067,.33),p(.074,-.058,.381)],
   [.027,.018,.017,.013],'482327',LEATHER,7);
  for(let i=0;i<4;i++){
   const x=.099-i*.007,z=.234+.034*i;
   m.rod(p(x,-.069,z),p(x-.002,-.115+.012*(i%3),z+.007),.016,0,bone,HORN,7,false);
  }
 }
}

function muzzle(m,rand){
 // A fleshy folded rim around a plano-convex pad. Turn the nose up
 // slightly so the nostrils still read above the steps on a phone.
 const at=(x,y,d=0)=>[x,-.009+y,.418-.225*y-1.32*x*x+d];
 const row=(r,d)=>Array.from({length:24},(_,j)=>{
  const a=TAU*j/24,c=cos(a),s=sin(a);
  return at(r*.098*c*(1-.09*s),r*(.058*s-.004*cos(a*4)+.006*c*c),d);
 });
 const edge=row(1,0),lip=row(.901,.005);
 m.join(row(.83,-.064),row(1.055,-.019),i=>i<12?hide:umber,FUR);
 m.join(row(1.055,-.019),edge,i=>i<12?'925844':'542c2b',FUR);
 m.join(edge,lip,i=>i<12?'ad725a':'793c32',FUR);
 m.fan(lip,'79443b',FUR,at(0,0,.006));
 for(const s of both){
  const nare=(u,v,d)=>at(s*(.047+u),v+.32*u+.001,d+.005);
  nostril(m,nare,.021,.027,'8e4e3e');
  for(let i=0;i<11;i++){
   const x=rand(.018,.073),y=.045-x*.149+rand(-.005,.007);
   m.tri(at(x*s,y,.008),at(s*(x+.005),y-.003,.008),
    at(s*(x+.014),y+.002,.007),i%2?'ba7a5f':'5b302d',LEATHER);
  }
  m.tube([at(s*.005,.025,.006),at(s*.008,-.028,.009),at(s*.016,-.057,.004)],
   [.001,.003,.001],'4b292a',LEATHER,4);
 }
}

// A swept socket instead of a frontal disc. The lid and cheek stay in
// the skull batch when the two amber slits close around their midline.
function socket(s,u,v,d=0){
 return [s*(.152+.719*u+.696*d),eyeHeight+v+.14*u,.183-.696*u+.719*d-.16*v];
}
const contour=[[-.045,-.003],[-.029,.007],[-.012,.013],[.007,.016],[.024,.016],[.043,.01],
 [.028,-.006],[.011,-.014],[-.008,-.015],[-.026,-.011]];
function look(m){
 for(const s of both){
  const p=(u,v,d)=>shift(socket(s,u,v,d),0,-eyeHeight);
  const edge=contour.map(([u,v])=>p(u,v,.008));
  m.fan(edge,'ad531d',GLOW,p(0,0,.014));
  m.fan(contour.map(([u,v])=>p(.72*u-.004,.81*v,.013)),'efa34c',GLOW,p(-.002,0,.018));
  const spot=(u,v,w,h,z,c,mode)=>m.fan(Array.from({length:10},(_,i)=>
   p(u+w*cos(i*TAU/10),v+h*sin(i*TAU/10),z)),c,mode,p(u,v,z+.002));
  spot(-.009,0,.011,.011,.019,ink,FUR);
  spot(-.015,.005,.005,.004,.023,'ffedd2',GLOW);
 }
}
function brow(m,s,rand){
 const p=(u,v,d=0)=>socket(s,u,v,d);
 const arch=contour.map(([u,v])=>p(u*1.37,v*1.81));
 m.fan(arch,ink,FUR,p(0,0,.004));
 m.join(arch,contour.map(([u,v])=>p(u*1.49,v*2.4,-.028)),shadow,FUR);
 const lid=contour.slice(0,6).map(([u,v])=>p(u,v+.004,.013));
 m.tube(lid,[.004,.006,.007,.008,.006,.002],ink,FUR,5);
 m.tube([p(-.052,.016,.006),p(-.022,.033,.009),p(.012,.042,.006),p(.063,.041,-.013),p(.095,.047,-.027)],
  [.015,.019,.024,.023,.009],pine,FUR,7);
 for(let i=0;i<12;i++){
  const u=-.054+.009*i,h=.026+.18*(u+.054);
  lock(m,p(u,h,.018),p(u+rand(.035,.069),h+rand(.016,.036),.006),[s*.72,.38,.64],
   rand(.008,.014),rand.pick([pine,slate,shadow,'51423e']),.24);
 }
 const fold=[p(-.039,-.018,.002),p(-.017,-.024,.008),p(.015,-.022,.009),p(.057,-.009,.001)];
 m.tube(fold,[.004,.007,.009,.003],'604233',FUR,5);
}

function mane(m,s,rand,small){
 const p=mirror(s);
 // The ear has a dark hollow and a broken copper edge. A few long
 // silhouettes carry the same direction as the brushwork on the flank.
 const ear=[p(.164,.128,.045),p(.242,.206,-.01),p(.309,.244,-.091),
  p(.293,.143,-.077),p(.235,.072,-.012),p(.184,.039,.013)];
 const fold=ear.map(v=>lerp(v,p(.246,.142,.025),.24));
 m.fan(ear,pine,FUR,p(.242,.129,-.071));
 m.join(ear,fold,slate,FUR);
 m.fan(fold,umber,LEATHER,p(.233,.14,-.007));
 m.tri(fold[0],fold[2],p(.241,.121,.013),'905048',LEATHER);
 m.oval(p(.146,-.013,.074),[.097,.135,.142],pine,FUR,10,6);
 const layers=small?10:17;
 for(let j=0;j<4;j++)for(let i=0;i<layers;i++){
  const k=(i+rand(0,.52))/layers;
  const y=.11-.207*k+.011*j;
  const z=.164-.054*j-.012*k;
  const x=.168+.018*j+.024*sin(PI*k);
  const root=p(x,y,z),end=p(x+.066+rand(0,.036),y+.014-.138*k+rand(-.017,.016),z-.149-rand(.003,.056));
  const col=blend(shadow,k>.72?pine:slate,rand(.19,.92));
  lock(m,root,end,[s*.84,.36,.61],rand(.017,.03),col,.12);
  if(i%3===1)lock(m,shift(root,s*.01,.004,.006),lerp(root,end,.84),[s*.87,.34,.52],.008,ash,.17);
 }
 for(let j=0;j<3;j++)for(let i=0;i<12;i++){
  const t=i/12,y=.014-.042*j+.01*sin(t*PI),z=.216-.072*t;
  const a=p(.101+.118*t,y,z+.015);
  lock(m,a,p(.182+.084*t,y-.044-.022*j,z-.064-rand(.002,.04)),[s*.71,.35,.82],
   rand(.013,.022),rand.pick([shadow,pine,slate,'584238']),.19);
 }
 // Side whiskers and the narrow, broken highlights on the bridge.
 for(let i=0;i<24;i++){
  const v=rand(.02,1),z=.256+.104*v;
  const a=p(.006+.087*(i%6)/5,.084-.035*v-.025*(i%6)/5,z);
  lock(m,a,shift(a,s*.021,.026,-.066),[s*.55,.92,.4],rand(.007,.012),
   rand.pick(['473031','60453b','7b5842','503632']),.27);
 }
 for(let j=0;j<9;j++){
  const a=p(.084,-.037+.007*j,.317+rand(-.028,.027));
  m.rod(a,shift(a,s*rand(.055,.096),rand(-.019,.009),-.057),.0028,0,
   j%3?umber:'b68a62',FUR,4,false);
 }
 brow(m,s,rand);
}

function coronet(m){
 // The rim sits on the brow and sweeps back through the mane. One
 // continuous dark reveal separates the leaf from the bridge below.
 for(const s of both){
  const p=mirror(s);
  const base=[p(0,.098,.252),p(.038,.119,.236),p(.093,.146,.201),p(.157,.161,.137),
   p(.207,.172,.063),p(.236,.179,-.015),p(.247,.159,-.103)];
  const crest=base.map((v,i)=>shift(v,s*.002,[.052,.047,.045,.056,.065,.049,.039][i],-.032));
  const fold=base.map((v,i)=>shift(lerp(v,crest[i],.44),s*.011,.009,.01));
  const edge=base.map(v=>shift(v,0,-.012,-.002));
  m.join(edge,base,umber,LEATHER,false);
  m.join(base,fold,i=>i%3?bronze:gold,METAL,false);
  m.join(fold,crest,i=>i%3?gold:'dfab55',METAL,false);
  m.tube(base,.006,leaf,METAL,5);
  m.tube(crest,.005,gold,METAL,5);
  for(let j=1;j<6;j++){
   const q=fold[j];
   m.oval(q,[.011,.011,.011],bronze,METAL,7,3);
   m.oval(shift(q,.005*s,.004,.005),[.007,.008,.007],leaf,METAL,6,3);
  }
  // The thorns curve backward to leave the eyes in shadow, unobstructed.
  const tine=(j,tip,w)=>{
   const a=base[j],b=crest[j];
   const mid=shift(lerp(b,tip,.45),s*.006,-.016,-.012);
   const root=shift(a,-s*w*.34,-.002,-w*.19);
   const outline=[root,shift(b,s*w,0,-w),mid,tip,shift(mid,-s*w*.3,.016,.009),shift(b,-s*w,.001,w)];
   m.fan(outline,bronze,METAL,shift(b,0,-.013,-.018));
   const peak=shift(b,s*.02,.019,.019);
   for(let i=0;i<outline.length;i++)
    m.tri(outline[i],outline[(i+1)%outline.length],peak,[gold,bronze,gold,leaf,'d59142',gold][i],METAL);
  };
  tine(2,p(.132,.257,.15),.024);
  tine(4,p(.269,.313,-.086),.036);
  tine(5,p(.315,.232,-.174),.027);
 }
 lozenge(m,[0,.084,.273],[-.058,.159,.217],[0,.21,.147],[.058,.159,.217],
  [0,.166,.234],[gold,leaf,bronze,gold]);
 m.oval([0,.153,.233],[.018,.023,.012],'8c1c19',ENAMEL,8,4);
 // The uppermost point is also the strike marker used by contact().
 fluted(m,[[0,.172,.14],[0,.209,.144],[0,.248,.135],[0,.291,.111],[0,.332,.071],
  [0,.365,.022],[0,.383,-.009]],[.057,.052,.043,.031,.021,.012,.001],'prow',9);
}

function bite(m){
 const rand=rng(8621);
 mandible(m,.127,.314,umber,1.19);
 for(const s of both){
  const p=mirror(s);
  // Let the roots emerge from the lip. The ivory sweeps out, then
  // back, clear of the nose on a bite and the sockets on a blink.
  m.oval(p(.101,-.026,.186),[.048,.051,.065],umber,FUR,9,5);
  fluted(m,[p(.091,-.04,.191),p(.128,-.034,.225),p(.176,-.017,.26),p(.215,.012,.278),
   p(.241,.052,.281),p(.249,.092,.272),p(.246,.13,.254),p(.231,.157,.232),p(.21,.178,.207)],
   [.04,.051,.048,.044,.037,.029,.017,.01,.001],'tusk',11);
  for(let i=0;i<4;i++){
   const x=.014+.023*i,z=.296-.011*i;
   m.rod(p(x,-.005,z),p(x+.001,.031+.013*(i%2),z+.011),.013,.003,bone,HORN,6);
  }
  for(let i=0;i<27;i++){
   const x=rand(.008,.116),z=rand(.065,.27)-.34*x;
   lock(m,p(x,-.04,z),p(x+.031,rand(-.128,-.081),z-.066),[s*.58,.07,.91],
    rand(.01,.022),rand.pick([shadow,umber,pine,slate]),.15);
  }
 }
}

export function carveThornback(actor,small){
 const head=direct(actor.neck);
 // The earlier page adds two separate headdresses on this very mesh.
 // Their sockets go with the antlers, the flank icons stay on the coat.
 for(const name of ['Thornback · palms','Bells of the fen']){
  const piece=head.getObjectByName(name);
  if(piece){piece.removeFromParent();piece.geometry.dispose()}
 }
 remake(head,m=>{
  const rand=rng(5791);
  bridge(m);
  for(const s of both)mane(m,s,rand,small);
  muzzle(m,rand);
  coronet(m);
 });
 actor.neck.name='Thornback · thorn circlet';
 actor.eyes.position.y=eyeHeight;
 remake(actor.eyes,look);
 remake(direct(actor.jaw),bite);
 paintFigure(actor.neck);
}
