// The court's mill stands upstream of G3. Its wash runs clear after
// sealing the indigo vat. Each of the three street leaks has its own lip.
import {ShaderMaterial,DoubleSide} from '../shrine/vendor/three.module.min.js';
import {PI,TAU,zero,arc,shift,cos,sin,tint,smooth,METAL,WOOD,GLAZE,GLOW,CLOTH,FOAM,
 brass,gilt,gold,ink} from '../shrine/forge.mjs';
import {strut,stamp,star,ray,lantern} from '../shrine/road-craft.mjs';
import {both,band,plaque,aperture,marine,russet,ridge} from '../shrine/winter-trim.mjs';
import {pier,archway} from './land-craft.mjs';
import {lanternRoof,rosette,waterWindows} from './land-guilds.mjs';

// One opaque draw per stream, including the painted flurries at the foot.
// Travel time in uv.y runs from zero at the lip to one at the waterline.
// The fabric-like grain follows the falling liquid, even on the short jets.
const vertex=`
attribute vec3 pigment;
varying vec3 hue;
varying vec2 v;
uniform float clock;
void main(){
 hue=pigment; v=uv;
 vec3 p=position;
 if(v.y<=1.){
  p.x+=.013*max(0.,v.y)*sin(v.x*6.+v.y*19.-clock*9.);
  p.z+=.014*max(0.,v.y)*cos(v.x*10.+v.y*23.-clock*15.);
 }else{
  p.xz+=.014*vec2(cos(v.x+clock*4.),sin(v.x+clock*4.));
 }
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const fragment=`
varying vec3 hue;
varying vec2 v;
uniform float clock,clearWater;
uniform sampler2D grain;
void main(){
 float t=v.y-.877*clock;
 vec3 brush=texture2D(grain,vec2(v.x*.319,t*.89)).rgb;
 float strand=sin(v.x*46.+brush.r*6.3+sin(t*11.)*.8);
 float streak=smoothstep(.55,.83,brush.g+.16*strand);
 float froth=v.y>2.5? .14+.11*sin(v.x*3.-clock*3.) : v.y>1.? .67+.24*sin(clock*5.+v.x) :
  .52*smoothstep(.77,1.,v.y+.16*(brush.r-.5));
 vec3 ink=mix(hue,vec3(.13,.62,.79),clearWater);
 ink*=.84+.29*brush.b+.144*strand;
 gl_FragColor=vec4(mix(ink,vec3(1.,.946,.903),.44*streak+froth*(1.-.47*streak)),1.);
}`;

function stream(ctx,name,parent,p,width,reach,colour,phase,large=false){
 const {art,r,make,updates}=ctx;
 const clock={value:phase},clearWater={value:0};
 const obj=make(name,p,m=>{
  const n=large?12:5,rows=large?12:6;
  const pos=(x,t)=>[(x-.5)*width*(1+t*.19),-p[1]*t*t+(large?.37:.41)*t*(1-t),
    reach*t+.018*cos(x*26+phase)+(large?0:.066*sin(PI*x)*sin(PI*t))];
  for(let i=0;i<n;i++){
   const u=i/n,w=(i+1)/n,c=tint(colour,r(.81,1.23));
   if(large)m.quad([(u-.5)*width,0,-.841],[(w-.5)*width,0,-.841],pos(w,0),pos(u,0),c,
    FOAM,null,[[u,-.514],[w,-.514],[w,0],[u,0]]);
   for(let j=0;j<rows;j++){
    const a=j/rows,b=(j+1)/rows;
    m.quad(pos(u,a),pos(w,a),pos(w,b),pos(u,b),c,FOAM,null,[[u,a],[w,a],[w,b],[u,b]]);
   }
  }
  // Thin crescents carry the hue past each splash, inside its receiving
  // square. A broken rim leaves the river visible between strokes.
  for(let j=0;j<3;j++){
   const phase=r(0,TAU),n=13;
   const wake=(a,f)=>{
    const d=f*(.171+.091*j+.023*sin(5*a+phase));
    return [(large?1.22:.95)*d*cos(a),-p[1]+.025+j*.007,reach+.057+.748*d*sin(a)];
   };
   for(let i=0;i<n;i++){
    const a=phase+i*5.59/n,b=phase+(i+1)*5.59/n,w=.36+.225*j;
    const u=[a,3],v=[b,3];
    m.quad(wake(a,w),wake(a,1),wake(b,1),wake(b,w),colour,FOAM,null,[u,u,v,v]);
   }
  }
  const count=large?23:12;
  for(let i=0;i<count;i++){
   const q=[r(-.63,.63)*width,-p[1]+r(.016,.043),reach+r(-.053,.105)];
   const a=r(.045,.133),b=r(.015,.047),uv=[i,2];
   m.quad(shift(q,-a),shift(q,-.017,0,-b),shift(q,a),shift(q,.036,0,b),colour,FOAM,null,[uv,uv,uv,uv]);
   if(i%2)m.tri(shift(q,-b),shift(q,b),shift(q,.051,r(.071,.194),.061),colour,FOAM,null,[uv,uv,uv]);
  }
 },parent);
 obj.material=new ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:DoubleSide,
  uniforms:{clock,clearWater,grain:art.u.grain}});
 updates.push(t=>{
  clock.value=t+phase;
  obj.scale.y=1-art.u.sea.value/p[1];
 });
 return obj;
}

function leak(ctx,id,source,sink,colour,phase){
 const {board,base:m,mechanism,root}=ctx;
 const [x,y,z]=board.point(source),dir=board.cell(sink).x-x;
 const lip=[x+dir*.628,y-.067,z];
 stamp(m,lip,dir*PI/2,1,t=>{
  t.box([0,-.102,-.078],[.403,.144,.185],ink,GLAZE);
  t.box([0,-.044,-.061],[.416,.078,.167],brass,METAL);
  t.box([0,-.031,.014],[.439,.055,.037],gilt,METAL);
  for(const s of both){
   t.rod([s*.182,-.013,-.14],[s*.182,.002,.032],.041,.035,gold,METAL,7);
   t.oval([s*.182,.006,.036],[.032,.036,.029],colour,GLAZE,6,3);
  }
 });
 const jet=stream(ctx,'Dye spill · '+id,root,lip,.347,.372,colour,phase);
 jet.rotation.y=dir*PI/2;
 mechanism(id,closed=>{
  jet.scale.x=1-smooth(.035,1,closed);
  jet.visible=jet.scale.x>.01;
 });
}

// Raised gold flutes separate alternating runs of lapis and turquoise.
// Each lobe broadens beyond its drum and curves back under the finial.
function dome(m,r,p){
 const tile=['143b81','334fa1','172d72','302768','382177','075475','0c8894','24a1a0'];
 m.lathe(p,[[0,.929],[.059,.976],[.116,.895],[.382,.895],[.426,.982],[.49,.967]],
  j=>[gold,brass,'3c285d',gilt,gold][j],GLAZE,16,PI/16);
 for(let i=0;i<16;i++){
  const a=i*TAU/16,q=arc(p,a,.883,.247);
  m.box(q,[.122,.203,.041],i%4?'fba939':'ffe299',GLOW,a);
  m.box(arc(p,a,.91,.247),[.015,.207,.019],ink,METAL,a);
 }
 const profile=[[.465,.947],[.57,1.027],[.736,1.069],[.89,1.037],[1.038,.948],
  [1.16,.794],[1.264,.572],[1.367,.341],[1.468,.172],[1.584,.076]];
 const rows=m.lathe(p,profile,(j,i)=>{
  const n=Math.floor(i/3);
  return tile[(n%2?5:0)+(j+i+Math.floor(r(0,2)))%(n%2?3:5)];
 },GLAZE,48,0,.34,([x,y,z],a,i)=>{
  const k=i%3?1:1-.044*Math.min(1,x*x+z*z);
  return [x*k,y,z*k];
 });
 for(let i=0;i<48;i+=3){
  m.tube(rows.map(row=>row[i]),.018,gold,METAL,4);
  const jewel=(j,k)=>shift(rows[j][i+k],.016*sin((i+k)*TAU/48),.014,.016*cos((i+k)*TAU/48));
  m.quad(jewel(1,1),jewel(2,2),jewel(3,2),jewel(2,1),gilt,METAL);
 }
 band(m,shift(p,0,1.508),.139,.098);
 m.oval(shift(p,0,1.663),[.114,.129,.114],gilt,METAL,9,5);
 m.rod(shift(p,0,1.742),shift(p,0,2.039),.061,0,gold,METAL,7);
}

function reel(m){
 for(const side of both){
  const q=[0,0,.149*side];
  m.ring(q,.462,.564,'7e311d',WOOD,32,'xy');
  for(const h of [.46,.545])m.ring(shift(q,0,0,.006),h,h+.022,gilt,METAL,32,'xy');
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   strut(m,q,ray(q,.532,a),.045,'a4542e',WOOD,6);
   for(const s of both)strut(m,ray(q,.178,a),ray(q,.484,a+.33*s),.016,gold);
   if(side>0){
    m.rod(ray(q,.507,a,.001),ray(q,.507,a,.046),.048,.031,gilt,METAL,6);
    m.tri(ray(q,.289,a,.047),ray(q,.441,a-.055,.041),ray(q,.437,a+.055,.041),'ffb133',GLAZE);
   }
  }
 }
 for(let i=0;i<16;i++){
  const point=(a,z)=>ray(zero,.526,a*TAU/16,z);
  m.quad(point(i,-.145),point(i+1,-.145),point(i+1,.145),point(i,.145),
   i%4?'db621f':'f8a927',CLOTH);
 }
 m.rod([0,0,-.246],[0,0,.186],.152,.151,brass,METAL,12);
 plaque(m,[0,0,.204],.158,'68192c',8);
}

// Reserve a hank of undyed silk at the winding end of every loom.
// Both the wooden core and the layers of thread have their own profile.
function bobbin(m,p,size,hue){
 stamp(m,p,0,size,t=>{
  t.lathe(zero,[[0,.108],[.034,.111],[.051,.043],[.293,.043],[.306,.112],[.341,.106]],
   j=>j===2?'6a2920':gold,WOOD,6);
  t.lathe(zero,[[.039,.069],[.07,.104],[.127,.098],[.21,.106],[.26,.099],[.301,.061]],
   j=>j===2?tint(hue,.852):hue,CLOTH,7,0,.3);
  for(let i=0;i<3;i++){
   const a=[-.083,.074+i*.059,.067];
   strut(t,a,shift(a,.165,.04,.003),.008,tint(hue,1.38),CLOTH,3);
  }
 });
}

// The suspended warp threads end at the same spindle that turns beside
// the race. A casting of the winding wheel crowns the opposite window.
function windingLoft(m){
 for(const s of both){
  const x=-.214+s*1.246;
  m.lathe([x,2.459,-.248],[[0,.257],[.126,.261],[.181,.211],[.226,.206]],j=>j===1?brass:gold,METAL,8);
  if(s<0){
   const p=[x,2.661,-.248];
   for(let i=-1;i<=1;i++)bobbin(m,shift(p,i*.142,0,.082*i),.781+i*.148,['be2b18','fff2c4','6f2a84'][i+1]);
   for(const i of [-1,0,1]){
    const q=[x+.142*i,2.849+.049*i,-.151+.082*i];
    const fold=[x+.142*i,2.488,.681];
    m.tube([q,shift(fold,0,.122,-.061),fold,[-1.267+i*.041,2.024,.748]],
     .012,i?'e6a845':'fff3c2',CLOTH,4);
   }
  }else lanternRoof(m,[x,2.657,-.248],.659,['482876','3a3583','16386b','156777']);
  // Pierced brackets below the gold cornice.
  for(let j=-1;j<=1;j++){
   const p=[x+j*.161,2.187,.595];
   m.rod(shift(p,0,-.175),p,.032,.077,j?brass:gold,METAL,5);
  }
 }
 rosette(m,[1.06,1.992,.566],.143,'9e231e',8);
 for(let i=-1;i<=1;i++)bobbin(m,[1.069+i*.149,.564,.496],.63,['af2620','fff1c7','e29925'][i+1]);
 for(const s of both){
  const x=s<0?-1.813:1.382;
  stamp(m,[x,0,-.046],s*PI/2,1,t=>{
   waterWindows(t,[0,.681,.012],2,.918,1.318,'163d60');
   t.box([0,.62,.021],[1.083,.072,.085],gilt,METAL);
  });
 }
}

function factory(ctx){
 const {k,r,board,landmark,make,mechanism}=ctx;
 const x=board.cell('G3').x,z=board.cell('G3').z-2.246;
 // The wheel bay is wider than the window bay. Centre the culling
 // footprint on the cornice and the mill's local frame on the channel.
 const house=landmark('Imperial silk mill',[x-.214,0,z],3.348,1.48,4.52,m=>{
  // The arch straddles the race. Both buttresses have their own footings,
  // so the water beneath the ledge remains open all the way to the river.
  for(const s of both){
   const left=s<0,w=left?1.11:.683,centre=s*(.719+w*.5);
   pier(m,r,k,[centre,0,0],w,1.29,.508);
   m.box([centre,1.394,-.048],[w,1.782,1.072],r.pick(k.wall));
   for(const h of [.575,2.208]){
    m.box([centre,h,0],[w+.026,.089,1.161],k.lacquer,GLAZE);
    m.box([centre,h+.062,0],[w+.046,.04,1.201],gold,METAL);
   }
   if(!left)aperture(m,r,[centre,.91,.493],.332,.915);
   const outer=centre+s*(w*.5-.078);
   strut(m,[outer,.586,.523],[outer,2.26,.523],.036,gold);
   lantern(m,[outer,2.338,.414],.849,true,k.lacquer);
  }
  m.box([0,1.128,-.421],[1.568,2.51,.218],ink,GLAZE);
  archway(m,r,k,[0,.112,.173],.572,2.034,.824);
  for(let i=0;i<13;i++){
   const a=(i+.5)*PI/13;
   m.tri(ray([0,1.574,.613],.767,a),ray([0,1.574,.613],.602,a-.077),
    ray([0,1.574,.613],.602,a+.077),i%2?'165982':'65337f',GLAZE);
  }
  for(const [y,w,h,c,mat] of [[2.255,3.218,.154,k.lacquer,GLAZE],[2.359,3.348,.057,gold,METAL],
   [2.418,3.256,.061,r.pick(k.stone),GLAZE]])m.box([-.214,y,0],[w,h,1.308],c,mat);
  for(let j=-6;j<=6;j++){
   const p=[-.214+.237*j,2.257,.656];
   const corner=(x,y)=>shift(p,x,y);
   m.quad(corner(-.091,0),corner(0,.058),corner(.091,0),corner(0,-.058),j%2?gold:'23a89d',GLAZE);
  }
  for(const s of both){
   const q=[-.214+1.243*s,2.454,-.057];
   m.ring(q,.178,.261,'452576',GLAZE,16);
   m.ring(shift(q,0,.003),.244,.27,gold,METAL,16);
   star(m,shift(q,0,.006),.211,gilt,8,'xz');
  }
  // The couched threads run from the upper guide to the spindle's rim.
  strut(m,[-1.267,2.003,.447],[-1.267,2.003,.781],.061,gold);
  for(let j=-5;j<=5;j++){
   const dx=j*.026;
   strut(m,[-1.286+dx,2.022,.718],[-1.811,.981,.741+dx],.014,j%2?'ffa01f':'ae2925',CLOTH,4);
  }
  strut(m,[-1.267,1.167,.431],[-1.267,1.167,.879],.106,brass);
  m.box([0,1.316,.152],[1.083,.186,.882],'241552',GLAZE);
  m.box([0,1.383,.59],[1.109,.063,.052],gilt,METAL);
  for(const s of both)strut(m,[s*.506,1.425,-.272],[s*.506,1.425,.619],.066,gold);
  plaque(m,[0,1.799,-.29],.254,'763073',8);
  dome(m,r,[-.164,2.438,-.095]);
  windingLoft(m);
 });
 house.position.x=x;
 const wheel=make('Silk winding wheel',[-1.267,1.167,.759],reel,house);
 const falls=stream(ctx,'Indigo race',house,[0,1.423,.572],.854,1.473,'762bea',.354,true);
 mechanism(board.goals[1],(closed,t)=>{
  wheel.rotation.z=-.593*t;
  falls.material.uniforms.clearWater.value=closed;
 });
}

// Gold brocade stitched onto the same pleated surface as the silk. The
// top edge stays pinned to the rail while the deep folds catch the wind.
function cloth(m,x,width,length,colour,phase,motif){
 const p=(u,v,relief=0)=>[x+width*(u-.5)+.123*v*v,
  -length*v+.044*sin(PI*u)*v+.041*sin(PI*4*u+phase)*v*v,
  relief+.331*sin(2.573*v)+.074*sin(12*u+phase+2*v)*v];
 for(let i=0;i<8;i++){
  const u=i/8,w=(i+1)/8;
  for(let j=0;j<10;j++){
   const a=j*.1,b=(j+1)*.1;
   const edge=j===1||j===8;
   m.quad(p(u,a),p(w,a),p(w,b),p(u,b),edge?gold:tint(colour,.861+.218*cos(i*1.671+phase)),CLOTH);
  }
  if(!(i%2))m.rod(p(u,1),shift(p(u,1),.014,-.139,.012),.009,.029,gilt,METAL,4,false);
 }
 for(const side of both){
  const u=.5+.436*side;
  for(let i=0;i<9;i++)strut(m,p(u,i/9,.01),p(u,(i+1)/9,.01),.011,gold,CLOTH,3);
  // Double lozenges are stitched to the pleats. Their centres stand
  // clear of the diagonal folds, even when seen from below.
  for(let i=0;i<5;i++){
   const a=.188+.155*i;
   const q=(x,y)=>p(.5+side*(.366+x),a+y,.027);
   m.quad(q(0,-.047),q(.041,0),q(0,.047),q(-.041,0),i%2?gilt:'fceed1',CLOTH);
  }
 }
 if(motif===0){
  for(let i=0;i<8;i++){
   const mark=(j,r)=>p(.5+r*cos(j*PI/4),.49+r*.559*sin(j*PI/4),.029);
   m.quad(mark(i,.093),mark(i-.5,.175),mark(i,i%2?.26:.349),mark(i+.5,.175),gilt,CLOTH);
  }
 }else{
  // The dyers hang one madder leaf and one spray of weld to either
  // side of the imperial star. The stems follow the cloth's curve.
  for(let i=0;i<9;i++){
   const a=.257+.052*i;
   strut(m,p(.5,a,.03),p(.5,a+.052,.03),.012,gilt,CLOTH,4);
   for(const s of both)if(i%2){
    const v=.5+s*(.182+.092*sin(i*.711));
    const q=(x,y)=>p(x,.5+(y-.5)*motif,.037);
    m.quad(q(.5,a),q(.5+s*.094,a-.065),q(v,a-.098),q(.5+s*.172,a+.01),gilt,CLOTH);
   }
  }
 }
 const middle=p(.5,.49,.051);
 star(m,middle,width*.106,'572348',8,'xy',CLOTH);
}

// The gable on the main workshops faces the river. The smaller side
// sheds have open drying yards bounded by two tall ventilation stacks.
function roof(m,width,line,anchor,crimson){
 const c=crimson?'154663':'672547',side=anchor==='B3'||anchor==='M4';
 const gable=side?.494:.931;
 const top=line+(side?.761:1.091);
 const y=line+.113,z=.073;
 m.box([0,y+.132,-.349],[width-.186,.281,.514],c,GLAZE);
 m.box([0,y+.26,-.349],[width-.143,.054,.627],gold,METAL);
 for(const s of both){
  const eave=[s*gable,y+.147,z],peak=[0,top,z];
  m.tri(eave,[0,y+.147,z],peak,c,GLAZE);
  m.quad(eave,peak,shift(peak,0,0,-.697),shift(eave,0,0,-.697),crimson?'19526d':'982819',GLAZE);
  strut(m,eave,peak,.046,gilt);
  for(let j=1;j<6;j++){
   const q=shift(peak,s*gable*j/6,(eave[1]-top)*j/6);
   strut(m,q,shift(q,0,0,-.697),.017,gold,METAL,4);
  }
  const x=s*(.5*width-.287);
  const size=side?.84:.484;
  const p=[x,line+.172,-.312];
  stamp(m,p,0,size,t=>{
   t.box([0,.285,0],[.453,.638,.428],'804437');
   for(let j=0;j<3;j++){
    t.box([0,.167+j*.191,0],[.466,.052,.442],j?brass:gold,METAL);
    t.box([0,.083+j*.191,.219],[.298,.079,.018],'281d35',GLAZE);
   }
   t.lathe([0,.606,0],[[0,.331],[.101,.337],[.197,.171],[.342,.081]],
    j=>j===1?c:gilt,METAL,8);
   t.rod([0,.896,0],[0,1.201,0],.066,0,gilt,METAL,6);
  });
  const start=side?.55:.951;
  for(let i=0;i<(side?4:3);i++){
   const x=s*(start+.077+i*.163);
   m.box([x,y+.151,-.082],[.081,.138,.02],i%2?'ffae39':'ffc883',GLOW);
  }
 }
 strut(m,[-gable,y+.156,z],[gable,y+.156,z],.048,gilt);
 rosette(m,[0,y+(side?.314:.43),z+.038],side?.132:.262,crimson?'dc421d':'16a8a4',10);
}

function gallery(ctx,x,z,yaw,anchor,width,height,crimson){
 const {r,k,board,landmark,make,updates}=ctx;
 const foot=board.cell(anchor).y+.126,line=foot+height;
 const dyestuffs=crimson?['f69a12','b01229','651789']:['ad1124','f59e0a','b52b3a'];
 const d=1.294,c=cos(yaw),sine=Math.abs(sin(yaw));
 const gallery=landmark('Brocade court · '+anchor,[x,0,z],width*c+d*sine,width*sine+d*c,line+1.223,m=>{
  pier(m,r,k,zero,width,1.161,foot);
  if(foot>.847)waterWindows(m,[0,.219,.524],4,width-.231,foot-.537,'463175');
  roof(m,width,line,anchor,crimson);
  m.box([0,foot+.443*height,-.348],[width-.111,.886*height,.373],r.pick(k.wall));
  m.box([0,line-.304,-.349],[width-.037,.116,.425],k.lacquer,GLAZE);
  ridge(m,r,[0,line-.251,-.35],width,.857,.331,crimson?russet:marine,false);
  for(const s of both){
   const edge=s*(width*.5-.115),a=[edge,foot,.148],b=[edge,line,.148];
   strut(m,a,b,.066,'8b4027',WOOD,8);
   for(const h of [.144,height-.172])band(m,shift(a,0,h),.084,.063,gold,7);
   strut(m,shift(b,0,-.497),[edge,line-.136,-.373],.031,brass);
   lantern(m,b,.718,true,k.lacquer);
   stamp(m,[edge+s*.069,foot,-.321],s*PI/2,1,t=>{
    waterWindows(t,[0,.126,.023],1,.421,height-.791,'93432c');
    rosette(t,[0,height-.437,.081],.156,'31247a');
   });
  }
  strut(m,[-width*.491,line,.144],[width*.491,line,.144],.034,gilt);
  for(let i=-1;i<=1;i++){
   const q=[i*width*.291,foot,.274];
   m.lathe(q,[[0,.137],[.161,.201],[.234,.181],[.292,.099],[.318,.124],[.337,.086]],
    n=>n===1||n===3?gold:dyestuffs[i+1],GLAZE,10);
   for(const s of both)m.tube([shift(q,s*.178,.163),shift(q,s*.243,.221),shift(q,s*.226,.288),shift(q,s*.116,.289)],.017,gold,METAL,5);
   if(i!==1)for(const s of both)bobbin(m,shift(q,width*.145+s*.083,0,.072),.682+s*.073,s<0?'fff1d4':dyestuffs[i+1]);
  }
 });
 gallery.rotation.y=yaw;
 const silk=make('Brocade · '+anchor,[0,line-.021,.149],m=>{
  for(let i=-1;i<=1;i++)cloth(m,i*width*.291,width*.265,height-(i===0?.422:.728),dyestuffs[i+1],x+i,i);
 },gallery);
 updates.push(t=>{
  silk.rotation.x=-.049+.081*sin(t*1.933+x)+.041*cos(t*1.177+z);
  silk.scale.z=1+.205*sin(2.811*t+x);
 });
}

export function indigo(ctx){
 factory(ctx);
 gallery(ctx,-4.102,-5.037,.142,'C2',3.727,2.437,true);
 gallery(ctx,5.353,-5.867,-.344,'L2',3.543,2.264,false);
 if(!ctx.art.diorama){
  gallery(ctx,-8.224,-2.671,1.015,'B3',3.33,2.077,false);
  gallery(ctx,8.096,-1.374,-1.06,'M4',3.662,2.503,true);
 }
 const [red,purple,yellow]=ctx.board.goals;
 leak(ctx,red,'D4','E4','fa2223',.18);
 leak(ctx,purple,'G4','F4','9338ff',2.21);
 leak(ctx,yellow,'L4','K4','ffbb0a',5.2);
}
