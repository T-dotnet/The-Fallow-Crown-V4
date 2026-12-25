import {PI,sin,cos,shift,add,mix,mul,lerp,rgb,clamp,FUR,GLOW,ENAMEL,METAL,LEATHER,gold,gilt} from '../../../../shrine/forge.mjs';
import {joint,batch,lock,spine,hoop,line,pair,white,chalk,fawn,slate,dark,steel,iris,indigo,
 rich,light,jewel,edge} from '../../../../v3/heroic/iney-craft.mjs';
import {field,egg,bone as limb,carve,mottle,grain,sweep,leaf as tongue,spread,lock as tuft} from '../command/spirit-sculpt.mjs';

const ink='0a1323',velvet='334058',peony='874849',rosewood='874533';
// The stag's mask is one smooth carving: a rounded brow, full cheeks and a
// long muzzle, with a down of short locks lying back from the eyes.
const sections=(rows,k)=>rows.map(([z,w,h,y],i)=>egg([0,y,z],[w,h,Math.max(.14,w*.6)],i?k:0));
function coat([x,y,z],[,ny]){
 const stroke=mottle(x*13,y*13,z*5),wash=mottle(x*3+4,y*3,z*3);
 let c=lerp(rgb(chalk),rgb(white),clamp(ny*.9+.55+(stroke-.5)*.9));
 c=lerp(c,rgb('b7cfd8'),clamp((-.25-ny)*1.4+(wash-.6)*1.6));
 // Winter slate around the eyes and down to the soft muzzle.
 const mask=1-Math.hypot((Math.abs(x)-.36)/.24,(y-.03)/.2,(z-.46)/.36);
 c=lerp(c,rgb(slate),clamp(mask*1.9+(stroke-.5)*.5));
 return lerp(c,rgb('8fa5b4'),clamp((z-.98)/.3)*clamp(.75-ny*.3+stroke-.5));
}
function skull(m){
 const f=field([-.66,-.66,-.78],[.66,.76,1.46],.053*grain(m));
 f.join(...sections([
  [-.51,.29,.37,.09],[-.3,.45,.53,.076],[-.05,.52,.6,.054],[.17,.49,.56,.05],[.33,.42,.45,.016],
  [.5,.36,.34,-.06],[.67,.3,.28,-.14],[.85,.265,.24,-.23],[1.03,.24,.215,-.31],[1.18,.225,.18,-.37]],.13));
 for(const s of pair){
  f.join(egg([s*.3,-.14,.17],[.22,.3,.3],.14),egg([s*.125,-.395,1.14],[.155,.155,.19],.06),
   limb([s*.1,.3,.38],[s*.4,.3,.24],.11,.09,.08));
 }
 for(const s of pair)f.join(carve(egg([s*.55,.07,.53],[.17,.13,.17],.07)));
 const verts=f.skin(m,coat,FUR);
 const on=(p,off=.008)=>{const hit=f.cast([p[0]*1.9,p[1]+.1,p[2]+.3],[-p[0]*.9,-.1,-.3],1.4);
  return hit?add(hit.p,mul(hit.n,off)):p};
 for(const v of spread(verts,.15*grain(m),({p:[x,y,z]})=>z<.3&&!(Math.abs(x)<.2&&y>.3&&z>0))){
  const [x,y,z]=v.p,tone=mottle(x*7,y*7,z*7);
  tuft(m,v,[x*.6,-.55,-1],.17+.12*tone,.042,tone>.58?white:tone>.4?chalk:'cfdfe2',FUR,.22);
 }
 for(const s of pair){
  for(let i=0;i<7;i++){
   const k=i/6,root=[s*(.4+.07*sin(k*PI)),.13-.4*k,.22-.22*k];
   const tip=shift(root,s*(.24-.11*k),-.27-.02*i,-.09-.07*k);
   sweep(m,[root,add(lerp(root,tip,.5),[s*.05,.02,.04]),tip],tongue(.072,.035),
    u=>u>.7?fawn:i%2?white:chalk,FUR,{seg:7,n:7});
  }
  // Indigo tear groove, narrowing towards the soft skin of the muzzle.
  const groove=[[s*.46,.07,.36],[s*.4,-.02,.47],[s*.33,-.09,.62],[s*.29,-.14,.78],[s*.25,-.2,.93]].map(q=>on(q));
  sweep(m,groove,u=>Array(2).fill(.004+.026*(1-u)*Math.min(1,u*5+.4)),slate,FUR,{seg:16,n:7});
  sweep(m,[[s*.47,.24,.31],[s*.43,.27,.43],[s*.34,.24,.55]].map(q=>on(q)),
   u=>Array(2).fill(.008+.04*sin(PI*(.15+.8*u))),chalk,FUR,{seg:12,n:8});
  for(let i=0;i<3;i++)m.oval([s*(.141+.035*i),-.402+.031*i,1.318-.038*i],[.012,.017,.013],slate,FUR,6,4);
 }
 // Nose leather, with dark hollows sunk into it.
 const nose=field([-.3,-.52,1.04],[.3,-.17,1.48],.022*grain(m));
 nose.join(egg([0,-.305,1.25],[.215,.11,.15],0),egg([0,-.37,1.265],[.11,.09,.13],.05));
 for(const s of pair)nose.join(egg([s*.11,-.31,1.29],[.11,.09,.1],.05));
 for(const s of pair)nose.join(carve(egg([s*.125,-.305,1.39],[.055,.038,.075],.02)));
 nose.skin(m,([x,y,z],[,ny])=>Math.hypot((Math.abs(x)-.125)/.065,(y+.305)/.048,(z-1.36)/.08)<1?ink:
  lerp(rgb(ink),rgb(velvet),clamp(ny*1.3-.1+.4*(mottle(x*30,y*30,z*30)-.5))),LEATHER);
 sweep(m,[[0,-.36,1.4],[0,-.44,1.35],[0,-.54,1.25]],u=>Array(2).fill(.016-.01*u),ink,LEATHER,{seg:8,n:6});
}

function jawbone(m){
 const f=field([-.34,-.3,-.34],[.34,.14,1.14],.042*grain(m));
 f.join(...sections([[-.06,.18,.11,-.055],[.12,.29,.16,-.062],[.37,.285,.152,-.066],
  [.64,.232,.14,-.093],[.83,.215,.124,-.124],[.93,.16,.08,-.145]],.09));
 f.skin(m,(p,[,ny])=>ny>.65&&p[2]>.15&&Math.abs(p[0])<.2?ink:lerp(rgb('b7cfd8'),rgb(chalk),clamp(ny+.8)),FUR);
 sweep(m,[[0,.02,.12],[0,.04,.45],[0,.01,.72],[0,-.02,.88]],u=>[.23-.08*u*u,.06-.03*u],
  (u,a)=>u>.45?'c37273':peony,LEATHER,{seg:14,n:10,face:[0,1,0]});
 for(const s of pair)sweep(m,[[s*.27,.01,.34],[s*.22,-.035,.66],[s*.19,-.035,.86],[s*.11,-.033,.93],[0,-.031,.955]],
  u=>Array(2).fill(.016+.012*sin(PI*u)),dark,LEATHER,{seg:14,n:7});
 for(let i=-2;i<=2;i++){
  const p=[i*.075,-.15,.22];
  sweep(m,[p,shift(p,i*.03,-.2,.06),shift(p,i*.07,-.4,.07)],tongue(.05,.028),u=>u>.7?fawn:white,FUR,{seg:6,n:6});
 }
}

function ear(m,s){
 // Spear-shaped pinna with a deep, warm hollow, shaded white outside,
 // and a lit fringe of fine down along the near edge.
 const p=(u,v,z)=>[s*u,v+u*.285,z-.18*u-.037*sin(v*6.8)];
 sweep(m,[p(.03,.02,0),p(.3,.05,.02),p(.6,.05,.01),p(.87,.11,-.03)],
  u=>[.25*sin(PI*(.22+.77*u))**.75+.004,.05*(1-u)+.01],
  (u,a)=>sin(a)<0?white:Math.abs(cos(a))>.74?chalk:u>.85?slate:fawn,FUR,{seg:18,n:16});
 sweep(m,[p(.12,.02,.07),p(.34,.04,.085),p(.56,.05,.06),p(.72,.07,.02)],
  u=>[.125*sin(PI*(.12+.88*u))+.004,.028],(u,a)=>Math.abs(cos(a))>.66?slate:rosewood,LEATHER,{seg:14,n:10});
 for(let i=0;i<7;i++){
  const u=i/7,q=p(.12+.39*u,-.05-.02*sin(u*PI),.09);
  sweep(m,[q,p(.22+.3*u,.04+.03*u,.11),p(.29+.26*u,.13+.08*u,.05)],tongue(.028,.016),
   white,FUR,{seg:6,n:5});
 }
}

function eye(parent,paint,s){
 const socket=joint(parent,(s<0?'left':'right')+' orbit',[s*.384,.063,.361]);
 socket.rotation.set(-.062,s*.746,s*.171,'YXZ');
 const ellipse=(w,h,z)=>hoop(20,a=>[w*cos(a),h*sin(a)*(.79+.21*Math.abs(sin(a))),z-.041*cos(a)**2]);
 batch(socket,paint,'lashes',m=>{
  m.fan(ellipse(.231,.151,.02),slate,FUR,[0,0,.037]);
  m.join(ellipse(.236,.164,.016),ellipse(.168,.103,.057),i=>i<10?dark:fawn,FUR);
  for(let i=0;i<5;i++){
   const p=[s*(.091+.023*i),.125-.015*i,.051];
   m.tri(p,shift(p,.018*s,-.023),shift(p,s*(.047+.012*i),.082-.008*i,.014),dark,FUR);
  }
  m.tube([[s*.184,.128,.044],[s*.051,.182,.047],[-s*.089,.157,.046],[-s*.156,.119,.021]],
   [.014,.033,.021,.004],chalk,FUR,6);
 });
 return batch(socket,paint,'amber iris',m=>{
  m.fan(ellipse(.182,.111,.063),ink,ENAMEL,[0,0,.079]);
  m.oval([-s*.029,0,.081],[.102,.088,.025],'c7640d',ENAMEL,16,6,.83);
  m.ring([-s*.029,0,.104],.067,.084,'ffa319',GLOW,21,'xy');
  m.oval([-.025*s,.014,.11],[.066,.045,.016],ink,LEATHER,12,6);
  m.oval([-.054,.049,.137],[.024,.027,.014],iceWhite,GLOW,8,4);
  m.oval([.022,-.043,.135],[.008,.011,.005],light,GLOW,6,3);
 });
}
const iceWhite='c9ffff';

function brow(m){
 const centre=[0,.374,.489];
 const points=[[-.236,.091,-.084],[0,.292,-.14],[.236,.091,-.084],
  [.125,-.038,.017],[0,-.241,.077],[-.125,-.038,.017]].map(p=>add(p,centre));
 m.panel(points,indigo,ENAMEL,.059,rich);
 m.tube([...points,points[0]],.02,gold,METAL,6);
 for(const s of pair){
  const path=[
   [s*.068,.273,.553],[s*.239,.281,.484],[s*.381,.329,.394],
   [s*.438,.434,.212],[s*.492,.419,.042],[s*.444,.318,-.232]
  ];
  m.tube(path,[.034,.048,.045,.047,.034,.027],rich,METAL,8);
  m.tube(path.map(p=>shift(p,0,.027,.025)),.018,gilt,METAL,6);
  for(let i=1;i<4;i++){
   m.oval(shift(path[i],0,.031,.031),[.04,.043,.039],gilt,METAL,7,4);
  }
 }
 jewel(m,shift(centre,0,.014,.043),.127,.211);
 for(let i=0;i<4;i++)m.oval([0,.111-i*.042,.643+i*.048],
  [.021-i*.003,.025-i*.003,.011],i?gold:gilt,METAL,7,3);
}

export function visage(throat,paint){
 const head=joint(throat,'head',[0,2.045,.611]);
 batch(head,paint,'ivory mask',skull);
 batch(head,paint,'diadem',brow);
 const jaw=batch(head,paint,'lower jaw',jawbone,[0,-.378,.354]);
 const tongue=joint(jaw,'breath',[0,-.043,.978]);
 const ears=pair.map(s=>batch(head,paint,(s<0?'left':'right')+' ear',m=>ear(m,s),[s*.362,.329,-.17]));
 const eyes=pair.map(s=>eye(head,paint,s));
 return {head,tongue,pose(t,{still,cry,hit,fall,pitch,roll,yaw}){
  const live=still?0:1;
  head.rotation.set(pitch,yaw,roll,'YXZ');
  const blink=Math.max(0,1-Math.abs(((t+1.451)%4.761)-2.38)*12)*live;
  for(let i=0;i<2;i++){
   eyes[i].scale.y=Math.max(.026,1-Math.max(blink,.761*hit,fall));
   const phase=2.103*t+4.136*i;
   const flick=live*Math.max(0,sin(.941*t+1.147*i))**13;
   ears[i].rotation.y=pair[i]*(.201+.111*live*sin(phase)+.49*cry+.34*flick);
   ears[i].rotation.z=pair[i]*(-.092+.127*flick+.036*live*sin(phase)+.121*cry-.47*fall);
  }
  jaw.rotation.x=.011+.284*cry+.049*hit;
 }};
}
