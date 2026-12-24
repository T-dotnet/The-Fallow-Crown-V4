import{axle,blue,brassKey,bronze,gate,gear,gem,gold,ink,light,lily,lockCase,pool,ruby,sides,wire}from"./part-ZO4YPHJY.js";import{cues,leaves}from"./part-OCLIUJZH.js";import{ENAMEL,Forge,GLOW,METAL,PI,STONE,TAU,WOOD,arc,clamp,cos,mix,rng,shift,sin,smooth,tint}from"./part-NJEMUQSR.js";import{In,Kn,Qr,Un,Xo,Yn,dn,gl,la,p}from"./part-F33OJNUO.js";import"./part-LLZBV6DD.js";var lapis="143e73";var slate="152843";var chalk="cfb591";var dark="453737";var stone=["c8ad8b","ad947f","d3bc9a","c5aa89","ab8a74","d2b497"];function block(m,x,y,z,w,h,d,c){const f=z+d*.5,b=Math.min(w*.064,h*.079,.019);const lip=(t,z2)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a2,s])=>[x+a2*(w*.5-t),y+s*(h*.5-t),z2]);const a=lip(0,f-b),top=lip(b,f);m.join(a,lip(0,f-d),tint(c,.78),STONE);m.join(a,top,tint(c,1.08),STONE);m.quad(...top,c,STONE)}function arch(m,x,r,h,top,main){const n=main?21:13,w=main?.223:.173;const p2=(t,k,z)=>[x+cos(t)*(r+k),h+sin(t)*(r+k),z];const raised=(a,b,z)=>[[a,r],[b,r]].map(([t,k])=>[x+cos(t)*k,top,z]);m.box([x,(h+top)*.5,-1.061],[2*r,top-h,.05],ink);for(let j=0;j<n;j++){const a=PI*j/n,b=PI*(j+1)/n,first=a+.003,end=b-.003;const bottom=[p2(a,0,-.053),p2(b,0,-.053)];const fill=[...bottom,...raised(a,b,-.053).reverse()];m.quad(...fill,j%2?"886958":"9f826b",STONE);m.join(bottom,bottom.map(q=>shift(q,0,0,-.98)),dark,STONE,false);const cap=j===(n-1)/2,k=cap?w+.064:w,d=cap?.226:.164;const face=[p2(first,0,d),p2(end,0,d),p2(end,k,d),p2(first,k,d)];m.join(face,face.map(q=>shift(q,0,0,-.265)),stone[(j+3)%6],STONE);const lip=[p2(first+.008,.012,d+.014),p2(end-.008,.012,d+.014),p2(end-.008,k-.013,d+.014),p2(first+.008,k-.013,d+.014)];m.join(face,lip,chalk,STONE);m.quad(...lip,cap?blue:stone[(j+1)%6],cap?ENAMEL:STONE);if(cap)gem(m,p2(PI/2,k*.54,d+.02),w*.37,ruby);else if(j%2)gem(m,p2((a+b)*.5,k*.55,d+.02),w*.119,bronze,5)}const center=[x,h,0];for(const[k,col]of[[-.01,gold],[w,bronze]]){const z=k>0?.178:.191;m.ring(shift(center,0,0,z),r+k-.019,r+k+.019,col,METAL,n,"xy",0,PI);for(const s of sides)m.box([x+s*(r+k),h*.5,.087],[.041,h,.221],col,METAL)}if(main){m.box([0,1.989,-.005],[2.044,1.09,.019],blue,ENAMEL);for(let j=-6;j<=6;j++){const a=j*.181,at=(u,v,d)=>{const radius=.437+v*(j%2?.365:.491);return[radius*sin(a+u*.057),1.408+radius*cos(a+u*.057),.027+.026*d]};lily(m,at,j%2?pool:gold,j%2?ENAMEL:METAL)}for(let i=0;i<3;i++)m.ring([0,1.417,.042],.485+i*.199,.499+i*.199,gold,METAL,26,"xy",.254,PI-.254)}else{m.box([x,.797,-.463],[2*r,1.78,.046],ink);for(let j=-3;j<=3;j++){const k=.164*j,y=h+Math.sqrt(r*r-k*k);m.rod([x+k,.019,-.108],[x+k,y,-.108],.025,.025,j%2?bronze:gold,METAL,6)}for(const y of[.204,.981])m.box([x,y,-.061],[r*2,.049,.061],gold,METAL)}}function pier(m,x,top,n){const w=n?.773:.786;m.box([x,top*.5,-.55],[w-.035,top,1.065],dark);for(let i=0;i<9;i++){const dy=top/9;block(m,x,dy*(i+.5),-.337,w+(i%2?.023:0),dy-.013,1.139,stone[(2*i+n)%6])}for(const s of sides){const u=x+s*.218;m.lathe([u,0,.267],[[.139,.085],[.342,.112],[.429,.075],[top-.472,.064],[top-.38,.086],[top-.312,.108]],i=>[bronze,gold,chalk,gold,bronze][i],STONE,8);for(const y2 of[.354,.491,top-.547,top-.384]){m.rod([u,y2,.267],[u,y2+.05,.267],.091,.092,gold,METAL,8,false)}}for(const[y2,h,d,c]of[[.118,.256,.998,slate],[.26,.061,.94,gold],[.316,.057,.906,bronze],[top-.311,.12,.913,slate],[top-.239,.043,.948,gold],[top-.136,.126,1.026,chalk]]){m.box([x,y2,-.313],[d,h,1.455],c,c===gold?METAL:STONE)}m.box([x,top*.49,.237],[.314,top-.88,.056],lapis,ENAMEL);for(const s of sides)m.box([x+s*.149,top*.49,.27],[.025,top-.832,.031],gold,METAL);const height=top-.97;for(let j=0;j<5;j++){const p2=(u,v,d)=>[x+u*.074,.456+(j+v)*height/5,.266+d*.043];lily(m,p2,j%2?gold:pool,j%2?METAL:ENAMEL)}const y=top*.621;m.rod([x,y+.4,.235],[x,y+.4,.551],.034,.034,gold,METAL,6);m.lathe([x,y,.539],[[-.251,.014],[-.19,.087],[-.14,.133],[.137,.135],[.155,.166],[.224,.071],[.248,.024],[.411,.017]],i=>[gold,bronze,"ffb14b",gold,bronze,gold,gold][i],METAL,8);m.lathe([x,y,.539],[[-.142,.138],[.13,.141]],"ffcd70",GLOW,8);for(let i=0;i<6;i++){const q=arc([x,y,.539],i*TAU/6,.142);m.rod(shift(q,0,-.156),shift(q,0,.145),.012,.013,bronze,METAL,4,false)}}function canopy(m,x,y,w,n){m.box([x,y-.167,-.475],[w,.21,1.293],slate);for(const[dy,h,d,c]of[[-.21,.055,1.502,gold],[-.082,.091,1.562,bronze],[-.034,.027,1.664,light]]){m.box([x,y+dy,-.459],[w+.12,h,d],c,METAL)}const b=w/n;for(let i=0;i<n;i++){const X=x-w*.5+i*b;m.box([X+b*.5,y-.152,.243],[b*.52,.081,.111],gold,METAL);for(const s of sides)for(let j=0;j<4;j++){const point=(u,t,h)=>[X+u*b,y+.521*t+h,-.463+s*(.856-.856*t)];const at=(u,d)=>point(u,(j+d)*.25,.027*sin(PI*u)+(d===0?.021:0));for(let k=0;k<2;k++){const a=k*.5;m.quad(at(a,0),at(a+.5,0),at(a+.5,1),at(a,1),[lapis,"214f80","295a88","15365a","225775"][(i+j*3)%5],ENAMEL);m.quad(at(a,0),at(a+.5,0),shift(at(a+.5,0),0,-.035),shift(at(a,0),0,-.035),ink,ENAMEL)}if(j===0)wire(m,[point(0,0,.018),point(0,1,.013)],.014,i%5?blue:gold,4)}}m.rod([x-w*.5-.084,y+.528,-.463],[x+w*.5+.084,y+.528,-.463],.056,.056,gold,METAL,9)}function onion(m,x,y){const p2=[x,y,-.398];m.lathe(p2,[[-.062,.42],[.147,.386],[.192,.413],[.218,.35],[.463,.35],[.489,.4],[.539,.331]],j=>[ink,gold,bronze,blue,gold,light][j],ENAMEL,12);for(let i=0;i<12;i++){const q=arc(p2,i*PI/6,.35);m.rod(shift(q,0,.198),shift(q,0,.501),.027,.021,chalk,STONE,5,false)}const shape=[[.53,.273],[.691,.435],[.834,.454],[.957,.403],[1.123,.198],[1.246,.055],[1.311,.022]];m.lathe(p2,shape,(j,i)=>i%2?"216279":"234975",ENAMEL,16,0,.23);for(let j=0;j<8;j++){wire(m,shape.map(([h,r])=>arc(p2,j*PI/4,r,h)),.014,light,4)}m.rod(shift(p2,0,1.192),shift(p2,0,1.578),.044,.008,gold,METAL,8);m.oval(shift(p2,0,1.33),[.089,.107,.089],gold,METAL,9,5)}function inspectionWalk(m){const oak="965531",bark="573128",heart="bc7641";const posts=[.584,1.311,2.042];const spar=(x,y,z,a,b,c,col=oak)=>m.box([x,y,z],[a,b,c],col,WOOD);const brace=(a,b,w)=>m.rod(a,b,w,w,oak,WOOD,4);for(let i=0;i<12;i++){spar(-3.809,1.154,.489+.142*i,.945,.083,.131,i%3?oak:heart)}for(const x of[-4.188,-3.424]){spar(x,1.067,1.307,.119,.12,1.761,bark);for(let j=0;j<posts.length;j++){const z=posts[j],base=.469-j*.112;spar(x,(1.52+base)*.5,z,.082,1.52-base,.082);m.box([x,base+.02,z],[.111,.116,.11],bronze,METAL);m.box([x,1.508,z],[.097,.039,.097],gold,METAL);m.box([x,1.465,z],[.088,.022,.087],light,METAL);gem(m,[x,1.057,z+.049],.031,gold,6);if(j>0)brace([x,base+.096,z],[x,1.034,z-.698],.056)}spar(x,1.426,1.214,.047,.051,1.667,heart);spar(x,1.277,1.214,.039,.039,1.667,oak)}brace([-4.188,.31,2.043],[-3.424,1.045,2.043],.054);for(const s of sides){const x=-3.813+s*.179;brace([x,.085,3.239],[x,1.362,1.965],.044);m.box([x,1.182,2.125],[.067,.063,.102],gold,METAL)}for(let i=0;i<8;i++){const v=i*.128;spar(-3.813,.206+v,3.12-v,.358,.05,.071,heart)}for(let i=0;i<6;i++){const z=.504+.521*i,h=.394-.05*i;spar(3.455,h+.168,z,.063,.439,.063);m.box([3.455,h+.367,z],[.08,.063,.079],light,METAL);if(i)for(const y of[.142,.312])brace([3.455,h+y,z],[3.455,h+y+.05,z-.521],.031)}}function candle(m,x,z,h,r){const p2=[x,-.596,z];m.lathe(p2,[[.001,.292],[.028,.349],[.091,.323],[.136,.201],[.183,.212],[.213,.249],[.233,.15]],j=>[bronze,gold,bronze,gold,light,gold][j],METAL,16,0,.19);m.lathe(p2,[[.218,r*1.035],[.391,r],[h-.096,r],[h,r*.97],[h-.045,r*.612],[h-.084,r*.37]],j=>["ba772f","db9344","f8b546","fbc56a","ffd786"][j],STONE,15,0,.49,(v,a,i,j)=>shift(v,0,j>=3?.031*sin(5*a)+.024*cos(3*a):0));for(let i=0;i<8;i++){const a=TAU*i/8;const t=h-.191-.147*cos(14*a);m.tube([arc(p2,a,r,t),arc(p2,a,r,t+.053),arc(p2,a,r,h-.094),arc(p2,a,r*.963,h-.013)],[.003,.029,.015,.023],"f9bb51",STONE,5)}m.rod(shift(p2,0,h-.102),shift(p2,.018,h+.092),.021,.013,dark,WOOD,6);m.lathe(shift(p2,0,h+.014),[[0,.019],[.077,.084],[.149,.064],[.256,.022,.024,.023],[.342,.002,.002,.017,-.014]],j=>["ff8619","ffb416","ffd65a","ffefba"][j],GLOW,9,0,.55);m.oval(shift(p2,0,h+.114,.039),[.054,.109,.052],"fff2aa",GLOW,8,5)}function board(m){for(const[y,w,h,d,c]of[[-.497,9.1,.092,5.872,bronze],[-.398,9.18,.121,5.919,"402429"],[-.33,9.08,.034,5.813,gold],[-.202,8.917,.235,5.758,"703d2b"],[-.094,8.996,.053,5.818,light],[-.06,8.846,.04,5.691,slate]]){m.box([0,y,.594],[w,h,d],c,c===gold||c===light?METAL:WOOD)}for(let j=-15;j<=15;j++){const x=j*.274;m.box([x,-.024,.586],[.262,.039,5.607],j%2?"174456":"18435d",ENAMEL)}for(const s of sides){for(const x of[1.49,3.78]){const part=x===1.49;const end=part?2.409:3.378;for(let j=0;j<7;j++){const h=(.45-.072*j)*(part?.74:1)+.071;const p2=j*end/7;block(m,s*x,h*.5,p2+end/14,part?.33:.978,h,end/7-.009,stone[(j+1)%6]);const width=part?.354:1.007;block(m,s*x,h,p2+end/14,width,.05,end/7-.008,stone[(j+2)%6]);for(const sign2 of sides)m.box([s*x+sign2*(width*.5-.024),h+.023,p2+end/14],[.025,.016,end/7-.012],gold,METAL);if(!part)m.box([s*x,h+.024,p2+end/14],[.139,.011,.139],bronze,METAL,PI*.25)}}}inspectionWalk(m);m.box([0,-.696,0],[72,.201,72],"301c20",WOOD);candle(m,-5.19,1.422,1.913,.164);candle(m,-5.59,2.172,1.257,.156);candle(m,5.266,.482,1.82,.201)}function spillway(m){board(m);arch(m,0,1.016,1.352,2.724,true);for(const s of sides){const x=s*2.571;arch(m,x,.694,.964,2.118,false);pier(m,s*1.445,2.955,0);pier(m,s*3.662,2.425,1);canopy(m,x,2.223,2.027,12);onion(m,s*1.445,2.984)}canopy(m,0,2.876,3.562,20);lockCase(m)}var noise=`
float hash(vec2 p){
 vec3 r=fract(p.xyx*vec3(.1137,.1535,.0971));
 r+=dot(r,r.yzx+21.47);
 return fract((r.x+r.y)*r.z);
}
float wash(vec2 p){
 vec2 i=floor(p),k=fract(p);
 k*=k*(3.-2.*k);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),k.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),k.x),k.y);
}
`;function lacquer(uniforms){return new Yn({uniforms,side:p,vertexShader:`
 attribute vec3 pigment;
 attribute float surface;
 varying vec3 paint,world,local,N;
 varying float tag;
 void main(){
  paint=pigment;tag=surface;
  vec4 v=modelMatrix*vec4(position,1.);
  world=v.xyz;local=position;
  N=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*v;
 }`,fragmentShader:`
 uniform float flood,time;
 varying vec3 paint,world,local,N;
 varying float tag;
 ${noise}
 void main(){
  vec3 v=normalize(cameraPosition-world),n=normalize(N);
  n*=dot(n,v)<0.?-1.:1.;
  vec3 l=normalize(vec3(-.56,.78,.61));
  float linen=max(0.,dot(n,l)),edge=pow(max(0.,1.-abs(dot(n,v))),3.);
  vec2 paper=local.xy+vec2(.82,.68)*local.z;
  float vein=wash(paper*11.5),stipple=wash(paper*73.);
  float grain=wash(paper*vec2(106.,7.));
  bool metal=abs(tag-1.)<.5||tag>14.5;
  bool glaze=abs(tag-13.)<.5;
  bool wood=abs(tag-7.)<.5;
  vec3 c=paint*(.46+.51*linen+.067*n.y);
  c*=.807+.177*vein+.166*stipple;
  if(wood)c*=.79+.31*grain;
  vec3 r=reflect(-v,n);
  float spec=max(0.,dot(normalize(l+v),n));
  if(metal||glaze){
   float stripe=pow(.5+.5*sin(r.x*9.+r.y*6.+.3),6.);
   float shine=pow(spec,23.)*.49+pow(spec,95.)*.69;
   c+=vec3(1.,.83,.46)*shine;
   if(metal){
    c+=paint*(.217*stripe+.161*grain);
    c+=vec3(.37,.24,.13)*edge;
    c+=vec3(.10,.15,.17)*pow(max(0.,dot(r,normalize(vec3(.67,.31,-.53)))),6.);
    // Narrow moving reflection of a candle on the entering key.
    float wick=max(0.,1.-abs(world.z+.44*world.y+time*1.42-8.05)*2.85);
    c+=vec3(.318,.206,.118)*wick*wick*smoothstep(.39,.88,world.z);
   }else c+=vec3(.12,.18,.20)*(stripe*.55+edge);
  }else if(wood)c+=.14*paint*pow(spec,8.);
  else c*=.836+.23*vein+.086*stipple;
  float dist=distance(vec3(abs(world.x),world.yz),vec3(1.445,1.84,.537));
  float ember=1./(1.+18.*dist*dist);
  float x=abs(world.x);
  float wax=distance(world,world.x<0.?vec3(-5.19,1.43,1.422):vec3(5.266,1.338,.482));
  float glimmer=.968+.021*sin(time*7.)+.011*cos(time*13.);
  c+=vec3(1.,.428,.086)*glimmer*(ember+1./(1.+3.61*wax*wax))*(1.-.69*flood);
  c*=mix(vec3(1.071,.979,.881),vec3(1.),flood);
  // Roof overhangs and the four carved jambs occlude the fill light.
  float arch=x<1.83?2.838:2.113;
  float shade=1.-smoothstep(0.,.421,abs(world.y-arch+.092));
  float corner=max(1.-smoothstep(.088,.693,abs(x-1.445)),1.-smoothstep(.088,.69,abs(x-3.662)));
  c*=1.-(.287*shade+.243*corner)*(1.-smoothstep(-.093,.242,world.z));
  c*=.61+.39*smoothstep(-.12,.82,world.y);
  c*=.61+.39*smoothstep(-.51,.19,world.z);
  c+=vec3(.025,.133,.151)*flood*max(0.,1.-world.y*.8)*smoothstep(-.492,.054,world.y);
  c*=mix(vec3(1.),vec3(.71,.85,.99),flood);
  c+=vec3(.008,.017,.036);
  if(abs(tag-3.)<.5)c=paint*vec3(1.16,1.08,1.);
  if(world.y<-.59){
   float distToBox=max(x-4.57,abs(world.z-.58)-2.99);
   float light=4./(4.+wax*wax);
   float timber=wash(world.xz*vec2(7.5,.47)+.721*vein);
   c=(.21+light)*vec3(.366,.163,.077)*(.75+.46*timber+.11*grain);
   c*=.18+.82*smoothstep(0.,.622,distToBox);
   c*=1.-.76*flood;
  }
  float fog=smoothstep(4.75,11.5,length(world));
  gl_FragColor=vec4(mix(c,vec3(.033,.048,.082),fog),1.);
 }`})}function torrent(uniforms){const geometry=new gl(1,1,92,104);const material=new Yn({uniforms,side:p,vertexShader:`
 uniform float time,flood,front;
 varying vec3 point;
 varying float crest,flow;
 void main(){
  // Bias the tessellation toward the mouth of the central channel.
  float u=uv.x*2.-1.;
  float x=u*(2.079+2.141*u*u),z=uv.y*6.69-1.34+.195*sin(3.14159*uv.y)*uv.y;
  float w=.865+.065*z+.32*smoothstep(2.18,2.7,z)+1.8*smoothstep(3.,5.,z);
  float wave=front-z+.102*sin(6.*x+time*2.1)+.045*cos(10.*x-time);
  float inside=1.-smoothstep(.77*w,1.15*w,abs(x));
  flow=flood*inside*smoothstep(-.32,.41,wave);
  crest=inside*flood*(1.-smoothstep(.014,.71,abs(wave-.07)));
  float a=sin(12.*z-time*9.+4.*x)*sin(x*10.+time*.72)+.561*cos(13.*x-4.*z+time*5.);
  float h=.025+a*.004+flow*(.397+.037*a)+crest*(.271+.12*z+.034*a);
  h+=flow*.052*cos(x*11.+time-z)*sin(6.*z-time*5.);
  point=vec3(x,h,z);
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
 }`,fragmentShader:`
 varying vec3 point;
 varying float crest,flow;
 uniform float time,flood;
 ${noise}
 void main(){
  if(point.z>3.39&&flow+crest<.052)discard;
  // Long, broken horizontal brush marks reflect the grille, glass and
  // warm lamps. The reflection stretches toward the viewer as we orbit.
  vec2 slope=normalize(cameraPosition-point).xz;
  vec2 p=point.xz*vec2(2.5,6.2);
  float swell=wash(p-vec2(.233,.73)*time);
  float ripple=wash(p*vec2(2.2,3.6)+vec2(swell*2.5,swell*4.-1.51*time));
  float ripple2=wash(p*vec2(4.4,7.8)+ripple*1.338+time*.89);
  float comb=.61*swell+.34*ripple+.22*ripple2;
  float streak=smoothstep(.697,.974,comb);
  float x=abs(point.x-(point.z-.3)*slope.x*.54+.69*(comb-.6));
  float lantern=1.-smoothstep(.045,.242,abs(x-1.45));
  float dark=1.-smoothstep(.12,.39,abs(x-1.45));
  vec3 c=mix(vec3(.016,.083,.129),vec3(.07,.318,.387),comb);
  c*=1.-.41*dark;
  c+=vec3(.97,.612,.251)*lantern*smoothstep(.224,.918,ripple);
  c+=vec3(.36,.181,.06)*lantern;
  c+=vec3(.411,.522,.55)*streak;
  c+=vec3(.048,.115,.125)*ripple2;
  c*=.49+.51*smoothstep(-.072,.872,point.z);
  if(crest+flow>.001){
   // Project the painted froth down the *face* of the wave. Sampling
   // only xz here stretches the pattern to long streaks on the last beat.
   vec2 q=vec2(point.x,point.z*.77-point.y*1.07)*5.94-vec2(.084,5.7)*time;
   float eddy=wash(q)+.31*wash(q*2.64-.87*time);
   float surf=wash(q*3.17+vec2(1.71,-2.01)*eddy);
   float lace=wash(q*9.71+eddy*3.9+surf*1.89);
   float foam=surf*.56+eddy*.43+.277*lace;
   float cell=1.-smoothstep(.022,.135,abs(lace+surf*.43-.702));
   float lip=smoothstep(.255,.89,crest);
   vec3 body=mix(vec3(.012,.078,.152),vec3(.066,.576,.611),smoothstep(.29,1.12,foam));
   body+=vec3(.121,.211,.201)*cell*lip;
   float white=smoothstep(.798,1.11,foam+.094*lip+.096*cell);
   vec3 rapids=mix(body,vec3(.897,.971,.909),white*(.51+.45*lip));
   c=mix(c,rapids,smoothstep(.017,.86,crest+.76*flow));
  }
  gl_FragColor=vec4(c,1.);
 }`});const mesh=new Un(geometry,material);mesh.frustumCulled=false;return mesh}function spray(uniforms){const geometry=new In;const data=new Float32Array(420*3);const rand=rng(42791);for(let i=0;i<data.length;i++)data[i]=rand();geometry.setAttribute("position",new dn(data,3));const material=new Yn({uniforms,transparent:true,depthWrite:false,vertexShader:`
   uniform float time,flood,front;
   varying float strength;
   void main(){
    float age=fract(time*(1.599+.8*position.z)+position.y*9.);
    float w=.744+.065*front+.32*smoothstep(2.18,2.7,front)+1.8*smoothstep(3.,5.,front);
    float x=w*(2.*position.x-1.)*(.971+.222*age);
    float z=front+(.11+.29*position.z)*age-.151+.101*sin(6.*x+2.1*time);
    float h=.371+.12*front+4.*age*(1.-age)*(.225+.382*position.z);
    vec4 p=projectionMatrix*viewMatrix*vec4(x,flood*h,z,1.);
    strength=flood*min(age,1.-age)*1.91*smoothstep(.272,1.22,p.w);
    gl_Position=p;
    gl_PointSize=clamp((5.+10.*position.y)/max(.51,p.w),1.,11.);
   }`,fragmentShader:`
   varying float strength;
   void main(){
    float r=length(gl_PointCoord-.5);
    gl_FragColor=vec4(.83,.974,.938,(1.-smoothstep(.08,.48,r))*strength);
   }`});const drops=new Xo(geometry,material);drops.frustumCulled=false;return drops}var[sign,turn]=cues.filter(c=>c.leaf==="engineer").slice(-2);var line=turn.start-sign.start;var length=leaves.find(c=>c.id==="engineer").end-sign.start;function track(camera,t,aspect,still,slide){const close=smooth(.4,4.58,t)*(1-smooth(line+1.09,line+2.81,t));const dip=still?0:smooth(line+2.03,length,t);const phone=1-smooth(.65,1.34,aspect);const engage=still?.34:close;const lift=still?.5:smooth(line+.13,line+1.66,t);const yaw=mix(mix(-.421,-.881,engage)+lift*.162,-.043,dip);const pitch=mix(.284+engage*(.021+.16*lift),.058,dip);const fov=mix(30,38,dip);const span=mix(7.32,2.43,engage);const distance=Math.max(span,mix(3.59,3.24,engage)/aspect)/(2*Math.tan(fov*PI/360));const r=mix(distance,5.091,dip);const y=mix(mix(1.554,axle,engage),.387,dip);const z=mix(mix(.691+.151*phone,1.64-.456*(still?0:slide),engage),.41,dip);camera.fov=fov;camera.position.set(r*sin(yaw)*cos(pitch),y+r*sin(pitch),z+r*cos(yaw)*cos(pitch));camera.lookAt(0,y,z);camera.setViewOffset(1e3*aspect,1e3,0,64-10*phone,1e3*aspect,1e3);camera.updateMatrixWorld(true)}function sluice(){const scene=new la,camera=new Kn(30,1,.035,82);scene.background=new Qr(658968);const uniforms={time:{value:0},flood:{value:0},front:{value:0}};const paint=lacquer(uniforms);const piece=(name,make,x=0,y=0,z=0)=>{const m=new Forge;make(m);const obj=m.bake(scene,paint,[x,y,z]);obj.name=name;return obj};piece("Royal spillway",spillway);const door=piece("Vermilion gate",gate);const dial=piece("Escutcheon",m=>gear(m,.338,24,true),0,axle,.446);const key=piece("Mara\u2019s brass key",brassKey,0,axle,.496);const train=sides.flatMap(s=>[piece("Intermediate pinion",m=>gear(m,.112,8),s*.45,axle,.447),piece("Hoist",m=>gear(m,.196,14),s*.758,axle,.447)]);const water=torrent(uniforms);water.name="Spring freshet";scene.add(water);const drops=spray(uniforms);drops.name="Spindrift";scene.add(drops);function tick(seconds,aspect=1,reducedMotion=false){const t=clamp(seconds<=length?seconds:seconds-sign.start,0,length);const slide=smooth(3.68,line-.046,t);const rotation=smooth(line+.773,line+1.775,t);const angle=-PI*.5*rotation;const rise=smooth(line+1.355,line+2.68,t);const flood=smooth(line+1.49,line+2.697,t);key.position.z=.496-.506*slide;key.rotation.z=dial.rotation.z=angle;for(let i=0;i<train.length;i++){train[i].rotation.z=i%2?angle*(24/14):PI/8-angle*3}door.position.y=1.137*rise;uniforms.time.value=reducedMotion?0:t;uniforms.flood.value=flood;uniforms.front.value=-.076+5.109*smooth(line+1.523,length+.139,t);drops.visible=flood>0&&!reducedMotion;track(camera,t,aspect,reducedMotion,slide);scene.updateMatrixWorld(true)}function dispose(){for(const o of scene.children)o.geometry.dispose();water.material.dispose();drops.material.dispose();paint.dispose();scene.clear()}tick(0,1);return{scene,camera,tick,dispose}}export{sluice};
