// The guild's floating candles, the quarry spillway and the night beacon.
// All are built in the same coordinates as the quays and their ferrymen.
import {ShaderMaterial,DoubleSide,AdditiveBlending,Mesh,PlaneGeometry} from '../shrine/vendor/three.module.min.js';
import {Forge,rng,arc,shift,PI,TAU,sin,cos,WOOD,GLAZE,METAL,GLOW,STONE,CLOTH,
 gold,gilt,brass,ivory} from '../shrine/forge.mjs';
import {star,strut,cord,crag,pennon,rush,lily} from '../shrine/road-craft.mjs';
import {brasswork,lanternFloat,pierLight,ripples} from './village-craft.mjs';

const both=[-1,1],wine='a31d1a',jade='08685b',lapis='163967',walnut='61361f';

// The haloes are soft pools of light around real flames, depth tested
// against the metalwork and the silhouettes of the passing boats.
function glow(art,p,w,h,alpha){
 const strength={value:alpha};
 const material=new ShaderMaterial({transparent:true,blending:AdditiveBlending,depthWrite:false,side:DoubleSide,
  uniforms:{strength},vertexShader:`
    varying vec2 v;
    void main(){
     v=uv-.5;
     vec4 origin=modelViewMatrix*vec4(0.,0.,0.,1.);
     origin.xy+=position.xy;
     gl_Position=projectionMatrix*origin;
    }`,
  fragmentShader:`
    varying vec2 v;uniform float strength;
    void main(){
     float d=dot(v,v);
     vec3 col=vec3(1.,.51,.118)*exp(-25.*d)+vec3(1.,.747,.314)*exp(-128.*d);
     gl_FragColor=vec4(col,strength);
    }`});
 const light=new Mesh(new PlaneGeometry(w,h),material);
 light.name='Lantern light';
 light.position.set(...p);light.renderOrder=5;art.hidden.add(light);
 return strength;
}

function procession(m,r,art,ticks){
 // The two candle stands occupy opposite sides of the canal, clear of
 // the second skiff which runs the full length of the starboard side.
 for(const s of both){
  const base=[s*8.342,0,s<0?3.994:-2.239],hue=s<0?wine:jade;
  const P=(x,y,z=0)=>shift(base,x,y,z);
  m.lathe(base,[[-.181,.833],[.248,.787],[.308,.877],[.384,.852],[.441,.777]],
   j=>[walnut,brass,hue,gilt][j],WOOD,10,PI/10);
  for(let i=0;i<10;i++){
   const a=TAU*(i+.5)/10;
   m.rod(arc(base,a,.782,-.195),arc(base,a,.782,.46),.066,.061,walnut,WOOD,6);
   m.oval(arc(base,a,.782,.464),[.073,.052,.073],gold,METAL,6,3);
  }
  m.lathe(base,[[.411,.412],[.517,.451],[.571,.343],[.65,.242],[1.23,.158],[1.39,.242],[1.49,.157],[1.94,.104]],
   j=>[brass,gold,hue,gold,hue,gilt,brass][j],METAL,12);
  for(let i=-2;i<=2;i++){
   const x=i*.28,h=1.952-Math.abs(i)*.27,foot=P(x,h);
   if(i)m.tube([P(.03,1.022),P(x*.7,1.089),P(x,1.271),foot],.032,gold,METAL,6);
   m.lathe(foot,[[-.065,.044],[.025,.138],[.081,.146],[.107,.11]],j=>j===1?hue:gilt,METAL,10);
   m.lathe(foot,[[.096,.074],[.448,.071],[.49,.052]],'ffda94',GLAZE,9);
   m.lathe(foot,[[.474,.031],[.552,.054],[.609,.038],[.704,.003,.004,.024]],'ffdd67',GLOW,8);
  }
  pennon(m,r,P(.415*s,.401,-.479),2.953,.191*s,hue);
  for(const a of [-1.994,0,1.994])lanternFloat(m,arc(base,a,.503,.479),.646,hue);
  ripples(m,r,base,.995,'63b7be');
  const flame=glow(art,P(0,2.105,.192),2.968,2.315,.443);
  ticks.push(t=>{flame.value=.425+.059*sin(t*4.209+s)+.025*sin(t*6.211)});
 }
 for(const s of both){
  const island=new Forge();
  for(let i=0;i<10;i++){
   const z=5.948+2.165*sin(i*.323);
   const p=[s*(8.18-i*.714),.01,z+.233*sin(i*1.482)];
   const hue=i%2===0?jade:wine;
   lanternFloat(island,p,r(.612,1.071),hue);
   if(i%3===0)ripples(island,r,p,.244,'98b7ac');
  }
  const fleet=island.bake(art.actors,art.paint);
  fleet.name='Candle Arcade · the floating procession';
  ticks.push(t=>fleet.position.set(.109*sin(t*.372+s),.02+.016*cos(t*1.76+s),.074*sin(t*.821+s)));
 }
}

// The channel widens after leaving the stone arch. A ruled mesh follows
// the two lips of the weir, with foam drawn in its local stream coordinates.
function spillway(m,r,art,ticks){
 const path=[[2.48,.597,.61],[3.212,.612,.692],[3.52,.602,.729],[3.731,.583,.749],[3.896,.505,.783],
  [4.027,.387,.804],[4.093,.314,.864],[4.219,.346,.945],[4.556,.326,1.042],[4.801,.331,1.057],
  [5.052,.318,1.136],[5.249,.276,1.169],[5.395,.184,1.205],[5.523,.062,1.218],
  [5.59,.033,1.346],[5.865,.042,1.51],[6.215,.022,1.732],[6.479,-.036,1.821]];
 const water=new Forge(),count=18;
 const rows=path.map(([z,y,w],j)=>Array.from({length:count+1},(_,i)=>{
  const u=i/count*2-1;
  return [u*w+.027*sin(j*.92),y+.012*sin(i*1.7+j)+.024*cos(i*2.35+j*.182),
   z+.075*sin(i*.64)+.041*sin(i*1.28+j*.251)];
 }));
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j];
  for(let i=0;i<count;i++){
   const uv=(x,n)=>[x/count,(path[n][0]-2.48)/4];
   water.quad(a[i],a[i+1],b[i+1],b[i],'4dace2',GLAZE,null,
    [uv(i,j-1),uv(i+1,j-1),uv(i+1,j),uv(i,j)]);
  }
  for(const i of [0,count]){
   const A=a[i],B=b[i];
   m.quad(A,B,[B[0],-.082,B[2]],[A[0],-.082,A[2]],'16737b',GLAZE);
  }
 }
 const material=new ShaderMaterial({side:DoubleSide,
  uniforms:{time:art.u.clockTime,grain:art.u.grain},
  vertexShader:`
   varying vec2 flow;
   void main(){flow=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   uniform float time;
   uniform sampler2D grain;
   varying vec2 flow;
   void main(){
    float x=flow.x,y=flow.y;
    float w=texture2D(grain,vec2(x*2.03,y*.67-time*.181)).r;
    float cut=texture2D(grain,vec2(x*5.7,y*1.94-time*.549)).b;
    float facet=texture2D(grain,vec2(x*2.7+.13*w,y*1.72-time*.561)).a;
    float stripe=.5+.5*sin(67.7*x+1.6*sin(8.7*y-4.*time)+5.2*w+2.7*facet);
    float eddy=exp(-525.*pow(abs(y-.417),2.))+exp(-377.*pow(abs(y-.806),2.));
    float spray=smoothstep(.57,.917,cut*.49+w*.43+eddy*.564+.14*stripe+.097*facet);
    float rim=smoothstep(.346,.509,abs(x-.5));
    vec3 base=mix(vec3(.021,.198,.249),vec3(.132,.67,.712),.52*w+.124*stripe+.3*cut+.18*facet);
    base=mix(base,vec3(.697,.921,.852),spray+.267*rim);
    base+=vec3(.15,.26,.23)*smoothstep(.811,.998,stripe)*(.32+w)*smoothstep(.27,.75,facet+cut-.22);
    gl_FragColor=vec4(base,.72);
   }`});
 const cascade=water.bake(art.solids,material);cascade.name='Chalk Hollow · the two falls';
 const chalk=['dfae72','a77950','efd18a','a87d59','b38a64'];
 for(const s of both){
  for(let i=0;i<11;i++){
   const [z,y,w]=path[i+3];
   const p=[s*(w+r(.114,.27)),y+r(.009,.17),z+r(-.068,.068)];
   crag(m,r,p,r(.539,.791),r(.533,.751),p[1]+.167,r.pick(chalk),i%4===0);
   if(i%3===0)rush(m,r,p,r(.22,.51),6,true);
  }
  for(let i=0;i<6;i++)lily(m,r,[s*r(1.738,2.879),.026,r(5.687,7.189)],r(.094,.246));
  for(let i=0;i<10;i++)crag(m,r,[s*r(1.702,2.999),r(.053,.21),r(4.09,5.741)],
   r(.256,.674),r(.351,.642),.356,r.pick(chalk));
  pierLight(m,[s*1.72,.059,5.028],.837,'176681');
 }
 const foam=new Forge();
 for(const [z,y,width] of [[4.13,.345,.821],[5.694,.064,1.327]]){
  for(let j=0;j<57;j++){
   const x=r(-width,width),a=r(.018,.089);
   foam.oval([x,y+r(-.019,.05),z+.066*sin(x*6)+r(-.132,.107)],
    [a,.58*a,1.47*a],r.pick(['bef4e4','e7fcf5','66c5cb']),GLAZE,5,3);
  }
 }
 ripples(m,r,[0,0,5.721],1.281,'a9e3ce');
 for(let i=0;i<19;i++){
  const x=r(-1.322,1.322),z=r(6.181,8.678),l=r(.144,.574);
  const a=[x,.033,z],b=[x+.206*sin(x),.019,z+l];
  foam.tube([a,shift(a,.058,.001,.079),b],[.002,.021,.001],'99d3cb',GLAZE,4);
 }
 const bubbles=foam.bake(art.actors,art.paint);
 bubbles.name='Chalk Hollow · spray and ripples';
 ticks.push(t=>{bubbles.position.set(.026*sin(t*3.1),.012*sin(t*7.022),.041*cos(t*4.8))});
}

function lighthouse(m,r,art,ticks){
 const base=[10.137,0,2.351],P=(y,w=0,a=0)=>arc(base,a,w,y);
 const rust='b75520';
 for(let i=0;i<13;i++){
  const p=P(r(.137,.374),r(.642,1.016),i*TAU/13);
  crag(m,r,p,r(.387,.695),r(.51,.762),.534,r.pick(['6b6357','5c5865','404656','937858']));
 }
 m.lathe(base,[[-.093,.924],[.373,.947],[.451,.971],[.514,.79],[.589,.816],[.649,.747]],
  j=>['807055',gold,lapis,gilt,ivory][j],STONE,10,PI/10);
 // A tapering shaft of limewash and lapis tiles with a gilded cornice.
 const shaft=[[.638,.729],[1.355,.681],[1.419,.705],[1.91,.652],[1.982,.645],[2.67,.588],
  [2.717,.613],[3.139,.567],[3.236,.536],[3.672,.508],[3.704,.661],[3.798,.777],[3.89,.792]];
 const colors=['e9cc95',gold,lapis,brass,ivory,gilt,lapis,gold,ivory,brass,lapis,gilt];
 m.lathe(base,shaft,j=>colors[j],STONE,10,PI/10);
 for(let i=0;i<10;i++){
  const a=i*TAU/10;
  if(i%2===0){
   const h=i%4?2.135:2.324,w=h<2.2?.612:.592;
   const inset=new Forge();
   inset.box([0,0,0],[.219,.383,.060],brass,METAL);
   inset.box([0,0,.032],[.154,.329,.024],'ffd572',GLOW);
   inset.box([0,0,.054],[.023,.337,.017],lapis,GLAZE);
   inset.ring([0,.164,.043],.06,.106,gilt,METAL,9,'xy',0,PI);
   m.stamp(inset,P(h,w,a),a);
  }
  strut(m,P(3.489,.489,a),P(3.828,.747,a),.031,gold);
  strut(m,P(3.862,.719,a),P(4.264,.719,a),.02,gilt);
  for(const h of [4.027,4.264])strut(m,P(h,.719,a),P(h,.719,a+TAU/10),.018,gold);
 }
 // The enclosed steel mirror revolves around a steady golden light.
 m.lathe(base,[[3.876,.466],[3.969,.501],[4.044,.438]],j=>j?gold:lapis,METAL,10);
 m.lathe(base,[[4.011,.168],[4.132,.233],[4.582,.253],[4.728,.134]],'ffe080',GLOW,12);
 const mirror=new Forge();
 for(let i=0;i<8;i++){
  const a=i*PI/4+PI/8;
  strut(m,P(4.02,.428,a),P(4.886,.449,a),.033,brass);
  const x=i*.292-1.153;
  const M=(t,y)=>[.341*sin(t),y,-.341*cos(t)];
  mirror.quad(M(x,-.335),M(x+.292,-.335),M(x+.292,.362),M(x,.362),i%2?'eb8c2f':gold,METAL);
  strut(mirror,M(x,-.335),M(x,.362),.016,lapis);
 }
 const lens=mirror.bake(art.actors,art.paint,P(4.375));
 lens.name='Ferry Steps · revolving reflector';
 const lanternLight=glow(art,P(4.393,.469,-.179),3.161,2.507,.726);
 ticks.push(t=>{
  const a=t*.791-1.866;
  lens.rotation.y=a;
  lanternLight.value=.265+.733*Math.pow(Math.max(0,cos(a)),6);
 });
 const roof=[[4.828,.425],[4.896,.647],[4.965,.664],[5.077,.466],[5.276,.256],[5.468,.099],[5.546,.065]];
 m.lathe(base,roof,(j,i)=>j<2?gold:i%4<2?rust:'873620',METAL,16,PI/8);
 for(let i=0;i<8;i++)m.tube(roof.slice(2).map(([h,w])=>P(h,w+.007,i*PI/4+PI/8)),.014,gilt,METAL,5);
 m.oval(P(5.546),[.098,.124,.098],gilt,METAL,9,5);
 strut(m,P(5.56),P(6.139),.018,brass,METAL,6);
 m.panel([P(6.084),shift(P(5.997),.732),shift(P(5.9),.447),shift(P(5.796),.694),P(5.806)],wine,CLOTH);
 star(m,shift(P(5.937),.203,0,.022),.102,gilt,6);
 ripples(m,r,base,1.276,'8ab7ce');
 // Two mooring dolphins set off the lighthouse across the landing.
 for(const [x,z] of [[-9.837,4.415],[-9.462,5.691]]){
  pierLight(m,[x,0,z],1.171,lapis);
  ripples(m,r,[x,0,z],.234,'83b4c6');
 }
 cord(m,[-9.837,1.078,4.415],[-9.462,1.078,5.691],.022,.291);
 cord(m,[-9.837,.781,4.415],[-9.462,.781,5.691],.022,.322);
}

export function harbourDetails(art,act,shape){
 brasswork(art,shape,act);
 const m=new Forge(),r=rng(3173+act),ticks=[];
 const build=act===3?procession:act===4?spillway:lighthouse;
 build(m,r,art,ticks);
 m.bake(art.solids,art.paint).name=shape.title+' · waterfront';
 return time=>{for(const tick of ticks)tick(time)};
}
