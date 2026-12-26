// A votive hound from the crypt. The same beast wears the colours of
// the keep or the abbey on duty. Keep the old sockets for the wick,
// flame, nose, jaw and all four shoulder joints.
import {TAU,cos,sin,shift,lerp,tint,zero,Forge,HORN,METAL,ENAMEL,GLOW} from '../../../shrine/forge.mjs';
import {remake} from '../../../v2/glassfen/foes-craft.mjs';
import {fluted,mirror,both,lock,lozenge} from '../../../shrine/thorn-craft.mjs';

const wax='e9c98d',warm='bd813e',ivory='ffecbe',burnt='78412c',smoke='432833',ink='1f1523';
const brass='a95624',gold='e5a641',gilt='ffda8e',red='871922',fire='ffb22f';
const stud=(m,p,r,c=gold,tag=METAL)=>m.oval(p,[r,r,r],c,tag,7,4);

// The forehead steps down behind a tapered muzzle. The light is
// recessed into the wax under each brow like a wick in a lantern.
function skull(m){
 let behind;
 for(const [z,y,w,h] of [[-.128,.026,.093,.121],[-.037,.038,.172,.171],[.064,.032,.164,.158],
  [.126,.026,.138,.128],[.179,.006,.113,.096],[.22,-.002,.087,.066],
  [.306,-.018,.083,.056],[.367,-.013,.064,.045]]){
  const row=Array.from({length:16},(_,i)=>[w*sin(TAU*i/16),y+h*cos(TAU*i/16),z]);
  if(behind)m.join(behind,row,i=>tint(z<.17?wax:'d99853',.85+.14*cos(TAU*i/16)),HORN);
  behind=row;
 }
 m.fan(behind,burnt,HORN);
 m.oval([0,-.007,.371],[.076,.049,.048],ink,ENAMEL,12,6,.7);
 m.oval([0,.015,.395],[.047,.014,.023],smoke,HORN,8,4);
 m.oval([0,-.065,.221],[.089,.029,.16],ink,HORN,10,5);
 for(const s of both){
  const p=mirror(s);
  m.oval(p(.04,-.003,.404),[.019,.017,.012],'0f0e18',HORN,7,4);
  // Fold the inner ear forward. The warm edge catches the candles.
  const ear=[p(.036,.147,.065),p(.098,.27,.015),p(.195,.364,-.099),
   p(.192,.196,-.075),p(.168,.089,.016),p(.122,.117,.082)];
  const hollow=p(.135,.193,.028);
  const rim=ear.map(q=>lerp(q,hollow,.29));
  m.fan(ear,warm,HORN,p(.122,.182,-.086));
  m.join(ear,rim,i=>i%2?wax:ivory,HORN);
  m.fan(rim,'893529',ENAMEL,p(.142,.183,.004));
  m.tube([p(.038,.15,.066),p(.097,.263,.022),p(.194,.366,-.099)],[.009,.008,.002],gilt,METAL,5);
  for(let i=0;i<6;i++){
   const h=.098-i*.031;
   const start=p(.112,h,.106);
   const end=p(.217+.018*sin(i),h-.057-i*.018,-.09-.017*cos(i));
   lock(m,start,end,[s*.9,.027,.56],.04,i%2?'e2bb73':'e8cd9a',.52);
  }
  const at=(u,v,d=0)=>p(.104+.77*u+.64*d,.063+v+.26*u,.172-.64*u+.77*d-.29*v);
  const socket=[at(-.061,-.003),at(-.03,.022),at(.021,.036),at(.063,.02),
    at(.027,-.017),at(-.003,-.028),at(-.042,-.024)];
  m.join(socket,socket.map(q=>shift(q,-.022*s,-.016,-.021)),burnt,HORN);
  m.fan(socket,smoke,HORN,at(0,0,.006));
  const light=socket.map(q=>lerp(q,at(0,0,.035),.333));
  m.fan(light,fire,GLOW,at(0,0,.019));
  m.oval(at(-.008,.001,.018),[.01,.018,.009],ink,HORN,7,4);
  stud(m,at(-.017,.009,.024),.005,ivory,GLOW);
  const brow=[at(-.06,.014,.006),at(-.027,.039,.003),at(.023,.056,-.002),at(.081,.063,-.009)];
  m.tube(brow,[.009,.026,.024,.004],warm,HORN,7);
  m.tube(brow.map(q=>shift(q,.014*s,.006,.014)),[.003,.007,.006,.002],gilt,METAL,5);
  m.tube([p(.127,.013,.154),p(.11,-.027,.205),p(.089,-.045,.292),p(.064,-.037,.356)],
   [.014,.019,.012,.006],burnt,HORN,7);
  for(let i=0;i<3;i++){
   const z=.211+i*.054;
   m.rod(p(.074,-.059,z),p(.067,-.1+.008*(i%2),z-.008),.013,.002,ivory,HORN,7);
  }
  fluted(m,[p(.086,-.041,.27),p(.096,-.068,.27),p(.097,-.103,.259),
   p(.095,-.147,.233),p(.085,-.169,.2)],[.021,.026,.021,.014,.001],'tusk',8);
 }
 // The same red lozenge is repeated on the chest and the chanfron.
 lozenge(m,[0,.083,.199],[-.056,.145,.137],[0,.21,.043],[.056,.145,.137],
  [0,.163,.153],[brass,gilt,gold,brass]);
 stud(m,[0,.151,.157],.019,red,ENAMEL);
 // A candle set in a short brass socket between the ears.
 m.lathe([0,.169,.005],[[0,.054],[.046,.059],[.061,.047],[.068,.053]],j=>j===1?brass:gold,METAL,10);
 m.lathe([0,.219,.005],[[0,.039],[.065,.035],[.093,.032]],wax,HORN,9);
 m.rod([0,.311,.005],[0,.371,.005],.007,.003,ink,HORN,5);
 m.tube([[0,.322,.005],[0,.358,.007],[.013,.394,.003],[.009,.443,-.011]],
  [.012,.033,.021,.001],fire,GLOW,8);
}

function bite(m){
 const path=[[-.087,.01,.009],[-.077,-.021,.116],[-.046,-.024,.212],[0,-.024,.268],
  [.046,-.024,.212],[.077,-.021,.116],[.087,.01,.009]];
 m.tube(path,[.034,.034,.032,.028,.032,.034,.034],warm,HORN,9);
 m.fan(path,smoke,HORN,[0,-.027,.102]);
 m.oval([0,-.006,.158],[.053,.018,.095],'b33a28',ENAMEL,9,5);
 for(const s of both)for(let j=0;j<4;j++){
  const z=.096+j*.047,x=s*(.076-.009*j);
  m.rod([x,-.009,z],[x,.032+.017*(j===3),z-.012],.013,.002,ivory,HORN,6);
 }
}

// An elbow, a hock and a separate weight-bearing paw. Keep the red
// and brass bands on the cannon so they turn with the leg.
function limb(m,s,fore){
 const w=fore?.105:.113,dir=fore?1:-1;
 m.lathe(zero,[[-.311,.051,.057],[-.265,.064,.068],[-.192,.069,.085,0,-dir*.018],
  [-.133,w*.91,w,0,-dir*.027],[-.033,w,w*1.28],[.042,w*.83,w],[.085,.038,.048]],
  j=>j<2?warm:wax,HORN,11,0,.78);
 for(let j=0;j<4;j++){
  const z=(j-1.5)*.038;
  lock(m,[s*w*.84,-.063,z],[s*w*.71,-.185-.013*(j%2),z-.052],[s,.2,.22],.028,
   j%2?'d3a356':ivory,.18);
 }
}
function cannon(m,s,fore){
 m.lathe(zero,[[-.299,.047,.048],[-.24,.044,.043],[-.199,.04,.048,0,-.021],
  [-.148,.045,.045,0,fore?-.024:-.033],[-.057,.05,.056],[.022,.052,.051]],
  j=>j<1?warm:wax,HORN,10,0,.76);
 m.lathe([0,-.231,-.01],[[0,.051],[.011,.058],[.024,.055],[.063,.055],[.073,.06],[.083,.05]],
  j=>j===2?red:j%2?gold:brass,METAL,10);
 stud(m,[s*.053,-.19,-.005],.013,gilt);
}
function foot(m){
 m.lathe([0,0,.026],[[.001,.047,.068],[.016,.069,.101],[.043,.072,.098],
  [.07,.054,.073,0,-.021],[.113,.037,.048,0,-.024]],j=>j===0?smoke:warm,HORN,11,0,.68);
 for(let i=-1;i<=1;i++){
  const p=[.042*i,.03,.091-.014*Math.abs(i)];
  m.oval(p,[.028,.028,.048],wax,HORN,7,4);
  m.tube([shift(p,0,.005,.026),shift(p,0,0,.046),shift(p,0,-.027,.071)],
   [.013,.011,.001],ink,HORN,6);
 }
}

export function waxHound(actor){
 const under=actor.base,head=under.getObjectByName('Head');
 // The old nose, brows and foot rings are separate castings. Their
 // replacements travel on the new jaw and cannon joints.
 function recast(piece,draw){
  const old=piece.getObjectByName(piece.name+' finery');
  if(old){old.removeFromParent();old.geometry.dispose()}
  remake(piece,draw);
 }
 recast(head,skull);
 remake(head.getObjectByName('Jaw'),bite);
 const part=(name,build)=>{
  const m=new Forge();
  build(m);
  const piece=m.bake(under,head.material);
  piece.name=name;
  return piece;
 };
 return under.children.filter(o=>o.name==='Leg').map(thigh=>{
  const side=Math.sign(thigh.position.x),fore=thigh.position.z>0;
  recast(thigh,m=>limb(m,side,fore));
  const shin=part('Wax cannon',m=>cannon(m,side,fore));
  const sole=part('Wax paw',foot);
  return {side,fore,thigh,shin,sole};
 });
}
