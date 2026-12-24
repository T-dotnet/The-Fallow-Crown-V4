import{fitPanels}from"./part-WN3HO67Q.js";import{both}from"./part-FBDZ5ZHZ.js";import{dressFace,inlay,local,slab,star,strut}from"./part-BWQWAKRT.js";import{Forge,GLAZE,GLOW,METAL,PI,STONE,TAU,arc,blend,brass,cos,gilt,gold,group,ink,rgb,rng,shift,sin,smooth,tint,zero}from"./part-NJEMUQSR.js";import{Bs,Es,In,Un,Yn,gl,p,wn}from"./part-F33OJNUO.js";var edges=[[1,0],[-1,0],[0,1],[0,-1]];function incline({base:m,r,k},P,a,h,ramp){const n=ramp?1:Math.ceil(h/.183),width=.869;if(ramp){const A=(x,t)=>P(x,.014-t*h,.457+t*.452);m.quad(A(-.434,0),A(-.434,1),A(.434,1),A(.434,0),k.stone[2],STONE);for(const s of both){const x=.434*s;m.tri(A(x,0),A(x,1),P(x,-h,.457),k.wall[1],STONE);const track=(dx,t)=>shift(A(.238*s+dx,t),0,.008);m.quad(track(-.04,0),track(-.04,1),track(.04,1),track(.04,0),k.wall[1],STONE);strut(m,track(.039*s,0),track(.039*s,1),.011,gilt)}}else{const run=.38/(n-1);for(let j=1;j<n;j++){const drop=-h*j/n,z=.484+run*(j-.5);m.box(P(0,drop-.101,z),[width,.199,run+.006],r.pick(k.stone),STONE,a);m.box(P(0,drop-.019,z+run*.52),[width,.031,.012],j%2?gold:k.lacquer,j%2?METAL:GLAZE,a)}}for(const s of both){const x=.427*s;strut(m,P(x,-.038,.448),P(x,-h,.911),.058,k.wall[0],STONE,6);strut(m,P(x,.013,.457),P(x,.03-h,.927),.018,gilt)}}function parapet({base:m,r,k,board:b},P,a,h){const chalk=b.id==="quarry",ice=b.id==="rimeway",storm=b.id==="stormlift";const strip=(z,w,y,c,mat)=>m.quad(P(-.464,y,z),P(.464,y,z),P(.464,y,z+w),P(-.464,y,z+w),c,mat);strip(.395,.075,.007,k.lacquer,GLAZE);strip(.389,.017,.011,gold,METAL);strip(.465,.014,.011,gilt,METAL);for(let i=-2;i<=2;i++){const x=i*.178;m.quad(P(x-.058,.012,.435),P(x,.012,.407),P(x+.058,.012,.435),P(x,.012,.462),i%2?k.leaf:gold,METAL)}if(storm){m.box(P(0,-.197,.491),[.978,.094,.048],"bb703f",METAL,a);for(const s of both){strut(m,P(s*.423,-.182,.452),P(0,-.519,.212),.068,k.wall[2],GLAZE,5);m.box(P(s*.397,-.184,.521),[.064,.087,.016],gold,METAL,a)}return}if(h<.29)return;const row=(x,y,w,d,c,z,mat=STONE)=>m.box(P(x,y,z),[w,d,.047],c,mat,a);row(0,-.139,.998,.067,ice?"9fe1e3":brass,.501,ice?GLAZE:METAL);const rows=Math.max(1,Math.round((h-.12)/(chalk?.351:.46))),rise=(h-.149)/rows;for(let j=0;j<rows;j++){const pieces=ice?1:j%2?2:3;for(let i=0;i<pieces;i++)row((i+.5)/pieces-.5,-.164-rise*(j+.5),1/pieces-.009,rise-.011,r.pick(k.wall),.496+r(-.009,.011),ice?GLAZE:STONE);if(chalk){const bed=t=>P(t-.5,-.163-rise*(j+.441)+.069*sin((t+j)*3),.534);for(let i=0;i<4;i++){const u=bed(i/4),v=bed((i+1)/4);m.quad(u,v,shift(v,0,-.03),shift(u,0,-.03),j%2?"c5ae85":"956946",STONE)}}}if(ice){for(let i=-2;i<=2;i++){const x=i*.185,length=r(.066,.884)*(h-.166);m.rod(P(x,-.152,.509),P(x-.032,-.15-length,.541),r(.041,.106),.005,i%3?"79c0d8":"c1eaeb",GLAZE,5,false)}}else if(h>.79&&!chalk){row(0,-.387,.321,.46,k.lacquer,.544,GLAZE);for(const s of both)m.tri(P(0,-.234,.577),P(s*.109,-.433,.58),P(0,-.537,.578),s<0?gilt:gold,METAL)}}function foundation(ctx,tile){const{base:m,r,board:b,k}=ctx,{x,y,z,p:p2,id}=tile;const dark=r.pick(k.wall),tone=r.pick(k.stone);if(b.id==="stormlift"){m.box(shift(p2,0,-.207),[.973,.21,.973],dark,GLAZE);if((tile.col+tile.row)%2===0){m.lathe(p2,[[-y-.154,.277],[-.57,.193],[-.439,.252],[-.294,.43]],i=>i===1?"ac5a30":dark,GLAZE,6)}else m.lathe(p2,[[-.551,.17],[-.287,.481]],dark,GLAZE,6)}else m.box([x,y*.5-.157,z],[.98,y+.061,.982],dark);const start=m.tags.length;slab(m,r,p2,.995,.995,.146,tone,0,.067);dressFace(m,start,p2);if(b.id==="quarry"){const x0=r(-.384,.094);for(let i=0;i<5;i++){const pos=(j,w)=>shift(p2,x0+.235*j/5+.056*sin(j*1.82)+w,.004,(j-2.5)*.167);m.quad(pos(i,0),pos(i+1,0),pos(i+1,.027),pos(i,.027),tint(tone,i%2?1.22:.793))}}else if(b.id==="rimeway"){for(const s of both){const pos=(a,b2)=>shift(p2,s*a,.005,b2);m.tri(pos(.439,-.414),pos(.21,-.438),pos(.467,.217),blend(tone,"a2eff0",.557),GLAZE);m.tri(pos(.231,-.426),pos(.147,-.442),pos(.371,-.064),blend(tone,"cee7f2",.44),GLAZE)}}else{const storm=b.id==="stormlift";for(const sx of both)for(const sz of both){const B=(u,v,h=.007)=>shift(p2,sx*u,h,sz*v);m.tri(B(.449,.445),B(.452,.209),B(.217,.441),storm?"a95938":k.lacquer,GLAZE);m.quad(B(.381,.391,.009),B(.419,.349,.009),B(.379,.313,.009),B(.341,.349,.009),gold,METAL)}}for(const[dx,dz]of edges){const next=b.cell(b.near(id,dx,dz)),h=y-(next?.y??-.127);if(h<.241)continue;const a=Math.atan2(dx,dz),P=local(p2,a);if(next&&b.stair(id,next.id))incline(ctx,P,a,h,b.ramps.some(([l,q])=>l===next.id&&q===id));else if(next?.kind==="water"&&tile.links.includes(next.id)){for(let i=1;i<3;i++)m.box(P(0,-h*i/3-.075,.494+(i-.5)*.122),[.753,.147,.128],k.stone[i],STONE,a)}else if(!next||!tile.links.includes(next.id))parapet(ctx,P,a,h)}}function signs({base:m,r,k,board:b},{p:p2,id,kind,glyph}){if(kind==="beacon"||kind==="rune")inlay(m,p2,k.lacquer,kind==="rune"?"86efdd":k.leaf,glyph);if(kind==="lookout"){m.ring(shift(p2,0,.008),.314,.354,k.lacquer,GLAZE,16);star(m,shift(p2,0,.011),.321,gilt,8,"xz")}if(kind==="shelter")for(const s of both){const q=shift(p2,s*.319,.077,-.35);m.box(q,[.227,.154,.216],k.wall[1],STONE);m.box(shift(q,0,.088),[.242,.033,.222],gold,METAL);m.box(shift(q,0,.13),[.218,.059,.206],k.stone[0],STONE)}if(kind!=="reeds")return;for(const s of both)for(let i=0;i<6;i++){const q=shift(p2,s*r(.234,.391),.011,r(-.399,.271)),h=r(.044,.221);if(b.id==="stormlift")m.ring(q,.038,.071,"dc834c",METAL,10,"xz",0,PI*1.75);else if(b.id==="firebird"){m.rod(q,shift(q,0,h*.343),.081,.049,ink,STONE,5);m.tri(q,shift(q,0,h,.012),shift(q,.05,.012,.041),"fb5636",GLOW)}else{const c=b.id==="quarry"?i%2?"c889da":"8752a8":i%2?"cafdff":"67b9d6";m.rod(q,shift(q,s*.048,h),.063,.009,c,GLAZE,5)}}}function paving(ctx){const{base:m,r,board:b,k}=ctx;for(const t of b.cells){if(t.kind==="bridge"){for(const[dx,dz]of edges){const other=b.cell(b.near(t.id,dx,dz));if(other&&other.y<t.y&&b.stair(t.id,other.id)){const a=Math.atan2(dx,dz);incline(ctx,local(t.p,a),a,t.y-other.y,false)}}continue}if(t.kind==="water"){slab(m,r,shift(t.p,0,-.121),.998,.998,.207,tint(k.stone[1],.46));for(let i=0;i<3;i++){const a=r(0,TAU),p2=arc(t.p,a,.389,.054);m.tri(p2,shift(p2,.043,.034),shift(p2,.103,.003,.047),k.leaf,GLOW)}continue}foundation(ctx,t);signs(ctx,t)}}var pass=`
varying vec2 hill;
uniform float bearing;
uniform float skyDistance;
void main(){
 hill=vec2(bearing-atan(position.x,skyDistance)*.15915494,position.y+9.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;var wash=(glaze="")=>`
${glaze?"uniform sampler2D gouache;":""}
varying vec2 hill;
uniform sampler2D grain;
uniform float clock;
uniform vec3 horizon,sky,shine,sunrise;
void main(){
 float u=hill.x,h=hill.y;
 vec4 cloud=texture2D(grain,vec2(2.*u+clock*.00113,h*.054));
 vec4 skiff=texture2D(grain,vec2(5.*u+clock*.00291,h*.098));
 float scribble=(skiff.r-.5)*.22+(skiff.g-.5)*.13;
 float air=h+.89*(cloud.b-.5)+scribble;
 float fade=smoothstep(.04,1.97,h+scribble);
 vec3 veil=mix(horizon,sunrise,smoothstep(.02,2.81,air));
 vec3 c=mix(veil,sky,smoothstep(.67,7.6,air));
 float torch=pow(.5+.5*cos(18.84956*u-.73),4.);
 // Broad contours carry the ridges. A single row of paper grain would
 // stretch into vertical hatch marks along the water at a low pitch.
 float bank=1.68+.47*sin(50.26548*u)+.394*cos(31.41593*u);
 float crest=bank+.123*sin(125.6637*u)+.44*scribble;
 float ridge=2.95+.6*sin(25.13274*u)+.38*sin(87.9646*u)+.21*(cloud.b-.48);
 float flank=smoothstep(-.29,.33,ridge-air);
 float jut=smoothstep(-.39,.29,crest-h);
 float cloudEdge=smoothstep(.431,.684,cloud.g+.31*(skiff.r-.5));
 c+=shine*(.09+.14*torch)*cloudEdge*smoothstep(.28,3.82,h);
 c=mix(c,mix(veil,sky,.49),.57*flank);
 c=mix(c,mix(veil,sky,.73),.62*jut);
 float tip=(1.-smoothstep(.063,.372,abs(crest-h)))*smoothstep(.36,.69,cloud.b);
 c+=shine*(.063*tip+.036*(skiff.b-.5)+.047*torch);
 ${glaze}
 gl_FragColor=vec4(c,.962*fade);
}`;var drift=`
attribute vec3 source;
attribute vec4 course;
varying vec2 pane;
varying float alpha;
varying vec3 pigment;
uniform vec3 colour;
uniform float clock,tide;
void main(){
 float seed=course.x,life=fract(clock*course.y+seed);
 float phase=seed*51.+clock*.94;
 float d=course.z;
 vec3 q=source;
 q.y=max(q.y,tide);
 vec2 p=position.xy;
 vec2 size=vec2(.026,.041);
 float sway=.11*sin(phase);
 float brightness=.5;
 #ifdef RAIN
  q+=vec3((1.-life)*1.97,(1.-life)*d,.13*life);
  size=vec2(.012,.142);
  brightness=.474;
 #endif
 #ifdef FLAKE
  q+=vec3(sway*2.+life*1.11,(1.-life)*d,.12*cos(phase*1.73));
  size=vec2(.038,.04);
  brightness=.73;
 #endif
 #ifdef DUST
  q+=vec3(life*1.97,life*d*.59+sway,.23*cos(phase*.92));
  size=vec2(.021,.037);
  brightness=.66;
 #endif
 #ifdef SPARK
  q+=vec3(sway*1.7+life*.76,life*d,.22*cos(phase));
  size=vec2(.026,.06);
  brightness=.91;
 #endif
 pigment=mix(colour,vec3(1.,.978,.894),seed*.59);
 if(course.w<0.){
  q=source+vec3(sway*2.+life*.41,life*d,sway);
  size=vec2(.334,.267)*(.54+life);
  brightness=.239;
  pigment=vec3(.872,.989,.964);
 }
 pane=p;
 p*=size*abs(course.w);
 #ifdef RAIN
  p.x+=.37*p.y;
 #else
  p=mat2(cos(phase),-sin(phase),sin(phase),cos(phase))*p;
 #endif
 alpha=brightness*smoothstep(0.,.24,life)*(1.-smoothstep(.61,1.,life));
 vec4 view=modelViewMatrix*vec4(q,1.);
 view.xy+=p;
 gl_Position=projectionMatrix*view;
}`;var fleck=`
varying vec2 pane;
varying float alpha;
varying vec3 pigment;
void main(){
 float d=dot(pane,pane);
 gl_FragColor=vec4(pigment,alpha*(1.-smoothstep(.03,1.,d)));
}`;var light={quarry:["DUST","ffdc88",251],rimeway:["FLAKE","bcffff",321],stormlift:["RAIN","89bade",551],firebird:["SPARK","ff8318",228]};function atmosphere({board,art,k,updates,vents=[]}){const skyDistance=k.skyDistance??10.8;const[kind,c,n]=light[k.kind??board.id],r=rng(7221+n);const colour={value:new Bs(...rgb(c))},clock={value:0},bearing={value:0};const shader=(vertexShader,fragmentShader,uniforms,defines={})=>new Yn({vertexShader,fragmentShader,uniforms,defines,side:p,transparent:true,depthWrite:false,forceSinglePass:true});const dome=new Un(new gl(84,42,96,1).translate(0,12,0),shader(pass,wash(art.illumination?.lateSky),{bearing,clock,skyDistance:{value:skyDistance},grain:art.u.grain,horizon:art.u.horizon,sky:{value:new Bs(...rgb(k.sky))},sunrise:{value:new Bs(...rgb(k.sunrise??k.horizon))},shine:colour,...art.u.gouache?{gouache:art.u.gouache}:{}}));dome.position.y=9;dome.visible=!art.diorama;dome.name="Beyond the spillway";dome.renderOrder=1;const position=[],source=[],course=[];function stroke(x,y,z,rate,d,size){const seed=r();for(const[u,w]of[[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){position.push(u,w,0);source.push(x,y,z);course.push(seed,rate,d,size)}}for(let j=0;j<n;j++){const x=r(-9,8),z=r(-7,6);const tile=board.cell(board.coords(Math.round(x+(board.width-1)*.5),Math.round(z+(board.height-1)*.5)));stroke(x,tile?.y??.043,z,kind==="RAIN"?r(.831,1.21):r(.115,.273),r(2.917,6.023),r(.61,1.24))}for(const[x,y,z]of vents)for(let j=0;j<19;j++)stroke(x+r(-.29,.29),y,z+r(-.21,.21),r(.271,.637),r(.75,1.48),-r(.78,1.32));const geom=new In;for(const[id,data,size]of[["position",position,3],["source",source,3],["course",course,4]])geom.setAttribute(id,new wn(data,size));const motes=new Un(geom,shader(drift,fleck,{clock,colour,tide:art.u.sea},{[kind]:1}));motes.frustumCulled=false;motes.renderOrder=5;motes.name="Wind \xB7 "+board.id;art.hidden.add(dome,motes);updates.push((t,s,v,still)=>{clock.value=t;bearing.value=v.yaw/(2*Math.PI);dome.rotation.y=v.yaw;dome.position.set(-skyDistance*sin(v.yaw),9,-skyDistance*cos(v.yaw));motes.visible=!still})}var districts={kiln:{workshop:()=>import("./part-PAXLTCOV.js"),peak:[0,7.81,-7.23],kind:"firebird",dusk:.23,mist:.052,horizon:"4e3c38",sunrise:"ffb260",sky:"576a80",deep:"132937",shoal:"296863",stone:["bd8c6e","a67a5b","bc9974","b68a68","a88466"],wall:["674539","754536","522c27","96523a"],lacquer:"18615e",leaf:"ffd989",flame:[0,4.12,-5.45]},mooring:{workshop:()=>import("./part-PPBLQMJ5.js"),peak:[-.82,6.4,-6.85],kind:"quarry",act:"Ferry Steps",dusk:.52,mist:.058,horizon:"38274c",sunrise:"e57d57",sky:"333359",deep:"09182c",shoal:"14616a",stone:["736968","9e8482","806e70","958178","837673"],wall:["27384a","413748","49303a","444452"],lacquer:"254b58",leaf:"ffe1a9",flame:[.09,1.7,-5.76]},quarry:{workshop:()=>import("./part-QJ56WYUF.js"),peak:[.786,7.05,-6.578],dusk:.052,mist:.034,horizon:"2d5e64",sunrise:"e3a261",sky:"5a897f",deep:"13384a",shoal:"387e7c",stone:["a08261","968063","ae9375","ad8a64","9b8363"],wall:["675346","796048","614c42","977458"],lacquer:"17645f",leaf:"fbdd84",flame:[2.12,3.87,-5.56]},rimeway:{workshop:()=>import("./part-2DSIZCZR.js"),peak:[0,6.7,-6.291],dusk:.273,mist:.057,horizon:"28607b",sunrise:"b0d4e2",sky:"215073",deep:"0a274a",shoal:"248e9e",stone:["688895","82a2b3","75959d","65858d","91a6ab"],wall:["174257","265969","3b666e","294457"],lacquer:"184a70",leaf:"c2f7ef",flame:[-4.41,1.14,-.84]},stormlift:{workshop:()=>import("./part-KIZJASSH.js"),peak:[4.839,7.28,-6.593],dusk:.633,mist:.072,horizon:"0e283c",sunrise:"405572",sky:"141e37",deep:"06122a",shoal:"164655",stone:["826452","887469","7a6762","7e584b","846353"],wall:["152944","212d3d","263f59","254356"],lacquer:"984423",leaf:"ffd59a",flame:[.25,4.67,-4.86]},firebird:{workshop:()=>import("./part-SJQHBEGZ.js"),peak:[1.58,7.55,-6.512],dusk:.571,mist:.046,horizon:"201629",sunrise:"39273b",sky:"110f24",deep:"0c1020",shoal:"342237",stone:["64505a","594451","53424e","65545e","493945"],wall:["292032","301f28","382533","242237"],lacquer:"701323",leaf:"f4b94e",flame:[0,2.61,-2.925]}};function vista(board){return districts[board.id].peak}function blocks({min:a,max:b},board,v){const dx=sin(v.yaw),dz=cos(v.yaw),rise=Math.tan(v.pitch);const test=(x,y,z,r)=>{let front=.04,back=Infinity;if(Math.abs(dx)<1e-5){if(x<a.x-r||x>b.x+r)return false}else{const i=(a.x-x-r)/dx,j=(b.x-x+r)/dx;front=Math.max(front,Math.min(i,j));back=Math.min(back,Math.max(i,j))}if(Math.abs(dz)<1e-5){if(z<a.z-r||z>b.z+r)return false}else{const i=(a.z-z-r)/dz,j=(b.z-z+r)/dz;front=Math.max(front,Math.min(i,j));back=Math.min(back,Math.max(i,j))}return front<=back&&y+rise*front<b.y&&y+1.6+rise*back>a.y};const near=v.span<6;return near&&test(...v.look,.44)||board.cells.some(p2=>test(p2.x,p2.y+.08,p2.z,near?.22:.14))}async function buildLand(art,board){return makeLand(art,board,districts[board.id])}async function makeLand(art,board,k){const{landscape}=await k.workshop();const root=group(art.solids),base=new Forge,r=rng(477+board.id.charCodeAt(2)*133);root.name=(k.act??"The Uncounted Ward")+" \xB7 "+board.id;const updates=[],cutaways=[];function make(name,p2,draw,parent=root){const m=new Forge;draw(m);const obj=m.bake(parent,art.paint,p2);obj.name=name;return obj}function landmark(name,p2,draw){const o=make(name,p2,draw);cutaways.push({o});return o}function control(id,fn){updates.push((t,s,v,still,clip)=>{const e=clip?.event;let open=+(s.bells??[]).includes(id),broken=+(s.broken??[]).includes(id);const opening=e?.to===id&&(e.order==="use"||e.kind==="beacon"||e.kind==="charge"||e.kind==="use");if(opening)open=smooth(.12,.82,clip.progress);if(e?.to===id&&e.kind==="fracture"){open=0;broken=smooth(.08,.76,clip.progress)}fn(open,t,broken,s,opening)})}const ctx={art,board,root,r,base,k,make,landmark,control,updates,vents:[]};(k.paving??paving)(ctx);landscape(ctx);const floor=base.bake(root,art.paint,zero);floor.name="Cuttings \xB7 "+board.id;fitPanels(root,art.paint);root.updateMatrixWorld(true);for(const item of cutaways)item.box=new Es().setFromObject(item.o);(k.atmosphere??atmosphere)(ctx);let stamp="";function update(time,state,view,reduce=false,clip=null){const t=reduce?2.47:time,u=art.u;u.climate.value=18;u.horizon.value.set(...rgb(k.horizon));u.deepTint.value.set(...rgb(k.deep));u.shoalTint.value.set(...rgb(k.shoal));u.flame.value.set(...k.flame);u.beacon.value=1.19+.073*sin(t*4.23)+.038*sin(t*7.93);const key=[view.yaw,view.pitch,view.span,...view.look].join();if(stamp!==key){for(const item of cutaways)item.o.visible=!blocks(item.box,board,view);stamp=key}for(const fn of updates)fn(t,state,view,reduce,reduce?null:clip)}return{root,floor,update,dusk:k.dusk,mist:k.mist}}export{atmosphere,vista,buildLand,makeLand};
