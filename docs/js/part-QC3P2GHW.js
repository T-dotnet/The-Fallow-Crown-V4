import{arcade,both,chalk,cobalt,cream,crossKey,deck,hangingBanner,icon,kohl,nocturne,pedestal,sidePassage,stepFlight}from"./part-TSIOYUCS.js";import{arch,chain,oak,pillar,ray,slab,stamp,strut}from"./part-BWQWAKRT.js";import"./part-KG2MYJYX.js";import{CLOTH,Forge,GLAZE,GLOW,METAL,PI,STONE,TAU,WOOD,arc,blend,brass,clamp,cos,gilt,gold,group,lerp,normal,rgb,rng,shift,sin,smooth,tint,zero}from"./part-NJEMUQSR.js";import{Bs,Ch,Un,Yn,d,g,gl,p}from"./part-F33OJNUO.js";import"./part-LLZBV6DD.js";var skyVertex=`
varying vec3 world;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 world=p.xyz;
 // The camera can see past the cylinder on a wide board or a side pan.
 // Open just the wings in view space. Keep the original world direction
 // for the clouds and the break in the storm over the city.
 vec4 screen=viewMatrix*p;
 float radius=length(position.xz);
 float right=screen.x-viewMatrix[3].x;
 float need=1./projectionMatrix[0][0]+abs(viewMatrix[3].x)+.125;
 screen.x+=sign(right)*max(0.,need-radius)*smoothstep(.53,.985,abs(right)/radius);
 if(position.y>0.)screen.y=max(screen.y,1./projectionMatrix[1][1]+.125);
 gl_Position=projectionMatrix*screen;
}
`;var skyFragment=`
varying vec3 world;
uniform sampler2D grain,atlas;
uniform float time;
// Integer windings make both ends of the painted band agree. Across the
// atan cut, derivatives must take the short path around a repeating map.
vec4 grainAt(vec2 p){
 vec2 dx=dFdx(p),dy=dFdy(p);
 dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
 return textureGrad(grain,p,dx,dy);
}
void main(){
 vec2 d=normalize(world.xz);
 float theta=atan(d.x,-d.y);
 vec2 p=vec2(theta*13.85,world.y);
 vec2 band=vec2(theta*.1591549431,p.y);
 vec2 wind=vec2(.049*time,.003*time);
 vec3 a=grainAt(band*vec2(4.,.123)-wind*.15).rgb;
 vec3 b=grainAt(band*vec2(8.,.276)+vec2(.01532*a.g,.40848*a.r)-wind*.31).rgb;
 vec4 e=grainAt(band*vec2(37.,.648)+.131*a.r-wind*.224);
 float vapor=.514*a.r+.313*b.r+.173*e.r+.103*(b.g-.5);
 float w=smoothstep(.18,.69,vapor);
 float mark=smoothstep(.449,.569,vapor+.071*(e.g-.5));
 float sky=smoothstep(.39,5.3,p.y+vapor*1.63);
 vec3 cloud=mix(vec3(.067,.162,.237),vec3(.039,.071,.156),sky);
 cloud+=vec3(.114,.138,.151)*(w+.47*mark)*(.824+.137*b.g);
 vec2 tile=band*vec2(17.,.317)+.061*a.r-wind*.029;
 vec2 dx=dFdx(tile),dy=dFdy(tile);
 dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
 vec2 span=vec2(.941/3.,.941/2.);
 vec3 daub=textureGrad(atlas,vec2(1.027/3.,1.027/2.)+span*fract(tile),span*dx,span*dy).rgb;
 cloud*=1.+.624*(daub.b-.289);
 vec2 sun=p-vec2(8.187,2.775);
 float air=exp(-length(sun*vec2(.217,.561)));
 float glow=exp(-length(sun*vec2(.644,1.61)));
 float gold=pow(max(0.,1.-abs(sun.y-.19+.422*sin(sun.x*1.33)+vapor*1.941-.797)),3.);
 float ring=length(sun+.053*(e.rg-.5));
 float disk=1.-smoothstep(.428,.492,ring);
 float breakLine=1.-smoothstep(.105,.229,abs(sun.y+.113+3.01*(vapor-.503)));
 vec3 fire=mix(vec3(.978,.419,.072),vec3(1.,.876,.398),mark+.337*b.g);
 cloud+=air*vec3(.359,.254,.117)+glow*vec3(.579,.361,.081);
 cloud+=fire*air*(.584*gold+.917*breakLine)*(.762+.382*(e.a-.5)+1.373*(daub.g-.279));
 cloud=mix(cloud,vec3(1.,.912,.651)*(.929+.166*e.g),disk*(1.-.629*mark));
 cloud*=.883+.19*e.g+.137*(e.b-.5);
 cloud=mix(vec3(.132,.223,.326),cloud,smoothstep(.02,.761,p.y+.131*vapor));
 gl_FragColor=vec4(cloud,0.);
}`;var landVertex=`
attribute vec3 pigment;
varying vec3 tint,pos;
uniform vec3 eye;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 float flank=smoothstep(-.05,.47,-dot(normalize(p.xz), normalize(eye.xz)));
 p.y=mix(-.43,p.y,flank);
 tint=pigment;pos=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}`;var landFragment=`
varying vec3 tint,pos;
uniform sampler2D grain,atlas;
void main(){
 vec2 p=vec2(pos.x-.2*pos.z,pos.y);
 vec4 a=texture2D(grain,p*vec2(.125,.279));
 vec4 b=texture2D(grain,p*vec2(.832,.44));
 vec2 uv=fract(p*vec2(.269,.441)+.018*a.r);
 vec3 brush=texture2D(atlas,(vec2(1.,1.)+.031+.934*uv)/vec2(3.,2.)).rgb;
 float tooth=.96+.418*(a.g-.5)+.37*(b.b-.5)+.632*(b.a-.48)+.851*(brush.g-.281);
 float air=clamp(.17+.379*smoothstep(9.3,14.,length(pos.xz))+.32*(a.r-.5),0.,.67);
 float sun=smoothstep(3.,9.,pos.x)*smoothstep(.2,2.1,pos.y);
 vec3 light=mix(vec3(.151,.238,.34),vec3(.832,.483,.229),sun);
 vec3 c=mix(tint*tooth,light,air);
 c=mix(vec3(.139,.237,.341),c,smoothstep(.064,.393,pos.y));
 vec4 streak=texture2D(grain,vec2(p.x*.144,p.y*.793+.114*a.r));
 float cloud=smoothstep(.417,.718,.771*streak.r+.3*b.r)*smoothstep(8.27,11.02,length(pos.xz));
 c=mix(c,vec3(.373,.498,.596)+vec3(.156,.08,.019)*sun,cloud*.483);
 gl_FragColor=vec4(c,.32);
}`;function highlands(m,r,near){const n=near?299:381,rows=near?7:12;const ridge=[],profile=[];const cone=(x,w)=>Math.max(0,1-Math.abs(x)/w);for(let i=0;i<n;i++){const a=TAU*(i/n-.5),x=a*13.85;const folds=.357*sin(a*13)+.169*sin(a*33+1.79)+.116*sin(a*69-.44)+.079*sin(107*a);const relief=1.342+folds+.31*sin(a*7+.35)+.264*cos(a*3.1)+cone(x+5.146,3.713)*1.927+cone(x+3.777,1.467)*.914+cone(x-.396,2.257)*.681+cone(x-3.794,2.963)*.762;const valley=.57+.38*cone(x+4.21,3.718)+.18*cone(x-9.78,1.81)+.67*smooth(.936,1.573,Math.abs(a));const h=near?Math.max(.233,.214+.25*relief+.18*folds):Math.max(.491,relief*valley-.042+.114*sin(13*a));const summit=h+r(-.083,.062),d2=near?11.427:12.866;const sweep=.114*sin(a*29)+.173*cos(a*12)+.074*sin(a*59);profile.push(summit);ridge.push(Array.from({length:rows+1},(_,j)=>{const u=j/rows,frac=1-Math.pow(u,1.12);const length=d2+r(-.092,.082)+sweep-u*(near?2.226:3.866);const t=a+u*(.187*sin(4*a-.459)+.118*sin(8*a))+.005*sin(2*j+23*a);const y=-.181*u+summit*frac+.154*sin(u*6+5*a)*u+u*r(-.154,.128);return[sin(t)*length,y,-cos(t)*length]}))}for(let i=0;i<n;i++){const A=ridge[i],B=ridge[(i+1)%n],vein=r(.821,1.136);for(let j=0;j<rows;j++){const a=A[j],b=B[j],c=A[j+1],d2=B[j+1];const draw=(u,v,w)=>{const N=normal(u,v,w);const slope=clamp(Math.abs(N[1]));const shine=clamp(.17+.741*N[0]+.37*slope);const face=near?blend("112135","274865",shine):blend("132746","61759b",shine);const frost=blend("8094b6","fce5cc",shine);const cold=smooth(1.893,2.713,u[1]+.678*slope+r(-.417,.217));const snow=near?0:cold*(.321+.683*shine);m.tri(u,v,w,tint(blend(face,frost,snow),vein*r(.891,1.16)))};draw(a,b,c);draw(c,b,d2);if(r()<.28){const lift=v=>shift(v,0,.009);const f=lift(lerp(a,b,r(.114,.68))),q=lift(lerp(b,d2,r(.314,.93)));m.tri(f,q,lift(lerp(f,b,.384)),profile[i]>2.5?"a6adbb":r.pick(["35476c","617287","192e49"]))}}}}function city(m,r){const base=[];for(let i=0;i<34;i++){const t=i/33,x=-6.813+5.908*t;const h=.741+.748*sin(PI*t)+r(-.129,.097);const z=-9.231+r(-.131,.099);base.push([[x,0,z+1.327],[x,h*.604,z+.431],[x,h,z],[x,h+.022,-10.761],[x,0,-11.241]])}const bluff=["182438","24314b","304763","273554","192e43","1e3451"];for(let i=1;i<base.length;i++)for(let j=1;j<5;j++){const p2=base[i-1],q=base[i];m.tri(p2[j-1],q[j-1],p2[j],r.pick(bluff));m.tri(q[j-1],q[j],p2[j],r.pick(bluff))}const stone=["e2d4b8","d6cbba","c1c4cb","cebfa1","ab9488","d4c9ba"];for(let i=0;i<48;i++){const t=i/47,x=-6.619+5.328*t,a=1.28*sin(PI*t),z=-9.692-r(0,1.03),h=.708+.652*a;const q=[x,h,z],w=r(.137,.299),tall=r(.168,.422);m.box(shift(q,0,-h*.5),[w,h+.038,w],r.pick(stone));m.box(shift(q,0,tall*.5),[w,tall,w],r.pick(stone));m.box(shift(q,0,tall*.721,w*.501),[.044,.092,.012],i%4?"1e2d48":gilt);m.rod(shift(q,0,tall),shift(q,0,tall+.128),w*.806,.02,i%3?"9d462d":gold,0,4)}for(let i=0;i<7;i++){const x=-6.634+i*.84,y=.873+Math.sin(i*.61)*.451;const p2=[x,y,-9.244-.211*cos(i)];m.box(shift(p2,0,-.091),[.816,.214,.252],"d1c7bd");m.box(p2,[.204,.677,.236],"ece0c4");m.box(shift(p2,0,.209,.118),[.044,.086,.016],"13233d");for(const s of[-1,1]){const q=shift(p2,s*r(.121,.487),-.302,.229),q1=shift(q,0,r(.29,.622));m.rod(q,q1,.093,0,"18283b",0,5);m.rod(shift(q,.036),q1,.069,0,"3d5945",0,5)}m.rod(shift(p2,0,.341),shift(p2,0,.513),.18,0,i%3?gold:"893a20",0,4)}for(const[x,z,k]of[[-5.719,-9.489,.684],[-4.392,-9.516,.991],[-3.701,-9.93,1.179],[-2.721,-9.521,.717]]){stamp(m,[x,1.414,z-.34],.007,k*.72,t=>{t.box([0,.27,0],[.523,.528,.423],"e9d8bd");t.lathe([0,.517,0],[[0,.208],[.353,.208],[.387,.236]],j=>j?gold:"f3d9b3",0,9);for(let j=0;j<4;j++){const a=TAU*j/9-.914;t.box(arc([0,.691,0],a,.202),[.068,.183,.027],"0f243d",0,a)}t.lathe([0,.901,0],[[0,.241],[.131,.22],[.227,.129],[.264,.011]],(j,i)=>i%2?"eb931d":gilt,0,11);t.rod([0,1.077,0],[0,1.369,0],.024,0,gold,0,4)})}}function heavens(ctx){const{art,backdrop,updates}=ctx;const time={value:2.4},grain=art.u.grain;const wall=new Un(new Ch(13.873,13.873,26,112,1,true),new Yn({vertexShader:skyVertex,fragmentShader:skyFragment,uniforms:{time,grain,atlas:art.u.atlas},side:d}));wall.position.y=8.412;wall.name="Feast of Rain";wall.frustumCulled=false;backdrop.add(wall);const m=new Forge,r=rng(11384);highlands(m,r,false);highlands(m,r,true);city(m,r);const hill=m.bake(backdrop,new Yn({vertexShader:landVertex,fragmentShader:landFragment,uniforms:{grain,eye:art.u.eye,atlas:art.u.atlas},side:p}));hill.name="Varda above the flood";updates.push(t=>{time.value=t})}var surfaceVertex=`
uniform float time;
uniform sampler2D grain;
uniform vec3 eye;
varying vec3 world;
varying vec2 travel;
varying float swell;
void main(){
 vec3 p=(modelMatrix*vec4(position,1.)).xyz;
 vec2 v=p.xz-vec2(.127,.967)*time;
 float bend=sin(.572*v.x+.49*v.y)*.45+.32*cos(.631*v.x-v.y);
 float a=sin(1.961*v.y+1.84*bend+.36*v.x);
 float b=cos(3.393*v.y+1.97*bend-1.42*v.x+time*1.41);
 float c=sin(.971*v.y+1.311*v.x-time*.392);
 float h=pow(max(0.,.493+.246*a+.143*b+.121*c),2.);
 float chop=texture2D(grain,vec2(.161,.227)*v).r;
 // Smooth the distant river beneath the hills while leaving the
 // windward water free to move at the edges of a wide phone view.
 float distanceBack=-dot(p.xz,normalize(eye.xz));
 float bank=1.-smoothstep(8.86,12.24,length(p.xz))*smoothstep(-.097,4.,distanceBack);
 p.y+=.083+(.016+.752*h+.216*chop)*bank;
 p.z+=.124*cos(1.961*v.y+1.84*bend+.36*v.x);
 p.x+=.088*sin(3.393*v.y+1.97*bend-1.42*v.x+time*1.41);
 world=p;swell=h;travel=v;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;var surfaceFragment=`
uniform float time;
uniform sampler2D grain,mirror,atlas;
uniform vec3 eye;
uniform vec2 viewport;
varying vec3 world;
varying vec2 travel;
varying float swell;
void main(){
 vec2 p=world.xz,q=travel;
 vec3 a=texture2D(grain,q*vec2(.214,.121)).rgb;
 vec4 b=texture2D(grain,q*vec2(.432,.633)+vec2(.018,-.073)*time+.109*a.r);
 vec3 c=texture2D(grain,q*vec2(.216,.927)+vec2(-.037,.028)*time+vec2(.077*b.r,.111*a.r)).rgb;
 vec3 swatch=texture2D(atlas,(vec2(.027,.027)+.936*fract(q*vec2(.227,.386)+.081*a.r))/vec2(3.,2.)).rgb;
 vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
 normal=normal.y<0.?-normal:normal;
 float fres=1.-clamp(dot(eye,normal),.0,1.);
 float lit=max(0.,dot(normal,normalize(vec3(-.72,.877,.32))));
 float face=lit*(.383+swell);
 float brush=.612*(b.r-.5)+.65*(a.g-.5)+.727*(c.r-.5)+.773*(swatch.g-.286);
 float ridge=.441*swell+.507*face+.632*brush;
 vec3 deep=vec3(.023,.07,.155),green=vec3(.027,.325,.364),light=vec3(.226,.608,.666);
 vec3 ink=mix(deep,green,smoothstep(.103,.692,ridge));
 ink=mix(ink,light,smoothstep(.492,.901,ridge));
 ink+=vec3(.129,.166,.201)*min(1.,fres*fres+.34*lit);
 vec2 uv=gl_FragCoord.xy/viewport;
 vec2 perturb=.018*normal.xz+.053*(b.rg-.5)+vec2(.0,.087)*(swell-.3);
 vec4 reflection=texture2D(mirror,clamp(vec2(uv.x,1.-uv.y)+perturb,.001,.999));
 ink=mix(ink,reflection.rgb*vec3(.613,.841,.919),.44*reflection.a*(.37+fres));
 float band=sin(8.44*q.y+2.722*q.x+a.r*9.+b.g*4.);
 float eddy=.362*c.r+.299*b.r+.204*a.r+.081*band+.261*b.g+.617*(swatch.g-.274);
 float seam=sin(18.9*q.y+.917*q.x+16.8*c.r+8.*a.r);
 float cap=smoothstep(.409,.762,swell+.27*brush);
 float froth=smoothstep(.654,.821,eddy+.192*cap+.081*seam);
 float foam=froth*max(cap, .552*smoothstep(.145,.537,swell));
 foam+=.381*smoothstep(.729,.881,eddy-.333*abs(swell-.341));
 vec3 white=mix(vec3(.498,.751,.844),vec3(.948,.967,.931),smoothstep(.497,.817,eddy));
 ink=mix(ink,white,clamp(foam,0.,1.));
 ink+=(c.g-.5)*vec3(.107,.146,.181)+.287*(swatch-.284);
 ink+=vec3(.981,.611,.124)*smoothstep(.967,1.,seam)*smoothstep(.651,.79,c.r);
 float bank=smoothstep(8.862,12.746,length(world.xz))*smoothstep(-.097,4.,-dot(world.xz,normalize(eye.xz)));
 ink=mix(ink,vec3(.132,.223,.326),bank);
 gl_FragColor=vec4(ink,.104);
}`;var curlVertex=`
uniform float time;
attribute vec3 pigment;
attribute float surface;
varying vec3 shade;
varying vec2 tc;
void main(){
 tc=uv;shade=pigment;
 vec3 p=position;
 float u=uv.x*11.37+surface-time*2.761;
 float v=uv.y*1.749;
 p.z+=.145*sin(u*.551)*uv.y+.127*cos(time*2.441+surface)+.133*sin(u*1.73+v);
 p.y+=.076*sin(u+v)+(.123*cos(time*3.116+surface)+.076*sin(2.813*u+5.846*v))*sin(uv.y*3.14);
 p.y*=1.-smoothstep(9.6,12.4,length(p.xz));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;var curlFragment=`
uniform sampler2D grain,atlas;
uniform float time;
varying vec3 shade;
varying vec2 tc;
void main(){
 vec2 q=vec2(tc.x*1.119,tc.y-.741*time);
 vec3 a=texture2D(grain,q*vec2(.379,.444)).rgb;
 vec3 b=texture2D(grain,q*vec2(.912,.257)+a.g*.073).rgb;
 vec3 c=texture2D(grain,q*vec2(1.71,1.37)+a.rr*.19).rgb;
 vec3 colour=texture2D(atlas,(vec2(.027,.027)+.936*fract(q*vec2(.68,.84)+.121*a.r))/vec2(3.,2.)).rgb;
 float ridge=sin(77.13*tc.x+11.41*a.r+4.82*b.g+9.68*c.r);
 float mark=.527*a.r+.274*a.g+.244*b.r+.091*ridge+.593*(c.r-.5)+.617*(colour.g-.274);
 float line=tc.y-.534+.22*(a.r-.5)+.077*sin(16.34*tc.x+c.r*3.997)+.047*(colour.g-.18);
 float foam=1.-smoothstep(.017,.217,abs(line)-.36*(mark-.536));
 float flash=smoothstep(.614,.849,mark+.103*foam);
 float streak=smoothstep(.893,.982,ridge)*smoothstep(.268,.86,c.r);
 vec3 water=shade*(.488+.92*mark+.067*ridge)+.321*(colour-.277);
 vec3 wash=mix(water,vec3(.489,.694,.781),flash*.783);
 vec3 froth=mix(vec3(.48,.727,.803),vec3(1.,.992,.947),flash);
 wash=mix(wash,froth,min(1.,foam*.773+flash*.191+streak*.411));
 gl_FragColor=vec4(wash,.128);
}`;function breaker(m,r,p2,w,h,angle,fall=false){const n=Math.ceil(w*14),mood=r(0,19),length=fall?16:12;const colors=["33717a","06536a","0d5264","216379","146178","155572"];const u=(x,y)=>[x,y];const F=(x,t)=>{const k=sin(x*PI),a=mood+19.136*x;const cut=.132*sin(3.73*a)+.091*sin(a*1.7)+.073*cos(a*.838);const x1=(x-.5)*w+.147*sin(7*x+t*3.09+mood);const z1=fall?.488*t+.171*sin(PI*t)+.088*sin(a):-1.419+2.533*t+.456*sin(PI*t)+cut*.807+.196*cos(6*x);const y=fall?-h*t*t+.109*sin(7*x+t*4.3):.056+Math.pow(Math.max(.001,k),.48)*(h+.437*cut)*Math.pow(sin(t*PI),1.48);const lip=fall?.037*sin(23.3*x):cut*.476*t*t;return shift(p2,x1*cos(angle)+z1*sin(angle),y+lip,z1*cos(angle)-x1*sin(angle))};for(let i=0;i<n;i++){const x=i/n,y=(i+1)/n,c=r.pick(colors);for(let j=0;j<length;j++){const a=j/length,b=(j+1)/length;const shade=fall?blend("33868b",c,a):c;m.quad(F(x,a),F(y,a),F(y,b),F(x,b),shade,mood,null,[u(x,a),u(y,a),u(y,b),u(x,b)])}}}var sprayVertex=`
uniform float time;
attribute vec3 pigment;
attribute float surface;
varying float alpha;
varying vec3 shade;
void main(){
 float phase=fract(time*(1.056+.276*surface)+uv.x);
 float age=phase*2.-1.;
 vec3 p=position+vec3(uv.y*age,surface*(1.-age*age),.611*phase);
 alpha=(1.-age*age)*.937*(1.-smoothstep(9.6,12.4,length(p.xz)));
 shade=pigment;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;var sprayFragment=`
varying float alpha;
varying vec3 shade;
void main(){gl_FragColor=vec4(shade,alpha);}`;function spray(m,r,p2,w,h,n){for(let i=0;i<n;i++){const a=r(-.5,.5),b=shift(p2,a*w,r(-.077,.161),r(-.427,.173));const size=r(.004,.023),c=r.pick(["ffffff","85bcce","bee2f1","efebce"]);const uv=[r(),r(-.429,.416)],height=h*r(.111,.918);m.tri(shift(b,-size),shift(b,size,-.003),shift(b,.007,size*r(1.157,2.881),-size),c,height,null,[uv,uv,uv])}}function torrent(ctx){const{art,backdrop,updates}=ctx,u=art.u,time={value:2.4};const base={time,grain:u.grain,atlas:u.atlas,eye:u.eye,mirror:u.mirror,viewport:u.viewport};const water=new Un(new gl(38,38,151,154),new Yn({vertexShader:surfaceVertex,fragmentShader:surfaceFragment,uniforms:base,side:p}));water.name="The old river";water.rotation.x=-PI/2;backdrop.add(water);const m=new Forge,drops=new Forge,r=rng(62181);for(const side of[-1,1]){const a=side>0?-.694:.608;for(let j=0;j<4;j++){const x=side*(5.72+2.594*j*cos(a)),z=(side>0?1.528:.661)+2.594*j*Math.abs(sin(a));const p2=[x,.05,z+.842];breaker(m,r,p2,r(2.227,3.133),r(.641,.993),a*.89);spray(drops,r,shift(p2,0,.561),1.406,1.161,122);const second=shift(p2,side*1.217,-.008,1.528);breaker(m,r,second,r(3.21,4.633),r(.617,1.149),a*.418);spray(drops,r,shift(second,0,.481),2.431,.764,93)}for(const[x,z,k]of[[4.8,6.311,1.44],[8.481,-1.053,1.9],[8.511,-3.471,1.438],[9.551,-.119,1.248],[3.58,7.916,1.659],[2.217,6.827,1.632],[1.177,8.94,1.917]]){const q=[side*x,0,z];breaker(m,r,q,k*2.09,r(.621,.989),r(-.717,.678));spray(drops,r,shift(q,0,.629),1.53*k,.81,108)}}breaker(m,r,[-2.453,2.624,-.84],1.035,1.37,.051,true);breaker(m,r,[-2.621,1.326,-.129],1.012,.612,-.097);breaker(m,r,[-2.531,1.523,.32],1.604,.628,-.113);breaker(m,r,[-3.326,2.107,.351],.981,.863,-.361,true);spray(drops,r,[-2.512,1.867,-.061],.981,1.021,154);spray(drops,r,[-3.153,1.842,.536],.981,.703,139);for(const s of[-1,1]){const p2=[s*.431,1.836,6.067];breaker(m,r,p2,.812,1.663,s*.341,true);spray(drops,r,shift(p2,0,-1.223,.361),1.266,1.393,114)}const curl=m.bake(backdrop,new Yn({vertexShader:curlVertex,fragmentShader:curlFragment,uniforms:{time,grain:u.grain,atlas:u.atlas},side:p}));curl.name="Water over the breach";const mist=drops.bake(backdrop,new Yn({vertexShader:sprayVertex,fragmentShader:sprayFragment,uniforms:{time},side:p,transparent:true,depthWrite:false,forceSinglePass:true}));mist.name="Spindrift";updates.push(t=>{time.value=t})}var rainVertex=`
attribute float surface;
attribute vec3 pigment;
varying vec3 tint;
varying vec2 tc;
varying float strength;
uniform float time;
uniform vec3 eye;
void main(){
 float layer=surface;
 float speed=7.632+4.751*layer;
 float age=fract(position.y-.081*time*speed);
 float wind=.351+.072*sin(.46*time+position.y);
 float y=age*12.281;
 vec3 p=vec3(position.x+wind*(y-4.732),y,position.z);
 vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
 float l=.137+.728*layer;
 float q=(uv.y-.5)*l;
 p+=vec3(q*wind,q,q*.039);
 p+=right*(uv.x-.5)*(.011+.021*layer);
 float distanceToFront=dot(p.xz,eye.xz);
 float area=smoothstep(.096,.713,length(p.xz)*.114);
 strength=(.073+.064*layer+.249*area)*(1.-smoothstep(8.,11.,distanceToFront));
 strength*=smoothstep(.0,.097,age)*(1.-smoothstep(.891,1.,age));
 tc=uv;tint=pigment;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;var rainFragment=`
varying vec3 tint;
varying vec2 tc;
varying float strength;
void main(){
 float edge=1.-abs(2.*tc.x-1.);
 float mark=smoothstep(.02,.171,tc.y)*(1.-smoothstep(.461,1.,tc.y));
 gl_FragColor=vec4(tint,edge*strength*mark);
}`;function rain(ctx,time){const r=rng(41133),batch=new Forge;for(let i=0;i<4281;i++){const p2=[r(-14.76,14.76),r(),r(-14.72,10.76)];const gold2=i%10===0,ink=gold2?r.pick(["d89936","ffd674","ffd27a"]):r.pick(["9bcdff","96acc2","63778c","e2f5ff"]);const l=gold2?r(.647,1):r(.091,.844);batch.quad(p2,p2,p2,p2,ink,l,null,[[0,0],[1,0],[1,1],[0,1]])}const mat=new Yn({vertexShader:rainVertex,fragmentShader:rainFragment,uniforms:{time,eye:ctx.art.u.eye},transparent:true,side:p,depthWrite:false,forceSinglePass:true,blending:g});const drops=batch.bake(ctx.backdrop,mat);drops.name="Feast rain";drops.renderOrder=9;drops.frustumCulled=false}var wetVertex=`
varying vec3 world;
void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}
`;var wetFragment=`
uniform sampler2D grain;
uniform vec3 eye;
uniform float time;
uniform vec3 lights[BEACONS];
varying vec3 world;
void main(){
 vec2 p=world.xz,dir=normalize(eye.xz+vec2(.0001)),right=vec2(dir.y,-dir.x);
 vec2 q=vec2(dot(p,right),dot(p,dir));
 vec4 a=texture2D(grain,p*vec2(.16,.18));
 vec4 b=texture2D(grain,p*vec2(.29,.92)+.106*a.r);
 vec4 d=texture2D(grain,p*.583);
 float pools=smoothstep(.261,.713,a.r-.11*(b.g-.5));
 float streak=sin(q.y*73.26+17.1*b.r+3.09*d.g+time*.403);
 float daub=.5*(b.r-.5)+.57*(b.g-.5)+.64*(d.g-.5)+.062*streak;
 float warm=0.;
 for(int i=0;i<BEACONS;i++){
  vec2 rel=p-lights[i].xz;
  float crosscut=dot(rel,right)+.097*sin(13.*q.y+8.*d.r)+.219*(d.r-.5);
  float forward=dot(rel,dir);
  float thick=1./(1.+crosscut*crosscut*17.);
  float stretch=smoothstep(-.531,.321,forward)*(1.-smoothstep(.33,4.,forward));
  warm+=stretch*thick*lights[i].y;
 }
 float gleam=smoothstep(.441,.767,.37+daub+.26*b.r+.19*warm);
 float speck=1.-smoothstep(.071,.207,abs(streak+.28-.61*d.r));
 vec3 glaze=mix(vec3(.041,.107,.194),vec3(.497,.611,.723),smoothstep(.128,.732,b.r+.346*daub));
 glaze+=vec3(1.,.616,.159)*warm*(.667+gleam+.761*daub);
 glaze+=vec3(.641,.681,.83)*pools*speck*gleam;
 float opacity=clamp(.24*pools+.19*gleam+.59*warm,.038,.82);
 gl_FragColor=vec4(glaze,opacity);
}`;function puddles(ctx,time,sources){const m=new Forge;for(const cell of ctx.board.cells){const q=(x,z)=>shift(cell.p,x,.004,z);m.quad(q(-.487,-.487),q(.487,-.487),q(.487,.487),q(-.487,.487),"b8bfd7")}const mesh=m.bake(ctx.backdrop,new Yn({vertexShader:wetVertex,fragmentShader:wetFragment,defines:{BEACONS:sources.length},uniforms:{time,grain:ctx.art.u.grain,eye:ctx.art.u.eye,lights:{value:sources}},transparent:true,depthWrite:false,side:p,forceSinglePass:true}));mesh.name="Pools of rain on the slate";mesh.renderOrder=-2}var lampVertex=`
varying vec2 tc;
void main(){
 tc=uv;
 vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);
 v.xy+=position.xy;
 v.z+=.237;
 gl_Position=projectionMatrix*v;
}`;var lampFragment=`
varying vec2 tc;
void main(){
 vec2 p=(tc-.5)*2.;
 float d=length(p);
 float hot=exp(-d*d*42.);
 float bleed=exp(-d*d*4.798);
 float r=atan(p.x,p.y);
 float tip=pow(.5+.5*cos(r*8.),7.);
 float rays=exp(-d*4.377)*tip;
 gl_FragColor=vec4(vec3(.992,.321,.036)*bleed+vec3(1.,.617,.153)*hot+vec3(1.,.863,.321)*rays,.563);
}`;function weather(ctx){const{updates,backdrop}=ctx;const time={value:2.4};rain(ctx,time);const sources=ctx.lights.map(light=>{const{obj,k}=light,v=new Bs;const halo=new Un(new gl(1.877*k,1.966*k),new Yn({vertexShader:lampVertex,fragmentShader:lampFragment,depthWrite:false,blending:g,transparent:true}));halo.name="Light on the flood";halo.renderOrder=7;backdrop.add(halo);updates.push(t=>{halo.visible=obj.parent.visible;if(halo.visible){obj.getWorldPosition(halo.position);halo.position.y+=.072*k}v.copy(halo.position);v.y=halo.visible?k:0});return v});puddles(ctx,time,sources);updates.push(t=>{time.value=t})}var gilding=["d98b22","e9962c","c6791e","e0a044","e49823","ae5e18","ecad3e"];var jade=["2f362e","132d47","1c315d","2b3e63"];function finial(m,p2,w){stamp(m,p2,0,w,t=>{t.lathe(zero,[[0,.106],[.047,.138],[.09,.073],[.161,.063],[.189,.109],[.222,.037]],j=>j%2?gold:brass,METAL,9);strut(t,[0,.212,0],[0,.581,0],.022,gilt);for(const[h,b]of[[.433,.129],[.514,.069]]){strut(t,[-b,h,0],[b,h,0],.016,gold);for(const s of both)t.oval([b*s,h,0],[.025,.024,.021],gilt,METAL,6,3)}t.oval([0,.577,0],[.032,.04,.031],gold,METAL,6,4)})}function dome(m,r,p2,w,h){const sectors=24,n=7;const F=(i,j,d2=0)=>{const t=(.036+j/n*.938)*PI*.5;return arc(p2,i*TAU/sectors,cos(t)*(w+d2),sin(t)*(h+d2))};for(let i=0;i<sectors;i++){const path=[];for(let j=0;j<n;j++){const a=F(i+.019,j+.014),b=F(i+.982,j+.014);m.quad(a,b,F(i+.982,j+.975),F(i+.019,j+.975),r.pick(gilding),METAL);m.quad(F(i,j-.023,-.003),F(i+1,j-.023,-.003),F(i+1,j+.078,-.003),F(i,j+.078,-.003),brass,METAL);if(!(i%2)){path.push(F(i,j,.013));const q=F(i+.494,j+.286,.012);m.tri(shift(q,-.021),shift(q,.022),shift(q,0,.026),j%2?gilt:gold,METAL)}}if(path.length){path.push(F(i,n,.006));m.tube(path,.016,gilt,METAL,5)}}m.lathe(p2,[[0,w*.986],[.041*h,w],[.526*h,w*.818],[.837*h,w*.511],[h,w*.029]],brass,METAL,24);m.lathe(p2,[[-.183,w*.961],[-.139,w*1.038],[-.082,w*1.038],[-.041,w],[.014,w*1.069],[.051,w*1.077],[.072,w]],j=>[gold,cobalt,cobalt,brass,gilt,gold][j],METAL,sectors);for(let j=0;j<sectors;j++){const q=arc(p2,(j+.51)*TAU/sectors,w*1.037,-.082);m.oval(q,[.021,.031,.023],gilt,METAL,5,3)}finial(m,shift(p2,0,h),.681)}function spandrel(m,r,p2,w,d2,yaw,blue=true){const a=w*.5,rad=a-.106;stamp(m,p2,yaw,1,t=>{const c=[0,0,d2*.5];arch(t,r,c,rad,rad+.097,0,PI,d2,chalk,STONE,13);for(const side of both){const q=[0,0,side*(d2*.5+.003)];t.ring(q,rad+.038,rad+.057,gold,METAL,24,"xy",0,PI);t.ring(q,rad,rad+.014,gilt,METAL,24,"xy",0,PI);for(let j=0;j<16;j++){const u=j*PI/16,v=(j+1)*PI/16;const A=ray(q,rad+.086,u),B=ray(q,rad+.086,v),h=rad+.176;t.quad(A,B,[B[0],h,q[2]],[A[0],h,q[2]],blue?r.pick(jade):r.pick(chalk),blue?METAL:STONE);if(!(j%2)){const a2=ray(q,rad+.087,(u+v)*.5,.008*side);t.tri(shift(a2,-.021),shift(a2,.021),shift(a2,0,.047),gilt,METAL)}}for(const s of both)crossKey(t,[s*(a-.091),a-.059,q[2]+side*.009],.078,gilt)}t.box([0,a+.087,0],[w+.063,.063,d2+.053],gold,METAL)})}function column(m,r,q,h,w){pillar(m,r,q,h,w,chalk);for(let i=0;i<8;i++){const t=i*PI/4;strut(m,arc(q,t,w*1.007,.267),arc(q,t,w*.857,h-.183),.007,i%2?gold:brass,METAL,4)}m.lathe(shift(q,0,h-.207),[[-.014,w],[.027,w*1.044],[.063,w*1.241]],j=>j?cream:gilt,METAL,8);m.box(shift(q,0,.053),[w*3,.029,w*3],gold,METAL)}function landing(m,r,w,d2,h,stairWidth){m.box([0,-h*.5-.307,0],[w-.14,h+.573,d2-.14],r.pick(nocturne));for(const side of both){for(const x of both){for(let i=0;i<7;i++){const q=[(w-.341)*.5*x,-.331-(i+.477)*h/7,(d2-.33)*.5*side];m.box(q,[.503,h/7-.014,.523],r.pick(chalk))}}}for(const side of both){for(const[length,depth,rot]of[[w,d2,side<0?PI:0],[d2,w,PI*.5*side]]){const q=rot===0||rot===PI?[0,-h,side*depth*.5]:[side*depth*.5,-h,0];stamp(m,q,rot,1,t=>{const span=length-.827;t.box([0,.52*h,-.024],[span,h-.458,.088],kohl);for(const s of both){const x=(span*.5-.117)*s;column(t,r,[x,.249,.057],h*.484,.118);t.box([x,.143,.047],[.389,.217,.364],r.pick(chalk))}const a=span*.5-.19;arch(t,r,[0,.494*h,.153],a-.102,a+.061,0,PI,.22,chalk,STONE,14);t.ring([0,.494*h,.16],a+.033,a+.047,gold,METAL,26,"xy",0,PI);t.box([0,h-.397,.121],[span,.118,.181],brass,METAL);t.box([0,h-.311,.136],[span,.096,.211],cream);t.box([0,.986,.063],[1.14,1.717,.094],cobalt,METAL);icon(t,[0,.497,.13],.937)})}}for(const[j,y]of[-.284,-.204,-.154,0].entries()){const w1=w+(j===2?.153:0),d1=d2+(j===2?.153:0);slab(m,r,[0,y,0],w1,d1,j===3?.154:.091,j===2?gold:r.pick(chalk),0,.058,j===2?METAL:STONE)}for(const rad of[.514,.677,.758])m.ring([0,.007,0],rad-.036,rad,rad>.6?gold:cobalt,METAL,32);m.ring([0,.006,0],.011,.477,"183974",GLAZE,32);crossKey(m,[0,.008,0],.429,gilt,"xz");for(let i=0;i<16;i++){const t=TAU*i/16;const centre=arc([0,.009,0],t,.584);m.ring(centre,.019,.042,i%2?gold:cobalt,METAL,8)}stepFlight(m,r,[0,2.63-h-.017,d2*.5+.411],stairWidth,.469,h-2.61,4);for(const side of both){const q=[side*(w*.25+stairWidth*.25),0,d2*.5-.149];arcade(m,r,q,(w-stairWidth)*.487,.411,3);pedestal(m,r,shift(q,.219*side),.194,.523)}}function flag(ctx,parent,p2,s,k=1){const{make,updates}=ctx;make("Procession standard",p2,m=>{const top=[0,2.094,0];strut(m,zero,top,.032,brass,METAL,6);strut(m,[.018,0,.019],[.018,2.094,.019],.01,gold,METAL,4);m.lathe(zero,[[0,.139],[.037,.159],[.097,.103],[.144,.079],[.179,.053]],j=>j%2?gold:cobalt,METAL,9);for(const y of[.161,1.241,1.96,2.074])m.oval([0,y,0],[.052,.066,.052],gilt,METAL,8,4);m.rod(top,[0,2.293,0],.063,0,gold,METAL,6)},parent,0,k);const cloth=make("Varda in the rain",p2,m=>{const q=(u,v,d2=0)=>[u*s*1.622,1.998-v*.768,d2];for(let j=0;j<16;j++){const u=j/16,v=(j+1)/16;for(let i=0;i<6;i++){const a=i/6,b=(i+1)/6;if(j>=9&&(j>11||i===2||i===3)){if(i===2||i===3||j===15&&(i===1||i===5)||j>=14&&i===4)continue}m.quad(q(u,a),q(v,a),q(v,b),q(u,b),j%4===0?"8e1017":"c21b0f",CLOTH)}if(j<11)for(const y of[.043,.926])m.quad(q(u,y,.006),q(v,y,.006),q(v,y+.029,.006),q(u,y+.029,.006),gold,METAL)}for(const side of both){const a=q(.273,.507,.022*side);crossKey(m,a,.246,gilt);m.ring(a,.143,.152,gold,METAL,17,"xy")}},parent,0,k);const pos=cloth.geometry.attributes.position,rest=pos.array.slice();cloth.frustumCulled=false;updates.push(t=>{for(let i=0;i<rest.length;i+=3){const x=rest[i],y=rest[i+1],a=x*s,v=1.998-y;const wave=sin(a*4.43-t*4.13+p2[0]+v*.6);pos.array[i]=x*(.96-.034*sin(a*3.79-t*3.1));pos.array[i+1]=y-.177*a+.071*a*wave;pos.array[i+2]=rest[i+2]+.143*a*wave+.066*a*cos(8*a-t*8.15+v*.49)}pos.needsUpdate=true})}function fire(ctx,parent,p2,k=1,hanging=false){const{make,updates,lights}=ctx;make(hanging?"Votive bowl":"Brazen brazier",p2,m=>{const profile=[[0,.109],[.053,.14],[.097,.079],[.156,.042],[.202,.184],[.306,.256],[.337,.271]];m.lathe(zero,profile,j=>[brass,gold,cobalt,brass,"744421",gilt][j],METAL,12);for(let i=0;i<12;i++){const a=TAU*i/12;strut(m,arc(zero,a,.08,.094),arc(zero,a,.233,.294),.011,gold,METAL,4)}if(hanging)for(let i=0;i<3;i++){const a=TAU*i/3;strut(m,arc(zero,a,.24,.31),[0,1.231,0],.013,gilt)}},parent,0,k);const obj=make("Taper flame",shift(p2,0,.326*k),m=>{const r=rng(913);for(let i=0;i<15;i++){const q=arc(zero,i*2.39,r(.031,.153)),tip=shift(q,r(-.116,.107),r(.081,.318),r(-.047,.031));m.rod(q,tip,r(.039,.091),.001,i%3?"ffa22a":"ff4305",GLOW,5)}m.oval([0,.049,0],[.191,.074,.164],"fff08a",GLOW,11,4)},parent,0,k);updates.push(t=>{obj.rotation.z=.164+.137*sin(6.519*t+p2[2]);obj.scale.y=k*(1.118+.206*cos(11.614*t+p2[0]))});lights.push({obj,k,fire:true})}function west(ctx){const p2=[-5.571,2.991,-5.459],{r}=ctx;ctx.make("West landing",p2,m=>landing(m,r,3.346,2.67,p2[1],1.437));const obj=ctx.make("Chapel of the first rain",p2,m=>{const a=1.008,b=.968;for(const x of both)for(const z of both){const foot=[a*x,0,b*z];column(m,r,foot,1.197,.132);for(const side of both){const t=.202*side;strut(m,shift(foot,t*.61,.201),shift(foot,t*.61,.291),.023,gold)}}for(const x of both)for(const z of both){const q=[a*x,0,0],u=[0,0,b*z];if(x===z){column(m,r,q,1.201,.117);spandrel(m,r,[a*x,1.189,b*.5],b,.225,PI/2);spandrel(m,r,[a*x,1.189,-b*.5],b,.225,PI/2)}spandrel(m,r,[a*x*.5,1.189,b*z],a,.225,0);if(x>0)column(m,r,u,1.196,.107)}for(const[y,h,w,c]of[[1.82,.122,2.284,cobalt],[1.899,.051,2.421,gold],[1.953,.076,2.192,cream]]){m.box([0,y,0],[w,h,w*.963],c,c===cream?STONE:METAL)}dome(m,r,[0,2.05,0],1.181,.791);for(const s of both){const q=[s*1.634,0,-.218];stamp(m,q,PI*.5,1,t=>arcade(t,r,zero,1.933,.412,7))}m.box([0,.08,-.41],[1.22,.14,.552],r.pick(chalk));m.box([0,.196,-.41],[.681,.147,.453],kohl,GLAZE);m.box([0,.286,-.41],[.731,.043,.517],gold,METAL)});ctx.pieces.push({obj,p:p2,w:1.55,d:1.22,h:3.26});flag(ctx,obj,[-1.421,.021,-.892],-1,1.064);fire(ctx,obj,[.49,.645,.379],.958,true);for(const s of both)fire(ctx,obj,[s*1.467,.551,1.207],.756)}function east(ctx){const p2=[6.387,3.171,-4.271],{r}=ctx;ctx.make("East landing",p2,m=>landing(m,r,2.883,2.489,p2[1],1.349));const obj=ctx.make("Chapel of the living sovereign",p2,m=>{for(const[j,z]of[[0,.014],[1,-.078]]){m.box([0,.831,z],[1.969-j*.086,1.651,1.571+j*.21],j?cobalt:r.pick(chalk),j?METAL:STONE)}for(const s of both){const f=s===1?0:PI;stamp(m,[0,0,s*.789],f,1,t=>{for(const a of both)column(t,r,[a*.724,0,.138],1.286,.103);spandrel(t,r,[0,1.023,.138],1.42,.206,0,false);t.box([0,.883,.027],[1.166,1.656,.076],kohl);icon(t,[0,.114,.072],1.011)});stamp(m,[s*1.013,0,0],s*PI/2,1,t=>{for(const a of both)column(t,r,[a*.566,0,.01],1.139,.091);spandrel(t,r,[0,1.184,0],1.192,.18,0,false);t.box([0,.581,-.043],[.847,1.141,.163],cobalt,METAL);crossKey(t,[0,.718,.061],.301,gilt)})}m.box([0,1.868,0],[2.248,.127,2.088],cream);m.box([0,1.939,0],[2.294,.047,2.127],gold,METAL);dome(m,r,[0,1.989,0],.986,.708)});ctx.pieces.push({obj,p:p2,w:1.324,d:1.116,h:3.021});flag(ctx,obj,[1.321,.017,-.846],1,1.087);for(const s of both)fire(ctx,obj,[s*1.27,.513,1.091],.881)}function chapels(ctx){const{stone:m,r}=ctx;west(ctx);east(ctx);for(const s of both){const x=s*2.966;slab(m,r,[x,2.63,-5.478],1.937,1.027,3.013,r.pick(nocturne),0,.057);slab(m,r,[x,2.631,-5.478],1.943,1.031,.127,r.pick(chalk),0,.03);stamp(m,[x,0,-6.026],PI,1,t=>{t.box([0,2.361,0],[1.934,.292,.077],r.pick(chalk));t.box([0,2.171,.037],[1.973,.087,.113],gold,METAL);for(const a of both){const u=a*.816;for(let i=0;i<6;i++)t.box([u,.254+i*.351,.069],[.296,.337,.269],r.pick(chalk));t.box([u,2.131,.088],[.364,.086,.328],gold,METAL)}hangingBanner(t,[0,2.129,.176],1.118)});pedestal(m,r,[x,2.631,-5.917],.246,.728);fire(ctx,ctx.root,[x,3.401,-5.917],.716)}for(const x of both){stamp(m,[x,0,-6.052],PI,1,t=>{const q=[0,.978,.047];t.box([0,2.229,.043],[1.987,.091,.143],r.pick(chalk));t.box([0,2.184,.033],[1.993,.052,.147],gold,METAL);arch(t,r,q,.618,.761,0,PI,.193,chalk,STONE,17);t.ring(shift(q,0,0,.011),.647,.668,gilt,METAL,21,"xy",0,PI);for(const a of both){const u=.689*a;column(t,r,[u,.031,0],.982,.109)}t.box([0,.855,.008],[1.24,1.106,.037],kohl);for(let j=-4;j<=4;j++){const p2=[.134*j,1.382,.044];t.rod(p2,shift(p2,0,-1.039),.021,.021,brass,METAL,5)}t.box([0,1.259,.062],[1.279,.049,.043],gold,METAL);crossKey(t,[0,1.92,.086],.166,gilt)})}arcade(m,r,[0,2.631,-5.938],7.924,.541,26);for(let i=-2;i<=2;i++)pedestal(m,r,[i*1.973,2.629,-5.941],.237,.662);for(const s of both){const x=s*7.046,q=[x,2.13,-1.834];stamp(m,q,PI*.5,1,t=>arcade(t,r,zero,2.187,.506,7));for(const z of both)pedestal(m,r,shift(q,0,0,z*1.09),.25,.586);fire(ctx,ctx.root,shift(q,0,.626,1.091),.74);if(s<0){const stand=ctx.make("Western vexillum",[s*7.053,2.637,-1.892],b=>{b.box([0,-.024,0],[.197,.112,.206],cream)});flag(ctx,stand,zero,s,.932);ctx.pieces.push({obj:stand,p:[s*7.053,2.637,-1.892],w:.198,d:.081,h:2.174})}}}function key(m){const pole=(y,k,w,c)=>m.rod([0,y,0],[0,k,0],w,w,c,METAL,10);pole(0,.621,.051,gold);for(const y of[.133,.343,.509]){pole(y-.036,y+.031,.069,brass);pole(y-.027,y+.007,.076,gilt)}const anchor=[0,.693,0];for(let i=0;i<3;i++){const a=PI*.5+i*TAU/3,q=ray(anchor,.178,a);const front=shift(q,0,0,.036);const path=Array.from({length:19},(_,j)=>ray(q,.147,TAU*j/18));m.tube(path,.044,gold,METAL,9);m.ring(front,.133,.154,gilt,METAL,18,"xy");strut(m,q.map((x,j)=>.21*x+.79*anchor[j]),anchor,.041,brass,METAL,6)}m.oval(anchor,[.081,.084,.049],gilt,METAL,9,4);m.oval(shift(anchor,0,0,.039),[.041,.039,.023],"85251a",GLAZE,9,4)}function drum(m){const axle=(x,w,h,c,mat=METAL)=>m.rod([x-w*.5,0,0],[x+w*.5,0,0],h,h,c,mat,20);axle(0,1.451,.087,brass);axle(0,.878,.222,oak[2],WOOD);for(let i=-5;i<=5;i++){axle(i*.079,.073,i%2?.247:.252,i%2?"9c5722":"bb7231",WOOD);axle(i*.079-.021,.022,.256,gold)}for(const s of both){axle(.461*s,.104,.319,brass);axle(.44*s,.047,.334,gilt);axle(.637*s,.061,.282,gold);axle(.669*s,.016,.224,cobalt);for(let j=0;j<12;j++){const t=TAU*j/12;const q=[s*.681,.181*sin(t),.181*cos(t)];m.oval(q,[.027,.023,.023],gold,METAL,6,3)}}}function pier(m,r){m.box([0,-1.16,0],[1.126,2.593,1.126],kohl);for(let i=0;i<7;i++){const y=-.176-i*.344;for(const s of both)m.box([s*.289,y,0],[.557,.332,1.221],r.pick(chalk))}for(const[y,h,w,c]of[[-.31,.11,1.331,cream],[-.196,.13,1.418,"9c968d"],[-.121,.056,1.473,gold],[-.06,.104,1.532,cream],[.031,.068,1.46,brass],[.076,.054,1.437,gilt]]){m.box([0,y,0],[w,h,w*.963],c,c===gilt||c===gold||c===brass?METAL:STONE)}for(const yaw of[0,PI]){stamp(m,[0,-1.974,.621*cos(yaw)],yaw,1,t=>{t.box([0,.781,.008],[.999,1.578,.026],cobalt,METAL);icon(t,[0,.194,.044],.862);t.box([0,.109,.04],[1.087,.143,.173],r.pick(chalk));for(const s of both){strut(t,[s*.494,.013,.043],[s*.494,1.543,.043],.022,gold);for(let i=0;i<9;i++)t.box([s*.448,.28+i*.151,.04],[.042,.042,.032],gilt,METAL)}})}for(let i=-5;i<=5;i++){const q=[.12*i,-.063,.747];m.box(q,[.084,.061,.042],i%2?brass:cobalt,METAL,.216)}m.box([0,.142,0],[1.276,.116,.713],oak[2],WOOD);for(const s of both){const q=[.533*s,.363,0];stamp(m,q,s*PI*.5,1,t=>{t.box([0,-.084,0],[.6,.366,.12],cobalt,METAL);arch(t,r,[0,.111,.066],.123,.281,0,PI,.131,[gold,brass,gilt],METAL,10);for(const u of both)t.box([u*.24,-.078,.074],[.072,.384,.078],gold,METAL)})}}function channel(ctx,at,p2){const dx=p2[0]-at[0],dz=p2[2]-at[2],d2=Math.hypot(dx,dz);stamp(ctx.stone,at,Math.atan2(dx,dz),1,t=>{t.box([0,-.139,d2*.5],[.462,.244,d2-.629],ctx.r.pick(chalk));t.box([0,-.016,d2*.5],[.392,.024,d2-.693],cobalt,METAL);for(const s of both){const x=s*.112;t.box([s*.189,.013,d2*.5],[.031,.057,d2-.816],gold,METAL);chain(t,[x,.039,.423],[x,.113,d2-.477],.047,gold)}})}function winches(ctx){const{r,board:board2}=ctx;for(const s of both){const id=board2.controls[s<0?0:1];const p2=s<0?[-6.181,2.13,.886]:[5.671,2.13,1.566];sidePassage(ctx,s,p2);channel(ctx,board2.cells.find(c=>c.id===id).p,p2);const foot=ctx.make("Winch pier "+id,p2,b=>pier(b,r));const axle=ctx.make("Cable drum "+id,[0,.493,0],drum,foot);const handle=ctx.make("Royal key "+id,[0,.496,.065],key,foot);const chainRun=ctx.make("Chain and pin "+id,[.36*s,.513,.198],b=>{chain(b,zero,[.072*s,-.332,.435],.049,brass);chain(b,[.072*s,-.332,.435],[.084*s,-1.526,.641],.044,brass);b.rod([.084*s,-1.532,.641],[.084*s,-1.78,.649],.051,.15,gold,METAL,8)},foot);const seal=ctx.make("Open lock "+id,[0,.134,.527],b=>{b.ring(zero,.099,.156,"84fdc6",GLOW,22);crossKey(b,[0,.004,0],.094,"f0ffda","xz",GLOW)},foot);ctx.updates.push((time,state,still)=>{const turning=state.action==="interact"&&state.targets?.includes(id)&&!still;const open=state.done?.includes(id)?1:0;const t=turning?smooth(.063,.878,state.progress??0):open;handle.rotation.z=s*(.441-1.715*t);axle.rotation.x=-s*TAU*1.67*t;chainRun.scale.y=1-t*.446;seal.visible=t>.833})}}var layout=["      2222      ","    22222222    "," 222222222222   "," 22222222222222 "," 11112222221112 ","  111 111111111 ","   1  1111111   ","   111111111    "," 11111111111    ","  1111111111    ","    11111111    ","     1111111    "];var board={view:{look:[0,2.949,-.167],span:21.04,yaw:.114,pitch:.481},scenic:{look:[0,2.928,-.327],span:20.059,yaw:.138,pitch:.301},detail:{look:[1.081,3.54,-2.16],span:9.33,yaw:.334,pitch:.251},cells:layout.flatMap((line,row)=>Array.from(line,(level,col)=>level===" "?null:{id:String.fromCharCode(65+col)+(row+1),p:[col-7.5,level==="2"?2.63:2.13,row-5.5]}).filter(Boolean)),spawn:{mara:"H9",archer:"F10",mage:"J10",boss:"I4",mire:"E5",extra:"M5"},controls:["D6","M7"],exit:"B3",evacuees:["B9","C10"],charge:[5,6,7,8].flatMap(row=>["H"+row,"I"+row])};function build(art){const{u}=art,root=group(art.solids),backdrop=group(art.hidden);const updates=[],pieces=[],lights=[],stone=new Forge;function make(name,p2,draw,parent=root,yaw=0,scale=1,material=art.paint){const b=new Forge;draw(b);const object=b.bake(parent,material,p2);object.name=name;object.rotation.y=yaw;object.scale.setScalar(scale);return object}const ctx={art,board,root,backdrop,stone,updates,lights,pieces,make,r:rng(1857)};deck(ctx);winches(ctx);chapels(ctx);if(!art.diorama){heavens(ctx);torrent(ctx);weather(ctx)}const walk=stone.bake(root,art.paint);walk.name="Granary Bridge";function tick(time,view=board.view,reduce=false,state={}){const t=reduce?2.4:time;u.climate.value=16;u.horizon.value.set(...rgb("183451"));u.deepTint.value.set(...rgb("081830"));u.shoalTint.value.set(...rgb("136978"));u.sea.value=.038;u.night.value=.36;u.tide.value=.77;u.veil.value=.058;u.flame.value.set(-4.638,3.636,-4.25);u.beacon.value=1.27+.094*sin(t*4.891);for(const{obj,p:p2,w,d:d2,h}of pieces){const x=cos(view.yaw),z=-sin(view.yaw),slope=Math.tan(view.pitch);obj.visible=!board.cells.some(({p:q})=>{const a=p2[0]-q[0],b=p2[2]-q[2],side=Math.abs(a*x+b*z),forward=b*x-a*z;const edge=forward-(w*Math.abs(z)+d2*Math.abs(x));return forward>.43&&side<w*Math.abs(x)+d2*Math.abs(z)+.144&&q[1]+.077+Math.max(0,edge)*slope<p2[1]+h})}for(const fn of updates)fn(t,state,reduce,view)}return{root,backdrop,walk,tick}}export{board,build};
