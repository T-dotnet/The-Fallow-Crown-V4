// The two forward targets occupy the survey's west and east squares. They
// stay in the fight independently of the ornamental and mechanical back.
import {group,shift,lerp,zero,PI,TAU,cos,sin,smooth,METAL,ENAMEL,STEEL,GLOW} from '../shrine/forge.mjs';
import {both,ear,grain,wheel,leaf,saffron,night,lapis,iron,edge,brass,pale,
 garnet,fire,cast,stone,bolt,wheelwork,blade,lantern} from './crown-work.mjs';

function foot(m){
 m.lathe(zero,[[.006,.329],[.043,.381],[.124,.358],[.152,.37],[.207,.25],[.222,.227]],
  (j,i)=>j===0||j===3?brass:j===1&&i%3===0?lapis:iron,STEEL,12);
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  m.rod([.29*cos(a),.147,.29*sin(a)],[.29*cos(a),.192,.29*sin(a)],.027,.021,
   saffron,METAL,5);
 }
}

// The two pavises form the leaves of an icon case. The outward point
// carries a flame finial and the deep central fold carries the ears of grain.
function pavise(m,s,stage){
 const P=(x,y,z=0)=>[s*x,y,.118+z-.41*Math.abs(x)];
 const edgePath=[[-.369,-.274],[-.134,-.651],[.018,-.787],[.417,-.348],[.498,.184],
  [.474,.54],[.36,.799],[.179,.509],[-.04,.554],[-.255,.467],[-.347,.229]];
 const shape=edgePath.map(([x,y])=>P(x,y));
 const back=shape.map(q=>shift(q,0,0,-.143));
 const inner=edgePath.map(([x,y])=>P(.884*x,.913*y,.034));
 const p=P(.023,.02,.049);
 m.join(shape,back,iron,STEEL);
 m.fan(back,night,STEEL,P(.05,.008,-.136));
 m.join(shape,inner,i=>i%3?saffron:leaf,METAL);
 m.fan(inner,stage===2?night:lapis,ENAMEL,p);
 for(let i=0;i<shape.length;i++)bolt(m,lerp(shape[i],inner[i],.585),.021,leaf);
 const V=(x,y,z=.096)=>P(x,y,z);
 m.tube([V(.009,-.724),V(.019,-.41),V(.023,.118),V(-.013,.47)],[.011,.019,.014,.01],brass,METAL,5);
 for(const d of both){
  for(let j=0;j<4;j++){
   const y=-.429+.151*j;
   const x=d*(j?.266:.168);
   grain(m,V(.033,y),V(.04+x,y+.216,.134),.042,j%2?leaf:brass);
   m.tri(V(.044+x*.76,y+.095),V(.04+x,y+.218,.13),V(.04+x*.81,y+.282),leaf,METAL);
  }
 }
 stone(m,V(.027,.081,.151),.103,.151,s<0?garnet:'2bb7b7');
 ear(m,V(.145,.151),V(.348,.636),1.13,4,leaf);
}

// A hanging grain scoop. The curved front is rolled and riveted around
// its iron side pieces. The load can still be seen over the lip.
function hopper(m){
 const levels=[[-.563,.173,.149],[-.502,.227,.174],[-.26,.32,.228],[.03,.394,.282],
  [.087,.408,.294],[.158,.433,.304],[.186,.396,.283],[.108,.368,.247]];
 m.lathe(zero,levels,(j,i)=>j===4||j===0?brass:j===5?leaf:i%2?iron:lapis,STEEL,14,0,.293);
 for(const s of both){
  const a=[s*.164,-.509,.096],b=[s*.312,.109,.217];
  m.rod(a,b,.023,.034,saffron,METAL,7);
  m.rod([s*.269,-.139,.057],[s*.242,.464,-.102],.039,.035,brass,METAL,6);
 }
 for(let i=-4;i<=4;i++){
  const x=i*.068;
  grain(m,[x,.161,.038],[x+.076,.283-.013*Math.abs(i),.067],.069,leaf);
  grain(m,[x,.161,.093],[x-.052,.231,.14],.048,saffron);
 }
 ear(m,[0,-.446,.206],[0,.016,.311],1.131,4,leaf);
}

function spine(m,stage,s){
 m.lathe(zero,[[.162,.169],[.304,.184],[.387,.135],[.619,.121],[.681,.18],[.814,.181],[1.251,.091]],
  j=>j%2?brass:iron,STEEL,10);
 for(const d of both){
  const a=[d*.197,.133,.032],b=[d*.086,.828,-.102];
  m.rod(a,b,.062,.047,brass,METAL,6);
  m.rod(lerp(a,b,.371),lerp(a,b,.699),.063,.057,edge,STEEL,6);
 }
 const h=stage===0?1.907:stage===1?1.527:2.071;
 m.rod([.114*s,.566,-.036],[.274*s,h,-.067],.07,.058,iron,STEEL,8);
 lantern(m,[.274*s,h,-.067],.138);
}

export function support(parent,paint,stage,s){
 const id=s<0?'left':'right',anchor=group(parent,[s*1.028,0,0]);
 anchor.name=id+' support';
 cast(anchor,paint,'Anchored shoe',foot);
 const column=cast(anchor,paint,'Burnished piston',m=>spine(m,stage,s));
 const height=[.98,.844,1.073][stage];
 const shield=cast(column,paint,stage===1?'Grain scoop':'Gilded pavise',
  m=>stage===1?hopper(m):pavise(m,s,stage),[s*.061,height,.15]);
 const drive=cast(column,paint,'Counter-rotating cog',m=>wheelwork(m,zero,stage===1?.423:.302,12,lapis),
  [s*.11,stage===1?1.034:.519,stage===1?.095:-.003]);
 const actuator=cast(column,paint,'Scythe of the gate',m=>{
  const tall=stage===2?1.657:stage===1?1.137:1.467;
  const span=stage===2?.767:stage===1?.591:.746;
  for(let i=0;i<3;i++){
   const base=[s*.067*i,.132*i,-.075*i];
   const tip=[s*(span-.158*i),tall*(.672+i*.183),-.127*i];
   blade(m,base,tip,.105-.009*i,s*.076,i%2?lapis:iron,i===1);
  }
  wheel(m,[0,0,.062],.15,.203,brass,METAL,11);
  stone(m,[0,0,.063],.092,.103,garnet);
 },[s*.308,.756,-.144]);
 const warning=cast(shield,paint,'Hot strike seal',m=>{
  const q=(i,w)=>[w*sin(i*PI/4),w*cos(i*PI/4),0];
  for(let i=0;i<8;i++){
   const v=[q(i-.5,.119),q(i,i%2?.218:.331),q(i+.5,.119)];
   m.tri(...v,i%2?fire:pale,GLOW);
  }
  stone(m,zero,.128,.137,pale,GLOW);
 },[s*.025,stage===1?-.156:.086,stage===1?.294:.301]);
 return (t,state)=>{
  const hp=state[id],lost=smooth(.145,0,hp);
  const focus=state.side===0?.541:state.side===s?1:0;
  const wind=focus*state.wind,fire=focus*state.fire,kick=focus*state.hit;
  const down=Math.max(lost,state.loss,state.breach);
  const live=1-down;
  // Shear pins slip. The broken mechanism retracts into its shoe, so a
  // unit may occupy a cleared support without clipping an upright shield.
  column.scale.set(1-.39*down,1-.876*down,1-.29*down);
  column.rotation.y=s*.082*down;
  shield.rotation.set(-.137*wind-.184*kick+.176*fire,-s*(.149+.273*wind-.21*fire),
   s*(.05*wind+.083*kick+.297*(1-hp)));
  shield.position.z=.15+live*(.018*sin(2*t+s)-.123*wind+.527*fire-.178*kick);
  shield.position.y=height+.108*wind-.113*(1-hp)-.051*fire;
  drive.rotation.z=s*(live*sin(t*.739)*(stage===1?.66:.234)+.86*wind-1.168*fire)+.43*down;
  actuator.rotation.set(-.221*wind+.862*fire+.14*down,0,s*(.19*wind-.256*fire+.071*kick-.112*down));
  actuator.visible=down<.97;
  warning.visible=live>.5&&wind+fire>.036;
  warning.scale.setScalar(.493+.608*wind+.737*fire);
  warning.rotation.z=t*.274+s*.44*fire;
 };
}
