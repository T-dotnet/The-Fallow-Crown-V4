import {PI,TAU,sin,cos,shift,add,mul,lerp,rgb,clamp,rng,FUR,GLOW,METAL,BROCADE,gold,gilt} from '../../../../shrine/forge.mjs';
import {joint,batch,rose,bell,hoop,line,pair,white,chalk,fawn,steel,iris,lapis,indigo,
 rich,light,red,edge} from '../../../../v3/heroic/iney-craft.mjs';
import {field,egg,mottle,grain,sweep,leaf as tongue} from '../command/spirit-sculpt.mjs';

// The neck is a single smooth column under tiers of long, curling guard hairs.
function ruff(m){
 const r=rng(17361);
 const f=field([-.95,-.68,-.86],[.95,2.5,1.16],.1*grain(m));
 f.join(...[
  [-.3,.62,.5,.098],[-.08,.74,.71,.078],[.2,.78,.77,.1],[.5,.75,.73,.146],[.78,.66,.66,.214],
  [1.1,.585,.6,.29],[1.45,.49,.52,.41],[1.7,.42,.49,.507],[1.95,.36,.4,.63],[2.18,.31,.3,.67]
 ].map(([y,rx,rz,z],i)=>egg([0,y,z],[rx,.3,rz],i?.16:0)));
 f.skin(m,([x,y,z],[nx,,nz])=>{
  const stroke=mottle(x*7,y*2.6,z*7);
  return lerp(rgb('b9d0d6'),rgb(white),clamp(nz*.8+.4+(stroke-.5)*1.3));
 },FUR);
 const guard=(p,d,tip,w,c,edge)=>{
  const mid=add(lerp(p,tip,.45),mul(d,.09));
  sweep(m,[p,mid,tip],tongue(w*grain(m),w*.42),(u,a)=>u>.74?edge:Math.sin(a)>.7?white:c,
   FUR,{seg:6,n:6,face:d});
 };
 // Coarser, swept guard hairs at the nape, fine pale bib on the breast.
 for(const [tier,count,y,rx,rz,z,h] of [
  [0,18,.198,.751,.738,.146,.681],
  [1,20,.577,.75,.73,.147,.704],
  [2,17,.948,.661,.673,.243,.666],
  [3,15,1.304,.555,.585,.346,.651],
  [4,13,1.627,.465,.529,.456,.592],
  [5,14,1.963,.387,.448,.613,.551]
 ]){
  for(let i=0;i<count;i++){
   const a=TAU*(i+.486*(tier%2))/count+.021*sin(i*1.912);
   const p=[rx*.95*sin(a),y+r(-.054,.039),z+rz*.95*cos(a)];
   const d=[sin(a),-.14,cos(a)],reach=cos(a)<-.54?.327:.206;
   const tip=shift(p,reach*sin(a)+r(-.053,.066),-h*r(.91,1.29),reach*cos(a)-.133);
   if(cos(a)>.296)tip[2]+=.114;
   guard(p,d,tip,(.16-.01*tier)*r(.774,1.304),i%2?white:'c3d8df',i%3?'9bb8c4':chalk);
  }
 }
 // The white fall below the breastplate.
 for(let i=-4;i<=4;i++){
  const k=i/4,p=[k*.433,-.021,.891-.076*k*k];
  guard(p,[.36*k,-.011,1],[.399*k,-1.143+.439*Math.abs(k),.964-.133*k*k],.11,white,fawn);
 }
 for(let i=-2;i<=2;i++){
  const k=i/2,p=[k*.237,.051,.966-.034*k*k];
  guard(p,[.36*k,-.011,1],[.261*k,-.821+.191*Math.abs(k),1.061-.126*k*k],.088,white,chalk);
 }
}

function collar(m){
 const at=(a,v,d=0)=>{
  const y=.836-.545*cos(a)+v*.437;
  const r=.994-.061*v+d;
  return [r*sin(a),y,.161+(r-.009)*cos(a)];
 };
 const rings=[[-.34,edge],[-.26,gold],[-.21,indigo],[-.088,rich],[-.04,red],[.33,'a11e20'],
  [.51,red],[.547,gilt],[.602,lapis],[.702,gold],[.756,rich]];
 for(let i=1;i<rings.length;i++)m.join(hoop(56,a=>at(a,rings[i-1][0])),hoop(56,a=>at(a,rings[i][0])),
  rings[i-1][1],i===5||i===6||i===7?BROCADE:METAL);
 for(const [v,k] of [[-.31,.036],[-.045,.019],[.503,.026],[.73,.039]]){
  m.tube(line(48,u=>at(u*TAU,v,.009)),k,gold,METAL,6);
 }
 for(let i=0;i<32;i++){
  const a=i*TAU/32;
  const P=(u,v,h)=>at(a+u,v,h);
  const x=P(0,.224,.059);
  for(const s of pair){
   const b=P(s*.083,.208,.022);
   m.tri(P(0,.434,.022),b,x,s<0?gilt:rich,METAL);
   m.tri(b,P(0,.012,.023),x,s>0?gilt:rich,METAL);
  }
  m.oval(P(.098,.229,.018),[.031,.033,.031],i%4?gilt:light,METAL,6,3);
  if(i%2||!i)continue;
  const chain=line(10,u=>P(u*TAU/16,-.317-.326*sin(u*PI),.063));
  m.tube(chain,.018,gold,METAL,5);
  for(const j of [3,5,7]){
   const p=chain[j];
   m.oval(p,[.034,.044,.035],j===5?iris:gilt,j===5?GLOW:METAL,6,3);
  }
 }
 const centre=[0,.188,1.237];
 m.oval(centre,[.407,.419,.142],rich,METAL,19,6);
 m.ring(shift(centre,0,0,.112),.34,.426,gilt,METAL,36,'xy');
 rose(m,shift(centre,0,0,.127),.395,12);
 for(const s of pair){
  // Dagged ends lift over the edge of the snow-white bib.
  const path=[
   [s*.281,.113,1.21],[s*.414,-.139,1.104],[s*.445,-.512,.985],
   [s*.391,-.743,.884],[s*.301,-.547,1.041],[s*.263,-.614,1.064],[s*.211,-.151,1.206]
  ];
  m.panel(path,red,BROCADE,.047,edge);
  m.tube([...path,path[0]],.017,gold,METAL,5);
  for(let j=0;j<3;j++)m.rod([.286*s,-.106-j*.104,1.213-.036*j],
   [.399*s,-.188-j*.104,1.093-.033*j],.014,.012,gold,METAL,5);
 }
}

export function mantle(parent,paint){
 const throat=joint(parent,'ruff');
 batch(throat,paint,'snow mantle',ruff);
 batch(throat,paint,'pectoral of the frozen springs',collar);
 const pendant=batch(throat,paint,'bell of mercy',m=>{
  m.rod([0,.008,0],[0,-.116,0],.021,.022,gold,METAL,6);
  bell(m,[0,-.089,.01],.342);
 },[0,-.199,1.242]);
 return {throat,pose(time,{height,pitch,heading,breath,still,rearUp,kneel,fall}){
  throat.position.set(.079,height+.071,.471);
  throat.rotation.set(pitch,heading*.406-.129,.02*sin(time*1.48)*(still?0:1)-.161*fall,'YXZ');
  pendant.rotation.set(-pitch*.497-.16-rearUp*.377,0,.074*sin(time*2.39)*(still?0:1)+.236*kneel);
 }};
}
