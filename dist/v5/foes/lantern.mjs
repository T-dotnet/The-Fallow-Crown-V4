// The later patrols use named rigid parts. Fit only those frames: the
// crystal shell, articulated bill, eyelids and live arc keep their buffers.
import {PI,TAU,cos,sin,shift,lerp,tint,blend,zero,arc,METAL,STEEL,
 LEATHER,BROCADE,ENAMEL,FUR,gold,gilt,brass} from '../../shrine/forge.mjs';
import {engrave,remake,wire,line,sides} from '../../v2/glassfen/foes-craft.mjs';
import {fitCandleHound} from './candle.mjs';
import {boot} from '../../shrine/patrol-armour.mjs';

const snow='f5fcff',ice='b6e9ff',deep='183767',lagoon='4288bb',midnight='132135';
const colours={
 mason:['572d42','863e31','ce86fc',gold],
 duelist:['184679','913422','66e4e9',ice],
 kite:['923421','512734','59daed',gilt]
};

function pinion(m,a,b,x,z,w,c,small){
 // A soft, cupped vane. Root and tip both lie on the rachis.
 const p=(t,u)=>{
  const q=lerp(a,b,t),lift=sin(PI*t);
  const half=w*lift*(1.28-.55*t),bow=lift*w*(.91-.64*Math.abs(u));
  return shift(q,bow*x+half*u*z,-.011*lift*Math.abs(u),bow*z-half*u*x);
 };
 const n=small?3:5;
 for(const s of sides){
  const border=line(n,t=>p(t,s)),core=line(n,t=>p(t,0));
  for(let i=0;i<n;i++){
   const pigment=blend(c,snow,.08+.43*i/n);
   if(i)m.tri(core[i],border[i],core[i+1],pigment,FUR);
   if(i<n-1)m.tri(border[i],border[i+1],core[i+1],tint(pigment,s>0?.9:1.07),FUR);
  }
 }
}
function neck(m,top,small){
 // Both sections carry down, including the inside of the hinge, so the
 // collar closes even as the bird coils its head for a strike.
 const bands=top?[[.273,-.016,.062],[.193,-.046,.055],[.111,-.042,.054],[.031,-.024,.059]]:
  [[.321,-.038,.058],[.251,-.02,.055],[.128,.052,.076],[.065,.048,.082]];
 const count=small?9:14;
 if(top)m.oval([0,0,0],[.06,.065,.061],ice,FUR,12,6,.84);
 for(const [j,[h,z,r]] of bands.entries())for(let i=0;i<count;i++){
  const a=(i+.5*(j%2))*TAU/count,x=sin(a),v=cos(a);
  const root=[r*x,h,z+r*v],fluff=r+.01+(top?0:.008);
  const fall=(j===3?.136:.105)+.014*sin(i*5+j);
  let dz=0;
  if(top)dz=j===0?-.034:j===1?.002:.033;
  else dz=j===0?.023:j===1?.05:-.012;
  const tip=[fluff*x,h-fall,z+fluff*v+dz-.013];
  pinion(m,root,tip,x,v,(small?.032:.022)*(top?.92:1.12),
   v<-.53?blend(deep,lagoon,(i%3)*.16):v<.11?lagoon:i%2?ice:'d0e5ed',small);
 }
}
function shoulder(m,s,small){
 for(let j=0;j<2;j++){
  const n=small?6:10;
  for(let i=0;i<n;i++){
   const t=i/n;
   const a=[s*(.058+.022*j),.109-.167*t+.014*j,.074-.109*t+j*.038];
   const b=shift(a,s*.069,-.133+.061*j,-.219+.053*j+.025*sin(i*1.24));
   pinion(m,a,b,s,.28,.031,i%2?lagoon:deep,small);
  }
 }
 // Icy blue webs under the longer primaries and their little gold clasp.
 const a=[s*.033,.086,.161],b=[s*.083,.129,.049],c=[s*.108,.126,-.046];
 wire(m,[a,b,c],[.007,.014,.004],gold);
 m.oval(a,[.025,.027,.018],brass,METAL,8,4);
 m.oval(shift(a,0,0,.014),[.017,.021,.011],ice,ENAMEL,7,3);
}
function crane(actor,small){
 const {root}=actor;
 engrave(root.getObjectByName('Lower neck'),m=>neck(m,false,small));
 engrave(root.getObjectByName('Upper neck'),m=>neck(m,true,small));
 root.traverse(o=>{
  if(o.name==='Ice primaries')engrave(o,m=>shoulder(m,Math.sign(o.position.x),small));
  if(o.name==='Tarsus')engrave(o,m=>{
   for(let i=0;i<(small?3:6);i++){
    const h=-.122-i*.024;
    m.lathe(zero,[[h,.018,.021],[h+.006,.02,.022],[h+.022,.018,.02]],i=>i?deep:lagoon,ENAMEL,8,0,.56,null,false);
   }
  });
 });
}

function sabaton(m,s,colour,light){
 // The late solver places the sole at zero. Move the river-company last
 // into that frame and build up the overlapping instep under the greave.
 boot(m,s,light);
 for(let i=0;i<m.pos.length;i+=3){
  m.pos[i]*=1.23;m.pos[i+1]+=light?.073:.074;m.pos[i+2]*=1.1;
 }
 m.lathe(zero,[[.043,.067,.094],[.077,.074,.088],[.105,.069,.082],[.142,.061,.071]],
  j=>j===1?colour[0]:'442333',LEATHER,12,0,.74);
 for(let j=0;j<2;j++){
  const arch=(t,r)=>line(10,u=>{
   const a=(u-.5)*2.76;
   return [(.077+r)*sin(a),.031+cos(a)*(.063+.028*j-.014*t),.047+(t*.047-j*.018)*cos(a)];
  });
  m.join(arch(0,0),arch(.79,.002),colour[0],STEEL,false);
  wire(m,arch(.8,.002),.004,colour[3]);
 }
}
function guard(m,L,small){
 const point=(u,t,d=0)=>{
  const a=u*1.36,w=.066+.015*t+.007*sin(PI*t);
  return [sin(a)*(w+d),-.221+.202*t+.031*u*u,cos(a)*(w+.021+d)];
 };
 const row=(t,d)=>line(small?8:12,u=>point(2*u-1,t,d));
 for(let i=0;i<3;i++){
  const t=i/3;
  m.join(row(t,.003),row(t+.041,.006),i?brass:L[3],METAL,false);
  m.join(row(t+.041,.006),row(t+.342,0),tint(L[0],.95+.059*i),STEEL,false);
 }
 const rim=[[0,.073,.075],[.057,.027,.066],[.049,-.033,.083],[0,-.112,.108],[-.049,-.033,.083],[-.057,.027,.066]];
 const peak=[0,.004,.124],inner=rim.map(q=>lerp(q,peak,.156));
 m.join(rim,inner,L[3],METAL);m.fan(inner,L[0],ENAMEL,peak);
 wire(m,[rim[0],peak,rim[3]],[.002,.006,.002],L[3]);
 for(const s of sides)wire(m,line(6,t=>point(.67*s,t,.007)),.003,brass);
}
function knight(actor,L,small){
 const chest=actor.root.getObjectByName('Hauberk');
 // A doubled wrap sat across the mouth and one eye. Gather the front of
 // the scarf down over the breastplate, leaving the hinge and rear tucked.
 const {position,surface}=chest.geometry.attributes;
 for(let i=0;i<position.count;i++){
  const y=position.getY(i);
  if(surface.getX(i)!==BROCADE||y<.343)continue;
  const u=Math.max(0,position.getZ(i))/.176;
  position.setY(i,y-.013-.039*u);
  position.setZ(i,position.getZ(i)*.926);
 }
 let foot=0;
 actor.root.traverse(o=>{
  if(o.name==='Sole')remake(o,m=>sabaton(m,foot++===0?-1:1,L,actor.type!=='mason'));
  if(o.name==='Sabatons')engrave(o,m=>guard(m,L,small));
 });
}
export function finishPatrol(actor,small){
 if(actor.type==='candleHound')fitCandleHound(actor,small);
 else if(actor.type==='crane')crane(actor,small);
 else if(Object.hasOwn(colours,actor.type))knight(actor,colours[actor.type],small);
}
