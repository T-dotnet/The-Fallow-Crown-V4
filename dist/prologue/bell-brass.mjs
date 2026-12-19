// The Candle Row alarm. All dimensions are in metres, from the axle.
// The two straight sections inside the sound bow include the strike face.
import {Forge,PI,TAU,cos,sin,mix,arc,zero,METAL,WOOD,ENAMEL,STEEL} from '../shrine/forge.mjs';
import {sides,row,gem,rim} from './sluice-metal.mjs';

const gold='df9b3d',edge='ffdb87',gloam='7c4320',black='261e23',blue='163c55',red='c4341d';
const profile=[[-2.77,1.45],[-2.763,1.487],[-2.735,1.506],[-2.697,1.499],[-2.638,1.402],[-2.53,1.311],
 [-2.47,1.267],[-2.25,1.133],[-2.16,1.094],[-2.045,1.047],[-1.92,1.004],[-1.71,.942],[-1.52,.897],
 [-1.34,.863],[-1.18,.841],[-.995,.826],[-.942,.812],[-.872,.777],[-.801,.704],[-.739,.581],[-.686,.364],[-.681,.07]];
function radius(y){
 const i=profile.findIndex(p=>p[0]>=y);
 if(i<=0)return profile[i===0?0:profile.length-1][1];
 const [u,r]=profile[i-1],[v,s]=profile[i];
 return mix(r,s,(y-u)/(v-u));
}
const point=(a,y,w=0)=>arc(zero,a,radius(y)+w,y);
export const hinge=.91,arm=1.765,ball=.228;
const bow=2.166,inner=.9545,slope=.5,k=Math.hypot(1,slope);
// Tangency, including the bevel's normal. A centre-line collision would
// let the clapper disappear a quarter of a metre into the bronze.
export const limit=Math.atan(slope)+Math.asin((inner-slope*(bow-hinge)-ball*k)/(arm*k));

function rib(m,y,h,w,c=gold){
 const path=[[-1,.001],[-.63,.8],[0,1],[.56,.95],[1,.003]].map(([dy,r])=>[y+h*dy,radius(y+h*dy)+w*r]);
 m.lathe(zero,path,j=>[gloam,c,edge,c][j],METAL,72,0,.53,null,false);
}
function field(m,lo,hi,c){
 m.lathe(zero,[lo,...profile.map(p=>p[0]).filter(y=>y>lo&&y<hi),hi].map(y=>[y,radius(y)+.004]),c,ENAMEL,96,0,.91,null,false);
}
function bead(m,a,y,w,h,c,d=.012){
 const line=[point(a-w,y,d),point(a,y+h,d),point(a+w,y,d),point(a,y-h,d)];
 m.fan(line,c,METAL,point(a,y,d+.019));
}
// A chased six-winged guardian. Each pinion is folded down a central
// keel, one flank warm and one cool, like the gold leaf on Mara's map.
function guardian(m){
 const p=(x,y,z=0)=>point(x,y-1.632,z);
 const poly=(xy,c,h,metal=METAL)=>m.fan(xy.map(([x,y])=>p(x,y,h)),c,metal);
 const line=(xy,c,h,r)=>m.tube(xy.map(([x,y])=>p(x,y,h)),r,c,METAL,5);
 const oval=(w,h,y,d,n=28)=>Array.from({length:n},(_,i)=>p(w*sin(i*TAU/n),y+h*cos(i*TAU/n),d));
 const halo=oval(.288,.282,.069,.039);
 m.join(oval(.314,.309,.069,.007),halo,gloam,METAL);
 m.fan(halo,blue,ENAMEL,p(0,.069,.053));
 m.tube([...halo,halo[0]],.014,gold,METAL,6);
 const leaf=(s,start,end,width,gilt,z)=>{
  const [x,y]=start,[u,v]=end;
  const l=Math.hypot(u-x,v-y);
  const at=(t,f,d)=>p(s*(mix(x,u,t)+(v-y)*f*width/l),mix(y,v,t)-(u-x)*f*width/l,d);
  const A=at(0,0,z),B=at(.4,0,z+.039),C=at(1,0,z);
  for(const q of sides){
   const side=at(.29,q,z),tip=at(.68,.66*q,z+.008);
   const c=q<0?(gilt?edge:'da4a1d'):(gilt?'b66c29':'7f1b16');
   m.tri(A,B,side,c,METAL);m.tri(side,B,tip,c,METAL);m.tri(tip,B,C,c,METAL);
  }
 };
 for(const s of sides){
  for(const [x,y,u,v,w] of [[.137,.082,.489,.409,.119],[.184,-.031,.922,.105,.169],[.118,-.084,.493,-.442,.114]]){
   leaf(s,[x,y],[u,v],w,false,.019);
  }
  for(let i=0;i<4;i++){
   leaf(s,[.138,.084],[.222+i*.128,.458-i*.045],.062,i%3!==1,.035);
   leaf(s,[.19,.024-i*.043],[.973-.066*i,.206-i*.144],.064,i!==2,.041);
   leaf(s,[.138,-.099],[.182+i*.144,-.439+.039*i],.067,i%3!==1,.032);
  }
  line([[.058*s,-.12],[.166*s,-.25],[.129*s,-.356],[0,-.445]],edge,.057,.011);
  for(let i=0;i<3;i++)bead(m,s*(.723+.176*i),-1.309-.045*i,.029,.046,i===1?edge:gold);
 }
 const disc=oval(.224,.224,.043,.081);
 m.join(oval(.237,.24,.043,.033),disc,gloam,METAL);m.fan(disc,gold,METAL,p(0,.043,.105));
 m.tube([...disc,disc[0]],.013,edge,METAL,6);
 const hood=oval(.164,.188,.025,.107);
 m.fan(hood,'6c1c1c',ENAMEL,p(0,.02,.125));
 for(const s of sides){
  const hair=[1,2,3,4,5,6,7,8].map(i=>p(.135*s*sin(PI*i/11),.022+.16*cos(PI*i/11),.117));
  m.tube(hair,.017,'b96b23',METAL);
 }
 const face=[[-.108,.071],[-.073,.126],[.019,.147],[.102,.089],[.114,.041],[.088,-.052],[.016,-.119],[-.025,-.113],[-.096,-.039]];
 m.fan(face.map(([x,y])=>p(x,y,.119)),'ffc771',METAL,p(-.025,.031,.157));
 for(const s of sides){
  line([[.014*s,.046],[.047*s,.067],[.094*s,.055]],'783619',.156,.007);
  line([[.015*s,.027],[.058*s,.033],[.084*s,.021]],black,.158,.006);
  m.oval(p(.05*s,.025,.159),[.012,.013,.007],black,ENAMEL,6,3);
  line([[.033*s,-.008],[.073*s,.004]],edge,.148,.005);
 }
 poly([[-.011,.044],[-.026,-.026],[.008,-.037]],'b76426',.162);
 line([[-.009,.04],[.001,-.026],[.013,-.031]],edge,.164,.006);
 line([[-.032,-.063],[.003,-.059],[.031,-.066]],'8f2c18',.155,.007);
 bead(m,0,-1.308,.05,.077,edge,.063);
 bead(m,0,-1.889,.065,.094,gold,.05);
}
function cross(m,a){
 // Rounded fields on the two cheeks. The footrest points downriver.
 const p=(x,y,z=.026)=>point(a+x,y-1.63,z);
 const edgePath=row(36,t=>p(.318*sin(TAU*t),.432*cos(TAU*t),.011));
 m.fan(edgePath.slice(0,-1),'522d22',METAL,p(0,0,.019));
 m.tube(edgePath,.011,gold,METAL,5);
 for(const [u,v,x,y,w] of [[0,-.369,0,.369,.03],[-.118,.228,.118,.228,.018],[-.23,.094,.23,.094,.026],[-.139,-.145,.143,-.24,.021]]){
  const d=Math.hypot(x-u,y-v);
  const f=(q,r,h)=>p(mix(u,x,q)+w*r*(v-y)/d,mix(v,y,q)+w*r*(x-u)/d,h);
  for(const s of sides)m.quad(f(0,s,.033),f(0,0,.064),f(1,0,.064),f(1,s,.033),s<0?edge:gold,METAL);
 }
 for(const s of sides){
  bead(m,a+s*.194,-1.688,.039,.065,gold,.034);
  bead(m,a+s*.369,-1.621,.048,.084,edge);
 }
}
export function mantle(m){
 const brass=['c5873b','edb25b','cc8641','af662a','c07d33'];
 m.lathe(zero,profile,j=>brass[j]||(j>17?'975021':'c38438'),METAL,96,0,.95,null,false);
 const inside=[[-.761,.04],[-.836,.454],[-1.09,.631],[-1.315,.689],[-1.706,.79],[-bow,inner],
  [-2.57,inner+slope*(2.57-bow)],[-2.708,1.292],[-2.763,1.326],[-2.77,1.45]];
 m.lathe(zero,inside,j=>['28141b','32171e','3c2020','4b2721','623420','965023','b77531','724021',edge][j],METAL,96,0,.8,null,false);
 field(m,-1.156,-.995,'213f50');field(m,-2.459,-2.207,'173750');
 for(const [y,h,w,c] of [[-.895,.028,.033],[-.99,.037,.039],[-1.164,.03,.042],[-1.218,.011,.018],[-2.09,.014,.019],
  [-2.163,.04,.045],[-2.224,.013,.028],[-2.45,.013,.018],[-2.49,.028,.031],[-2.591,.012,.022],[-2.709,.017,.024,edge]])rib(m,y,h,w,c);
 for(let i=0;i<36;i++){
  const a=TAU*i/36;
  bead(m,a,-1.075,.073,.061,i%2?gold:edge,.012);
  const u=a-.128;
  for(const s of sides){
   const path=row(5,t=>point(u+t*TAU/36,-2.34+s*.075*sin(t*PI),.015));
   m.tube(path,.012,s<0?gold:edge,METAL,5);
  }
  bead(m,u+PI/36,-2.34,.036,.035,i%3?'d66e27':red,.016);
 }
 guardian(m);
 for(const s of sides)cross(m,s*1.416);
 for(let i=0;i<6;i++){
  const a=TAU*i/6;
  m.tube(row(14,t=>arc(zero,a,.104+.46*t,-.739+.533*Math.pow(sin(PI*t),.67))),.063,'b47132',METAL,8);
 }
 m.lathe(zero,[[-.721,.34],[-.642,.282],[-.602,.242],[-.211,.143],[-.164,.216]],j=>[gold,gloam,'643624',gold][j],METAL,20);
}
export function yoke(m){
 m.box([.403,0,0],[4.17,.356,.433],'772c1a',WOOD);
 m.box([.399,-.148,.219],[4.17,.034,.026],'b04b20',WOOD);
 for(const x of [-1.548,-.729,-.425,.425,.729,1.665,2.207,2.397]){
  m.box([x,0,0],[.098,.39,.481],black,STEEL);
  m.box([x+.03,0,.244],[.021,.387,.014],gold,METAL);
  for(const s of sides)m.rod([x,s*.112,.234],[x,s*.112,.266],.027,.022,edge,METAL,6);
 }
 const seal=new Forge();rim(seal,[0,0,.084],.115,.21,.129,28);
 gem(seal,[0,0,.068],.119,red,12);m.stamp(seal,[0,0,.231]);
 m.rod([0,0,-1.41],[0,0,.22],.131,.131,'56402d',STEEL,12);
}
export function tongue(m){
 m.rod([0,.051,0],[0,-arm,0],.072,.045,'674338',STEEL,14);
 for(const y of [-.115,-.224,-1.381,-1.45]){
  m.lathe([0,y,0],[[-.027,.065],[-.014,.083],[.011,.083],[.028,.063]],j=>j===1?gold:gloam,METAL,14);
 }
 m.oval([0,-arm,0],[ball,ball,ball],'b56c34',METAL,32,16,.99);
 m.lathe([0,-arm,0],[[-.586,.068],[-.557,.088],[-.517,.095],[-.499,.066],[-.281,.066],[-.219,.105],[-.159,.089]],
  j=>[edge,gold,gloam,'61341d',gloam,gold][j],METAL,16,0,.4);
 for(const s of sides)m.tube(row(12,t=>[s*.083*sin(t*PI),-arm-.539-.173*t,0]),.021,'a26730',METAL,6);
}
