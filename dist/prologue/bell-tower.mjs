import * as T from '../shrine/vendor/three.module.min.js';
import {PI,TAU,cos,sin,shift,smooth,rng,tint,METAL,WOOD,GLOW,STEEL,ENAMEL,CLOTH} from '../shrine/forge.mjs';
import {sides,row} from './sluice-metal.mjs';

const iron='272331',copper='ac6031',gold='edb04c';
function window(m){
 const rnd=rng(9824),z=-1.92;
 const at=(a,r,d=0)=>[r*sin(a),-.861+r*cos(a),z+d];
 // The cut underside stays visible when we look almost vertically up
 // the tower on the word "iron".
 for(let i=0;i<23;i++){
  const a=PI*((i+.009)/23-.5),b=PI*((i+.991)/23-.5),clay=tint(i===11?'ae572a':'9b6751',rnd(.72,1.18));
  const l=i===11?2.746:2.83;
  m.quad(at(a,l),at(a,3.62),at(b,3.62),at(b,l),clay);
  m.quad(at(a,l),at(a,l,-.83),at(b,l,-.83),at(b,l),tint(clay,.78));
  for(const [r,w,c] of [[2.836,.065,copper],[2.92,.041,gold],[3.24,.12,'8a221c'],[3.39,.042,copper]]){
   m.quad(at(a,r,.018),at(a,r+w,.018),at(b,r+w,.018),at(b,r,.018),c,METAL);
  }
  const u=(b+a)*.5;
  m.fan([at(u,2.978,.019),at(u+.037,3.097,.019),at(u,3.208,.019),at(u-.037,3.097,.019)],
   i%2?'bf3222':gold,ENAMEL,at(u,3.09,.087));
 }
 const arch=row(32,t=>at(PI*(t-.5),2.849,-.719));
 m.tube(arch,.038,copper,METAL,5);
 for(const s of sides){
  m.box([s*3.19,-8.89,z-.421],[.724,5.477,.841],'865540');
  for(let j=0;j<11;j++){
   const y=-1.1-.482*j;
   m.box([s*3.19,y,z-.421],[.724,.469,.841],tint('965f46',rnd(.78,1.09)));
   m.box([s*2.966,y,z],[.036,.469,.06],'be8038',METAL);
  }
  for(const [y,w,d,c] of [[-.759,.41,.932,'87583f'],[-.935,.114,.991,'bd782a'],[-1.162,.251,.912,'9a2b18'],[-1.326,.078,.989,'bb8450']]){
   m.box([s*3.19,y,z-.394],[d,w,d],c);
  }
  for(const j of [-1,1]){
   const x=s*(3.2+j*.32);
   m.lathe([x,-1.371,-1.835],[[-10.5,.131],[-.31,.131],[-.17,.159],[-.109,.131],[0,.161]],'986847',0,10);
  }
 }
}
// Brass cups against the stone piers, warm but small enough that the
// hand-beaten highlights on the bell are still the brightest surface.
function cup(m,x,y,z){
 const p=[x,y,z];
 m.rod(shift(p,0,.46),shift(p,0,.46,-.811),.031,.031,iron,STEEL,6);
 const chain=row(16,t=>shift(p,0,.455+.594*t,-.39*t));
 m.tube(chain,.011,copper,METAL,4);
 for(let i=0;i<6;i++){
  const a=i*PI/3;
  m.rod(shift(p,.141*sin(a),.147,.141*cos(a)),shift(p,0,.45),.009,.006,copper,METAL,4);
 }
 m.lathe(p,[[-.286,.032],[-.176,.088],[-.128,.148],[.119,.159],[.168,.174],[.177,.124]],
  j=>[gold,copper,'c43319',gold,'c33619'][j],METAL,12);
 m.oval(shift(p,0,.183),[.109,.037,.104],'ff981f',GLOW,9,4);
 m.oval(shift(p,0,.242),[.029,.094,.036],'ffdc86',GLOW,8,4,.2,([x,y,z])=>[x-.361*y,y,z]);
}
function distant(m){
 // The upper lights of the flooded quarter, seen far below the eaves.
 const rnd=rng(967);
 // Another roofline behind the alleys, below the upper windows. Without
 // this layer a portrait lens could see the storm sky below street level.
 m.quad([-31,-26,-17.65],[31,-26,-17.65],[31,-4.62,-17.65],[-31,-4.62,-17.65],'1b192c');
 for(let i=-15;i<=15;i++){
  const x=i*1.66-.735,y=rnd(-4.28,-2.784),z=rnd(-16.4,-13.56);
  const c=i%2?'62404a':'373246';
  m.box([x,y-4.825,z],[1.619,9.65,1.62],c);
  m.rod([x,y,z],[x,y+.701,z],1.211,.108,'382339',0,4);
  for(let j=0;j<5;j++){
   if(rnd()>.59)continue;
   m.box([x-.608+j*.31,y-.439,z+.813],[.127,.292,.014],j%3?'f78b36':'ffe583',GLOW);
  }
  if(i>-6&&i<7){
   m.box([x,y-.095,z+.806],[1.71,.141,.205],'824530',WOOD);
   for(let j=-1;j<=1;j++){
    const h=y-1.37,t=x+.483*j;
    const arch=row(6,u=>[t+.161*cos(PI*u),h+.181*sin(PI*u),z+.833]);
    m.fan(arch,'1c2236',0,[t,h-.32,z+.833]);
    m.tube(arch,.022,'bc7240',METAL,4);
    if((i+j)%3===0)m.box([t,h-.114,z+.846],[.121,.282,.026],'df7025',GLOW);
   }
  }
  if((i%4===0||i===2)&&Math.abs(i)<=9){
   const wall=rnd(1.86,3.47);
   m.lathe([x,y,z],[[.16,.584],[wall-.94,.584],[wall-.872,.619],[wall-.109,.618],[wall,.687],
    [wall+.211,.534],[wall+.516,.622],[wall+.79,.551],[wall+1.086,.223],[wall+1.361,.037]],
    j=>j<4?c:'98713c',METAL,12,0,.68);
   for(let k=-1;k<=1;k++){
    const a=k*.577;
    m.box([x+.621*sin(a),y+wall-.518,z+.621*cos(a)],[.141,.514,.037],'ffc269',GLOW,a);
   }
   for(const [dy,r] of [[-.995,.643],[-.841,.666],[-.201,.683],[.063,.699]]){
    m.lathe([x,y+wall+dy,z],[[-.051,r-.023],[.041,r+.032]],copper,METAL,12,0,0,null,false);
   }
   for(let j=-2;j<=2;j++){
    const a=.577*(j+.5);
    m.rod([x+.614*sin(a),y+wall-.89,z+.614*cos(a)],[x+.614*sin(a),y+wall-.202,z+.614*cos(a)],.056,.056,'ba6939',METAL,6,false);
   }
   m.box([x,y+wall+1.656,z],[.051,.719,.052],gold,METAL);
   m.box([x,y+wall+1.791,z],[.433,.057,.052],gold,METAL);
  }
 }
}

export function tower(m){
 window(m);distant(m);
 m.box([0,.087,-1.471],[6.814,.471,.457],'623124',WOOD);
 m.box([0,.066,-.762],[.438,.471,1.482],iron,STEEL);
 m.box([0,.229,-1.234],[6.827,.03,.042],copper,METAL);
 for(const x of [-3.131,-2.78,-1.91,-.644,.644,1.91,2.78,3.131]){
  m.box([x,.087,-1.471],[.128,.512,.488],iron,STEEL);
  for(const y of [-.061,.224])m.rod([x,y,-1.243],[x,y,-1.186],.036,.031,gold,METAL,6);
 }
 for(const s of sides){
  m.box([s*.176,1.267,-.33],[.104,2.54,.867],iron,STEEL);
  m.box([s*.181,1.267,.102],[.036,2.54,.014],copper,METAL);
  m.box([s*3.638,-4.18,.438],[.539,14.451,.526],'54291e',WOOD);
  m.box([s*3.473,-4.18,.701],[.077,14.451,.044],'89402a',WOOD);
  for(const y of [1.1,.755,-1.42,-1.56,-3.2]){
   m.box([s*3.638,y,.438],[.57,.157,.55],iron,STEEL);
   m.box([s*3.638,y+.064,.438],[.581,.026,.563],copper,METAL);
   for(const u of sides)m.rod([s*3.638+u*.193,y,.689],[s*3.638+u*.193,y,.761],.03,.026,gold,METAL,6);
  }
  m.rod([s*3.63,-.214,.441],[s*1.04,2.367,.441],.212,.219,'592f22',WOOD,4);
  m.rod([s*3.61,-.21,-1.741],[s*1.11,2.179,-1.741],.223,.221,'73271a',WOOD,4);
  m.rod([s*3.501,.251,.423],[s*3.501,-1.8,-1.71],.177,.189,'71271c',WOOD,4);
  m.box([s*3.638,-.912,-.86],[.43,.267,4.81],'60291e',WOOD);
  m.box([s*3.263,.594,-1.975],[.797,1.739,.715],'714236');
  m.rod([s*3.227,-.704,-1.511],[s*2.103,.118,-1.511],.163,.181,'5d3020',WOOD,4);
  cup(m,s*2.817,-2.747,-1.044);
 }
 for(let i=-11;i<=11;i++){
  m.box([i*.434,2.522,.91],[.424,.152,7.43],i%2?'533029':'532520',WOOD);
  if(i%4===0)m.box([i*.434,2.335,.932],[.203,.288,7.417],'71371f',WOOD);
 }
 for(const z of [-1.34,.421,1.935])m.box([0,2.112,z],[8.477,.295,.373],'592b25',WOOD);
}

export const knot=[2.307,-.441,.217];
export function splice(m){
 for(const x of [2.272,2.332]){
  const path=row(21,t=>[x,.273*cos(t*TAU)-.17*t*t,.291*sin(t*TAU)]);
  m.tube(path,.044,'c29157',CLOTH,6);
  m.tube([[x,.089,.265],[x,-.231,.309],[x,-.436,.204]],.04,'c5935b',CLOTH,7);
 }
 for(let i=0;i<6;i++){
  const p=[2.307,-.224-.039*i,.298-.015*i];
  m.tube(row(12,t=>[p[0]+.078*cos(TAU*t),p[1],p[2]+.064*sin(TAU*t)]),.025,i===0||i===5?gold:'b33019',CLOTH,5);
 }
}

// Three laid strands. The ring is sampled in a plane normal to the whole
// rope. The twist travels with the crank, never sliding on the core.
export function hawser(scene,paint){
 const meridians=7,rows=226,depth=10.5,vertices=(rows+1)*meridians*3;
 const g=new T.BufferGeometry();
 const attribute=name=>{
  const a=new T.BufferAttribute(new Float32Array(vertices*3),3);
  g.setAttribute(name,a);return a;
 };
 const P=attribute('position'),N=attribute('normal'),C=attribute('pigment'),offset=attribute('lay');
 P.setUsage(T.DynamicDrawUsage);N.setUsage(T.DynamicDrawUsage);
 g.setAttribute('surface',new T.BufferAttribute(new Float32Array(vertices).fill(CLOTH),1));
 const ndx=[],stride=meridians*3;
 for(let i=0;i<=rows;i++){
  const length=i*depth/rows;
  for(let s=0;s<3;s++){
   const a=13.89*length+s*TAU/3;
   for(let j=0;j<meridians;j++){
    const k=stride*i+s*meridians+j,p=a+TAU*j/meridians,l=k+(j===meridians-1?1-meridians:1);
    offset.setXYZ(k,.0325*cos(a)+.031*cos(p),.0325*sin(a)+.031*sin(p),length);
    const c=tint(s===1?'efbf7f':'dca364',.89+.146*cos(p-a));
    C.setXYZ(k,...c);
    N.setXYZ(k,cos(p),0,sin(p));
    if(i<rows)ndx.push(k,k+stride,l,l,k+stride,l+stride);
   }
  }
 }
 g.setIndex(ndx);
 const mesh=new T.Mesh(g,paint);
 mesh.frustumCulled=false;mesh.name='Mara’s wet hawser';scene.add(mesh);
 const q=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();
 const origin=new T.Vector3(...knot);
 const rings=N.array.slice();
 return function lay(t,yoke){
  q.copy(origin).applyQuaternion(yoke.quaternion);
  const tension=smooth(-.4,.38,-sin(2.38*t-.16));
  function curve(length,V){
   const drag=(.041+.164*tension)*smooth(0,2.1,length),sag=smooth(2.75,8.1,length);
   V.set(q.x+.241*sin(length*.51)-sag*1.21+drag*sin(5.78*t+1.93*length),
    q.y-length,q.z+1.52*(1-Math.exp(-length*.37))+.16*sin(.67*length)+drag*.43*cos(5.86*t+1.51*length));
  }
  for(let i=0;i<=rows;i++){
   const length=i*depth/rows;
   curve(length,b);curve(length+.008,d);d.sub(b).normalize();
   if(i===0)a.copy(q);else a.addScaledVector(d,depth/rows);
   u.set(-d.y,d.x,0).normalize();v.crossVectors(d,u);
   for(let j=0;j<stride;j++){
    const k=i*stride+j,x=offset.getX(k),z=offset.getY(k),nx=rings[k*3],nz=rings[k*3+2];
    P.setXYZ(k,a.x+x*u.x+z*v.x,a.y+x*u.y+z*v.y,a.z+x*u.z+z*v.z);
    N.setXYZ(k,nx*u.x+nz*v.x,nx*u.y+nz*v.y,nx*u.z+nz*v.z);
   }
  }
  P.needsUpdate=N.needsUpdate=true;
 };
}
