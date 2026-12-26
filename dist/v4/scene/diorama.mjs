// A painted, chamfered timber tray. Tide changes raise only the inlaid
// pool. Its rim, the terraces and the two crossing piers stay fixed.
import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,PlaneGeometry,ShaderMaterial} from '../../shrine/vendor/three.module.min.js';
import {Forge,METAL,WOOD,ENAMEL,lerp,shift,rgb,tint} from '../../shrine/forge.mjs';
import {glassfen,outline} from './profile.mjs';
import {outerShore} from './shore.mjs';

// The broad wash on the table and the fired enamel in the rim use the
// same chapter pigment. Keep the tile colours and tactical marks intact.
const palettes={
 1:{shade:'0d2033',light:'10817b',enamel:'118783'}, // flooded shrine
 2:{shade:'192750',light:'508ec4',enamel:'549ed9'}, // northern road
 3:{shade:'310e26',light:'972e38',enamel:'c83231'}, // Varda
 4:{shade:'191637',light:'7244a2',enamel:'9654ce'}, // highlands
 5:{shade:'4d230e',light:'cf9231',enamel:'f6bc43'}  // Crown Dam
};
const tableY=-.644;

// Each side takes its own long brush pull through the cherry and enamel.
// Carry that direction around the four short, bevelled corners as well.
function lacquer(art){
 return new ShaderMaterial({
  side:DoubleSide,
  uniforms:{gouache:art.u.gouache,pigments:art.u.pigments,sun:art.u.sun,
   unitPixels:art.u.unitPixels,detailTier:art.u.detailTier,reflection:art.u.reflection},
  vertexShader:`
   attribute float surface;
   attribute vec3 pigment;
   uniform vec3 sun;
   varying vec3 tint;
   varying vec2 along;
   varying float kind,light;
   void main(){
    kind=surface;tint=pigment;
    vec2 tangent=vec2(normal.z,-normal.x);
    along=length(tangent)>.001?vec2(dot(position.xz,normalize(tangent)),position.y):position.xz;
    light=.76+.19*abs(dot(normal,sun))+.08*abs(normal.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:art.illumination.paintMap+`
   uniform float unitPixels,detailTier,reflection;
   varying vec3 tint;
   varying vec2 along;
   varying float kind,light;
   void main(){
    bool enamel=kind>7.5;
    vec2 uv=along*vec2(.193,.594)+vec2(.428,.617);
    uv.y+=.061*sin(along.x*1.43);
    float pressure=detailTier>.58&&reflection<.5?smoothstep(116.,310.,unitPixels):0.;
    vec3 loaded=layDetail(vec2(enamel?0.:1.,0.),uv,pressure);
    float bristle=texture2D(gouache,along*vec2(.317,1.643)).g-.54;
    float chip=smoothstep(.074,.197,bristle);
    vec3 tone;
    if(enamel){
     tone=tint*(.69+.69*loaded.g)+.096*loaded;
     tone+=vec3(.157,.174,.208)*bristle;
     tone+=vec3(.174,.093,.032)*chip*smoothstep(.173,.254,along.y);
    }else if(kind>6.5){
     tone=tint*(.31+.83*loaded)+vec3(.236,.116,.076)*bristle;
     tone+=vec3(.237,.134,.054)*chip;
     tone+=vec3(.151,.078,.046)*smoothstep(.565,.874,loaded.g);
    }else{
     // Scuffed leaf lets a little red clay show through the gold.
     tone=tint*(.448+.627*loaded)+vec3(.245,.296,.214)*bristle;
     tone+=vec3(.068,.116,.121)*(chip+.68*loaded.g);
     tone=mix(tone,vec3(.393,.166,.083),.59*(1.-smoothstep(-.167,-.042,bristle)));
    }
    gl_FragColor=vec4(tone*light,.28);
   }`
 });
}

// The rim itself, round any eight-sided outline: `line(offset,height)` gives
// its corners, long and short sides in turn, and `rise` places each height.
export function rim(art,line,rise,act){
 const board=new Forge();
 const {enamel}=art.hall?.table??palettes[act];
 const band=act===5&&!art.hall?METAL:ENAMEL;
 // Dark cherry lacquer between two steps of burnished and shadowed leaf.
 const rows=[
  [.035,-.632,'241b2c',WOOD],[.143,-.542,'94602d',METAL],
  [.176,-.486,'f1bb54',METAL],[.176,-.445,'46201c',WOOD],
  [.106,-.409,'481920',WOOD],[.119,-.177,'742526',WOOD],
  [.152,-.134,'c79446',METAL],[.152,-.095,tint(enamel,.47),ENAMEL],
  [.117,-.047,enamel,band],[.129,.249,'ad6d2c',METAL],
  [.146,.285,'f6c869',METAL],[.134,.316,'cb8837',METAL],
  [.092,.316,enamel,band],[.041,.316,'f6d28a',METAL],
  [-.002,.307,'a4652e',METAL],[-.016,.261,'15364c',ENAMEL],
  [-.016,-.116,'13243d',ENAMEL]
 ];
 const rims=rows.map(([offset,height])=>line(offset,rise(height)));
 for(let i=1;i<rows.length;i++)board.join(rims[i-1],rims[i],rows[i-1][2],rows[i-1][3]);
 board.fan(rims[rims.length-1],'16314a',ENAMEL);
 // Set the fastenings flush with the outside of the case.
 const corners=line(.143,0);
 for(let i=0;i<corners.length;i++){
  const a=corners[i],b=corners[(i+1)%corners.length];
  const wide=i%2===0;
  const point=(t,y)=>shift(lerp(a,b,t),0,rise(y));
  for(const t of wide?[.046,.954]:[.5]){
   const w=wide?.014:.135;
   for(const s of [-1,1]){
    board.tri(point(t,.225),point(t+s*w,.102),point(t,.102),s>0?'eab957':'b97b29',METAL);
    board.tri(point(t,.102),point(t+s*w,.102),point(t,-.022),s>0?'80501d':'e4ad56',METAL);
   }
  }
 }
 return board.bake(art.hidden,lacquer(art));
}
function mount(art,profile){
 const rise=y=>y+(profile.lift??0)*Math.max(0,(y+.095)/.411);
 rim(art,(offset,height)=>outline(offset,height,profile),rise,profile.act).name=profile.name+' · Lacquer and gold leaf';
}

// A single painted table. Project the compass, worn foil and brushwork
// into its wooden surface so they stay put as the camera orbits.
function table(art,profile){
 const {name,centre,size,chamfer,act}=profile;
 const {light,shade}=art.hall?.table??palettes[act];
 const shadows=outerShore(art,profile,tableY);
 const material=new ShaderMaterial({
  uniforms:{gouache:art.u.gouache,pigments:art.u.pigments,ground:{value:[...centre,...size]},chamfer:{value:chamfer},
   lightWash:{value:rgb(light)},shadeWash:{value:rgb(shade)},shadows:{value:shadows}},
  vertexShader:`
   varying vec2 pos;
   void main(){
    vec4 world=modelMatrix*vec4(position,1.);
    pos=world.xz;
    gl_Position=projectionMatrix*viewMatrix*world;
   }`,
  fragmentShader:art.illumination.paintMap+`
   varying vec2 pos;
   uniform vec4 ground;
   uniform float chamfer;
   uniform vec3 lightWash,shadeWash,shadows[4];
   float hairline(float d,float width,float aa){
    return (1.-smoothstep(max(0.,width-aa),width+aa,abs(d)))*min(1.,width/aa);
   }
   float star(vec2 p){
    p=abs(p);
    vec2 q=abs(vec2(p.x-p.y,p.x+p.y))*.7071;
    return min(max(p.x,p.y)+4.8*min(p.x,p.y),1.53*(max(q.x,q.y)+4.8*min(q.x,q.y)));
   }
   float punch(vec2 p,float size){
    return 1.-smoothstep(size*.74,size,star(p));
   }
   void main(){
    vec2 plane=pos-ground.xy;
    vec2 edge=abs(plane-vec2(.26,-.13))-ground.zw;
    float distance=max(max(edge.x,edge.y),.7071*(edge.x+edge.y+chamfer));
    vec2 p=plane*(8.7/(length(ground.zw)-.36*chamfer));
    float r=length(p);
    float aa=clamp(.7*fwidth(r),.005,.13);
    vec2 panel=mat2(.925,.38,-.38,.925)*p;
    vec2 drag=.079*sin(p.yx*vec2(.37,.41));
    float stroke=texture2D(gouache,panel*vec2(.073,.132)+drag).g-.54;
    float wash=texture2D(gouache,p.yx*.19).g-.54;
    vec3 undercoat=layPaint(vec2(0.),panel*vec2(.052,.084)+drag+.38);
    vec3 scumble=layPaint(vec2(0.),p*vec2(.102,.127)-drag+.786);
    vec3 paint=mix(undercoat,scumble,.32+stroke*.71);
    float value=dot(paint,vec3(.24,.54,.22))-.32;
    float grain=value*.74+.72*stroke+.28*wash;

    // Light falls from the far left. A warmer reflection picks out
    // the bottom of the case, above the table's brushed undercoat.
    float key=clamp(.48-dot(p,vec2(.043,.027))+.59*grain,0.,1.);
    float lamp=1.-smoothstep(6.1,19.4,r+2.3*grain);
    vec3 dye=mix(shadeWash,lightWash,.12+.83*key);
    vec3 colour=mix(.32*shadeWash,dye,.14+.86*lamp);
    colour+=vec3(.119,.165,.16)*grain*(.39+.86*lamp);
    colour+=vec3(.04,.074,.079)*(paint-vec3(.21,.28,.54))*lamp;
    float bounce=exp(-.55*max(0.,distance-.7));
    colour+=vec3(.145,.105,.057)*bounce*(.51+.68*key+grain);

    // An interrupted gilt scale, with small eight-point stars at
    // the cardinal divisions. The undercoat shows through worn leaf.
    float angle=atan(p.y,p.x)*.159154943;
    float arc=(fract(angle*16.+.5)-.5)*3.72;
    float dial=r-9.56+.051*wash;
    float tick=abs(fract(angle*192.+.5)-.5)*.314;
    float gap=smoothstep(.29,.52,abs(arc));
    float leaf=hairline(dial-.084,.018,aa)+.67*hairline(dial+.077,.012,aa);
    leaf+=.63*hairline(dial-.22,.009,aa);
    leaf+=hairline(tick,.013,aa)*(1.-smoothstep(.05,.09,abs(dial)));
    leaf=leaf*gap+.52*hairline(length(vec2(arc,dial))-.233,.013,aa);
    leaf+=1.32*punch(vec2(arc,dial),.349);
    leaf+=.47*hairline(r-11.77+.06*wash,.012,aa);
    vec2 cell=floor(panel*.537);
    vec2 jitter=fract(sin(vec2(dot(cell,vec2(7.17,23.43)),dot(cell,vec2(27.71,9.67))))*349.358);
    vec2 speck=fract(panel*.537)-.21-jitter*.58;
    float pin=punch(speck,.022+.076*pow(jitter.x,4.));
    float wear=smoothstep(-.18,.15,grain+wash*.8);
    vec3 foil=mix(vec3(.513,.33,.156),vec3(.979,.812,.45),wear);
    float gilding=(.58*leaf+.87*pin)*(.26+.74*wear)*smoothstep(.59,2.19,distance);
    colour=mix(colour,foil,min(.86,gilding)*(.42+.58*lamp));
    colour*=.23+.77*smoothstep(.02,1.35,distance+.19*stroke);
    colour*=1.-.53*exp(-max(0.,distance)*2.83);
    // Soft contact beneath the four small islands. Kept on the cloth
    // so the silhouettes never cast a shadow over the playing surface.
    for(int i=0;i<4;i++){
     vec2 q=(pos-shadows[i].xy)*shadows[i].z-vec2(.17,-.065);
     colour*=.29+.71*smoothstep(.08,2.1,dot(q,q)+.16*stroke);
    }
    gl_FragColor=vec4(colour,0.);
   }`
 });
 const reach=110*(profile.scale||1);
 const cloth=new Mesh(new PlaneGeometry(reach,reach),material);
 cloth.rotation.x=-Math.PI/2;cloth.position.y=tableY;
 cloth.name=name+' · Indigo table';
 art.hidden.add(cloth);
}

export function basin(art,profile=glassfen){
 mount(art,profile);
 table(art,profile);
 // XY coordinates become XZ after the water mesh's quarter-turn.
 const edge=outline(.006,0,profile);
 const verts=[];
 for(let i=0;i<edge.length;i++){
  const a=edge[i],b=edge[(i+1)%edge.length];
  verts.push(0,0,0,a[0],-a[2],0,b[0],-b[2],0);
 }
 const geometry=new BufferGeometry();
 geometry.setAttribute('position',new Float32BufferAttribute(verts,3));
 return geometry;
}

export function stageBoard(art,profile){
 if(!profile)return;
 art.diorama=profile;
 art.water.geometry.dispose();
 art.water.geometry=basin(art,profile);
}
