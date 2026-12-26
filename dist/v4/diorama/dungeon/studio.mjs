// V5 workshop. Nothing here participates in the survey, turn order or save.
import {rgb,rng} from '../../../shrine/forge.mjs';
import {DataTexture,RedFormat} from '../../../shrine/vendor/three.module.min.js';
import {pigments} from './pigments.mjs';
import {sheet} from './tiles.mjs';
import {crypt} from './crypt.mjs';
import {foundry} from './foundry.mjs';
import {court} from './court.mjs';
import {fortify} from './siege.mjs';
import {outfit,textiles} from './regalia.mjs';
import {terraces} from './terraces.mjs';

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
 return (m,start,t)=>{
  const hash=Math.imul(t.col+17,379)^Math.imul(t.row+3,613)^Math.imul(t.level,57)^hall.seed;
  const index=slab(t,(hash^(hash>>>4))&7);
  for(let i=start;i<m.tags.length;i++){
   if(m.norm[i*3+1]<.999)continue;
   m.uv[2*i]=20+index+.5+.89*(m.pos[i*3]-t.x);
   m.uv[2*i+1]=.5+.89*(m.pos[i*3+2]-t.z);
  }
 };
}
const vec=hex=>'vec3('+rgb(hex).map(c=>c.toFixed(3))+')';
function brush(k,name){
 const hot=name==='foundry',court=name==='court',crypt=name==='crypt';
 return `
  if(st.x>=20.&&st.x<36.&&st.y>=.0&&st.y<=1.){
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
    ground*=mix(vec3(.88,.86,1.),vec3(1.12,1.04,1.),middle);`:''}
   }
   c=mix(ground,c,.16);
   relief=.44;
  }else if(mode<.5&&st.x!=40.){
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
 const name=hall.place||hall.theme,k=pigments[name];
 return {theme:garden(base,name),stone:brush(k,name),
  prepare(art){
   const dress={crypt,foundry,court}[name];
   art.hall={table:k.table,pave:paving(hall),scenery:dress&&((ctx)=>dress(ctx,k)),
    ...(dress?terraces(name,k,rng(hall.seed+hall.floor*431)):{}),
    fortify:ctx=>fortify(ctx,k),dress:actor=>outfit(actor,hall,k)};
   art.u.hallPaint={value:sheet(name,k,hall.siege)};
   const paint=art.paint,water=art.water.material;
   paint.userData.beastFinish=textiles;
   paint.fragmentShader='uniform sampler2D hallPaint;\n'+paint.fragmentShader;
   const anchor='c+=energy*.47';
   if(!water.fragmentShader.includes(anchor))throw Error('Missing water lighting pass');
   const pools=!hall.siege&&board.pools?.length;
   if(pools){
    art.u.blackWater={value:poolMask(board)};
    water.fragmentShader='uniform sampler2D blackWater;\n'+water.fragmentShader;
   }
   water.fragmentShader=water.fragmentShader.replace(anchor,tide(k,name,pools)+anchor);
  }
 };
}
