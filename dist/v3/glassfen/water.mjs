// V3 adds pigment to the working Glassfen crossing. The original material
// still owns every bridge cut, tide, reflection, chime and spell uniform.
import * as T from '../../shrine/vendor/three.module.min.js';
import {currents} from './water-currents.mjs';
import {footfalls} from './water-wakes.mjs';

// Keep the current attached to the bed as the viewer orbits. The phase
// pair is computed once per frame, the only sample here replaces shore.r.
const stream=`
 vec4 banks=texture2D(shore,q/vec2(16.,12.)+.5);
 vec2 curls=(banks.gb*255.-128.)/127.;
 float roll=dot(curls,riverClock);
 float slip=dot(curls,vec2(-riverClock.y,riverClock.x));
 vec2 drift=q+vec2(.048*slip,.043*roll);
`;

// Wide strokes describe water depth. The small moving ones break around
// piles, leaving a dark undercut under the white lip of each crest.
const pigment=`
 float shallows=max(banks.a,.69*(1.-smoothstep(.0,.86,min(pier,deck))));
 float shoal=clamp(shallows*(.85-.18*depth+.4*(a.r-.41)+.163*roll)+.23*pressure,0.,1.);
 float tideLight=smoothstep(.23,.774,.76*a.r+.24*b.r+.183*chop);
 vec3 trench=mix(vec3(.011,.071,.156),vec3(.014,.272,.339),tideLight);
 vec3 jade=mix(vec3(.027,.339,.355),vec3(.392,.797,.67),tideLight);
 vec3 dye=mix(trench,jade,shoal);
 c=mix(c,dye*(.702+.298*lit),.714-.19*below);
 float comb=slip+.23*line+.32*chop;
 float fringe=smoothstep(.458,.925,comb)*(.35+.65*wash);
 c*=1.-.159*smoothstep(.38,.988,roll);
 c+=vec3(.229,.343,.249)*fringe;
`;

// Warm strokes are stretched along the eye-to-lamp path. At grazing
// angles the fine glints fall away before they can alias to dots.
const leaf=`
 float scaleFlow=1.-smoothstep(.039,.18,fwidth(q.y)+fwidth(q.x));
 float glaze=band(across+.49*(a.r-.5)+.07*slip,1.14+.104*abs(along))*
  smoothstep(.29,1.33,along)*(1.-smoothstep(2.72,8.86,along));
 float facet=smoothstep(.452,.707,.53*b.r+.47*a.g+.146*line);
 float reflectionGold=smoothstep(.066,.317,reflected.r-reflected.b)*bounce.a;
 c=mix(c,vec3(.826,.516,.214),glaze*(.14+.11*beacon));
 gold*=.668+.156*scaleFlow;
 gold+=(glaze*(.322+.334*beacon)+reflectionGold*.319)*facet*(.42+.58*scaleFlow);
`;

// The V2 wash already covers the pier and temporary deck edges. Let a
// second thinner lip draw the contour of the shore outside that wash.
const foam=`
 float riverEdge=shoreDist+.108*(wash-.52)+.027*line+.038*roll;
 float filament=band(riverEdge-.205,.033+.034*(1.-scaleFlow));
 float lacework=filament*smoothstep(.277,.617,b.g+.108*line);
 float spray=band(basin-.309-.064*roll,.224)*(.39+.56*tumble);
 float bow=band(pier-.137-.038*line,.085)*(.38+.49*wash);
 float spume=max(max(lacework*.564,bow),spray);
 milk=clamp(milk+spume*(1.-milk)+.186*fringe+.139*foam,0.,1.);
 lace=mix(lace,vec3(.913,.988,.897),.41*spume+.17*pressure);
`;

// Fade over a band wider than the far stair. The last fragments are
// completely transparent before the distant plane is culled.
const distance=`
 float inlet=farBank+.246*sin(.712*bank+.019*t)+.121*sin(1.73*bank-.037*t)+.33*(a.r-.5);
 float mist=smoothstep(4.79,8.66,inlet);
 c=mix(c,horizon*.81+vec3(.037,.046,.041)*(wash-.5),mist);
 gl_FragColor=vec4(c,(1.-sub*.524*(1.-.7*milk))*(1.-smoothstep(5.73,9.36,inlet)));
`;

// Widen the foot of each parabolic sheet without moving its copper lip.
// Flow already carries the measured free-fall time of this particular drop.
const plume=`
 float fan=smoothstep(.16,1.,flow.y);
 world.x+=(flow.x-.5)*fan*(.123+.02*sway);
 world.z+=fan*(.023+.031*sin(flow.x*3.141592));
`;
const cascade=`
 float rib=path.x*6.12+.111*path.w+.171*(a.r-.5)+.104*(b.r-.5);
 float waterWidth=fwidth(rib);
 float fiber=(1.-smoothstep(.03,.121+.47*waterWidth,abs(fract(rib+.5)-.5)))*
  (1.-smoothstep(.086,.372,waterWidth));
 float surge=smoothstep(.36,.81,.48+.229*sin(uv.y*19.+path.w+vein*.56)+.387*(a.r-.5));
 float silk=.22+.38*brush+.16*surge;
 c=mix(c,vec3(.268,.732,.739),silk*(1.-lace));
 c=mix(c,vec3(.933,.997,.931),fiber*(.31+.463*surge)+.146*lace);
 c+=vec3(.116,.076,.029)*surge*sun;
`;

// Each anchor is checked once. If an upstream shader changes shape, keep
// the unmodified materials rather than compiling a half-applied variant.
function insert(source,changes){
 for(const [key,value] of changes){
  const at=source.indexOf(key);
  if(at<0||at!==source.lastIndexOf(key))return '';
  source=source.slice(0,at)+value+source.slice(at+key.length);
 }
 return source;
}
const surfaceSource=(shader,glaze='',paintMap='')=>insert(shader,[
 ['uniform float waterTime,',paintMap+'uniform vec2 riverClock;\nuniform float waterTime,'],
 ['if(farBank>7.72)discard;','if(farBank>10.1)discard;'],
 ['float t=waterTime;','float t=waterTime;'+stream],
 ['grain,q*vec2(.116,.175)','grain,drift*vec2(.116,.175)'],
 ['grain,q*vec2(.281,.705)','grain,drift*vec2(.281,.705)'],
 ['float edges=texture2D(shore,q/vec2(16.,12.)+.5).r;','float edges=banks.r;'],
 ['vec4 bounce=','d+=vec2(.0061*roll,.0053*slip);\n vec4 bounce='],
 ['vec3 reflected=',pigment+glaze+' vec3 reflected='],
 ['c+=vec3(1.,.566,.113)*gold;',leaf+(glaze?' gold*=.27;':'')+' c+=vec3(1.,.654,.229)*gold;'],
 ['c=mix(c,lace,milk);',foam+' c=mix(c,lace,milk);'],
 ['c=mix(c,horizon*.81,smoothstep(5.64,7.64,farBank)*.96);\n gl_FragColor=vec4(c,(1.-sub*.524*(1.-.7*milk))*(1.-smoothstep(6.98,7.72,farBank)));',glaze?'gl_FragColor=vec4(c,1.-sub*.524*(1.-.7*milk));':distance]
]);

const owners=new WeakMap();
const plain={active:false,tick(){},dispose(){}};
export function flood(art,{court,units}={}){
 const water=art?.water?.material,falls=court?.falls?.falls?.material;
 if(!water?.isShaderMaterial||!falls?.isShaderMaterial)return plain;
 if(owners.has(water))return owners.get(water);
 const shore=water.uniforms.shore,original=shore?.value;
 if(!original?.isDataTexture||original.format!==T.RedFormat||
  original.image.width!==192||original.image.height!==144||!art.hidden)return plain;
 const surface=water.fragmentShader,vertex=falls.vertexShader,fragment=falls.fragmentShader;
 const river=surfaceSource(surface,art.illumination?.river,art.illumination?.paintMap);
 const curtain=insert(vertex,[['gl_Position=projectionMatrix',plume+' gl_Position=projectionMatrix']]);
 const foamfall=insert(fragment,[
  ['c+=energy*.42',cascade+' c+=energy*.42'],
  ['(.703+.259*lace)','(.748+.228*lace)']
 ]);
 if(!river||!curtain||!foamfall)return plain;
 const map=currents(original),clock=new T.Vector2(1,0);
 const wakes=footfalls(art,units,water.uniforms);
 shore.value=map;
 water.uniforms.riverClock={value:clock};
 water.fragmentShader=river;
 falls.vertexShader=curtain;falls.fragmentShader=foamfall;
 water.needsUpdate=falls.needsUpdate=true;
 function tick(time,view,reduce,s,clip){
  const t=(reduce?2.45:time)*1.514;
  clock.set(Math.cos(t),Math.sin(t));
  wakes.tick(s,clip,reduce);
 }
 function dispose(){
  if(!owners.delete(water))return;
  water.removeEventListener('dispose',dispose);
  wakes.dispose();map.dispose();shore.value=original;
  delete water.uniforms.riverClock;
  water.fragmentShader=surface;
  falls.vertexShader=vertex;falls.fragmentShader=fragment;
  water.needsUpdate=falls.needsUpdate=true;
 }
 const layer={active:true,tick,dispose,wakes:wakes.mesh};
 owners.set(water,layer);
 water.addEventListener('dispose',dispose);
 return layer;
}
