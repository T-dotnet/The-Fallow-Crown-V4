// The millers' ward. A stone head race runs through a crowned gate at
// either end of the weir. A pair of empty grainboats wait below, the last
// wheat cut from the southern bank still on their thwarts.
import {PI,TAU,arc,shift,zero,sin,cos,smooth,tint,WOOD,GLAZE,METAL,GLOW,STONE} from '../../shrine/forge.mjs';
import {stamp,arch,oak,lantern,slab} from '../../shrine/road-craft.mjs';
import {both,ear,sheaf,jewel,acorn} from '../../shrine/foreshore-granary-relief.mjs';
import {dome,arcade} from '../../lantern/finale-craft.mjs';
import {Mesh,PlaneGeometry,ShaderMaterial} from '../../shrine/vendor/three.module.min.js';

const gold='cb8325',leaf='ffdf82',hot='ffe88f',brass='76452d',
 iron='182332',wine='801521',red='a42a23',blue='19344f',marine='0f4954';
const brick=['883925','8b3b32','78312b','6c312b','9e4735','653137'],burnt=['53413f','623c3b','513643','683036'];

// Pointed, painted keel arches with a recess of warm glass. Raised copper
// trim catches a second line of light as the camera travels past the mills.
function window(m,p,w,h,coat=marine,lit=true){
 const at=(x,y,z)=>shift(p,w*x,h*y,w*z);
 const row=(k,z)=>[[-.5,0],[-.5,.617],[-.431,.741],[-.27,.838],[0,1],[.27,.838],[.431,.741],[.5,.617],[.5,0]]
  .map(([x,y])=>at(x*k,.53+(y-.53)*k,z));
 const back=row(1,0),face=row(1,.052),rim=row(.792,.054),inner=row(.704,.02);
 m.join(back,face,brass);m.join(face,rim,coat,GLAZE);
 m.join(rim,inner,gold,METAL);
 m.fan(inner,iron,GLAZE);
 if(lit){
  m.fan(row(.538,.026),hot,GLOW);
  m.box(at(0,.468,.036),[w*.051,h*.5,.025],brass,METAL);
 }
 m.box(at(0,.074,.043),[w*1.214,h*.087,w*.127],gold,METAL);
}
function cupola(m,r,p,radius,h,c,body=wine){
 const n=8;
 m.lathe(p,[[0,radius],[.091,radius],[.137,radius*.739],[h*.83,radius*.739],[h*.883,radius*.849],[h,radius*.849]],
  j=>[gold,brass,body,red,gold][j],STONE,n,PI/n);
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  stamp(m,arc(p,a,.685*radius,.137),a,1,g=>window(g,zero,.424*radius,h*.634,marine,i%3!==1));
 }
 dome(m,r,shift(p,0,h),radius,radius*1.579,c);
}

function gate(ctx,s){
 const {r,landmark}=ctx;
 const at=[s*9.161,0,-6.322];
 const tower=landmark('Crown sluice · '+(s<0?'West':'East'),at,m=>{
  // The headrace opens at 6.7 fathoms. A recess behind the aperture
  // keeps the stream legible when it crosses the sunlit western face.
  m.box([0,2.964,0],[2.391,6.238,2.205],iron);
  for(let i=0;i<11;i++){
   const n=i%2?4:3,w=2.364/n;
   for(let j=0;j<n;j++){
    const q=[(j+.5-n*.5)*w,.181+i*.533,1.076+r(.012,.036)];
    m.box(q,[w-.017,.52,.161],r.pick(i>5?brick:burnt));
   }
  }
  for(const a of both){
   const x=a*1.083;
   m.box([x,3.031,0],[.281,6.093,2.399],r.pick(brick));
   // Blue-glazed pilasters, narrow at the neck of the hourglass.
   const p=[x,.044,1.21];
   m.lathe(p,[[0,.286],[.33,.266],[.379,.193],[1.92,.166],[2.417,.153],[2.711,.187],
    [3.113,.161],[3.172,.163],[5.174,.144],[5.22,.201],[5.394,.188],[5.428,.23]],
    j=>[brass,gold,blue,marine,brass,red,gold,marine,gold,wine,gold][j],GLAZE,8,PI/8);
   for(const y of [.415,1.928,2.603,3.211,5.352])m.box([x,y,1.206],[.448,.075,.429],gold,METAL);
  }
  for(const y of [.6,2.882,5.667]){
   m.box([0,y,0],[2.613,.269,2.579],marine,GLAZE);
   for(const a of both)m.box([0,y+.142*a,0],[2.669,.048,2.608],gold,METAL);
   for(let j=-4;j<=4;j++)jewel(m,[j*.272,y,1.294],.106,.108,j%2?leaf:red);
  }
  for(const a of both)window(m,[a*.46,1.013,1.194],.619,1.507,wine,false);
  window(m,[0,3.141,1.199],1.361,2.291,marine,false);
  sheaf(m,[0,3.571,1.353],1.391,3);
  const ledge=[0,5.957,0];
  m.box(ledge,[2.367,.42,2.377],r.pick(brick));
  m.box([0,6.811,-.097],[2.269,1.443,2.207],iron);
  for(const a of both){
   m.box([a*.783,6.781,0],[.575,1.521,2.54],red);
   m.box([a*.79,6.797,1.314],[.526,1.375,.09],marine,GLAZE);
   ear(m,[a*.79,6.214,1.382],[a*.79,7.36,1.394],.967,4,leaf);
   m.box([a*.461,6.392,1.41],[.106,.677,.989],brass,METAL);
  }
  m.box([0,6.484,1.399],[1.062,.319,1.004],marine,GLAZE);
  m.box([0,6.684,1.449],[.923,.114,1.051],'268e9e',GLAZE);
  arch(m,r,[0,6.762,1.403],.449,.682,0,PI,.323,brick,STONE,13);
  arch(m,r,[0,6.762,1.416],.547,.589,0,PI,.045,[gold,leaf],METAL,13);
  // A leaded lantern roof and a gilded cup above the working sluice.
  m.box([0,7.557,0],[2.415,.18,2.582],wine);
  m.box([0,7.692,0],[2.49,.129,2.671],gold,METAL);
  for(let i=-2;i<=2;i++)window(m,[i*.462,7.299,1.288],.362,.546,marine,i!==0);
  m.lathe([0,7.739,0],[[0,1.762],[.284,1.061],[.38,.898]],
   (j,i)=>j?gold:i%2?marine:blue,METAL,4,PI/4);
  cupola(m,r,[0,8.096,0],.782,.651,s<0?'cc6b27':'ab4422',red);
 });
 return tower;
}

function ward(ctx,s){
 const {r,landmark}=ctx;
 // Smaller buildings sit on a separate bank. Orbiting behind the dam
 // cuts away only the buildings in the line of sight.
 const origin=[s*6.84,0,-7.256];
 landmark('Ducal aqueduct · '+(s<0?'West':'East'),origin,m=>{
  const z=.653,w=2.14;
  for(let j=0;j<4;j++){
   const x=s*(j-1)*w;
   arcade(m,r,[x,.04,z],w,2.873,1.315,0,burnt,brass,blue,11);
   const p=[x,2.981,z-.659];
   m.box(p,[w,.25,1.463],r.pick(brick));
   m.box(shift(p,0,.068,.1),[w,.073,1.563],gold,METAL);
   for(const a of both)m.box(shift(p,a*1.056,-1.689,.071),[.337,2.877,1.421],r.pick(burnt));
   const h=4.214+(j===2?1.84:j===1?.528:0);
   m.box([x,(h+3.095)*.5,z-.813],[w-.031,h-3.095,1.227],r.pick(brick));
   for(let i=-1;i<=1;i++)window(m,[x+.615*i,3.121,z-.171],.436,.85,blue,r()>.254);
   const roof=[x,h,z-.768];
   m.lathe(roof,[[0,1.568,1.1],[.124,1.563,1.081],[.629,.769,.231]],
    (k,i)=>k?i%2?marine:blue:gold,METAL,4,PI/4);
   if(j===0||j===3)cupola(m,r,shift(roof,0,.463),j===0?.493:.624,.557,'9f421f',marine);
  }
  for(let j=0;j<2;j++){
   const p=[-s*1.111,3.211,-.647-j*1.981];
   m.box([p[0],1.547,p[2]],[1.319,3.432,1.973],r.pick(brick));
   slab(m,r,p,1.416,2.021,.151,blue);
  }
 });
}
function farBank(ctx,s){
 const {r,landmark}=ctx;
 landmark('The upper ward · '+(s<0?'West':'East'),[s*8.371,0,-11.51],m=>{
  const n=14;
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*1.107*s,z=r(-2.011,.722);
   const w=r(1.031,1.439),d=r(1.581,2.148);
   const h=r(.851,2.419)+.081*i,hue=r.pick(['4d343a','423444','503137','46363c','532937','5b2a25']);
   const roof=r.pick(['293552','494360','29676b','743533','325264']);
   m.box([x,h*.5-.128,z],[w,h+.256,d],hue);
   m.lathe([x,h-.106,z],[[0,w*.821,d*.792],[.14,w*.84,d*.812],[r(.546,.996),w*.39,.057]],
    (j,i)=>j===0?tint(hue,1.178):tint(roof,i%2?1.216:.939),STONE,4,PI/4);
   if(i%4===2||i===13){
    const c=shift([x,h,z],s*.164,0,-.394),t=(i===6?2.283:1.524);
    m.lathe(c,[[.13,.584],[t,.457],[t+.079,.522]],j=>j?gold:brick[0],STONE,8);
    dome(m,r,shift(c,0,t+.111),.587,.887,i===6?'ae6329':roof,false);
   }
   for(let j=-1;j<=1;j++){
    const P=[x+j*w*.243,h-r(.464,.621),z+d*.506];
    m.box(P,[w*.128,.269,.037],r()>.622?'da8538':iron,r()>.841?GLOW:GLAZE);
   }
  }
 });
}

// A narrow sewn-plank boat. Each strake rises toward a carved high stem,
// leaving a dark hollow under the cross-benches. No tall sail over a tile.
function skiff(ctx,s){
 const {make,updates}=ctx;
 const origin=[s*4.953,.111,4.703],yaw=-s*.839;
 const boat=make('The miller’s tithe · '+(s<0?'West':'East'),origin,m=>{
  const path=(p,q)=>Array.from({length:11},(_,i)=>{
   const u=(i-5)/5,k=1-u*u;
   return [s*p*k*(.953+.046*sin(i)),q+Math.pow(Math.abs(u),3)*(.419+u*.121),u*1.321];
  });
  const floor=path(0,-.196);
  for(const d of both){
   let last=floor;
   for(const [w,y,c] of [[.206,-.08,iron],[.298,.036,oak[2]],[.371,.191,wine],[.379,.227,gold]]){
    const row=path(d*w,y);
    m.join(last,row,c,y>.2?METAL:WOOD,false);
    last=row;
   }
   m.tube(last,.017,leaf,METAL,4);
   m.rod([0,.381,d*1.243],[0,d>0?.91:.676,d*1.349],.058,.031,oak[1],WOOD,6);
   acorn(m,[0,d>0?.871:.648,d*1.346],.136,.056);
  }
  for(const z of [-.703,-.1,.604])m.box([0,.139,z],[.568,.049,.217],oak[2],WOOD);
  for(const d of both){
   m.rod([-.328,.26,d*.464],[.406,.273,d*.167],.021,.018,gold,WOOD,5);
   m.box([.431,.273,d*.156],[.237,.038,.071],brass,WOOD,d*.407);
  }
  const pos=[0,.158,-.508];
  m.lathe(pos,[[.02,.191],[.238,.174],[.266,.201]],i=>i?gold:oak[1],WOOD,8);
  stamp(m,shift(pos,0,.196),s*.601,1,g=>sheaf(g,zero,.567,3));
  lantern(m,[0,.251,.89],.471,true);
 });
 boat.rotation.y=yaw;
 updates.push(t=>{
  boat.position.y=origin[1]+.027*sin(1.727*t+s);
  boat.rotation.z=.044*cos(.883*t+s);
  boat.rotation.x=.021*sin(.941*t+s);
 });
}
// A leaf-gold sun low over the river. Cut the rim into the cloud wash
// and close it into a crescent as the grain takes root. It belongs to the
// far bank, so only a low view down the valley can look directly into it.
function daybreak(ctx){
 const {art,updates}=ctx;
 const clock={value:0},curse={value:0},morning={value:0},visibility={value:1};
 const sun=new Mesh(new PlaneGeometry(15,15),new ShaderMaterial({
  depthWrite:false,transparent:true,uniforms:{clock,curse,morning,visibility,grain:art.u.grain},
  vertexShader:`
   varying vec2 p;
   void main(){
    p=position.xy;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 p;
   uniform float clock,curse,morning,visibility;
   uniform sampler2D grain;
   void main(){
    vec3 paper=texture2D(grain,p*vec2(.116,.318)+vec2(clock*.013,0.)).rgb;
    vec3 cloud=texture2D(grain,p*vec2(.035,.132)+vec2(clock*.007,.61)).rgb;
    float r=length(p)+.097*(paper.x-.5);
    float a=atan(p.y,p.x+.00001);
    float halo=1.-smoothstep(.69,7.15,r);
    float disc=1.-smoothstep(2.162,2.214,r);
    float bite=smoothstep(1.857,1.999,length(p-vec2(.386,1.023+3.625*(1.-curse))));
    float rim=1.-smoothstep(.017,.046,abs(r-2.332));
    float rays=pow(max(0.,cos(32.*a+.053)),16.)*(1.-smoothstep(2.37,3.126,r));
    float foil=disc*(.19+.81*bite)+.649*rim+.44*rays*step(2.42,r);
    float mist=smoothstep(.193,.702,cloud.y+.259*(paper.z-.5));
    vec3 ink=mix(vec3(1.,.51,.196),vec3(.923,.293,.074),curse);
    vec3 gold=mix(ink,vec3(1.,.942,.638),.641+.196*morning);
    vec3 color=mix(ink,gold,foil)*(.957+.182*(paper.r-.5));
    float alpha=(.483*halo+.642*foil)*(.421+.539*mist);
    alpha*=smoothstep(-4.463,-2.613,p.y);
    gl_FragColor=vec4(color,visibility*clamp(alpha,0.,.935));
   }`
 }));
 sun.name='Daybreak';sun.renderOrder=2;
 art.hidden.add(sun);
 updates.push((time,state,view)=>{
  const d=ctx.drive;
  clock.value=time;curse.value=d.curse;morning.value=d.freedom;
  sun.position.set(0,4.538+.872*d.freedom,-15.218);
  // Fade with the horizon. At steep planning angles the same line of
  // sight meets the river, and a disc there would float on the surface.
  visibility.value=smooth(.686,.398,view.pitch)*smooth(.32,.731,cos(view.yaw));
  sun.visible=visibility.value>.001;
 });
}

export function city(ctx){
 if(ctx.art.diorama){
  for(const s of both)skiff(ctx,s);
  return;
 }
 for(const s of both){gate(ctx,s);ward(ctx,s);farBank(ctx,s);skiff(ctx,s)}
 daybreak(ctx);
}
