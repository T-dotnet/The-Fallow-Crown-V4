// The miniature that opens Version 5's prologue. One red house stands in the
// bare ring around Varda. The camera finds it by the light in its windows,
// draws back while the Fallow Crown is ruled in gold around the city, and then
// the models fold down into the paper. The ring is empty again, and Mara paints
// the house herself where the model stood.
//
// The set shares the lesson's desk, camera and lamps, so nothing is loaded or
// cut between the opening and the first chapter.
import * as T from '../../shrine/vendor/three.module.min.js';
import {group,rng,arc,shift,mix,smooth,clamp,PI,TAU,sin,cos} from '../../shrine/forge.mjs';
import {cut} from '../../prologue/lesson-tools.mjs';
import {length,still} from './overture.mjs';
import {skyCloth,mountains,woodcut} from './panorama.mjs';

// Scene units of the lesson map: the capital's centre, the house Mara paints
// and the two ruled circles that bound the bare ring.
export const capital=[-.6,0,-.28],home=[.5,0,.47],crown=1.88;
const red='a5190d',deep='6d1409',ochre='b9792a',thatch='875217',gilt='e7a93e',light='ffe09a',
 ivory='f6e3b4',stone='e8d09a',shade='9b7446',teal='1f5c60',earth='96673a',furrow='5e3a1f';
const ease=(a,b,t)=>smooth(a,b,t);
// A model lifts out of the page with a little overshoot, and lies flat again.
const rise=(t,up,down)=>{
 const u=clamp((t-up[0])/(up[1]-up[0]));
 const s=u?1+2.2*(u-1)**3+1.2*(u-1)**2:0;
 return Math.max(0,s)*(1-ease(down[0],down[1],t));
};

function onion(m,p,r,color,finial=true){
 m.lathe(p,[[0,r*.62],[r*.22,r*.98],[r*.55,r],[r*.95,r*.66],[r*1.3,r*.27],[r*1.62,r*.09],[r*1.9,r*.02]],
  color,0,12,0,.7);
 m.lathe(p,[[-r*.12,r*.7],[r*.04,r*.72]],light,0,12);
 if(!finial)return;
 m.rod(shift(p,0,r*1.85),shift(p,0,r*2.7),r*.06,r*.06,light,0,5);
 m.rod(shift(p,-r*.28,r*2.4),shift(p,r*.28,r*2.4),r*.055,r*.055,light,0,5);
}

function window_(frames,panes,p,w,h,axis){
 // axis 0 faces +z, 1 faces +x, -1 faces -x.
 const at=(x,y,d)=>axis?shift(p,d*axis,y,-x*axis):shift(p,x,y,d);
 const quad=(m,x0,y0,x1,y1,d,c)=>m.quad(at(x0,y0,d),at(x1,y0,d),at(x1,y1,d),at(x0,y1,d),c);
 quad(frames,-w-.008,-h-.008,w+.008,h+.008,.001,ivory);
 quad(panes,-w,-h,w,h,.0025,'ffc45e');
 quad(frames,-.0028,-h,.0028,h,.004,ivory);
 quad(frames,-w,-.0028,w,.0028,.004,ivory);
}

function house(root){
 const panes=[];
 cut(root,m=>{
  const glass={quad:(...a)=>panes.push(a)};
  m.box([0,.014,0],[.36,.028,.25],shade);
  m.box([0,.122,0],[.32,.19,.21],red);
  for(const x of [-.161,.161])for(const z of [-.106,.106])m.box([x,.122,z],[.014,.194,.014],ivory);
  // Gables, then a thatched roof laid in courses.
  for(const s of [-1,1])m.tri([s*.16,.215,.105],[s*.16,.215,-.105],[s*.16,.325,0],red);
  for(const s of [-1,1]){
   const at=(x,u,lift=0)=>[x,mix(.205,.345,u)+lift,s*mix(.148,0,u)];
   m.quad(at(-.19,0),at(.19,0),at(.19,1),at(-.19,1),s>0?ochre:thatch);
   m.quad(at(-.19,0,-.014),at(.19,0,-.014),at(.19,1,-.014),at(-.19,1,-.014),deep);
   for(let j=0;j<5;j++)m.tube([at(-.19,j/5,.004),at(.19,j/5,.004)],.0042,j?thatch:light,0,5);
   for(let i=0;i<=14;i++){
    const x=-.19+i*.38/14;
    m.tube([at(x,0,.003),at(x,1,.003)],.0017,s>0?'b9781f':'8a5418',0,4);
   }
   for(const x of [-.19,.19])m.tube([at(x,0,.002),at(x,1,.002)],.0065,light,0,5);
  }
  m.tube([[-.196,.349,0],[.196,.349,0]],.0085,gilt,0,6);
  for(const [x,h] of [[-.095,.405],[.11,.39]]){
   m.box([x,(h+.3)/2,-.012],[.042,h-.3,.042],red);
   m.box([x,h+.008,-.012],[.054,.016,.054],ivory);
  }
  for(const x of [-.096,.096]){
   window_(m,glass,[x,.128,.105],.028,.037,0);
   m.box([x,.077,.113],[.08,.011,.016],ivory);
  }
  for(const s of [-1,1])window_(m,glass,[s*.16,.128,.0],.028,.034,s);
  m.box([0,.255,.074],[.072,.077,.082],red);
  window_(m,glass,[0,.263,.115],.019,.022,0);
  m.tri([-.036,.293,.115],[0,.326,.115],[.036,.293,.115],red);
  for(const s of [-1,1]){
   m.quad([s*.046,.29,.131],[0,.33,.131],[0,.33,.009],[s*.046,.29,.009],teal);
   m.rod([s*.046,.29,.132],[0,.33,.132],.005,.005,light,0,5);
  }
  // The door, its lintel and step.
  m.box([0,.089,.107],[.062,.122,.006],ivory);
  m.box([0,.086,.111],[.046,.112,.004],deep);
  m.oval([.013,.084,.115],[.005,.005,.004],light,0,6,3);
  m.box([0,.02,.136],[.082,.012,.034],ivory);
  // A red plank door, brass hinge pins, climbing roses and blue shutters.
  for(const side of [-1,1]){
   for(let i=0;i<5;i++){
    const x=side*(.045+.022*i);
    m.box([x,.032,.109],[.012,.015,.008],i%2?ivory:shade);
   }
   for(const x of [-.096,.096]){
    m.box([x+side*.043,.128,.114],[.014,.081,.008],teal);
    for(let i=0;i<2;i++)m.box([x+side*.043,.103+.048*i,.119],[.015,.004,.003],light);
   }
   m.rod([side*.031,.144,.115],[0,.178,.115],.005,.005,light,0,5);
   for(let i=0;i<6;i++){
    const a=side*(.047+.006*sin(i*1.876)),h=.038+.021*i;
    m.oval([a,h,.119],[.011,.015,.007],i%2?'557253':'2f6944',0,6,3);
    if(i%2)m.oval([a+.004,h+.009,.123],[.007,.007,.005],'ff6430',0,6,4);
   }
  }
  for(let i=0;i<4;i++)m.box([-.017+.011*i,.082,.116],[.009,.102,.005],i%2?'7c3219':'8b3019');
  for(const y of [.059,.119])m.box([-.012,y,.12],[.026,.004,.003],gilt);
  m.oval([.014,.081,.124],[.005,.006,.005],light,0,7,4);
  m.box([0,.206,.128],[.391,.019,.025],deep);
  for(let i=-13;i<=13;i++){
   const u=i/14;
   m.tri([u*.197-.007,.214,.142],[u*.197+.007,.214,.142],[u*.197,.196,.142],i%2?light:gilt);
  }
 },.12,.62);
 const glazing=cut(root,m=>{for(const a of panes)m.quad(...a)});
 glazing.material.dispose();
 glazing.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 return glazing.material;
}

// The frontispiece's pale birches: a white trunk and a crown of gold leaves.
function birch(parent,p,size,seed){
 const tree=group(parent,p);
 cut(tree,m=>{
  const r=rng(seed);
  m.tube([[0,0,0],[.006,.12,0],[-.004,.22,.004],[.002,.33,0]],[.014,.01,.007,.003],ivory,0,7);
  for(let i=0;i<7;i++)m.rod([0,.05+i*.035,.008],[r(-.008,.008),.052+i*.035,.012],.0035,.002,'4a3424',0,4);
  for(let i=0;i<300;i++){
   const y=r(-1,1),spread=Math.sqrt(1-y*y)*(1-.28*y)*r(.25,1),a=r(0,TAU);
   const q=[.075*spread*sin(a),.25+.135*y,.052*spread*cos(a)];
   m.oval(q,[r(.006,.01),r(.008,.013),r(.005,.008)],r.pick(['efe3c0','d9c795','c9b06f','f6ecd0','b99c5c']),0,6,3);
   if(i%13===0)m.rod([0,q[1]-.035,0],q,.0026,.0012,shade,0,4);
  }
 },.04,.82);
 tree.scale.setScalar(size);
 return tree;
}

function yard(root){
 const mesh=cut(root,m=>{
  const r=rng(9127),oval=(a,k)=>[sin(a)*.47*k,0,cos(a)*.31*k+.01];
  // A shallow plot of the bare earth, ploughed once and left.
  const rim=Array.from({length:40},(_,i)=>oval(TAU*i/40,r(.95,1.05)));
  m.fan(rim.map(p=>shift(p,0,.012)),earth);
  for(let i=0;i<40;i++){
   const a=rim[i],b=rim[(i+1)%40];
   m.quad(a,b,shift(b,0,.012),shift(a,0,.012),furrow);
  }
  for(let j=0;j<11;j++){
   const z=-.26+j*.052,w=.43*Math.sqrt(Math.max(0,1-((z-.01)/.3)**2));
   if(w<.08)continue;
   m.tube([[-w,.013,z],[-w*.4,.014,z+.008],[w*.4,.014,z-.006],[w,.013,z+.004]],.0055,furrow,0,5);
  }
  m.quad([-.028,.017,.14],[.028,.017,.14],[.062,.016,.32],[-.014,.016,.32],'c99d62');
  // Wheat on either side of the door, as on the frontispiece.
  for(const s of [-1,1])for(let i=0;i<46;i++){
   const x=s*r(.2,.43),z=r(.08,.25),h=r(.05,.095),lean=r(-.012,.028)*s;
   if((x/.47)**2+((z-.01)/.31)**2>1)continue;
   m.rod([x,.012,z],[x+lean,h,z],.0022,.0013,'c3902f',0,4);
   m.oval([x+lean*1.12,h+.012,z],[.0055,.016,.0055],r.pick([light,'f0bf55','d99a35']),0,5,3);
  }
  for(let i=0;i<7;i++){
   const x=-.15+i*.05;
   if(Math.abs(x)<.045)continue;
   m.oval([x,.028,.17+r(-.008,.008)],[.01,.01,.01],r.pick([red,'d7441f']),0,6,3);
  }
 },.04,.8);
 mesh.material.transparent=true;
 return mesh;
}

export function city(root){
 // Give each part of the miniature its own hinge on the page. Raise the
 // ramparts first, then the houses behind them and finally the high roofs.
 const layers=[];
 const layer=(delay,build)=>{
  const mesh=cut(root,build,.22,.5);
  layers.push({mesh,delay});
 };
 const r=rng(5519),wall=.7;
 layer(0,m=>{
  for(let i=0;i<56;i++){
   const a=TAU*i/56,p=arc([0,0,0],a,wall);
   m.box(shift(p,0,.038),[.08,.076,.03],stone,0,a);
   if(i%2)m.box(shift(p,0,.086),[.034,.022,.034],ivory,0,a);
  }
  for(let i=0;i<8;i++){
   const p=arc([0,0,0],TAU*i/8+.2,wall);
   m.lathe(p,[[0,.052],[.13,.047],[.142,.058],[.155,.058]],ivory,0,10);
   m.lathe(p,[[.155,.064],[.265,.002]],red,0,10);
   m.oval(shift(p,0,.275),[.009,.012,.009],light,0,6,3);
  }
 });
 layer(.16,m=>{
  // Courts of painted houses, leaving the cathedral square clear.
  for(let i=0;i<64;i++){
   const a=TAU*i/64*5+r(-.1,.1),d=.27+.36*((i*.618)%1);
   const p=arc([0,0,0],a,d),w=r(.034,.056),h=r(.04,.085),yaw=a+r(-.3,.3);
   m.box(shift(p,0,h/2),[w,h,w*.8],r.pick([ivory,stone,'f3d697','dbb377']),0,yaw);
   m.lathe(shift(p,0,h),[[0,w*.78],[w*.72,.002]],r.pick([red,red,'c2451c',teal]),0,4,yaw+PI/4);
  }
 });
 layer(.34,m=>{
  m.box([0,.09,0],[.29,.18,.25],ivory);
  m.box([0,.186,0],[.31,.016,.27],gilt);
  for(const x of [-.085,0,.085]){
   m.box([x,.082,.127],[.036,.09,.004],deep);
   m.oval([x,.13,.126],[.02,.022,.004],deep,0,8,4);
  }
  m.lathe([0,.19,0],[[0,.072],[.14,.066],[.155,.078]],ivory,0,12);
  onion(m,[0,.355,0],.092,gilt);
  for(const [x,z] of [[-.108,.088],[.108,.088],[-.108,-.088],[.108,-.088]]){
   m.lathe([x,.19,z],[[0,.036],[.07,.034],[.082,.042]],ivory,0,10);
   onion(m,[x,.284,z],.046,teal);
  }
 });
 layer(.48,m=>{
  m.lathe([.02,0,-.3],[[0,.06],[.39,.048],[.405,.064],[.42,.064]],stone,0,8);
  onion(m,[.02,.44,-.3],.055,gilt);
 });
 return layers;
}

// Gold wire laid along the ring. Segments are in drawing order, so the draw
// range is the ruling of the line.
function wire(parent,radius,thick,color,from,y){
 const parts=240,sides=6;
 const mesh=cut(parent,m=>m.tube(Array.from({length:parts+1},(_,i)=>arc([0,y,0],from+TAU*i/parts,radius)),thick,color,0,sides),.55,.3);
 mesh.material.emissive.set(0x8a5410);mesh.material.transparent=true;
 return {mesh,draw:u=>mesh.geometry.setDrawRange(0,Math.round(parts*u)*sides*6)};
}

export function overtureSet(scene,{glow,camera,lens,sky,sun,rim,noon,moon}){
 const root=group(scene);
 root.name='The house in the ring';
 const plot=group(root,home);
 const soil=yard(plot);
 const cottage=group(plot);
 const panes=house(cottage);
 const trees=[birch(plot,[-.285,.01,-.01],1.08,71),birch(plot,[.29,.01,-.045],1.22,1907),
  birch(plot,[.39,.01,.075],.68,433)];
 const town=group(root,capital);
 const cityLayers=city(town);
 const nightSky=skyCloth(root,{star:[-.18,.107]});
 const horizon=group(root,capital);
 const peaks=mountains(horizon,[0,0,0],4.31);
 peaks.scale.y=.76;
 peaks.material.emissive.set(0x10263a);
 // Fold a crescent of inked pine woods out of the vellum behind the town.
 cut(horizon,m=>{
  const r=rng(19109);
  for(let j=0;j<242;j++){
   const a=r(-1.33,1.65)+PI;
   const w=r(1.98,3.15),height=r(.088,.365)*(.762+.27*sin(6*a));
   const p=arc([0,0,0],a,w);
   const c=r.pick(['0a3638','275451','294643','6e552a','864528']);
   m.rod(p,shift(p,0,height*.79),.011,.004,furrow,0,5);
   for(let i=0;i<3;i++){
    const rad=height*(.302-.057*i);
    m.lathe(p,[[height*(.143+i*.214),rad],[height*(.644+i*.19),.0001]],
     (k,l)=>l%3?c:i===2?'d99a42':teal,0,7,a);
   }
  }
  for(let i=0;i<144;i++){
   const a=TAU*(i+.5)/144;
   const p=arc([0,.013,0],a,crown+.077);
   m.tri(arc(p,a-1.12,.036),arc(p,a,i%4===0?.147:.075,.031),arc(p,a+1.12,.036),i%2?gilt:light);
  }
 },.13,.7);
 const fence=group(plot);
 cut(fence,m=>{
  const r=rng(311);
  for(const s of [-1,1]){
   const at=(j,y)=>[s*(.067+j*.035),y,.257-j*.007];
   for(let j=0;j<8;j++){
    const h=r(.065,.092);
    m.rod(at(j,.012),at(j,h),.008,.007,j%2?stone:shade,0,4);
    m.rod(at(j,h),at(j,h+.012),.008,.001,ivory,0,4);
   }
   for(const y of [.036,.058])m.rod(at(0,y),at(7,y),.004,.004,ochre,0,4);
   for(let j=0;j<55;j++){
    const x=r(.069,.304),z=r(.167,.251)-x*.139,h=r(.032,.079);
    m.rod([s*x,.012,z],[s*x,h,z],.004,.0012,'426534',0,4);
    m.oval([s*x,h,z],[.008,.008,.008],r.pick([red,red,light,'e94a2c']),0,5,3);
   }
  }
 },.04,.78);

 // Contact shadows ground the models on the vellum.
 function ground(p,w,h){
  const card=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:glow,color:0x2a1206,transparent:true,depthWrite:false}));
  card.rotation.x=-PI/2;card.position.set(p[0]+.06,.004,p[2]+.04);card.renderOrder=4;
  root.add(card);return card.material;
 }
 const plotShadow=ground(home,1.35,.95),townShadow=ground(capital,2.2,2);

 // The Fallow Crown: two rules of gold that start beside the house.
 const ring=group(root,capital);
 const from=Math.atan2(home[0]-capital[0],home[2]-capital[2]);
 const rules=[wire(ring,crown,.017,'ffc552',from,.02),wire(ring,crown-.075,.006,'e39a36',from,.015),wire(ring,.93,.007,'ffd27a',from,.018)];
 const seeds=Array.from({length:32},(_,i)=>{
  const u=(i+.5)/32;
  const seed=new T.Mesh(new T.SphereGeometry(.027,10,7),
   new T.MeshStandardMaterial({color:0xc4230f,emissive:0x5a0c04,roughness:.25,metalness:.3,transparent:true}));
  seed.position.set(...arc([0,.03,0],from+TAU*u,crown-.038));ring.add(seed);
  return {seed,u};
 });
 const sprite=(color,size,parent=root)=>{
  const s=new T.Sprite(new T.SpriteMaterial({map:glow,color,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
  s.scale.setScalar(size);parent.add(s);return s;
 };
 const nib=sprite(0xffd47a,.34,ring);
 const hearth=sprite(0xff9d38,.5,plot);
 hearth.position.set(0,.12,.17);
 const lantern=new T.PointLight(0xffa850,0,1.9);
 lantern.position.set(home[0],.09,home[2]+.29);root.add(lantern);
 const smoke=Array.from({length:22},(_,i)=>{
  const puff=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xf3dfbd,transparent:true,depthWrite:false}));
  plot.add(puff);return {puff,phase:i/22};
 });
 const r=rng(8837);
 const motes=Array.from({length:44},()=>{
  const s=sprite(0xffc766,r(.018,.05));
  return {s,x:r(-2.4,2),y:r(.1,1.5),z:r(-2,1.6),p:r(0,TAU),v:r(.02,.07)};
 });
 woodcut(root,1.73);
 const night=new T.Color(0x7387bd);
 const eye=new T.Vector3(),look=new T.Vector3();

 // The camera's own path: close and low on the house, then high over the ring.
 function survey(t,aspect){
  const tall=ease(1.4,.5,aspect),k=ease(1.34,3.43,t),drift=ease(0,1.66,t),after=ease(3.2,length,t);
  const yaw=mix(mix(.257,-.138,drift),-.419,k)-.05*after;
  const pitch=mix(mix(.094,.139,drift),.629,k);
  const near=mix(mix(1.735,.902,tall),mix(1.655,.762,tall),drift);
  const span=near*Math.pow(mix(5.71,4.09,tall)/near,k)*(1+.04*after);
  look.set(mix(home[0],-.462,k),mix(mix(.269,.288,tall),mix(.303,.128,tall),k),mix(home[2],-.08,k));
  const slope=Math.min(.334,aspect*.346),distance=span/(2*slope);
  eye.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(distance).add(look);
  return {distance,fov:2*Math.atan(slope/aspect)*180/PI,soft:mix(3.3,2.2,k)};
 }

 return function tick(time,aspect,reduced,target){
  const over=reduced?time>=still.cut:time>=length;
  root.visible=!over;
  sky.intensity=1.151;
  if(over)return;
  const t=reduced?still.at:time;
  // Move from the survey onto the lesson's own camera, so the film goes on
  // without a cut.
  const view=survey(t,aspect),join=reduced?0:ease(3.2,length,time);
  camera.position.lerpVectors(eye,camera.position,join);
  look.lerp(target,join);
  camera.fov=mix(view.fov,camera.fov,join);
  camera.lookAt(look);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  lens.value.set(mix(view.distance,lens.value.x,join),mix(view.soft,lens.value.y,join));

  // Night on the desk until the lamp is turned up.
  const dawn=reduced?1:ease(.762,2.83,t);
  nightSky.step(t,dawn);
  sky.intensity=1.151*mix(.24,1,dawn);
  sky.color.lerpColors(moon,noon,mix(.15,1,dawn));
  sun.intensity*=mix(.1,1,dawn);sun.color.lerp(night,1-dawn);
  rim.intensity*=mix(.7,1,dawn);

  const folding=reduced?0:ease(3.75,4.75,time);
  const flat=(g,s)=>{g.visible=s>.015;g.scale.y=Math.max(.015,s)};
  const lift=reduced?1:rise(t,[1.05,2.35],[3.7,4.55]);
  for(const {mesh,delay} of cityLayers){
   const u=reduced?1:rise(t,[1.05+delay,2.1+delay],[3.86-delay*.64,4.6-delay*.64]);
   flat(mesh,u);
  }
  flat(horizon,1-ease(3.34,4.33,t));
  flat(fence,1-ease(3.88,4.64,t));
  flat(cottage,1-ease(4,4.8,reduced?0:time));
  trees.forEach((tree,i)=>{
   const s=1-ease(3.85+i*.08,4.6+i*.08,reduced?0:time);
   tree.visible=s>.015;tree.scale.y=tree.scale.x*Math.max(.015,s);
   // A gust passes from one birch to the next before the page folds.
   const gust=sin((t-i*.13)*2.65)*ease(.15,1.08,t);
   tree.rotation.z=reduced?0:.026*sin(t*1.7+i*2.1)+.058*gust;
   tree.rotation.x=reduced?0:.024*sin(t*2.65-i*.34-.7);
  });
  // The ploughed earth soaks back into the vellum last of all.
  soil.material.opacity=1-ease(4.3,4.85,reduced?0:time);
  soil.visible=soil.material.opacity>.01;
  plotShadow.opacity=.62*(1-folding);
  townShadow.opacity=.6*Math.min(1,lift);

  const flicker=1+(reduced?0:.07*sin(t*11)+.04*sin(t*23));
  panes.color.setScalar(mix(1.06,.92,dawn)*flicker);
  lantern.intensity=mix(.34,.21,dawn)*flicker*(1-folding);
  hearth.material.opacity=mix(.251,.111,dawn)*flicker*(1-folding);

  const drawn=reduced?1:ease(.8,2.85,t),gone=reduced?0:ease(3.8,4.8,time);
  for(const [i,rule] of rules.entries()){
   rule.draw(i<2?drawn:ease(1.2,2.5,t));
   rule.mesh.material.opacity=1-gone;
  }
  for(const {seed,u} of seeds){
   const s=clamp((drawn-u)*18);
   seed.visible=s>0;seed.scale.setScalar(s*(1+.5*sin(s*PI)));
   seed.material.opacity=1-gone;
  }
  nib.visible=!reduced&&drawn>0&&drawn<1;
  nib.position.set(...arc([0,.05,0],from+TAU*drawn,crown));

  for(const {puff,phase} of smoke){
   const u=reduced?phase:(phase+t*.2)%1;
   puff.position.set(.11+.045*sin(u*9+t*.9)*u+.07*u,.42+.46*u,-.012+.02*cos(u*7)*u);
   puff.scale.setScalar((.045+.1*u)*(1-folding));
   puff.material.opacity=.38*sin(u*PI)*(1-folding);
  }
  for(const m of motes){
   const y=reduced?m.y:(m.y+t*m.v)%1.6;
   m.s.position.set(m.x+.04*sin(m.p+t),y,m.z);
   m.s.material.opacity=.7*sin(clamp(y/1.6)*PI)*(1-gone);
  }
 };
}
