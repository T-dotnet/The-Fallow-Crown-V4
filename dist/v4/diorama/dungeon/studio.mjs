// V5 workshop. Nothing here participates in the survey, turn order or save.
import {rgb,rng,METAL} from '../../../shrine/forge.mjs';
import {DataTexture,RedFormat} from '../../../shrine/vendor/three.module.min.js';
import {pigments} from './pigments.mjs';
import {sheet} from './tiles.mjs';
import {crypt} from './crypt.mjs';
import {foundry} from './foundry.mjs';
import {court} from './court.mjs';
import {fortify} from './siege.mjs';
import {outfit,textiles} from './regalia.mjs';
import {terraces} from './terraces.mjs';
import {altar} from './stag.mjs';
import {wilds} from './wilds.mjs';
import {fieldTheme,fieldDecor} from './fieldwork.mjs';
import {hazards} from './hazards.mjs';

const grassy=new Set(['bank','court','garden','ledge','crown']);
const timber=new Set(['camp','raft','stable','engine']);
const roof=new Set(['cells','smithy','barracks','chapel']);
const cobbles=new Set(['yard','gate','gate2','terrace','shore']);
const mosaic=new Set(['great','hall','porch','shrine','belfry']);
function slab(t,v){
 if(!t.zone)return t.kind==='stone'&&v===7?6:v%6;
 if(grassy.has(t.zone))return 8+v%2;
 if(timber.has(t.zone))return 10;
 if(roof.has(t.zone))return 11;
 if(cobbles.has(t.zone))return 4+v%2;
 if(mosaic.has(t.zone))return 6+v%2;
 return v%4;
}
// Extend the unposed UV chart to cover the whole tile, even on a roof made
// of four boards. Coordinates in [20,36) x [0,1] avoid the icon charts.
function paving(hall){
 return (m,start,t,surface,across=false)=>{
  const hash=Math.imul(t.col+17,379)^Math.imul(t.row+3,613)^Math.imul(t.level,57)^hall.seed;
  const variant=(hash^(hash>>>4))&7;
  const index=surface==='grass'?8+variant%2:surface==='sand'?9:surface==='oasis'?8:
   surface==='planks'?10:surface==='rock'?variant%4:surface==='paving'?
    (t.kind==='rune'||t.kind==='lookout'||hall.diorama==='forest'&&t.row===1?6+variant%2:variant%4):slab(t,variant);
  for(let i=start;i<m.tags.length;i++){
   if(m.norm[i*3+1]<.999)continue;
   if(surface&&(m.tags[i]===METAL||Math.abs(m.pos[i*3+1]-t.y)>.018))continue;
   const x=m.pos[i*3]-t.x,z=m.pos[i*3+2]-t.z;
   m.uv[2*i]=20+index+.5+.89*(across?-z:x);
   m.uv[2*i+1]=.5+.89*(across?x:z);
  }
 };
}
const vec=hex=>'vec3('+rgb(hex).map(c=>c.toFixed(3))+')';
function brush(k,name){
 const hot=name==='foundry',court=name==='court',crypt=name==='crypt'||name==='swamp';
 return `
  if(st.x>=46.&&st.x<=47.01&&abs(mode-8.)<.25){
   float wet=1.-smoothstep(.005,.321,above);
   vec2 at=P.xz+P.yy*vec2(.24,.56)+.072*middle;
   vec2 grain=at*.417;
   vec2 mirror=abs(2.*fract(grain)-1.);
   vec2 bankChart=(vec2(${name==='desert'?'1.,2.':name==='ship'?'1.,0.':'0.,2.'})+.03+.94*mirror)*.25;
   vec3 moss=textureGrad(hallPaint,bankChart,dFdx(grain)*.47,dFdy(grain)*.47).rgb;
   vec3 soil=col*(.66+.44*key+.27*(large-.44)+.24*(middle-.5)+.28*(tooth-.5));
   float seam=sin(36.*P.y+5.*large+1.6*middle);
   soil*=1.-st.y*(.116+.116*seam);
   ${name==='desert'?`
   float sand=(1.-st.y)*(1.-smoothstep(.26,.64,st.x-46.));
   soil=mix(soil,moss*(.76+.4*key),.41*sand);
   soil+=vec3(.069,.048,.03)*sin(P.x*15.+P.z*9.3+2.6*sin(P.z*2.7)+3.3*large)*sand;
   `:name==='ship'?`
   soil*=vec3(.948,1.072,1.146)*(.857+.38*middle);
   soil+=vec3(.129,.22,.33)*pow(gloss,9.);
   `:`
   soil=mix(soil,moss*(.541+.57*key+.16*large),.364*(1.-st.y));
   `}
   soil*=mix(vec3(1.),vec3(.434,.651,.68),wet);
   soil+=vec3(.21,.368,.432)*pow(gloss,13.)*wet;
   c=mix(soil,c,.091);relief=.33;
  }else if(st.x>=20.&&st.x<36.&&st.y>=.0&&st.y<=1.){
   float plate=floor(st.x)-20.;
   vec2 chart=vec2(mod(plate,4.),floor(plate*.25))+vec2(fract(st.x),st.y);
   vec3 tile=texture2D(hallPaint,chart*.25).rgb;
   // The chapel uses the same shingle courses in a green copper glaze.
   if(plate==11.&&col.g>col.r)tile=tile.grr*vec3(.73,.81,.67);
   vec3 tint=mix(vec3(.67,.72,.87),vec3(1.21,1.15,1.05),smoothstep(.0,.84,key));
   float patina=.86+.24*large+.11*tooth+.12*fleck;
   vec3 ground=tile*tint*patina;
   if(plate<8.){
    // Worn rim around the stone, smooth in the middle under many feet.
    vec2 cell=abs(vec2(fract(st.x),st.y)-.5);
    float rim=smoothstep(.38,.45,max(cell.x,cell.y));
    ground*=1.-.12*rim;
    ${crypt?`
    float damp=smoothstep(.37,.7,large+middle*.17-.1*above);
    ground=mix(ground,ground*vec3(.56,.86,.84),damp*.82);
    ground+=vec3(.18,.31,.31)*pow(gloss,14.)*damp;`:hot?`
    float coal=smoothstep(.61,.81,middle+.21*large)*rim;
    ground+=vec3(.48,.104,.018)*coal*(.9+.1*sin(clockTime*2.+P.x));`:court?`
    ground+=vec3(.23,.15,.3)*pow(gloss,12.)*(.5+.45*large);
    ground*=mix(vec3(.88,.86,1.),vec3(1.12,1.04,1.),middle);`:name==='ship'?`
    ground*=mix(vec3(.42,.64,.76),vec3(.94,1.,1.),smoothstep(.07,.73,above+.26*middle));
    ground+=vec3(.16,.33,.41)*pow(gloss,10.);`:name==='forest'?`
    ground*=mix(vec3(.65,.76,.62),vec3(1.09,1.04,.93),smoothstep(.24,.68,large+.22*middle));`:''}
   }
   c=mix(ground,c,.16);
   relief=.44;
  }${name==='ship'?`else if(st.x>=42.&&st.x<=45.&&abs(mode-8.)<.25){
   bool arm=st.x>=44.;
   vec2 skinUV=vec2(st.x-(arm?44.:42.),st.y);
   float belly=arm?smoothstep(.384,.576,cos(6.283185*skinUV.x)):0.;
   vec2 scale=skinUV*(arm?vec2(1.,3.):vec2(2.,1.43));
   vec2 wrap=abs(2.*fract(scale*.5)-1.);
   vec2 chart=(vec2(3.,2.)+.026+.948*wrap)*.25;
   vec3 spots=textureGrad(hallPaint,chart,dFdx(scale)*.237,dFdy(scale)*.237).rgb;
   vec3 skin=mix(vec3(.71,.102,.127),spots,.771)*(.55+.55*key+.195*tooth);
   skin*=mix(vec3(.49,.29,.745),vec3(1.34,.957,.781),smoothstep(.06,.91,middle*.28+key));
   skin+=vec3(.243,.036,.048)*smoothstep(.743,.978,sin(39.*skinUV.x+44.*skinUV.y+5.*tooth));
   vec3 flesh=vec3(.971,.559,.395)*(.692+.38*key+.13*tooth);
   c=mix(mix(skin,flesh,belly),c,.115);
   c+=vec3(.61,.391,.308)*pow(gloss,21.)+.22*vec3(.78,.28,.52)*fres;
   relief=.27;
  }`:''}else if(mode<.5&&st.x!=40.){
   // Keep the blue masonry brush in the recesses. Broken ashlar, rather
   // than the generic pale gesso, shows through on the cut faces.
   float upFace=smoothstep(.38,.94,n.y);
   vec2 plane=abs(n.y)>.63?P.xz:vec2(P.x+P.z,P.y);
   vec2 joint=plane*vec2(1.6,3.6);
   joint.x+=.5*mod(floor(joint.y),2.);
   vec2 d=abs(fract(joint)-.5);
   float seam=smoothstep(.45,.5,max(d.x,d.y))*(1.-upFace);
   vec3 body=col*(.71+.38*key+.1*upFace+.23*(middle-.5)+.16*tooth);
   body+=${vec(k.edge[1])}*.08;
   c=mix(c,body,${hot||crypt||court?'.73':'.44'});
   c*=1.-.16*seam-.22*(1.-smoothstep(.0,.44,above));
  }else if(abs(mode-8.)<.25&&abs(n.y)<.55){
   float brick=smoothstep(.09,.22,col.r-col.g)*(1.-smoothstep(.58,.87,col.r));
   vec3 terra=col*vec3(1.21,.94,.86)*(.72+.48*key+.7*(middle-.5)+.23*tooth);
   c=mix(c,terra,brick*.53);
  }
 `;
}

// Sixteen texels cover the thirteen-by-eleven survey with an empty border.
// The foundry has real, traversable black water as well as molten channels.
// Read the survey instead of guessing which is which from the camera.
function poolMask(board){
 const data=new Uint8Array(16*16);
 for(const id of board.pools){
  const {x,z}=board.cell(id);
  data[x+8+16*(z+8)]=255;
 }
 const map=new DataTexture(data,16,16,RedFormat);
 map.needsUpdate=true;
 return map;
}
function tide(k,name,pools){
 return `
 {
  float body=smoothstep(.1,.96,n.x+.11*wave+.17*chop);
  vec3 basin=mix(${vec(k.pool[0])},${vec(k.pool[1])},body);
  ${name==='foundry'?`
  // A skin of cooling slag parts over the molten channel. Leave the
  // reflections of the walls and the white cold fonts in the foreground.
  vec2 flow=v*vec2(.61,.93)+n.x*.46+b.y*.085;
  float fold=abs(sin(flow.x*4.3+.18*t+sin(flow.y*2.2))+cos(flow.y*3.4+.21*t+.31*b.x));
  float cracks=1.-smoothstep(.028,.108+fwidth(fold),fold);
  float heat=smoothstep(.46,.73,.65*n.x+.34*b.y+.11*wave);
  basin+=mix(vec3(.66,.095,.008),vec3(1.,.67,.13),heat)*cracks*(.33+.62*body);
  basin+=vec3(.54,.133,.018)*heat;
  c=mix(c,basin,.96-.49*edge);
  `:`
  float foam=smoothstep(.42,.99,wave+.29*chop+.16*b.g);
  basin+=${vec(k.glint)}*(foam*.36+.28*chop+.06*(b.x-.5));
  c=mix(c,basin,.58-.38*edge);
  `}
  ${pools?`
  vec2 square=floor(v+.5);
  if(texture2D(blackWater,(square+8.5)/16.).r>.5){
   vec2 rim=abs(v-square);
   float trim=smoothstep(.442,.492,max(rim.x,rim.y));
   vec3 cool=mix(vec3(.018,.068,.117),vec3(.068,.346,.384),body);
   cool+=vec3(.19,.39,.42)*(.44*wave+.49*chop+.51*ring+.66*trim);
   c=mix(cool,reflected.rgb*.75+cool*.46,.49*edge);
  }`:''}
 }
 `;
}

function garden(base,name){
 if(name==='abbey')return {...base,ground:{...base.ground,seed:827,flank:.53,rise:.42},
  light:{...base.light,lamp:[3,2.12,.9]},lampPower:.86,
  plants:{...base.plants,'Cloister roses':{kind:'blossom',colours:['ffadad','ffe6ba','bd4546'],count:350,size:.26,level:[.04,9],away:.23,thin:.42}}};
 if(name==='falls')return {...base,ground:{...base.ground,seed:719,flank:.48,high:.57},
  rocks:['587374','536568','315456'],light:{...base.light,lamp:[1.44,2.71,2.84]},weeds:{kind:'fern',rate:.38,size:.15},
  plants:{...base.plants,'Fallen petals':{kind:'lilies',count:230,bloom:'efe8da',level:[-.28,-.05],thin:.38,away:.26,float:true}}};
 if(name==='keep')return {...base,ground:{...base.ground,seed:521,stones:460,flank:.46},leaves:{...base.leaves,density:135},
  plants:{...base.plants,'Bankside rushes':{kind:'reeds',size:.51,count:1050,level:[-.21,.07],thin:.47,away:.31}}};
 if(name==='gate')return {...base,ground:{...base.ground,seed:683},light:{...base.light,lamp:[3.1,1.28,.34]},lampPower:.91};
 return base;
}

export function studio(board,base){
 const hall=board.dungeon;
 const name=hall.diorama||hall.place||hall.theme,k=pigments[name];
 return {theme:hall.diorama?fieldTheme(base,name):garden(base,name),stone:brush(k,name),
  prepare(art){
   const dress={crypt,foundry,court}[name];
   art.hall={table:k.table,pave:paving(hall),wilds,altar,hazard:hazards[hall.diorama],scenery:dress&&((ctx)=>dress(ctx,k)),
    ...(dress?terraces(name,k,rng(hall.seed+hall.floor*431)):{}),
    field:hall.diorama&&(ctx=>fieldDecor(ctx,k)),fortify:ctx=>fortify(ctx,k),dress:actor=>outfit(actor,hall,k)};
   art.u.hallPaint={value:sheet(name,k,hall.siege||hall.diorama)};
   const paint=art.paint,water=art.water.material;
   paint.userData.beastFinish=textiles;
   paint.fragmentShader='uniform sampler2D hallPaint;\n'+paint.fragmentShader;
   const anchor='c+=energy*.47';
   if(!water.fragmentShader.includes(anchor))throw Error('Missing water lighting pass');
   const pools=!hall.siege&&!hall.diorama&&board.pools?.length;
   if(pools){
    art.u.blackWater={value:poolMask(board)};
    water.fragmentShader='uniform sampler2D blackWater;\n'+water.fragmentShader;
   }
   water.fragmentShader=water.fragmentShader.replace(anchor,tide(k,name,pools)+anchor);
  }
 };
}
