// The grain hoist. A pair of opposed counters runs on the two sides
// of each toothed pulley. The lower buckets rise as the brass weights fall.
import {group,lerp,zero,cos,sin,smooth,METAL,STEEL,ENAMEL} from '../shrine/forge.mjs';
import {both,ear,leaf,saffron,bronze,lapis,iron,edge,brass,garnet,verdigris,cast,
 stone,relief,wheelwork,blade,lantern,links} from './crown-work.mjs';

function span(m){
 const beam=(a,b,r)=>{
  m.rod(a,b,r,r,iron,STEEL,8);
  for(const t of [.061,.201,.706,.887])m.rod(lerp(a,b,t),lerp(a,b,t+.033),r*1.171,r*1.171,saffron,METAL,8,false);
 };
 for(const s of both){
  const p=(x,y,z=-.279)=>[s*x,y,z];
  for(const x of [.183,1.907,2.733]){
   const h=x<2?3.046:2.622;
   m.lathe(p(x,0),[[.004,.201],[.119,.229],[.183,.183],[.232,.183],[.311,.128],
    [h-.356,.09],[h-.211,.163],[h,.114]],j=>j%2?iron:brass,METAL,10);
   beam(p(x-.073,.221,-.191),p(x-.073,h-.213,-.196),.043);
  }
  beam(p(.19,.658),p(2.038,3.298),.147);
  beam(p(.439,2.997),p(2.737,.186),.113);
  beam(p(2.742,2.336),p(2.101,3.45),.092);
  beam(p(0,3.349),p(2.157,3.349),.159);
  beam(p(.072,3.357,-.106),p(2.127,3.357,-.106),.031);
  const plate=[p(.152,.149),p(.146,3.447),p(.714,3.521),p(1.183,3.14),p(1.116,.368)];
  relief(m,plate,p(.64,2.18,-.18),lapis,ENAMEL,.056,saffron,.902);
  blade(m,p(.126,3.102,-.023),p(.83,3.908,.021),.198,-s*.104,iron);
  lantern(m,p(1.342,3.623,-.27),.174);
 }
 blade(m,[0,3.157,-.176],[0,4.221,-.084],.232,0,lapis);
}

function bucket(m){
 m.lathe(zero,[[-.409,.209],[-.369,.262],[-.344,.254],[-.126,.279],[.166,.332],
  [.227,.364],[.259,.342],[.202,.292]],(j,i)=>j===0||j===5?brass:j===1?leaf:i%2?iron:lapis,METAL,12,0,.147);
 for(let i=-1;i<=1;i++)ear(m,[i*.112,-.291,.247],[i*.184,.116,.331],.946,3);
 for(let i=0;i<24;i++){
  const r=.043*Math.sqrt(i+1);
  m.oval([r*sin(i*2.399),.25+.038*cos(i*3),r*cos(i*2.399)],
   [.051,.071,.053],i%3?leaf:saffron,METAL,5,2);
 }
 for(const s of both)m.tube([[s*.319,.106,0],[s*.314,.326,0],[0,.557,0]],.026,brass,METAL,5);
}

function counterweight(m){
 m.lathe(zero,[[-.583,.029],[-.349,.202],[-.294,.238],[-.211,.207],[.306,.187],
  [.401,.241],[.433,.237],[.609,.067]],(j,i)=>j===3?i%2?verdigris:lapis:j%2?leaf:bronze,METAL,9);
 stone(m,[0,.041,.211],.134,.243,garnet);
 for(const s of both)m.tube([[s*.138,-.336,.161],[s*.156,.06,.171],[s*.133,.42,.15]],.021,saffron,METAL,5);
}
function crane(root,paint,s){
 const axis=[s*2.157,3.054,.019],id=s<0?'left':'right';
 const tower=group(root,[axis[0],0,-.123]);
 cast(tower,paint,'Chain guides',m=>{
  for(const x of [-.508,.508]){
   links(m,[x,.08,.052],[x,3.126,.052],.045,19);
   m.rod([x,.127,-.058],[x,3.03,-.058],.021,.021,edge,STEEL,5);
  }
  m.lathe(zero,[[.009,.76,.29],[.138,.736,.251],[.201,.688,.201]],i=>i?brass:iron,STEEL,8);
  m.rod([0,3.017,-.343],[0,3.068,.201],.218,.204,iron,STEEL,10);
  blade(m,[0,3.22,-.112],[0,4.132,-.128],.133,0,lapis);
 });
 const drum=cast(tower,paint,id+' hoist wheel',m=>wheelwork(m,zero,.613,14,verdigris),[0,axis[1],.211]);
 const load=cast(tower,paint,id+' seed basket',bucket,[s*.508,1.291,.091]);
 const weight=cast(tower,paint,id+' counterweight',counterweight,[-s*.508,1.826,.083]);
 return (t,state)=>{
  const aimed=state.side===0?.66:state.side===s?1:0;
  const down=Math.max(state.loss,smooth(.12,0,state[id]));
  const lift=.356*sin(t*1.57+s*1.408)+aimed*(.559*state.wind-.379*state.fire);
  const travel=lift*(1-down)-.589*down;
  drum.rotation.z=s*travel/.562;
  load.position.y=1.445+travel;
  weight.position.y=1.735-travel;
  tower.rotation.z=-s*.044*down;
  tower.position.y=.034*down;
 };
}

export function seedvault(root,paint){
 const works=group(root);
 cast(works,paint,'Vault gantry',span);
 const bull=cast(works,paint,'The granary winding wheel',m=>wheelwork(m,zero,1.058,22,lapis),[0,2.318,.171]);
 const lifts=both.map(s=>crane(works,paint,s));
 return (t,k)=>{
  bull.rotation.z=.166*t+.591*k.wind-.338*k.fire;
  bull.rotation.x=.824*k.loss;
  bull.position.z=.171-.213*k.loss;
  bull.position.y=2.318-.714*k.loss;
  for(const tick of lifts)tick(t,k);
 };
}
