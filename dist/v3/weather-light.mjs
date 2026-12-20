import {smooth} from '../shrine/forge.mjs';

// The weather belongs to the painted materials, in front of their
// existing light and behind the highlights from attacks, torches and
// the tactical inlay. Keep relief alpha and the focus pass intact.
const stone=`
 {
  float wetSky=season.x;
  float blizzard=season.y;
  float summer=season.z;
  float thunder=season.w;
  float terrace=up*float(mode<.5||abs(mode-7.)<.25);
  float lacquer=terrace*smoothstep(.15,.64,.172+edge+.47*tooth+.29*broad);
  float broken=smoothstep(.29,.77,up-.176*tooth+.084*fleck);
  // The face plates and the skin sculpt already carry painted shadow.
  // Reflect a little sky on the cheeks without lifting the dark eyes.
  bool portrait=abs(mode-5.)<.1||abs(mode-9.)<.1||abs(mode-10.)<.1;
  float glaze=portrait?.08+.32*sat(dot(c,vec3(.30,.59,.11))):1.;
  // Sheltered indigo shadows, a fine silver glaze on the flagstones.
  c*=1.-wetSky*terrace*(.152+.063*thunder);
  c+=wetSky*vec3(.118,.17,.247)*lacquer*(.514+.966*fres);
  c+=glaze*wetSky*vec3(.016,.039,.067)*broken*(.19+sunValue);
  // Melted hollows and white high edges share the stone's grain.
  float rime=terrace*smoothstep(-.19,.47,.136+tooth+.48*edge+.27*fleck);
  c=mix(c,vec3(.654,.829,.951)*(.672+.32*key),rime*blizzard*.513);
  c+=glaze*blizzard*vec3(.037,.066,.094)*broken;
  c+=glaze*summer*vec3(.154,.071,.009)*(.39*broken+.815*key);
  c+=glaze*sheetLight*vec3(.104,.136,.181)*(.236+.611*up+.312*side);
 }
`;

const declarations='uniform vec4 season;\nuniform float sheetLight;\n';
const water=`
 {
  gl_FragColor.rgb*=1.+season.x*vec3(-.131,-.036,.064)
   +season.w*vec3(-.088,-.086,-.043)+season.z*vec3(.133,.026,-.111);
  gl_FragColor.rgb+=vec3(.071,.098,.116)*season.y+vec3(.067,.093,.132)*sheetLight;
 }
`;

// Angular coordinates keep the lightning behind the far shore as the
// player orbits. Each court supplies its own projection and paper grain.
const vaults=[
 ['The far river','vec2((p.x-.47)*.625-.192,h)','cloud.r'],
 ['Beyond the spillway','vec2(hill.x*4.,hill.y*.124)','skiff.r'],
 ['Feast of Rain','vec2(theta*.392,world.y*.096)','a.r']
];
function sky(point,paper){
 return `
 {
  vec2 arc=${point};
  float fibre=${paper};
  float pigment=.56*dot(gl_FragColor.rgb,vec3(.31,.53,.16))+.49*fibre;
  vec3 temp=gl_FragColor.rgb;
  vec3 rainWash=vec3(.043,.164,.271)+vec3(.317,.392,.492)*pigment;
  vec3 stormWash=vec3(.048,.068,.168)+vec3(.224,.246,.387)*pigment;
  temp=mix(temp,mix(rainWash,stormWash,season.w),season.x*(.66+.142*season.w));
  temp=mix(temp,vec3(.253,.517,.729)+.517*pigment,.63*season.y);
  temp+=season.z*vec3(.212,.087,-.044)*(.576+.524*pigment);
  if(sheetLight>.001){
   float hBolt=arc.y;
   float xBolt=fract(arc.x+.283)-.5;
   // A narrow split in a cloud, two broken icicle strokes, and light
   // diffused through their edges. No white screen flash.
   float scar=xBolt+.227*hBolt+.022*abs(fract(hBolt*7.)-.5)
    +.038*abs(fract(.24+hBolt*3.1)-.5)+.013*abs(fract(hBolt*19.)-.5);
   float path=min(abs(scar),abs(scar-.42*max(0.,.464-hBolt))+.00067);
   float feather=.0029+.00083*fibre;
   float branch=1.-smoothstep(.0,feather,path);
   float flare=1./(1.+219.*abs(scar));
   float cloudLight=1./(1.+19.*abs(xBolt+.167));
   float burn=smoothstep(.019,.18,hBolt+.129*(fibre-.5));
   temp+=vec3(.581,.769,.998)*sheetLight*burn*(.684*branch+.476*flare+.487*cloudLight);
  }
  gl_FragColor.rgb=temp;
 }
`;
}
function attach(mat,uniforms,body,place){
 if(!mat?.fragmentShader)return;
 const code=place?mat.fragmentShader.replace(place,body+'\n'+place):mat.fragmentShader.replace(/}\s*$/,body+'\n}');
 if(code===mat.fragmentShader)return;
 mat.uniforms={...mat.uniforms,...uniforms};
 mat.fragmentShader=declarations+code;
 mat.needsUpdate=true;
}

export function weatherLight(art,season){
 const sheetLight={value:0},uniforms={season,sheetLight};
 // Coats and portraits copy the painter before the first weather frame.
 // Bind each distinct copy once, including hidden members of the cast.
 // Later copies inherit the patched source and the same uniform objects.
 const paints=new Set([art.paint]);
 const collect=node=>{
  const mat=node.material;
  if(Array.isArray(mat))for(const m of mat)paints.add(m);
  else if(mat)paints.add(mat);
 };
 art.actors?.traverse(collect);
 art.solids?.traverse(collect);
 for(const mat of paints)attach(mat,uniforms,stone,'c-=max(c-.73,0.)*.539*relief;');
 attach(art.water?.material,uniforms,water);
 for(const [name,point,paper] of vaults){
  const mat=art.hidden.getObjectByName(name)?.material;
  if(mat)attach(mat,uniforms,sky(point,paper));
 }
 return (t,reduce)=>{
  const {x:rain,y:snow,z:heat,w:storm}=season.value;
  // A single, slow pulse, no closer than nine seconds to its neighbour.
  const second=t%21.5,age=second<10.5?second-2.27:second-14.72;
  sheetLight.value=storm&&!reduce?smooth(-.157,.045,age)*(1.-smooth(.061,.586,age)):0;
  // Each land action has already supplied today's local dusk and haze.
  // Never take light away from the spells' own night scenes.
  const {veil,night}=art.u;
  veil.value+=.038*rain+.042*storm+.058*snow+.026*heat;
  night.value+=(1.-night.value)*(.242*rain+.205*storm+.09*snow);
 };
}
