// The first two river towns share a case, but have different trades and
// seasons. Build the additions on the town's own layer so a journey north
// switches off the ferry bell, its shadow and its reflection together.
import {Forge,group,rng,shift,arc,PI,TAU,sin,cos,WOOD,GLAZE,METAL,CLOTH,LEAF,
 gold,gilt,brass,ink} from '../shrine/forge.mjs';
import {star,strut,lily,rush,lantern} from '../shrine/road-craft.mjs';
import {brasswork,ripples} from './village-craft.mjs';

const both=[-1,1],walnut='603123',timber='8e4927',teal='075a61',wine='b12017';
function ferryBell(m,art,ticks){
 const base=[.06,-.927,-4.145];
 const ring=(y,r,i)=>arc(base,(i+.5)*PI/4,r,y);
 const plinth=[[.81,.65],[1.28,.65],[1.37,.746],[1.448,.746],[1.502,.641],
  [2.478,.601],[2.537,.739],[2.666,.739],[2.74,.676]];
 m.lathe(base,plinth,j=>[walnut,brass,gold,teal,'743226',gold,teal,gold][j],WOOD,8,PI/8);
 for(let i=0;i<8;i++){
  const p=ring(0,.554,i);
  m.lathe(p,[[2.692,.094],[2.826,.097],[2.912,.065],[3.82,.062],[3.92,.1],[4.006,.095]],
   j=>j===2?'914c2b':gold,WOOD,8);
  strut(m,ring(1.34,.65,i),ring(2.58,.613,i),.052,timber,WOOD);
  strut(m,ring(3.602,.557,i),ring(3.99,.556,i+1),.033,brass,METAL);
  strut(m,ring(3.602,.557,i+1),ring(3.99,.556,i),.033,brass,METAL);
  if(i%2===0)lantern(m,ring(2.643,.711,i),.575,true,wine);
 }
 m.lathe(base,[[3.901,.61],[3.966,.802],[4.047,.821],[4.102,.609]],j=>[teal,gilt,wine][j],METAL,16,PI/8);
 // Each of the ribs follows the curved profile of the raised copper roof.
 const roof=[[4.098,.521],[4.204,.605],[4.385,.631],[4.569,.536],[4.76,.284],[4.893,.107],[5.043,.036]];
 m.lathe(base,roof,(j,i)=>i%4<2?'09706c':'0c5862',GLAZE,24,PI/8,.6);
 for(let i=0;i<12;i++){
  const a=i*TAU/12+PI/8;
  m.tube(roof.map(([h,w])=>arc(base,a,w+.004,h)),i%2?.012:.018,gilt,METAL,5);
 }
 const top=shift(base,0,4.969);
 m.lathe(top,[[-.072,.107],[.033,.084],[.104,.126],[.186,.066],[.223,.031],[.74,.016]],gold,METAL,10);
 m.oval(shift(top,0,.752),[.055,.067,.055],gilt,METAL,8,4);
 const pennant=(u,v)=>shift(top,u*(1.008-.247*(1-Math.abs(2*v-1))),
  .696-.312*v-.096*sin(u*3.47),.083*sin(u*4.86));
 for(let k=0;k<8;k++){
  const a=k/8,b=(k+1)/8;
  m.quad(pennant(a,0),pennant(a,1),pennant(b,1),pennant(b,0),k%3?'b82219':'911119',CLOTH);
  for(const s of [0,1])strut(m,pennant(a,s),pennant(b,s),.009,gold);
 }
 star(m,shift(pennant(.282,.5),0,0,.018),.115,gilt,8);
 // The bell hangs from a horizontal timber and swings about the yoke.
 const axle=shift(base,0,3.892);
 strut(m,shift(axle,-.548),shift(axle,.548),.068,walnut,WOOD);
 const b=new Forge();
 b.lathe([0,0,0],[[-.818,.391],[-.751,.394],[-.662,.284],[-.431,.236],[-.282,.215],[-.19,.166],[-.163,.057],[-.046,.043]],
  j=>[gilt,'ca792c',gold,'eb9d36','ffc963',brass,gold][j],METAL,20,0,.5);
 for(const [h,w] of [[-.679,.304],[-.375,.234],[-.322,.226]])b.ring([0,h,0],w-.023,w+.009,gilt,METAL,20);
 b.oval([0,-.851,0],[.093,.138,.093],brass,METAL,10,5);
 const bell=b.bake(art.actors,art.paint,axle);
 bell.name='Reedmarket · ferry bell';
 ticks.push(t=>{bell.rotation.z=.218*sin(t*2.176)*(.55+.45*cos(t*.487))});
}

function reeds(m,r){
 for(const [x,z,k] of [[-7.308,2.104,1],[-7.495,3.743,.87],[7.451,2.02,.985],[7.179,4.244,1.203],
  [-6.468,5.357,.692],[5.848,5.741,.679],[-2.906,5.779,.52]]){
  for(let i=0;i<7;i++){
   const p=[x+r(-.302,.302),.013,z+r(-.259,.259)];
   rush(m,r,p,r(.372,.97)*k,8,i%2===0);
   if(i%3===0){
    const q=shift(p,r(-.118,.118),r(.676,1.053)*k,r(-.085,.085));
    strut(m,p,q,.012,'5c6729',LEAF,4);
    m.rod(q,shift(q,.022,.182*k),.036*k,.027*k,'a0561c',CLOTH,6);
    m.rod(shift(q,.022,.182*k),shift(q,.025,.248*k),.01,.003,gilt,METAL,4);
   }
  }
  for(let j=0;j<10;j++)lily(m,r,[x-Math.sign(x)*r(.258,.79),.028,z+r(-.347,.298)],r(.091,.219));
 }
}

function swans(art,ticks){
 const m=new Forge(),white='fbefca',shadow='e1d4b8';
 // A curved neck, folded primaries and the black mask above the bill.
 m.oval([0,.086,0],[.336,.167,.168],white,GLAZE,12,6);
 m.tube([[.164,.103,0],[.248,.188,0],[.236,.29,0],[.173,.391,0],[.172,.475,0],[.227,.514,0]],
  [.134,.098,.069,.056,.053,.064],white,GLAZE,8);
 m.oval([.266,.511,0],[.096,.076,.067],white,GLAZE,10,6);
 m.rod([.311,.511,0],[.36,.498,0],.058,.044,ink,GLAZE,8);
 m.rod([.351,.498,0],[.47,.454,0],.044,.01,'e7761b',GLAZE,8);
 for(const s of both){
  m.oval([.301,.535,s*.055],[.016,.016,.016],ink,GLAZE,7,3);
  for(let i=0;i<5;i++){
   const v=i/5;
   m.tube([[.134,.129,s*.102],[-.076,.164+.086*v,s*(.168-.092*v)],
    [-.381-.055*v,.248+.055*v,s*(.088-.078*v)]],[.067,.073,.004],i%2?shadow:white,GLAZE,6);
  }
  m.tube([[-.046,.024,s*.16],[-.29,.019,s*.211],[-.676,.016,s*.321],[-.87,.015,s*.46]],
   [.006,.017,.014,.001],'9bcbc9',GLAZE,3);
 }
 const family=group(art.actors,[-.834,0,3.417]);
 for(const [x,z,k] of [[.191,0,.97],[-.443,.387,.639]]){
  const bird=m.bake(family,art.paint,[x,.025,z]);bird.scale.setScalar(k);bird.name='Reedmarket · swan';
  ticks.push(t=>{bird.position.y=.018+sin(t*1.67+x)*.015;bird.rotation.x=.075*cos(t*1.472+x)});
 }
 ticks.push(t=>{
  const a=t*.234;
  family.position.set(-.37+.903*sin(a),.018,3.052+.497*cos(a));
  family.rotation.y=Math.atan2(.497*sin(a),.903*cos(a));
 });
}

function mill(m,r,art,ticks){
 const center=[2.825,.792,3.861],pivot=group(art.actors,center),wheel=new Forge();
 pivot.rotation.y=-.224;
 const stand=new Forge();
 // Stone sill, diagonal supports, iron axle and the locking pins behind it.
 stand.box([0,-.239,-.593],[.48,1.267,.793],'73777b');
 stand.box([0,.394,-.58],[.537,.095,.821],'e3f2f1');
 for(const s of both){
  strut(stand,[s*.714,-.661,-.625],[0,.063,-.376],.086,walnut,WOOD,8);
  strut(stand,[s*.722,-.684,-.61],[s*.771,.065,-.735],.065,timber,WOOD,7);
 }
 stand.rod([0,0,-1.03],[0,0,.354],.136,.122,'362d28',METAL,14);
 m.stamp(stand,center,pivot.rotation.y);
 const P=(u,d,z)=>[d*cos(u),d*sin(u),z];
 const radial=new Forge();
 radial.box([.457,0,0],[.791,.073,.087],timber,WOOD);
 radial.box([.488,0,.044],[.702,.018,.009],gold,METAL);
 const paddle=new Forge();
 paddle.box([.905,0,0],[.211,.064,.539],'8f4a24',WOOD);
 paddle.box([1.006,0,0],[.019,.067,.554],brass,METAL);
 // Two separate hoops and sixteen boards turn on the same axis.
 for(let i=0;i<16;i++){
  const a=TAU*i/16,b=TAU*(i+1)/16;
  wheel.stamp(paddle,[0,0,0],0,1,0,a);
  for(const s of both){
   const z=s*.228;
   if(i%2===0)wheel.stamp(radial,[0,0,z],0,1,0,a);
   const rim=t=>[P(t,.711,z-.045),P(t,.89,z-.045),P(t,.89,z+.045),P(t,.711,z+.045)];
   wheel.join(rim(a),rim(b),i%2?timber:walnut,WOOD);
   for(const radius of [.722,.878])strut(wheel,P(a,radius,z+.051),P(b,radius,z+.051),.015,gold,METAL,5);
   wheel.rod(P(a,.804,z+.041),P(a,.804,z+.081),.042,.035,gilt,METAL,7);
  }
 }
 wheel.rod([0,0,-.295],[0,0,.297],.223,.229,walnut,WOOD,16);
 wheel.rod([0,0,.293],[0,0,.369],.188,.192,gold,METAL,16);
 wheel.rod([0,0,.367],[0,0,.381],.163,.163,'163858',GLAZE,16);
 star(wheel,[0,0,.389],.16,gilt,8);
 const rotor=wheel.bake(pivot,art.paint);
 rotor.name='Loafbridge · the mill wheel';
 const bubbles=new Forge();
 for(let i=0;i<39;i++){
  const p=shift(center,r(-.83,.81),-.768+r(-.012,.03),r(-.371,.358));
  bubbles.oval(p,[r(.019,.112),r(.014,.071),r(.016,.09)],r.pick(['9cc4cc','f3f5e1','b6dce0']),GLAZE,5,3);
 }
 ripples(bubbles,r,[center[0],0,center[2]],.752,'bfdfdc');
 const foam=bubbles.bake(art.actors,art.paint);foam.name='Loafbridge · mill race';
 ticks.push(t=>{
  rotor.rotation.z=-t*.419;
  foam.position.set(.042*cos(t*4.11),.018*sin(t*6.7),.048*sin(t*3.25));
 });
}

export function riverDetails(art,act,shape){
 brasswork(art,shape,act);
 const m=new Forge(),r=rng(731+act),ticks=[];
 if(act===1){ferryBell(m,art,ticks);reeds(m,r);swans(art,ticks)}
 else mill(m,r,art,ticks);
 m.bake(art.solids,art.paint).name=act===1?'Reedmarket · belfry and reed beds':'Loafbridge · mill footing';
 return time=>{for(const tick of ticks)tick(time)};
}
