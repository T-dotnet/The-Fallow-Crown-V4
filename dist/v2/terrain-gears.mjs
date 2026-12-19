import {point} from './board.mjs';
import {Forge,group,rng,shift,PI,TAU,sin,cos,smooth,clamp,WOOD,METAL,GLOW,GLAZE} from '../shrine/forge.mjs';

const gold='daa04c',light='ffda83',bronze='956034',iron='48362c',oak='92613d';
const wood=['9a6746','b0774c','936346','915737','a57958','855637'];
const peg=(m,x,y,z)=>m.rod([x,y-.012,z],[x,y+.004,z],.019,.015,iron,METAL,5);
const slope=z=>-.463*z;

export function crossing(art,id){
 const r=rng(id==='D6'?2807:1473);
 const root=group(art.actors,point(id));
 root.name='Planks '+id;
 const parts=[];
 // Crossing stands over a flooded lane. Its timbers seat against both
 // abutments, high at the north end, with nail heads on the running surface.
 const base=new Forge();
 for(const s of [-1,1]){
  const z=.54*s;
  for(const x of [-.395,.395]){
   base.box([x,slope(z)-.088,z],[.16,.19,.092],oak,WOOD);
   base.box([x,slope(z)+.014,z],[.156,.027,.093],bronze,METAL);
   peg(base,x,slope(z)+.03,z);
  }
  for(const x of [-.297,.297]){
   base.rod([x,-.56,.488*s],[x,slope(z)+.005,.488*s],.078,.063,oak,WOOD,7);
   for(let j=0;j<2;j++)base.rod([x,slope(z)-.11-j*.045,.488*s],[x,slope(z)-.075-j*.045,.488*s],.076,.076,bronze,METAL,7,false);
  }
 }
 base.bake(root,art.paint);
 const theta=Math.atan(.463);
 function part(m,p,delay,bias=0){
  const piece=m.bake(root,art.paint,p);
  parts.push({piece,p,delay,bias,a:r(-1.85,1.85),b:r(-.23,.23),c:r(-1.35,1.35)});
 }
 const trestles=new Forge();
 for(const x of [-.298,.298]){
  trestles.box([x,-.11,0],[.122,.12,1.113],oak,WOOD);
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const z=s*(.384+.026*j);
    const path=[[x-.074,-.068,z],[x-.069,-.161,z],[x-.066,-.176,z],[x+.058,-.178,z],
      [x+.069,-.118,z],[x+.077,.021,z],[x+.051,.028,z],
      [x-.067,.019,z-.022],[x-.075,-.061,z-.022]];
    trestles.tube(path,.011,j===1?'926036':'c89259',WOOD,5);
   }
   trestles.rod([x,-.13,.53*s],[x,-.13,.587*s],.074,.042,bronze,METAL,6);
  }
 }
 part(trestles,[0,0,0],.068);
 const count=7;
 for(let j=0;j<count;j++){
  const m=new Forge(),x=r(-.03,.03),z=(j-3)*.1535;
  const length=r(.834,.981),depth=r(.118,.15);
  m.box([x,-.034,0],[length,.067,depth],r.pick(wood),WOOD);
  for(const s of [-1,1]){
   peg(m,s*.297,0,0);
   if(j===0||j===6)m.box([x+s*length*.446,.001,0],[.017,.006,depth*.96],'d79f6a',WOOD);
   const split=depth*r(-.34,.34);
   m.tri([x+s*length*.5,.002,split-.008],[x+s*length*.5,.002,split+.006],
     [x+s*length*r(.243,.38),.003,split+.003],'462c1c',WOOD);
  }
  for(let k=0;k<6;k++){
   const at=r(-.393,.393),v=r(-depth*.426,depth*.425);
   m.tri([at,.002,v-.003],[at,.002,v+.005],[clamp(at+r(-.31,.31),-.39,.39),.0025,v],k<3?'65402b':'dcab7b',WOOD);
  }
  // broken lightning glyph, painted across rather than above the planks
  if(j>0&&j<6){
   const bolts=[-.131,.013,-.064,.078,-.027,.121],f=bolts[j-1],g=bolts[j];
   const u=j===1?.003:.029,v=j===5?.003:.029;
   m.quad([f-u,.006,-depth*.5],[g-v,.006,depth*.5],[g+v,.006,depth*.5],[f+u,.006,-depth*.5],'ffe8b7',GLOW);
   if(j===2||j===4){
    const s=j===2?1:-1;
    m.tri([f,.007,-.048],[g,.007,.048],[s*.142,.007,-.026*s],'ffe8b7',GLOW);
   }
  }
  part(m,[0,slope(z*.9074),z*.9074],Math.abs(j-3)*.048+r(0,.075),r(-.047,.048));
 }
 function tick(t,reduce,state,clip={}){
  const e=clip?.event,active=e?.to===id;
  let amount=state?.broken?.includes(id)?1:0;
  if(active&&e.kind==='break')amount=clip.progress;
  if(active&&e.kind==='repair')amount=1-clip.progress;
  for(const {piece,p,delay,a,b,c,bias} of parts){
   const s=reduce?+(amount>.5):clamp((amount-delay)/.73);
   piece.visible=s<1;
   piece.rotation.set(theta+s*a,bias+s*b,s*c);
   piece.position.set(p[0]+s*b,p[1]+.319*s-1.08*s*s,p[2]+s*.101*c);
  }
 }
 tick(0,true);
 return {root,tick};
}

export function winch(art,id){
 const [x,y,z]=point(id);
 const root=group(art.actors,[x,y,z]);
 root.name='Votive wheel '+id;
 const at=[0,.541,.102],body=new Forge(),disk=new Forge();
 body.box([0,.058,-.09],[.716,.11,.496],'c9b49b');
 body.box([0,.115,-.09],[.75,.034,.433],bronze,METAL);
 for(const s of [-1,1]){
  body.box([s*.198,.345,-.062],[.089,.523,.164],bronze,METAL);
  body.box([s*.198,.396,.023],[.042,.427,.011],'3b4040',GLAZE);
  body.box([s*.198,.611,-.053],[.123,.067,.196],gold,METAL);
  body.rod([s*.193,.52,-.012],[s*.293,.118,-.27],.056,.072,iron,METAL,6);
 }
 body.rod([0,.541,-.521],[0,.541,.11],.066,.07,iron,METAL,10);
 body.rod([0,.541,-.414],[0,.541,-.292],.189,.189,gold,METAL,18);
 body.rod([0,.541,-.063],[0,.541,.066],.156,.156,bronze,METAL,18);
 body.bake(root,art.paint);
 const ring=(radius,d,p,col,n=48)=>{
  const path=Array.from({length:n+1},(_,i)=>[cos(TAU*i/n)*radius,sin(TAU*i/n)*radius,p]);
  disk.tube(path,d,col,METAL,6);
 };
 ring(.398,.046,0,bronze);
 ring(.421,.015,.037,light);
 ring(.374,.012,.036,gold);
 disk.ring([0,0,.041],.38,.417,'e5a84e',METAL,48,'xy');
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  const p=(r,z=0)=>[cos(a)*r,sin(a)*r,z];
  disk.rod(p(.072),p(.371),.037,.024,gold,METAL,7,false);
  disk.rod(p(.117,.028),p(.362,.022),.013,.009,light,METAL,5,false);
  disk.rod(p(.298),p(.38),.041,.033,bronze,METAL,6);
  disk.rod(p(.397,.032),p(.397,.053),.023,.019,iron,METAL,7);
  disk.rod(p(.397,.053),p(.397,.065),.012,.011,light,METAL,5);
  for(let j=1;j<=3;j++){
   const aa=a+TAU*j/32,b=aa+.036;
   disk.ring([0,0,.043],.384,.409,j===2?light:bronze,METAL,1,'xy',aa,b);
   if(j===2){
    const tooth=(r,s,z)=>[cos(aa+s)*r,sin(aa+s)*r,z];
    disk.panel([tooth(.397,-.058,.019),tooth(.452,-.035,.019),
     tooth(.452,.035,.019),tooth(.397,.058,.019)],gold,METAL,.043,bronze);
   }
  }
  if(i===7){
   disk.rod(p(.378,.034),p(.378,.204),.025,.028,bronze,METAL,8);
   disk.rod(p(.378,.188),p(.378,.225),.041,.032,gold,METAL,10);
  }
 }
 disk.rod([0,0,-.034],[0,0,.052],.148,.111,gold,METAL,12);
 disk.rod([0,0,.046],[0,0,.086],.09,.076,iron,METAL,12);
 ring(.117,.013,.043,light,24);
 const axle=disk.bake(root,art.paint,at);
 const stone=new Forge();
 stone.oval([0,0,.088],[.065,.065,.037],'db6f22',GLOW,10,5);
 const gem=stone.bake(root,art.paint,at);
 const flare=new Forge();
 flare.oval([0,0,.088],[.066,.066,.037],'5dffed',GLOW,10,5);
 flare.ring([0,0,.05],.386,.407,'76dccc',GLOW,48,'xy');
 const aura=flare.bake(root,art.paint,at);
 function tick(t,reduce,state,clip){
  const active=clip?.event?.kind==='ring'&&clip.event.to===id;
  const k=active?clip.progress:+!!state?.bells?.includes(id);
  const a=reduce?+(k>.5):smooth(.047,.89,k);
  axle.rotation.z=(x<0?-1:1)*a*PI*1.5625;
  gem.visible=a<.5;aura.visible=!gem.visible;
  gem.scale.setScalar(reduce?1:1+.048*sin(t*3));
 }
 tick(0,true);
 return {root,tick};
}
