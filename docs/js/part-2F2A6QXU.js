import{rng,smooth}from"./part-NJEMUQSR.js";import{In,Ms,Un,Yn,p,wn}from"./part-F33OJNUO.js";import{weather}from"./part-LJWDT3ZO.js";import"./part-LLZBV6DD.js";var stone=`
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
`;var declarations="uniform vec4 season;\nuniform float sheetLight;\n";var water=`
 {
  gl_FragColor.rgb*=1.+season.x*vec3(-.131,-.036,.064)
   +season.w*vec3(-.088,-.086,-.043)+season.z*vec3(.133,.026,-.111);
  gl_FragColor.rgb+=vec3(.071,.098,.116)*season.y+vec3(.067,.093,.132)*sheetLight;
 }
`;var vaults=[["The far river","vec2((p.x-.47)*.625-.192,h)","cloud.r"],["Beyond the spillway","vec2(hill.x*4.,hill.y*.124)","skiff.r"],["Feast of Rain","vec2(theta*.392,world.y*.096)","a.r"]];function sky(point,paper){return`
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
`}function attach(mat,uniforms,body,place){if(!mat?.fragmentShader)return;const code=place?mat.fragmentShader.replace(place,body+"\n"+place):mat.fragmentShader.replace(/}\s*$/,body+"\n}");if(code===mat.fragmentShader)return;mat.uniforms={...mat.uniforms,...uniforms};mat.fragmentShader=declarations+code;mat.needsUpdate=true}function weatherLight(art,season){const sheetLight={value:0},uniforms={season,sheetLight};const paints=new Set([art.paint]);const collect=node=>{const mat=node.material;if(Array.isArray(mat))for(const m of mat)paints.add(m);else if(mat)paints.add(mat)};art.actors?.traverse(collect);art.solids?.traverse(collect);for(const mat of paints)attach(mat,uniforms,stone,"c-=max(c-.73,0.)*.539*relief;");attach(art.water?.material,uniforms,water);for(const[name,point,paper]of vaults){const mat=art.hidden.getObjectByName(name)?.material;if(mat)attach(mat,uniforms,sky(point,paper))}return(t,reduce)=>{const{x:rain,y:snow,z:heat,w:storm}=season.value;const second=t%21.5,age=second<10.5?second-2.27:second-14.72;sheetLight.value=storm&&!reduce?smooth(-.157,.045,age)*(1-smooth(.061,.586,age)):0;const{veil,night}=art.u;veil.value+=.038*rain+.042*storm+.058*snow+.026*heat;night.value+=(1-night.value)*(.242*rain+.205*storm+.09*snow)}}var vertexShader=`
 attribute vec4 flight;
 uniform float clock,water,opacity;
 uniform vec4 season;
 varying vec2 pane;
 varying vec3 pigment;
 varying float alpha,brush;
 void main(){
  float phase=flight.x,height=flight.y,speed=flight.z,size=flight.w;
  float t=clock*speed+phase;
  float wind=sin(clock*.79+phase*6.28);
  vec3 q=position;
  q.y=max(q.y,water)+.033;
  pane=uv;
  vec2 sketch=vec2(0.);
  if(season.x>0.){
   float storm=season.w;
   float life=fract(t*(1.+.38*storm));
   float fall=1.-life/.812;
   float slant=.192+.387*storm+.073*wind;
   pigment=mix(vec3(.48,.79,1.),vec3(.97,.98,.98),.16+phase*.78);
   if(fall>0.){
    q+=vec3(slant,1.,.092)*fall*height;
    // Keep fine strokes legible end-on as the camera turns.
    float lengthY=(.162+.09*storm)*size;
    vec3 travel=mat3(viewMatrix)*vec3(slant,1.,.092);
    sketch=uv.y*lengthY*travel.xy+vec2(.016*size*uv.x,0.);
    alpha=(.33+size*.17)*smoothstep(0.,.04,fall)*(1.-smoothstep(.76,1.,fall));
    brush=0.;
   }else{
    float ring=-fall*4.319;
    float radius=(.041+.168*ring)*size;
    q.xz+=uv*radius;
    alpha=(1.-ring)*(.47+.25*storm);
    brush=1.;
   }
  }else if(season.y>0.){
   float life=fract(t*.151);
   float swing=phase*31.416+clock*1.67;
   q+=vec3((1.-life)*1.69+.294*wind,(1.-life)*height,.28*sin(swing*.72));
   float angle=swing*.641;
   sketch=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*uv*(.052*size);
   pigment=mix(vec3(.72,.91,1.),vec3(1.,.98,.86),phase);
   alpha=smoothstep(.0,.13,life)*(1.-smoothstep(.88,1.,life))*.89;
   brush=2.;
  }else{
   // A narrow curl of sunlit dust rising in warm air, then small leaves
   // of gold caught by a horizontal draught.
   float life=fract(t*.213);
   q+=vec3(life*1.94+.214*wind,height*life*.707,.249*sin(phase*37.+clock));
   float fan=step(.73,phase);
   sketch=(uv*mix(vec2(.027,.071),vec2(.099,.387),fan)
    +vec2(uv.y*(.013+.091*fan),0.))*size;
   pigment=mix(vec3(1.,.548,.119),vec3(1.,.916,.508),phase);
   alpha=smoothstep(.0,.19,life)*(1.-smoothstep(.612,1.,life))*(.869-.711*fan);
   brush=3.+fan;
  }
  vec4 point=modelViewMatrix*vec4(q,1.);
  point.xy+=sketch;
  // Ease the most distracting foreground marks off the focal plane.
  alpha*=opacity*(.76+.24*smoothstep(.3,2.4,length(point.xy)));
  gl_Position=projectionMatrix*point;
 }`;var fragmentShader=`
 varying vec2 pane;
 varying vec3 pigment;
 varying float alpha,brush;
 void main(){
  vec2 p=abs(pane);
  float mask;
  if(brush<.5){
   mask=(1.-p.x*.77)*(1.-smoothstep(.43,1.,p.y+.218*p.x));
  }else if(brush<1.5){
   float d=length(p);
   float edge=min(.217,.068+.55*fwidth(d));
   mask=1.-smoothstep(.038,edge,abs(d-.74));
   mask*=.61+.39*p.y;
  }else if(brush<2.5){
   float star=min(p.x,p.y);
   mask=1.-smoothstep(.23,.89,length(p)+1.762*star);
  }else if(brush<3.5){
   mask=1.-smoothstep(.219,1.,p.x+p.y*.89);
  }else{
   float curl=pane.x+.45*sin(4.3*pane.y);
   mask=(1.-smoothstep(.0,.498,abs(curl)))*(1.-p.y);
  }
  gl_FragColor=vec4(pigment,alpha*mask);
 }`;var density={rain:721,storm:1103,snow:433,heat:217};function air(art,board,season){const tiles=board.cells;const minX=Math.min(...tiles.map(p2=>p2.x)),maxX=Math.max(...tiles.map(p2=>p2.x));const minZ=Math.min(...tiles.map(p2=>p2.z)),maxZ=Math.max(...tiles.map(p2=>p2.z));const r=rng(4951+tiles.length*131);const positions=[],uv=[],flight=[],indices=[];for(let i=0;i<density.storm;i++){const tile=r.pick(tiles);let x=tile.x+r(-.31,.31),z=tile.z+r(-.31,.31),y=board.bridges?.includes(tile.id)?-1:tile.y;if(i%4===0){x=r(minX-2,maxX+2);z=r(minZ-2,maxZ+2);y=-1;if(i%8===0)x=r()<.5?minX-r(.7,2.9):maxX+r(.7,2.9);else z=r()<.5?minZ-r(.7,2.9):maxZ+r(.7,2.9)}const motion=[r(),r(3.79,7.44),r(.896,1.31),r(.693,1.398)];for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){positions.push(x,y,z);uv.push(u,v);flight.push(...motion)}const a=i*4;indices.push(a,a+1,a+2,a,a+2,a+3)}const geometry=new In;geometry.setIndex(indices);for(const[name,data,size]of[["position",positions,3],["uv",uv,2],["flight",flight,4]])geometry.setAttribute(name,new wn(data,size));const uniforms={clock:{value:0},water:art.u.sea,opacity:{value:0},season};const material=new Yn({vertexShader,fragmentShader,uniforms,side:p,transparent:true,depthWrite:false,forceSinglePass:true});const mesh=new Un(geometry,material);mesh.name="Weather \xB7 changing skies";mesh.renderOrder=5;mesh.frustumCulled=false;mesh.visible=false;art.hidden.add(mesh);return mesh}function legacyAir(art,board){const hidden=art.hidden;const fixed=["Weather \xB7 rain","Weather \xB7 snow","Weather \xB7 drips","Feast rain"].map(name=>hidden.getObjectByName(name)).filter(Boolean);const wind=hidden.getObjectByName("Wind \xB7 "+board.id);let range;if(wind?.material?.defines?.RAIN||wind?.material?.defines?.FLAKE){const g=wind.geometry,v=g.attributes.course;let start=0;while(start<v.count&&v.getW(start)>0)start++;if(start<v.count){const{start:original,count}=g.drawRange;range=replace=>replace?g.setDrawRange(start,v.count-start):g.setDrawRange(original,count)}else fixed.push(wind)}return(replace,still)=>{for(const cloud of fixed)cloud.visible=!replace&&(!still||cloud.name==="Feast rain");range?.(replace)}}function makeAtmosphere(art,board){let layer,lighting,legacy;const season={value:new Ms(0,0,0,0)};return(state,time,view,reduce,clip,film=false)=>{const mode=film?"":weather(state,board);if(!mode&&!layer)return;if(!layer){legacy=legacyAir(art,board);layer=air(art,board,season);lighting=weatherLight(art,season)}legacy(!!mode,reduce);const storm=mode==="storm",procession=clip?.event?.kind==="summon"||clip?.event?.kind==="oath";season.value.set(Number(storm||mode==="rain"),Number(mode==="snow"),Number(mode==="heat"),Number(storm));lighting(time,reduce||procession||view.span<3.6);const count=density[mode]||0;layer.visible=!!count&&!reduce;if(!layer.visible)return;const scale=smooth(2.4,11.3,view.span);const{clock,opacity}=layer.material.uniforms;clock.value=time;opacity.value=(.175+.825*scale)*(procession?.23:clip?.76:1);const compact=(art.u.detailTier?.value??1)<.58;layer.geometry.setDrawRange(0,6*Math.round(count*(compact?.63:1)))}}export{makeAtmosphere};
