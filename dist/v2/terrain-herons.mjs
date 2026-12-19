import {Forge,group,shift,TAU,cos,sin,tint,smooth,mix,GLAZE,METAL,CLOTH} from '../shrine/forge.mjs';
import {cell} from './board.mjs';

const warm='fff5d5',wing='dfded5',slate='7c98a9',ink='223549',feet='775839';
const roosts=[[4.637,.987,-1.286,1.019],[5.077,.095,1.878,.814]];

function heron(art,x,z,yaw,scale,index){
 const root=group(art.actors,[x,0,z]);
 root.name='Heron '+(index+1);
 root.scale.setScalar(scale);
 const feetMesh=new Forge(),b=new Forge();
 for(const sign of [-1,1]){
  const lead=sign*.052;
  const thigh=[.033*sign,.282,-.023+lead*.316],knee=[.045*sign,.126,lead-.067],ankle=[.057*sign,-.028,lead];
  feetMesh.rod(thigh,knee,.011,.008,ink,GLAZE,5);
  feetMesh.rod(knee,ankle,.008,.006,feet,GLAZE,5);
  feetMesh.oval(knee,[.011,.013,.012],ink,GLAZE,5,3);
  for(const s of [-1,0,1])feetMesh.rod(ankle,shift(ankle,s*.031,-.018,.04),.006,.002,feet,GLAZE,4,false);
 }
 const legs=feetMesh.bake(root,art.paint);
 const body=group(root,[0,.314,0]);
 b.oval([0,0,0],[.088,.094,.182],wing,GLAZE,10,6,.45);
 b.oval([0,.034,.101],[.073,.089,.092],warm,GLAZE,10,6,.42);
 for(let i=-2;i<=2;i++){
  const p=[i*.017,.028,-.057];
  const tip=[i*.033,.028+Math.abs(i)*.005,-.221+Math.abs(i)*.006];
  b.rod(p,tip,.038,.004,i===0?slate:wing,CLOTH,5,false);
 }
 b.bake(body,art.paint);
 const arms=[];
 for(const sign of [-1,1]){
  const limb=new Forge();
  limb.oval([.011*sign,-.029,-.053],[.035,.069,.122],wing,GLAZE,8,4);
  for(let i=0;i<8;i++){
   const a=[.019*sign,-.003,.064-i*.021];
   const tip=[.022*sign,-.178+i*.014,-.156-i*.014];
   const mid=shift(a,.026*sign,-.076,-.049);
   const edge=shift(a,.019*sign,-.073,-.089);
   const tone=i<5?'e2e8e4':i===5?slate:ink;
   limb.tri(a,mid,tip,tone,CLOTH);
   limb.tri(mid,edge,tip,tint(tone,.823),CLOTH);
  }
  arms.push(limb.bake(body,art.paint,[.069*sign,.061,.013]));
 }
 const neck=new Forge();
 const curve=[[0,0,0],[0,.044,.061],[0,.097,.083],[0,.143,.056],[0,.177,.006],[0,.227,-.031],[0,.282,-.021],[0,.327,.005],[0,.346,.039]];
 neck.tube(curve,[.055,.046,.039,.032,.03,.027,.026,.027,.035],warm,GLAZE,8,true);
 const neckBase=neck.bake(body,art.paint,[0,.061,.124]);
 const h=new Forge();
 h.oval([0,0,.009],[.041,.039,.062],warm,GLAZE,10,5);
 h.rod([0,-.002,.049],[0,-.018,.238],.019,.001,'e6a034',METAL,6);
 h.rod([0,-.019,.042],[0,-.018,.234],.012,.001,'9e4b22',METAL,6);
 for(const sign of [-1,1]){
  h.rod([sign*.024,.011,.032],[sign*.007,.013,-.106],.013,.002,ink,CLOTH,5);
  h.oval([sign*.037,.011,.034],[.009,.011,.011],'f5bc50',METAL,6,3);
  h.oval([sign*.044,.011,.035],[.004,.005,.006],ink,GLAZE,5,3);
  h.tube([[sign*.014,.021,-.021],[sign*.013,.002,-.081],[sign*.009,-.026,-.156]],[.009,.006,.001],ink,CLOTH,4);
 }
 const head=h.bake(neckBase,art.paint,[0,.346,.039]);
 // Birds leave the pool under threat and follow the same animation in a
 // recorded move, undo or replay. Every pose is a function of the timeline.
 const close=id=>{
  const c=cell(id);return !!c&&Math.hypot(c.x-x,c.z-z)<1.02;
 };
 function flight(s,clip){
  const e=clip?.event;
  const near=!!s?.units?.some(u=>u.hp&&(e?.kind!=='move'||u.id!==e.actor)&&close(u.at));
  let blocked=0;
  for(const zone of [s?.ice,s?.steam,s?.fire]){
   for(const id in zone)if(close(id))blocked=Math.max(blocked,zone[id]);
  }
  if(e?.kind==='tide'&&!near){
   const away=s?.tide===2||blocked>0,remain=e.tide===2||blocked>1;
   if(!away&&remain)return smooth(.08+index*.077,.922,clip.progress);
   if(away&&!remain)return 1-smooth(.036,.915,clip.progress);
  }
  if(near||blocked||s?.tide===2)return 1;
  if(e?.kind==='move'){
   const a=close(e.from),b=close(e.to);
   if(a&&b)return 1;
   if(a)return 1-smooth(.05,.96,clip.progress);
   if(b)return smooth(.01,.93,clip.progress);
   if(e.path?.some(close))return smooth(.01,.36,clip.progress)*(1-smooth(.65,.94,clip.progress));
  }
  if(e?.kind==='frost'&&e.tiles?.some(close))return smooth(.02,.84,clip.progress);
  if((e?.kind==='fire'||e?.kind==='ember')&&close(e.to))return smooth(.08,.71,clip.progress);
  return 0;
 }
 function tick(t,reduce,s,clip){
  const k=flight(s,clip);
  const a=reduce?+(k>.5):k;
  root.visible=a<.999;
  if(!root.visible)return;
  const phase=index*4.324;
  const dip=reduce?0:Math.pow(Math.max(0,cos(.928*t+phase+1.463)),9);
  const snatch=dip*(1-a);
  const flap=smooth(0,.15,a);
  root.rotation.y=mix(yaw,1.24,flap);
  root.position.set(x+a*(2.85+5.25*a),.017+.009*sin(t*1.77+phase)+a*(2.2+3.1*a+.066*sin(a*TAU)),z+a*.225);
  legs.rotation.x=a*.23;
  body.rotation.x=.034*sin(t*2.414+phase)+snatch*.423-.33*flap;
  neckBase.rotation.x=.113*sin(1.71*t+phase)+snatch*1.63+flap*.953;
  neckBase.rotation.z=.068*cos(1.17*t+phase);
  head.rotation.x=.124+.078*cos(2.13*t+phase)+snatch*.063-.423*flap;
  head.rotation.y=.196*sin(t*1.153+phase);
  for(let i=0;i<2;i++){
   const m=arms[i],sign=i===0?-1:1;
   m.rotation.z=sign*(.091+flap*(1.56+sin(a*20.8)*.89));
   m.rotation.y=-sign*.128;
   m.scale.y=1+.827*flap;
  }
 }
 return {root,tick};
}

export function egrets(art){
 return roosts.map((p,index)=>heron(art,...p,index));
}
