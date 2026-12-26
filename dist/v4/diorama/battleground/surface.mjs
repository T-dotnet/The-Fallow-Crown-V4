// Keep the artist's washes, masonry coursing and gold inlays. The two scan
// arrays add variation in the stone and change how its facets catch light.
import {rgb} from '../../../shrine/forge.mjs';
import {originalBattleMaps} from '../../../v5/graphics.mjs';

const vector=values=>'vec'+values.length+'('+values.map(v=>v.toFixed(4)).join()+')';
const finish=({scale,relief,palette,outdoor})=>`
 {
  // Derivatives must be taken before material and axis selection. Object
  // coordinates keep the grain attached to the planks when a bridge moves.
  vec3 dx=dFdx(restPoint),dy=dFdy(restPoint);
  // The open-air encounters carry soil and decking on separate glaze
  // charts. Keep the leviathan's skin and the figure charts untouched.
  bool field=${outdoor?'abs(mode-8.)<.25&&st.x>=46.&&st.x<=47.01':'false'};
  bool planks=${outdoor==='ship'?'abs(mode-8.)<.25&&floor(st.x)==30.':'false'};
  if(!classicGround&&reflection<.5&&figure<.5&&(mode<.5||abs(mode-7.)<.25||field||planks)){
   bool timber=planks||abs(mode-7.)<.25;
   bool bank=field||(!timber&&((abs(st.x-40.)<.1&&st.y<.5)||(col.g>1.12*col.r&&col.g>1.35*col.b)));
   bool deck=abs(n.y)>.68;
   bool carved=st.x>=20.&&st.x<36.;
   float above=world.y-sea;
   float rise=smoothstep(.015,.19,above+.11*broad);
   vec4 pitch=${vector(scale)};
   float layer=deck?S_TOP:S_WALL;
   float density=deck?pitch.y:pitch.x;
   bool shallows=bank&&n.y>.58;
   if(shallows){layer=rise>=1.?S_COVER:S_SHORE;density=rise>=1.?pitch.z:pitch.w;}
   ${outdoor==='desert'?'if(field)rise=smoothstep(.29,.72,st.x-46.);':''}
   if(field){
    shallows=st.y<.74&&n.y>.52;
    layer=shallows?(rise>=1.?S_COVER:S_SHORE):S_WALL;
    density=shallows?(rise>=1.?pitch.z:pitch.w):pitch.x;
   }
   if(timber){layer=S_TIMBER;density=.64;}
   Scan detail=mScan(restPoint,n,dx,dy,layer,density,vec2(.136,.417));
   float level=scanLevel[int(layer)];
   if(shallows&&rise>0.&&rise<1.&&S_COVER!=S_SHORE){
    detail=mBlend(detail,mScan(restPoint,n,dx,dy,S_COVER,pitch.z,vec2(.136,.417)),rise);
    level=mix(level,scanLevel[int(S_COVER)],rise);
   }
   vec3 rock=pow(max(detail.colour,vec3(0.)),vec3(1./2.2))/level;
   float value=dot(rock,vec3(.26,.63,.11));
   // Pale slab tops need room for route and attack marks. Save the deep
   // shadows and strongest colour for walls, cracked wood and wild banks.
   float weight=planks?.61:timber?.82:field?.64:bank?.95:carved?.30:deck?.51:.82;
   float cavity=clamp((detail.height-.5)*.48+(value-1.)*.67,bank?-.49:-.36,.26);
   vec3 mineral=clamp(rock-vec3(value),vec3(-.32),vec3(.32));
   float strength=timber?1.12:deck?${relief[1].toFixed(3)}:${relief[0].toFixed(3)};
   vec3 tilt=mTilt(n,detail.slope,strength);
   float cut=(max(dot(tilt,sun),0.)-max(lit,0.))*sunValue;
   float wet=1.-smoothstep(.015,.32,above+.05*tooth);
   vec3 stone=${vector(rgb(palette.stone))};
   vec3 stain=${vector(rgb(palette.cover))};
   vec3 tint=timber?vec3(.83,.56,.34):stone;
   if(!deck&&!timber&&!bank){
    // Water collects in the low joints and under broken lips.
    float bloom=smoothstep(.48,.72,1.-detail.height+.19*broad+.26*(1.-rise));
    tint=mix(stone,stain,.50*bloom);
   }
   vec3 dye=tint/max(.15,dot(tint,vec3(.26,.63,.11)));
   vec3 body=mix(c,c*dye,bank?.06:timber?.13:deck?.22:.46);
   body*=.94+cavity+clamp(cut*.48,-.22,.25)+mineral*(timber?.52:.31);
   body*=mix(vec3(1.),vec3(.66,.82,.86),wet*.76);
   float glint=pow(max(0.,dot(tilt,normalize(sun+eye))),26.);
   body+=vec3(.92,.92,.82)*glint*sunValue*(.037+.22*wet);
   c=mix(c,max(vec3(0.),body),weight);
  }
 }
`;

export function dressSurface(material,scans,plan){
 const {glsl,levels,scanColour,scanRelief}=scans;
 const source=material.fragmentShader,main='void main(){',end='// Roll off sunlit stone';
 if(!source.includes(main)||!source.includes(end))throw Error('Missing terrain paint pass');
 const declarations=glsl+'\nuniform bool classicGround;\nuniform float scanLevel['+levels.length+'];\n';
 material.fragmentShader=source.replace(main,declarations+main).replace(end,finish(plan)+end);
 Object.assign(material.uniforms,{scanColour,scanRelief,scanLevel:{value:levels},classicGround:originalBattleMaps});
 material.needsUpdate=true;
}

// A dark contact line and a broken pair of ripples under a hull or an ice
// floe. The coordinates are fixed in the basin and share the river clock,
// including its still time in reduced-motion mode.
export function wakes(material,sites,id){
 const wet=sites.filter(o=>o.float);
 if(!wet.length)return;
 const shape=new Float32Array(wet.length*4),axes=new Float32Array(wet.length*2);
 wet.forEach(({x,z,width,depth,yaw},i)=>{
  shape.set([x,z,1/width,1/depth],i*4);
  axes.set([Math.cos(yaw),Math.sin(yaw)],i*2);
 });
 const fen=id==='glassfen',choir=id==='choir';
 const before=fen?'c+=vec3(.72,.613,.222)*chime':choir?'c+=energy*.42':'c+=energy*.47';
 if(!material.fragmentShader.includes(before))throw Error('Missing water contact pass');
 Object.assign(material.uniforms,{slips:{value:shape},tangents:{value:axes},classicGround:originalBattleMaps});
 const n=wet.length;
 material.fragmentShader=`uniform vec4 slips[${n}];
uniform vec2 tangents[${n}];
uniform bool classicGround;
`+material.fragmentShader.replace(before,`
 if(!classicGround){
  float localChop=${choir?'swell':'chop'};
  float wakeWidth=length(fwidth(${fen?'q':'v'}));
  for(int i=0;i<${n};i++){
   vec2 d=${fen?'q':'v'}-slips[i].xy;
   vec2 u=tangents[i];
   vec2 p=vec2(dot(d,u*vec2(1.,-1.)),dot(d,u.yx))*slips[i].zw;
   float edgeLength=length(p)+.09*localChop;
   float width=clamp(wakeWidth*slips[i].w,.03,.18);
   float shadow=1.-smoothstep(.7,1.22,edgeLength);
   float ring=abs(edgeLength-1.13-.061*sin(t*1.9+3.*p.x+localChop));
   float ripple=1.-smoothstep(.013,.057+width,ring);
   ripple+=.54*(1.-smoothstep(.0,.08+width,abs(edgeLength-1.39+.22*localChop)));
   c*=1.-.31*shadow;
   c+=vec3(.61,.83,.76)*(.11+.36*smoothstep(-.12,.21,localChop))*ripple;
  }
 }
 `+before);
 material.needsUpdate=true;
}
