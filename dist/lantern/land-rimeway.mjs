// The hot mineral springs never close. Two suspended bronze combs cut
// off the glacier race and release a railed crossing of blue ice below.
import {DoubleSide,ShaderMaterial} from '../shrine/vendor/three.module.min.js';
import {Forge,PI,TAU,cos,sin,shift,arc,zero,STONE,GLAZE,METAL,GLOW,FUR,CLOTH,
 FOAM,BROCADE,ivory,ink,gold,gilt,brass} from '../shrine/forge.mjs';
import {stamp,ray,iceSlab,crag,arch,star,strut} from '../shrine/road-craft.mjs';
import {carvedFace} from '../shrine/miniatures.mjs';
import {both,marine,rime,aperture} from '../shrine/winter-trim.mjs';
import {crossKey} from '../shrine/foreshore-bridge-stone.mjs';
import {pour} from '../shrine/winter-stream.mjs';
import {rosette} from '../varda/land-guilds.mjs';
import {banks,shard,sheave} from './land-tools.mjs';

const azure='12657f',lapis='112f57',ice='c5eded';
const facets=['7fcdde','c1e8e1','4492b5','aeddea','4e96a2','b6ecfc'];
function crown(m,r,y,size){
 stamp(m,[0,y,0],0,size,t=>{
  // A bulb of cobalt tile rises out of eight pointed lancets.
  const rows=t.lathe(zero,[[0,.516],[.067,.592],[.161,.603],[.252,.498],[.421,.379],
   [.733,.146],[.941,.057]],(j,i)=>j===0?gold:i%2?azure:marine[i%4],GLAZE,16);
  for(let i=0;i<16;i+=2){
   t.tube(rows.map(q=>q[i]),.026,gilt,METAL,4);
   const n=rows[2][i+1];
   t.tri(rows[2][i],rows[2][(i+2)%16],shift(n,0,-.2),gold,METAL);
  }
  strut(t,[0,.861,0],[0,1.352,0],.035,gilt);
  t.oval([0,.94,0],[.109,.111,.109],gold,METAL,7,4);
  crossKey(t,[0,1.217,.021],.197);
 });
}
function spire(m,r,x,y,size){
 stamp(m,[x,0,-.204],0,size,t=>{
  const h=y/size;
  t.lathe(zero,[[-.17,.683],[.283,.661],[.382,.598],[h-.853,.514],[h-.754,.625],
   [h-.656,.538],[h-.134,.524],[h-.072,.634],[h,.65]],(j,i)=>j===3||j===6?gold:marine[(i+j)%5],GLAZE,8,PI/8);
  const p=[0,h-1.164,.563];
  rosette(t,p,.322,azure,12);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   const q=arc(zero,a,.499,h-.675);
   stamp(t,q,a,1,u=>aperture(u,r,zero,.218,.478,'ffda65',marine));
   strut(t,arc(zero,a+.38,.597,.339),arc(zero,a+.38,.526,h-.685),.028,gilt);
  }
  crown(t,r,h,1.202);
 });
}

const lip=2.741,fallX=1.504,back=-6.087;
function sluiceHouse(ctx){
 const {r,landmark}=ctx;
 const house=landmark('Sluice of the glacier',[0,0,back],m=>{
  for(const s of both){
   const x=s*fallX;
   m.box([x,1.237,-.218],[2.347,2.901,1.142],lapis,GLAZE);
   for(let i=-2;i<=2;i++)shard(m,[x+i*.392,.057,.286],r(.974,2.491),.337,facets,s*.207,i);
   m.box([x,lip-.089,.242],[2.153,.174,1.742],ice,GLAZE);
   // A shallow, lined headrace connects each raised comb to the lip.
   for(let i=-5;i<=5;i++){
    const a=x+i*.159;
    m.box([a,lip+.009,.291],[.163,.014,1.654],i%3?'267d92':'5fbecc',GLAZE);
    m.tri([a-.062,lip+.023,.82],[a+.038,lip+.026,1.089],[a,lip+.021,.52],ice,GLAZE);
   }
   m.box([x,lip-.164,1.056],[2.074,.078,.127],gold,METAL);
   const cap=[x,3.881,.621];
   arch(m,r,cap,.896,1.151,0,PI,1.142,rime,STONE,16);
   for(const [a,b,c] of [[.865,.908,gilt],[.938,1.058,azure],[1.068,1.099,gold]])
    m.ring(shift(cap,0,0,.033),a,b,c,c===azure?GLAZE:METAL,24,'xy',0,PI);
   for(let i=1;i<12;i++){
    const p=ray(cap,1,i*PI/12,.069);
    m.rod(p,shift(p,0,0,.071),.048,.039,gilt,METAL,6);
   }
   for(const d of both){
    m.box([x+d*.997,3.216,0],[.273,1.393,1.252],lapis,GLAZE);
    strut(m,[x+d*.923,lip,.766],[x+d*.923,3.868,.766],.057,gold);
   }
   m.box([x,3.317,-.611],[1.872,1.25,.121],azure,GLAZE);
   for(let j=0;j<12;j++){
    const root=[x+r(-.941,.941),lip-.051,1.124];
    m.rod(root,shift(root,.027,-r(.291,1.68)),r(.056,.126),.006,'9edce7',GLAZE,6);
   }
   spire(m,r,s*3.015,3.751,1.038);
  }
  spire(m,r,0,5.099,.936);
  // A row of enamel lozenges marks the fixed crown of each floodgate.
  for(const s of both){
   const x=s*fallX;
   for(let i=0;i<5;i++){
    const p=ray([x,3.885,.053],.882,PI*(i+1)/6);
    m.rod(p,shift(p,0,.123),.099,.031,gilt,METAL,6);
   }
  }
 });
 return house;
}

function crossing(ctx,house,index){
 const {board:b,make,updates,control,k,art}=ctx;
 const id=b.sluices[index],tiles=b.crossings[index],s=index?1:-1,x=s*fallX;
 const gate=make('Comb · '+id,[x,lip,.411],m=>{
  m.box([0,.578,-.152],[1.749,1.234,.156],lapis,GLAZE);
  for(let i=-4;i<=4;i++){
   const p=[i*.192,.097,0];
   m.rod(shift(p,0,-.156),shift(p,0,1.149),.069,.069,i%2?brass:gold,METAL,6);
   m.rod(shift(p,0,-.041),shift(p,0,-.173),.077,.007,gilt,METAL,6);
  }
  m.box([0,.136,.077],[1.829,.142,.167],brass,METAL);
  m.box([0,1.127,.077],[1.829,.089,.162],gold,METAL);
  rosette(m,[0,.661,.164],.406,azure,12);
 },house);
 const stream=pour({...ctx,animate:fn=>updates.push((t,state,v,still)=>fn(t,v,still,state))},ctx.root,
  [[[0,0,0],lip,1.733,1.177,'0e9ca4',-s*.331]]);
 stream.name='Icefall · '+id;
 // The stream extends out of the arch. Link visibility to the door,
 // without counting the falling water as an obstruction on camera turns.
 stream.position.set(x,lip,back+1.071);
 const p=shift(b.point(id),-.377,.203,-.352);
 const valve=make('Valve · '+id,p,m=>{
  sheave(m,zero,.179,'b14a23',6);
  m.rod([0,.123,0],[0,.284,.024],.027,.046,'d73315',GLAZE,7);
 });
 strut(ctx.base,shift(p,0,-.201,-.078),shift(p,0,.115,-.078),.058,gold);
 const plate=make('Rime span · '+id,zero,m=>{
  for(const key of tiles){
   const t=b.cell(key),q=[t.x,0,t.z];
   iceSlab(m,ctx.r,q,.997,.967,.19,ctx.r.pick(['84cedd','6eb9d7','a2d3e8']),.081);
   for(const d of both){
    const point=(x,z)=>shift(q,x,.013,z*d);
    m.quad(point(-.491,.382),point(.491,.382),point(.491,.418),point(-.491,.418),azure,GLAZE);
    m.tri(point(-.461,.362),point(.217,.212),point(.227,.313),ice,GLAZE);
    m.tri(point(.077,.273),point(-.087,.064),point(.121,.261),k.leaf,GLOW);
    m.box(shift(q,0,-.107,d*.459),[.94,.052,.037],gold,METAL);
   }
  }
 });
 control(id,(open,t,broken,state,opening)=>{
  gate.position.y=lip+.983*(1-open);
  valve.rotation.z=s*(.751+open*2.712);
  stream.scale.set(1-.826*open,1-art.u.sea.value/lip,1-.391*open);
  stream.visible=house.visible;
  const frozen=tiles.some(q=>state.frozen?.includes(q));
  const intact=!tiles.some(q=>state.broken?.includes(q));
  // Locking a thawed crossing lifts it with the gate. A frozen span
  // already carries the party and must never sink during the turn.
  const raised=opening&&state.round!=null&&state.round%2!==b.sluices.indexOf(id)?
   open:intact?(frozen?1:open):0;
  plate.visible=raised>.001;
  plate.position.y=-.207+raised*(b.cell(tiles[0]).y+.207);
 });
}

// The two icons fold down with the ice. Keep the relief shallow enough
// to clear the walkable squares in both orientations.
function cutter(m,veiled){
 const robe=veiled?azure:'a63221',shade=veiled?lapis:'702426',hair=veiled?'70371f':'412228';
 m.oval([0,.658,.018],[.132,.145,.069],ink,GLAZE,16,8);
 carvedFace(m,[0,.669,.051],[.096,.106,.063],veiled?'f2c48d':'da965f',hair);
 if(veiled){
  for(const s of both){
   const veil=[[0,.772,.084],[s*.077,.746,.079],[s*.112,.67,.06],
    [s*.099,.602,.073],[s*.142,.509,.065]];
   m.tube(veil,[.031,.032,.029,.034,.044],ivory,CLOTH,8);
   m.tube(veil.map(p=>shift(p,-s*.013,-.006,.028)),.006,gold,METAL,5);
   m.oval([s*.1,.617,.11],[.013,.022,.008],gilt,METAL,7,4);
  }
  star(m,[0,.772,.119],.03,lapis,8);
 }else{
  m.lathe([0,.705,.032],[[0,.125,.086],[.028,.134,.088],[.048,.124,.08],[.087,.091,.058],[.098,.044,.039]],
   i=>[hair,gold,robe,shade][i],BROCADE,16,0,.52);
  for(const s of both){
   m.tube([[s*.074,.665,.08],[s*.081,.625,.081],[s*.06,.594,.097],[0,.554,.117]],
    [.015,.026,.033,.011],hair,FUR,7);
   m.tube([[0,.635,.112],[s*.031,.63,.115],[s*.062,.606,.108]],
    [.007,.014,.006],hair,FUR,6);
  }
  star(m,[0,.743,.123],.024,gilt,8);
 }
 const rows=m.lathe([0,.083,.022],[[0,.174,.069],[.024,.171,.075],[.191,.116,.073],
  [.229,.118,.078],[.35,.171,.07],[.386,.158,.063],[.454,.084,.058],[.508,.06,.046]],
  (n,i)=>n===0||n===5?gold:n===2?brass:i%3?robe:shade,BROCADE,16,0,.37);
 for(const s of both){
  for(const i of [1,3])m.tube(rows.slice(0,5).map(row=>row[(16+s*i)%16]),.005,gilt,METAL,5);
  m.tube([[s*.124,.462,.052],[s*.141,.393,.067],[s*.117,.343,.081],[s*.041,.362,.112]],
   [.042,.046,.043,.033],robe,BROCADE,9);
  m.rod([s*.083,.351,.095],[s*.054,.359,.108],.044,.037,gilt,METAL,8);
  m.oval([s*.028,.366,.12],[.028,.034,.029],ivory,CLOTH,8,5);
  m.tube([[s*.112,.479,.079],[s*.06,.446,.097],[0,.412,.105]],.009,gilt,METAL,6);
 }
 // The pale pick remains the common rescue sign, with a brass socket
 // and two bevels along the cutting edge.
 m.rod([0,.121,.095],[0,.593,.138],.016,.016,ice,GLAZE,8);
 m.rod([0,.53,.132],[0,.588,.138],.028,.028,brass,METAL,8);
 const blade=[[-.11,.535,.543],[-.064,.547,.57],[0,.549,.582],[.076,.546,.573],[.112,.536,.544]];
 const edge=blade.map(([x,y])=>[x,y,.147]),spine=blade.map(([x,,h])=>[x,h,.148]);
 const ridge=blade.map(([x,y,h])=>[x,(y+h)/2,.157]);
 m.join(edge,ridge,azure,GLAZE,false);
 m.join(ridge,spine,ice,GLAZE,false);
 const rim=[...edge,...spine.slice().reverse()],back=rim.map(p=>shift(p,0,0,-.024));
 m.join(back,rim,azure,GLAZE);
 m.join(back.slice(blade.length).reverse(),back.slice(0,blade.length),ice,GLAZE,false);
 m.tri(edge[0],ridge[0],spine[0],azure,GLAZE);
 m.tri(edge.at(-1),spine.at(-1),ridge.at(-1),azure,GLAZE);
 star(m,[0,.562,.158],.021,gilt,6);
}

function cutters(ctx){
 const {board:b,r,make,control}=ctx;
 for(const [j,id] of b.workers.entries()){
  const p=b.point(id),at=j?shift(p,.391,.047,-.277):shift(p,0,0,-.433);
  const cell=make('Frozen cutter · '+id,at,m=>{
   const cap=[0,.696,0];
   arch(m,r,cap,.267,.362,0,PI,.086,marine,GLAZE,11);
   m.ring(shift(cap,0,0,.009),.262,.287,gilt,METAL,14,'xy',0,PI);
   for(const s of both){
    const x=s*.321;
    strut(m,[x,.039,-.045],[x,.72,-.045],.049,azure,GLAZE,6);
    strut(m,[x,.598,-.045],[x,.713,-.045],.063,gilt);
   }
   cutter(m,j===1);
   for(const s of both)shard(m,[s*.231,.026,.043],s<0?.56:.371,.086,facets,-s*.097);
   star(m,[0,.989,.037],.11,gilt,6);
  });
  cell.rotation.y=j?-.543:0;
  control(id,open=>{cell.scale.y=1-.957*open;cell.visible=open<.997});
 }
}

// A mineral lip has built up around each steaming well. Three courses
// of wet calcite and a narrow gold overflow catch the falling snow.
function springs(ctx){
 const {base:m,root,r,art,updates,vents}=ctx;
 const surface=new Forge();
 for(const [x,z,w] of [[-.341,-.161,.984],[.889,.192,.494],[-1.249,3.961,.803]]){
  const p=[x,.465,z];
  vents.push(p);
  stamp(m,p,0,w,t=>{
   t.lathe(zero,[[-1.499,.826],[-.312,.833],[-.236,.971],[-.194,.918],[-.12,.934],
    [-.063,.798],[0,.826],[.055,.693],[.017,.637]],i=>[lapis,azure,brass,'61a3ac','cee7db',gold,'e2b357',gilt][i],GLAZE,20,0,.22,
    (q,a,i,j)=>shift(q,.042*sin(a*7),.027*cos(a*5),.048*sin(a*4)));
   for(let i=0;i<12;i++){
    const a=i*TAU/12;
    const q=arc(zero,a,r(.704,.788),.028);
    crag(t,r,q,r(.131,.263),r(.136,.279),.101,i%3?'939278':'d9b452');
   }
  });
  const pos=i=>arc(p,i*TAU/28,.683*w,.026*w);
  const uv=i=>[sin(i*TAU/28),cos(i*TAU/28)];
  for(let i=0;i<28;i++)surface.tri(shift(p,0,.026*w),pos(i),pos(i+1),ivory,FOAM,null,[[0,0],uv(i),uv(i+1)]);
 }
 const clock={value:0};
 const surfacePaint=new ShaderMaterial({side:DoubleSide,uniforms:{clock,grain:art.u.grain},
  vertexShader:`
   varying vec2 pool;
   void main(){pool=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   uniform sampler2D grain;
   uniform float clock;
   varying vec2 pool;
   void main(){
    vec4 flow=texture2D(grain,.221*pool+.012*clock);
    float r=length(pool+.069*(flow.rg-.5));
    float ring=.5+.5*sin(r*21.-clock*3.31+4.1*flow.g);
    float bloom=smoothstep(.21,.86,r+.27*(flow.a-.5));
    vec3 c=mix(vec3(.066,.419,.413),vec3(.911,.536,.107),bloom);
    c+=vec3(.266,.153,.069)*ring+.093*(flow.r-.5);
    c+=vec3(.317,.357,.287)*smoothstep(.833,.997,ring)*smoothstep(.287,.619,flow.b);
    gl_FragColor=vec4(c,1.);
   }`});
 const pool=surface.bake(root,surfacePaint);
 pool.name='Singing spring';
 updates.push(t=>{clock.value=t});
}

function glacier(ctx){
 const {r,landmark,base:m}=ctx;
 for(const s of both){
  landmark('The split glacier · '+s,[s*4.991,0,-5.981],t=>{
   for(let i=0;i<17;i++){
    const p=[r(-1.277,1.258),.489,r(-.639,.184)],h=r(1.999,4.323);
    shard(t,p,h,r(.314,.792),facets,s*r(-.13,.481),i);
    crag(t,r,p,1.14,1.326,.71,'407d9d');
   }
   for(let i=-2;i<=2;i++)shard(t,[i*.522,.042,.48],r(1.053,2.31),.41,facets,.216,i);
  });
  for(const [x,z,w] of [[6.589,3.474,1.347],[5.516,4.618,.98],[6.967,-.591,.544],[5.775,5.04,.542]]){
   const p=[s*x,.299,z];
   crag(m,r,p,w*1.872,w*1.848,.581,'70a9c4');
   for(let j=0;j<6;j++){
    const q=arc(p,j*2.397,w*r(.133,.611));
    const low=s<0&&z>4?.526:1;
    shard(m,q,low*w*r(.57,1.49),w*.339,facets,w*r(-.241,.19),j);
   }
  }
 }
}
export function landscape(ctx){
 const house=sluiceHouse(ctx);
 crossing(ctx,house,0);
 crossing(ctx,house,1);
 cutters(ctx);
 springs(ctx);
 glacier(ctx);
 banks(ctx);
}
