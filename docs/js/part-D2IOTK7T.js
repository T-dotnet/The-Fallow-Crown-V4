import{Ai,In,Un,Yn,dn,p}from"./part-F33OJNUO.js";import"./part-LLZBV6DD.js";var paint=`
 varying vec2 v;
 uniform float clock,resolution;
 const vec3 ink=vec3(.013,.048,.064);
 const vec3 gold=vec3(1.,.639,.142);
 const vec3 leaf=vec3(1.,.93,.634);
 const vec3 wine=vec3(.212,.016,.031);
 const vec3 red=vec3(1.,.105,.056);
 const vec3 coral=vec3(1.,.396,.156);
 vec4 layer=vec4(0.);
 void lay(vec3 c,float opacity){
  layer=mix(layer,vec4(c,1.),clamp(opacity,0.,1.));
 }
 float line(float d,float r,float pixel){
  float aa=max(.003,.58*pixel);
  return (1.-smoothstep(max(0.,r-aa),r+aa,abs(d)))*min(1.,r/aa);
 }
 float fill(float d,float pixel){
  float aa=max(.003,.54*pixel);
  return 1.-smoothstep(-aa,aa,d);
 }`;var tileVertex=`
 attribute vec4 marks,frontier;
 attribute vec3 tone;
 varying vec4 tag,sides;
 varying vec3 pigment;
 varying vec2 v;
 void main(){
  v=uv;tag=marks;sides=frontier;pigment=tone;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;var tileFragment=paint+`
 varying vec4 tag,sides;
 varying vec3 pigment;
 bool bit(float n,float unit){return mod(floor(n/unit+.001),2.)>.5;}
 void main(){
  vec2 q=abs(v);
  float hi=max(q.x,q.y),lo=min(q.x,q.y);
  float edge=max(hi,(q.x+q.y+.16)*.5);
  float pixel=clamp(fwidth(edge),.003,.205);
  float foot=clamp(max(fwidth(v.x),fwidth(v.y)),.004,.238);
  float tiny=smoothstep(.065,.16,foot*resolution);
  float radius=length(v);
  float ringPx=clamp(fwidth(radius),.005,.215);
  float pulse=.5+.5*sin(clock*2.24);
  bool self=bit(tag.x,1.),focus=bit(tag.x,2.),shrine=bit(tag.x,4.);
  bool threat=bit(tag.y,1.),legal=bit(tag.y,2.),enemy=bit(tag.y,4.);
  bool impact=bit(tag.y,8.),harm=bit(tag.y,16.),repair=bit(tag.y,32.);
  bool path=tag.w>.5,splash=bit(tag.y,64.);
  float rail=edge-.939;
  float field=fill(rail,pixel);
  vec3 tone=harm?red:pigment;
  if(legal||impact){
   // The bright edge ends at a cliff or an unavailable tile. Interior
   // seams are still continuous, even at a phone's overview scale.
   float left=v.x<0.?sides.x:sides.y;
   float front=v.y<0.?sides.z:sides.w;
   float border=mix(front,left,smoothstep(-.084,.084,q.x-q.y));
   float ends=smoothstep(.515,.774,lo);
   float width=.012+.014*border+(.193+.151*border+.045*tiny)*pixel*resolution;
   float dim=impact?1.:.744+.222*border+.034*tiny;
   float wash=impact?.36+.093*pulse:.176+.114*tiny;
   lay(mix(ink,tone,.538),field*(wash+.083*edge*edge));
   if(splash){
    float bevel=smoothstep(.504,.889,edge);
    lay(mix(tone,leaf,.155*bevel),field*(.207+.227*bevel+.06*pulse));
   }
   float r=rail+.015*border;
   float gap=repair?smoothstep(.127,.248,abs(fract(lo*3.+.25)-.5)):1.;
   lay(ink,gap*dim*line(r,width+.018+.221*pixel,pixel));
   lay(mix(tone,leaf,.347*ends+.118*border),gap*dim*line(r,width,pixel));
   if(impact){
    lay(leaf,(.66+.18*pulse)*border*line(r+.092,.014+.207*pixel,pixel));
   }
  }else if(!enemy){
   lay(ink,.275*line(rail,.011+.092*pixel,pixel));
  }
  // Narrow inward-facing vermilion pennants are distinct from the
  // attack halo. A second attack deepens the hatching, never the icon.
  if(threat||harm){
   float danger=(tag.z>1.5||harm)?1.:.56;
   float band=legal||impact?.74:.846;
   float hook=edge-band;
   float ends=smoothstep(.299,.506,lo);
   float w=.035+.244*pixel;
   float stripe=abs(fract((v.x-v.y)*1.78)-.5);
   float hatch=1.-smoothstep(.021,.132+.45*foot,stripe);
   float veil=legal||impact?1.-smoothstep(.761,.901,edge):field;
   lay(wine,veil*(.128+.092*danger+.163*hatch*danger)*(splash?.44:1.));
   lay(wine,ends*line(hook,w+.048,pixel));
   lay(mix(red,coral,.23),ends*line(hook,w,pixel));
   float pen=max(q.y-band-.014,band-.267-.048*tiny+1.8*abs(q.x-.396)-q.y);
   lay(wine,fill(pen-.044,foot));
   lay(mix(red,coral,smoothstep(.57,.873,q.y)),fill(pen,foot));
  }
  // Gold fittings at the rune and beacon survive a movement wash.
  if(shrine&&!self){
   float fret=max(edge-.869,.646-lo);
   lay(ink,fill(fret-.018,foot));
   lay(gold,fill(fret+.018,foot));
   lay(leaf,line(edge-.79,.018+.126*pixel,pixel)*smoothstep(.614,.713,lo));
  }
  // The fighter stands in an unbroken band. Hostile locks are cut
  // into four tapered arcs, so colour is never the only distinction.
  if(self||enemy){
   float band=radius-(enemy?.734+.014*pulse:.613);
   float w=.044+.212*ringPx*resolution;
   float split=enemy?smoothstep(.027,.167,lo):1.;
   lay(ink,split*line(band,w+.03+.237*ringPx,ringPx));
   lay(enemy?red:gold,split*line(band,w,ringPx));
   lay(enemy?coral:leaf,split*line(band+.023,.015+.123*ringPx,ringPx));
   if(enemy){
    float barb=max(.491+1.97*lo-hi,hi-.855);
    lay(wine,fill(barb-.068,foot));
    lay(leaf,fill(barb-.022,foot));
    lay(red,fill(barb+.024,foot));
   }
  }
  if(focus){
   float width=.037+.214*pixel;
   vec3 bright=legal||enemy?leaf:vec3(.54,.631,.662);
   lay(ink,line(rail+.036,width+.034,pixel));
   lay(bright,line(rail+.036,width,pixel));
   if(legal||enemy){
    float band=radius-(path?.665:.591);
    float cut=smoothstep(.038,.185,abs(q.x-q.y));
    lay(ink,cut*line(band,.059+.214*ringPx,ringPx));
    lay(mix(gold,leaf,.48+.313*pulse),cut*line(band,.03+.162*ringPx,ringPx));
    float jewel=abs(hi-.719)+1.37*lo;
    lay(ink,fill(jewel-.176,foot));
    lay(leaf,fill(jewel-.128,foot));
    lay(gold,fill(jewel-.073,foot));
   }
  }
  gl_FragColor=layer;
 }`;var routeVertex=`
 attribute vec4 course;
 attribute float lip;
 varying vec4 dirs;
 varying vec2 v;
 void main(){
  v=uv;dirs=course;
  // At a drop the far side of the curb can hide the short vertical
  // stroke. Move its depth up to the lip, keeping the projection fixed.
  vec4 p=modelViewMatrix*vec4(position,1.);
  p.z+=min(1.2,lip/max(.28,abs(viewMatrix[1][2])));
  gl_Position=projectionMatrix*p;
 }`;var routeFragment=paint+`
 varying vec4 dirs;
 void main(){
  vec2 a=dirs.xy,b=dirs.zw;
  bool start=dot(a,a)<.5,stop=dot(b,b)<.5;
  vec2 along=stop?a:b;
  float x=dot(v,along),y=abs(dot(v,vec2(-along.y,along.x)));
  float d=y;
  if(start)d=max(d,.371-x);
  else if(stop)d=max(d,x-.131);
  else if(dot(a,b)<.5){
   // A small radius makes one continuous brass fillet at a turn.
   vec2 t=vec2(dot(v,a),dot(v,b));
   vec2 r=t+vec2(.349,-.349);
   d=r.x<0.?abs(t.y):r.y>0.?abs(t.x):abs(length(r)-.349);
  }
  float aa=clamp(fwidth(d),.006,.235);
  float w=clamp(.039+.298*aa*resolution,.043,.144);
  lay(ink,line(d,w+.051+.258*aa,aa));
  lay(gold,line(d,w+.012,aa));
  lay(leaf,line(d,w*.672,aa));
  if(stop){
   float head=max(x+1.65*y-.421,.083-.665*y-x);
   float px=clamp(fwidth(head),.006,.242);
   lay(ink,fill(head-.098,px));
   lay(gold,fill(head-.03,px));
   lay(leaf,fill(head+.039,px));
  }
  gl_FragColor=layer;
 }`;var bearings=[[-1,0],[1,0],[0,-1],[0,1]];function direction(dx,dz){return dx?+(dx>0):2+ +(dz>0)}function flight(b,a,next,{lantern,varda}){if(!next||!a.links.includes(next.id))return;const h=next.y-a.y;if(h<.22)return;const stair=b.stair?.(a.id,next.id);if(lantern){if(b.ferries)return{n:h>.55?5:3,start:.14,end:.484};if(stair){if(b.ramps.some(([low,high])=>low===a.id&&high===next.id))return{start:.074,end:.48,ramp:true};return{n:Math.ceil(h/.183),start:.112,end:.48}}if(a.kind==="water")return{n:3,start:.239,end:.48}}else if(varda){if(stair)return{n:Math.ceil(h/.163),start:.014,end:.48};if(a.kind==="water")return{n:3,start:.22,end:.48}}else if(b.boss){if(b.winter&&h>.27&&next.kind!=="water")return{n:h>.5?4:3,start:.145,end:.48};if(!b.winter&&a.level)return{n:3,start:.142,end:.476}}else if(stair){const n=Math.max(3,Math.round(h/(b.winter?.148:.121)));return{n,start:Math.max(.018,.474-(n-1)*.522/n),end:.48}}}function landing(b,a,region){const sides=bearings.map(([dx,dz])=>a.edges.map(b.cell).find(t=>t.x===a.x+dx&&t.z===a.z+dz));const lifts=sides.map(t=>flight(b,a,t,region));const base=lifts.map(t=>t?.start??.5);const faces=[],tops=lifts.map((t,i)=>t?sides[i].y:a.y);const face=(x0,x1,z0,z1,y0,y1)=>faces.push([[x0,y0,z0],[x0,y1,z1],[x1,y1,z1],[x1,y0,z0]]);if(!b.id&&a.kind==="bridge"){tops[2]+=.232;tops[3]-=.232;face(-.5,.5,-.5,.5,tops[2],tops[3])}else if(!b.id&&["stair","ramp"].includes(a.kind)){const rise=(a.kind==="stair"?.31:.235)*.202;tops[2]+=2*rise;tops[3]-=2*rise;for(let i=0;i<5;i++){const z=-.5+i*.2,y=a.y+(2-i)*rise;face(-.5,.5,z,z+.2,y,y);if(i<4)face(-.5,.5,z+.2,z+.2,y,y-rise)}}else{face(-base[0],base[1],-base[2],base[3],a.y,a.y);for(const[i,t]of lifts.entries()){let point=function(d,y,j){const across=(j?1:-1)*(base[k+j]+(.5-base[k+j])*(d-start)/(.5-start));return i<2?[sign*d,y,across]:[across,y,sign*d]},strip=function(left,right,h0,h1){faces.push([point(left,h0,0),point(left,h0,1),point(right,h1,1),point(right,h1,0)])};if(!t)continue;const{start,end,n}=t,top=tops[i];const sign=i%2?1:-1,k=i<2?2:0;if(t.ramp)strip(start,end,a.y,top);else for(let j=0;j<n;j++){const d=start+(end-start)*j/(n-1);const y=a.y+(top-a.y)*j/n,next=a.y+(top-a.y)*(j+1)/n;strip(d,d,y,next);if(j<n-1)strip(d,start+(end-start)*(j+1)/(n-1),next,next)}strip(end,.5,top,top)}}return{a,faces,tops,sides:sides.map(t=>t?.id)}}function paving(board,region){return new Map(board.cells.map(a=>[a.id,landing(board,a,region)]))}var jade=[.132,.975,.822];var hot=[1,.272,.096];var amber=[1,.704,.165];var ice=[.285,.72,1];var storm=[.64,.572,1];var silk=[.388,.964,.826];var stone=[.74,.658,.492];var colours={move:jade,jump:jade,frost:ice,storm,tempest:storm,hour:storm,veyrahour:storm,rally:silk,oath:silk,mend:silk,dressing:silk,tonic:silk,balm:silk,salt:silk,writ:silk,deluge:silk,sanctuary:silk,select:silk,bastion:silk,harbour:silk,guard:amber,channel:amber,beacon:amber,repair:amber,lantern:amber,use:amber,ring:amber,relay:amber};var corners=[0,1,2,0,2,3];var lift=.049;function batch(art,capacity,route,resolution){const geometry=new In;function attr(name,size){const a=new dn(new Float32Array(capacity*size),size).setUsage(Ai);geometry.setAttribute(name,a);return a}const position=attr("position",3),uv=attr("uv",2),flags=attr(route?"course":"marks",4);const tone=!route&&attr("tone",3),edge=!route&&attr("frontier",4),lip=route&&attr("lip",1);const material=new Yn({uniforms:{clock:art.u.clockTime,resolution},transparent:true,side:p,depthWrite:false,premultipliedAlpha:true,forceSinglePass:true,vertexShader:route?routeVertex:tileVertex,fragmentShader:route?routeFragment:tileFragment});const mesh=new Un(geometry,material);mesh.name=route?"Campaign \xB7 gilded route":"Campaign \xB7 enamel range";mesh.renderOrder=route?11:10;mesh.frustumCulled=false;mesh.visible=false;geometry.setDrawRange(0,0);art.hidden.add(mesh);let count=0;function add(tile,sea,marks,pigment,sides,submerged=false,arrival=0,departure=0){const{a,faces}=tile;function paint2(face){for(const j of corners){const[x,h,z]=face[j],y=submerged?sea:Math.max(h,sea);position.setXYZ(count,a.x+x,y+lift,a.z+z);uv.setXY(count,x*2,z*2);flags.setXYZW(count,...marks);if(route){const from=-(x*marks[0]+z*marks[1])*2,to=(x*marks[2]+z*marks[3])*2;lip.setX(count,Math.max(0,arrival*from,Math.max(0,departure)*to))}else{tone.setXYZ(count,...pigment);edge.setXYZW(count,...sides)}count++}}for(const face of faces)paint2(face);if(departure){const[,,dx,dz]=marks,h=Math.max(sea,tile.tops[direction(dx,dz)]);const wall=departure>0?.479:.521,top=Math.max(h,h+departure);const p2=(d,t,y)=>[dx*d-dz*t,y,dz*d+dx*t];paint2([p2(wall,-.5,h),p2(wall,.5,h),p2(wall,.5,h+departure),p2(wall,-.5,h+departure)]);paint2([p2(wall,-.5,top),p2(wall,.5,top),p2(.5,.5,top),p2(.5,-.5,top)])}}function commit(){geometry.setDrawRange(0,count);mesh.visible=count>0;if(count)for(const attr2 of Object.values(geometry.attributes))attr2.needsUpdate=true;count=0}return{mesh,add,commit}}function ribbon(route,tiles,path,sea){let arrival=0;for(let i=0;i<path.length;i++){const tile=tiles.get(path[i]),prev=tiles.get(path[i-1]),next=tiles.get(path[i+1]);const{a}=tile,dx=next?next.a.x-a.x:0,dz=next?next.a.z-a.z:0;const course=[prev?a.x-prev.a.x:0,prev?a.z-prev.a.z:0,dx,dz];const d=direction(dx,dz);const drop=next?Math.max(sea,next.tops[d^1])-Math.max(sea,tile.tops[d]):0;route.add(tile,sea,course,null,null,false,arrival,drop);arrival=Math.max(0,-drop)}route.commit()}function impact(rules,s,mode,to,lantern){const area=new Set,harm=new Set,aid=new Set;if(to&&!["move","jump","undo","end","select"].includes(mode)){const q=rules.preview(s,mode,to);const discharge=lantern&&mode==="storm"&&q.tiles.includes(s.units.find(u=>u.id===s.active).at);const events=discharge?rules.apply(s,mode,to).events:q.events;const e=events?.find(e2=>e2.order==="hour"||e2.actor===s.active&&e2.kind!=="move");for(const p2 of q.tiles||e?.tiles||[])area.add(p2);for(const hit of e?.hits||[]){if(hit.damage>0)harm.add(hit.at);if(hit.damage<0||hit.heal||hit.focus>0)aid.add(hit.at)}if(lantern&&colours[mode]===silk)for(const p2 of area)aid.add(p2)}return{area,harm,aid}}function warnings(s,rules,lantern){const zones=rules.danger(s);if(!lantern)return p2=>zones[p2]?.length||0;const counts={};for(const order of s.intents)if(order.power>0)for(const p2 of order.tiles)counts[p2]=(counts[p2]||0)+1;return p2=>zones[p2]?Math.max(1,(counts[p2]||0)+Number(!!s.fire[p2])):0}function inlay(art,board,rules,region){const{contextActions,lantern=false}=region,tiles=paving(board,region),resolution={value:1};let size=0;for(const t of tiles.values())size+=t.faces.length*6;const grid=batch(art,size,false,resolution),route=batch(art,size+tiles.size*12,true,resolution);let last;return function update(s,mode="",to="",playing=false,clean=false){const show=!(playing||clean||s.result);grid.mesh.visible=show;route.mesh.visible=show&&route.mesh.geometry.drawRange.count>0;if(!show)return;const sea=art.u.sea.value;resolution.value=Math.min(2.25,art.u.viewport?.value.x/art.gl?.domElement?.clientWidth||globalThis.devicePixelRatio||1);const same=last?.s===s||lantern&&last&&last.s.units===s.units&&last.s.active===s.active&&!last.s.intents.length&&!s.intents.length&&last.s.fire===s.fire&&last.s.bells===s.bells;if(same&&last.mode===mode&&last.to===to&&last.sea===sea)return;last={s,mode,to,sea};const active=s.units.find(u=>u.id===s.active);const legal=new Set(mode?rules.targets(s,mode):[]);const shortcuts=lantern?mode==="move":["","move","arts",...contextActions].includes(mode);const direct=new Set(shortcuts?rules.targets(s,"strike"):[]);const walking=mode==="move",steps=walking&&legal.has(to)?rules.path(s,to):[];const path=steps.length&&steps[0]!==active.at?[active.at,...steps]:steps;const{area,harm,aid}=impact(rules,s,mode,legal.has(to)?to:"",lantern);const warning=warnings(s,rules,lantern);const objectives=new Set(rules.objectiveTiles?.(s)||rules.stations?.(s)||board.bells?.filter(p2=>!s.bells.includes(p2)));if(board.rune&&!s.channelled&&!s.rune)objectives.add(board.rune);const enemies=new Set((rules.foes?.(s)||s.units).filter(u=>u.side==="enemy"&&u.hp&&!u.yielded&&!(s.sealed&&u.id==="heart")).map(u=>u.at));for(const tile of tiles.values()){const{a,sides}=tile,p2=a.id,dest=legal.has(p2),hit=area.has(p2),enemy=enemies.has(p2);const hole=s.broken.includes(p2),repair=hole&&mode==="repair"&&dest;if(hole&&!dest&&!hit)continue;const hostile=enemy&&(direct.has(p2)||dest||harm.has(p2)||lantern&&hit&&!aid.has(p2));const pigment=aid.has(p2)?silk:dest||hit?colours[mode]||hot:hostile?hot:objectives.has(p2)?amber:stone;const danger=warning(p2),hurt=harm.has(p2)&&!enemy;const flags=+!!danger+2*dest+4*hostile+8*hit+16*hurt+32*repair+64*(hit&&area.size>1);const marks=[+(active?.at===p2)+2*(p2===to)+4*objectives.has(p2),flags,danger,+path.includes(p2)];const frontier=sides.map(q=>+(hit?!area.has(q):dest&&(!legal.has(q)||walking&&!a.links.includes(q))));grid.add(tile,sea,marks,pigment,frontier,hole&&!repair)}grid.commit();ribbon(route,tiles,path,sea)}}export{inlay};
