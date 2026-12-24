import{gem,rim,row,sides}from"./part-ZO4YPHJY.js";import{cues,leaves}from"./part-OCLIUJZH.js";import{CLOTH,ENAMEL,Forge,GLOW,METAL,PI,STEEL,TAU,WOOD,arc,clamp,cos,mix,rng,shift,sin,smooth,tint,zero}from"./part-NJEMUQSR.js";import{Ai,Bs,In,Kn,Qr,Un,Xo,Yn,dn,gl,la,p}from"./part-F33OJNUO.js";import"./part-LLZBV6DD.js";var gold="df9b3d";var edge="ffdb87";var gloam="7c4320";var black="261e23";var blue="163c55";var red="c4341d";var profile=[[-2.77,1.45],[-2.763,1.487],[-2.735,1.506],[-2.697,1.499],[-2.638,1.402],[-2.53,1.311],[-2.47,1.267],[-2.25,1.133],[-2.16,1.094],[-2.045,1.047],[-1.92,1.004],[-1.71,.942],[-1.52,.897],[-1.34,.863],[-1.18,.841],[-.995,.826],[-.942,.812],[-.872,.777],[-.801,.704],[-.739,.581],[-.686,.364],[-.681,.07]];function radius(y){const i=profile.findIndex(p2=>p2[0]>=y);if(i<=0)return profile[i===0?0:profile.length-1][1];const[u,r]=profile[i-1],[v,s]=profile[i];return mix(r,s,(y-u)/(v-u))}var point=(a,y,w=0)=>arc(zero,a,radius(y)+w,y);var hinge=.91;var arm=1.765;var ball=.228;var bow=2.166;var inner=.9545;var slope=.5;var k=Math.hypot(1,slope);var limit=Math.atan(slope)+Math.asin((inner-slope*(bow-hinge)-ball*k)/(arm*k));function rib(m,y,h,w,c=gold){const path=[[-1,.001],[-.63,.8],[0,1],[.56,.95],[1,.003]].map(([dy,r])=>[y+h*dy,radius(y+h*dy)+w*r]);m.lathe(zero,path,j=>[gloam,c,edge,c][j],METAL,72,0,.53,null,false)}function field(m,lo,hi,c){m.lathe(zero,[lo,...profile.map(p2=>p2[0]).filter(y=>y>lo&&y<hi),hi].map(y=>[y,radius(y)+.004]),c,ENAMEL,96,0,.91,null,false)}function bead(m,a,y,w,h,c,d=.012){const line=[point(a-w,y,d),point(a,y+h,d),point(a+w,y,d),point(a,y-h,d)];m.fan(line,c,METAL,point(a,y,d+.019))}function guardian(m){const p2=(x,y,z=0)=>point(x,y-1.632,z);const poly=(xy,c,h,metal=METAL)=>m.fan(xy.map(([x,y])=>p2(x,y,h)),c,metal);const line=(xy,c,h,r)=>m.tube(xy.map(([x,y])=>p2(x,y,h)),r,c,METAL,5);const oval=(w,h,y,d,n=28)=>Array.from({length:n},(_,i)=>p2(w*sin(i*TAU/n),y+h*cos(i*TAU/n),d));const halo=oval(.288,.282,.069,.039);m.join(oval(.314,.309,.069,.007),halo,gloam,METAL);m.fan(halo,blue,ENAMEL,p2(0,.069,.053));m.tube([...halo,halo[0]],.014,gold,METAL,6);const leaf=(s,start,end2,width,gilt,z)=>{const[x,y]=start,[u,v]=end2;const l=Math.hypot(u-x,v-y);const at=(t,f,d)=>p2(s*(mix(x,u,t)+(v-y)*f*width/l),mix(y,v,t)-(u-x)*f*width/l,d);const A=at(0,0,z),B=at(.4,0,z+.039),C=at(1,0,z);for(const q of sides){const side=at(.29,q,z),tip=at(.68,.66*q,z+.008);const c=q<0?gilt?edge:"da4a1d":gilt?"b66c29":"7f1b16";m.tri(A,B,side,c,METAL);m.tri(side,B,tip,c,METAL);m.tri(tip,B,C,c,METAL)}};for(const s of sides){for(const[x,y,u,v,w]of[[.137,.082,.489,.409,.119],[.184,-.031,.922,.105,.169],[.118,-.084,.493,-.442,.114]]){leaf(s,[x,y],[u,v],w,false,.019)}for(let i=0;i<4;i++){leaf(s,[.138,.084],[.222+i*.128,.458-i*.045],.062,i%3!==1,.035);leaf(s,[.19,.024-i*.043],[.973-.066*i,.206-i*.144],.064,i!==2,.041);leaf(s,[.138,-.099],[.182+i*.144,-.439+.039*i],.067,i%3!==1,.032)}line([[.058*s,-.12],[.166*s,-.25],[.129*s,-.356],[0,-.445]],edge,.057,.011);for(let i=0;i<3;i++)bead(m,s*(.723+.176*i),-1.309-.045*i,.029,.046,i===1?edge:gold)}const disc=oval(.224,.224,.043,.081);m.join(oval(.237,.24,.043,.033),disc,gloam,METAL);m.fan(disc,gold,METAL,p2(0,.043,.105));m.tube([...disc,disc[0]],.013,edge,METAL,6);const hood=oval(.164,.188,.025,.107);m.fan(hood,"6c1c1c",ENAMEL,p2(0,.02,.125));for(const s of sides){const hair=[1,2,3,4,5,6,7,8].map(i=>p2(.135*s*sin(PI*i/11),.022+.16*cos(PI*i/11),.117));m.tube(hair,.017,"b96b23",METAL)}const face=[[-.108,.071],[-.073,.126],[.019,.147],[.102,.089],[.114,.041],[.088,-.052],[.016,-.119],[-.025,-.113],[-.096,-.039]];m.fan(face.map(([x,y])=>p2(x,y,.119)),"ffc771",METAL,p2(-.025,.031,.157));for(const s of sides){line([[.014*s,.046],[.047*s,.067],[.094*s,.055]],"783619",.156,.007);line([[.015*s,.027],[.058*s,.033],[.084*s,.021]],black,.158,.006);m.oval(p2(.05*s,.025,.159),[.012,.013,.007],black,ENAMEL,6,3);line([[.033*s,-.008],[.073*s,.004]],edge,.148,.005)}poly([[-.011,.044],[-.026,-.026],[.008,-.037]],"b76426",.162);line([[-.009,.04],[.001,-.026],[.013,-.031]],edge,.164,.006);line([[-.032,-.063],[.003,-.059],[.031,-.066]],"8f2c18",.155,.007);bead(m,0,-1.308,.05,.077,edge,.063);bead(m,0,-1.889,.065,.094,gold,.05)}function cross(m,a){const p2=(x,y,z=.026)=>point(a+x,y-1.63,z);const edgePath=row(36,t=>p2(.318*sin(TAU*t),.432*cos(TAU*t),.011));m.fan(edgePath.slice(0,-1),"522d22",METAL,p2(0,0,.019));m.tube(edgePath,.011,gold,METAL,5);for(const[u,v,x,y,w]of[[0,-.369,0,.369,.03],[-.118,.228,.118,.228,.018],[-.23,.094,.23,.094,.026],[-.139,-.145,.143,-.24,.021]]){const d=Math.hypot(x-u,y-v);const f=(q,r,h)=>p2(mix(u,x,q)+w*r*(v-y)/d,mix(v,y,q)+w*r*(x-u)/d,h);for(const s of sides)m.quad(f(0,s,.033),f(0,0,.064),f(1,0,.064),f(1,s,.033),s<0?edge:gold,METAL)}for(const s of sides){bead(m,a+s*.194,-1.688,.039,.065,gold,.034);bead(m,a+s*.369,-1.621,.048,.084,edge)}}function mantle(m){const brass=["c5873b","edb25b","cc8641","af662a","c07d33"];m.lathe(zero,profile,j=>brass[j]||(j>17?"975021":"c38438"),METAL,96,0,.95,null,false);const inside=[[-.761,.04],[-.836,.454],[-1.09,.631],[-1.315,.689],[-1.706,.79],[-bow,inner],[-2.57,inner+slope*(2.57-bow)],[-2.708,1.292],[-2.763,1.326],[-2.77,1.45]];m.lathe(zero,inside,j=>["28141b","32171e","3c2020","4b2721","623420","965023","b77531","724021",edge][j],METAL,96,0,.8,null,false);field(m,-1.156,-.995,"213f50");field(m,-2.459,-2.207,"173750");for(const[y,h,w,c]of[[-.895,.028,.033],[-.99,.037,.039],[-1.164,.03,.042],[-1.218,.011,.018],[-2.09,.014,.019],[-2.163,.04,.045],[-2.224,.013,.028],[-2.45,.013,.018],[-2.49,.028,.031],[-2.591,.012,.022],[-2.709,.017,.024,edge]])rib(m,y,h,w,c);for(let i=0;i<36;i++){const a=TAU*i/36;bead(m,a,-1.075,.073,.061,i%2?gold:edge,.012);const u=a-.128;for(const s of sides){const path=row(5,t=>point(u+t*TAU/36,-2.34+s*.075*sin(t*PI),.015));m.tube(path,.012,s<0?gold:edge,METAL,5)}bead(m,u+PI/36,-2.34,.036,.035,i%3?"d66e27":red,.016)}guardian(m);for(const s of sides)cross(m,s*1.416);for(let i=0;i<6;i++){const a=TAU*i/6;m.tube(row(14,t=>arc(zero,a,.104+.46*t,-.739+.533*Math.pow(sin(PI*t),.67))),.063,"b47132",METAL,8)}m.lathe(zero,[[-.721,.34],[-.642,.282],[-.602,.242],[-.211,.143],[-.164,.216]],j=>[gold,gloam,"643624",gold][j],METAL,20)}function yoke(m){m.box([.403,0,0],[4.17,.356,.433],"772c1a",WOOD);m.box([.399,-.148,.219],[4.17,.034,.026],"b04b20",WOOD);for(const x of[-1.548,-.729,-.425,.425,.729,1.665,2.207,2.397]){m.box([x,0,0],[.098,.39,.481],black,STEEL);m.box([x+.03,0,.244],[.021,.387,.014],gold,METAL);for(const s of sides)m.rod([x,s*.112,.234],[x,s*.112,.266],.027,.022,edge,METAL,6)}const seal=new Forge;rim(seal,[0,0,.084],.115,.21,.129,28);gem(seal,[0,0,.068],.119,red,12);m.stamp(seal,[0,0,.231]);m.rod([0,0,-1.41],[0,0,.22],.131,.131,"56402d",STEEL,12)}function tongue(m){m.rod([0,.051,0],[0,-arm,0],.072,.045,"674338",STEEL,14);for(const y of[-.115,-.224,-1.381,-1.45]){m.lathe([0,y,0],[[-.027,.065],[-.014,.083],[.011,.083],[.028,.063]],j=>j===1?gold:gloam,METAL,14)}m.oval([0,-arm,0],[ball,ball,ball],"b56c34",METAL,32,16,.99);m.lathe([0,-arm,0],[[-.586,.068],[-.557,.088],[-.517,.095],[-.499,.066],[-.281,.066],[-.219,.105],[-.159,.089]],j=>[edge,gold,gloam,"61341d",gloam,gold][j],METAL,16,0,.4);for(const s of sides)m.tube(row(12,t=>[s*.083*sin(t*PI),-arm-.539-.173*t,0]),.021,"a26730",METAL,6)}var iron="272331";var copper="ac6031";var gold2="edb04c";function window(m){const rnd=rng(9824),z=-1.92;const at=(a,r,d=0)=>[r*sin(a),-.861+r*cos(a),z+d];for(let i=0;i<23;i++){const a=PI*((i+.009)/23-.5),b=PI*((i+.991)/23-.5),clay=tint(i===11?"ae572a":"9b6751",rnd(.72,1.18));const l=i===11?2.746:2.83;m.quad(at(a,l),at(a,3.62),at(b,3.62),at(b,l),clay);m.quad(at(a,l),at(a,l,-.83),at(b,l,-.83),at(b,l),tint(clay,.78));for(const[r,w,c]of[[2.836,.065,copper],[2.92,.041,gold2],[3.24,.12,"8a221c"],[3.39,.042,copper]]){m.quad(at(a,r,.018),at(a,r+w,.018),at(b,r+w,.018),at(b,r,.018),c,METAL)}const u=(b+a)*.5;m.fan([at(u,2.978,.019),at(u+.037,3.097,.019),at(u,3.208,.019),at(u-.037,3.097,.019)],i%2?"bf3222":gold2,ENAMEL,at(u,3.09,.087))}const arch=row(32,t=>at(PI*(t-.5),2.849,-.719));m.tube(arch,.038,copper,METAL,5);for(const s of sides){m.box([s*3.19,-8.89,z-.421],[.724,5.477,.841],"865540");for(let j=0;j<11;j++){const y=-1.1-.482*j;m.box([s*3.19,y,z-.421],[.724,.469,.841],tint("965f46",rnd(.78,1.09)));m.box([s*2.966,y,z],[.036,.469,.06],"be8038",METAL)}for(const[y,w,d,c]of[[-.759,.41,.932,"87583f"],[-.935,.114,.991,"bd782a"],[-1.162,.251,.912,"9a2b18"],[-1.326,.078,.989,"bb8450"]]){m.box([s*3.19,y,z-.394],[d,w,d],c)}for(const j of[-1,1]){const x=s*(3.2+j*.32);m.lathe([x,-1.371,-1.835],[[-10.5,.131],[-.31,.131],[-.17,.159],[-.109,.131],[0,.161]],"986847",0,10)}}}function cup(m,x,y,z){const p2=[x,y,z];m.rod(shift(p2,0,.46),shift(p2,0,.46,-.811),.031,.031,iron,STEEL,6);const chain=row(16,t=>shift(p2,0,.455+.594*t,-.39*t));m.tube(chain,.011,copper,METAL,4);for(let i=0;i<6;i++){const a=i*PI/3;m.rod(shift(p2,.141*sin(a),.147,.141*cos(a)),shift(p2,0,.45),.009,.006,copper,METAL,4)}m.lathe(p2,[[-.286,.032],[-.176,.088],[-.128,.148],[.119,.159],[.168,.174],[.177,.124]],j=>[gold2,copper,"c43319",gold2,"c33619"][j],METAL,12);m.oval(shift(p2,0,.183),[.109,.037,.104],"ff981f",GLOW,9,4);m.oval(shift(p2,0,.242),[.029,.094,.036],"ffdc86",GLOW,8,4,.2,([x2,y2,z2])=>[x2-.361*y2,y2,z2])}function distant(m){const rnd=rng(967);m.quad([-31,-26,-17.65],[31,-26,-17.65],[31,-4.62,-17.65],[-31,-4.62,-17.65],"1b192c");for(let i=-15;i<=15;i++){const x=i*1.66-.735,y=rnd(-4.28,-2.784),z=rnd(-16.4,-13.56);const c=i%2?"62404a":"373246";m.box([x,y-4.825,z],[1.619,9.65,1.62],c);m.rod([x,y,z],[x,y+.701,z],1.211,.108,"382339",0,4);for(let j=0;j<5;j++){if(rnd()>.59)continue;m.box([x-.608+j*.31,y-.439,z+.813],[.127,.292,.014],j%3?"f78b36":"ffe583",GLOW)}if(i>-6&&i<7){m.box([x,y-.095,z+.806],[1.71,.141,.205],"824530",WOOD);for(let j=-1;j<=1;j++){const h=y-1.37,t=x+.483*j;const arch=row(6,u=>[t+.161*cos(PI*u),h+.181*sin(PI*u),z+.833]);m.fan(arch,"1c2236",0,[t,h-.32,z+.833]);m.tube(arch,.022,"bc7240",METAL,4);if((i+j)%3===0)m.box([t,h-.114,z+.846],[.121,.282,.026],"df7025",GLOW)}}if((i%4===0||i===2)&&Math.abs(i)<=9){const wall=rnd(1.86,3.47);m.lathe([x,y,z],[[.16,.584],[wall-.94,.584],[wall-.872,.619],[wall-.109,.618],[wall,.687],[wall+.211,.534],[wall+.516,.622],[wall+.79,.551],[wall+1.086,.223],[wall+1.361,.037]],j=>j<4?c:"98713c",METAL,12,0,.68);for(let k2=-1;k2<=1;k2++){const a=k2*.577;m.box([x+.621*sin(a),y+wall-.518,z+.621*cos(a)],[.141,.514,.037],"ffc269",GLOW,a)}for(const[dy,r]of[[-.995,.643],[-.841,.666],[-.201,.683],[.063,.699]]){m.lathe([x,y+wall+dy,z],[[-.051,r-.023],[.041,r+.032]],copper,METAL,12,0,0,null,false)}for(let j=-2;j<=2;j++){const a=.577*(j+.5);m.rod([x+.614*sin(a),y+wall-.89,z+.614*cos(a)],[x+.614*sin(a),y+wall-.202,z+.614*cos(a)],.056,.056,"ba6939",METAL,6,false)}m.box([x,y+wall+1.656,z],[.051,.719,.052],gold2,METAL);m.box([x,y+wall+1.791,z],[.433,.057,.052],gold2,METAL)}}}function tower(m){window(m);distant(m);m.box([0,.087,-1.471],[6.814,.471,.457],"623124",WOOD);m.box([0,.066,-.762],[.438,.471,1.482],iron,STEEL);m.box([0,.229,-1.234],[6.827,.03,.042],copper,METAL);for(const x of[-3.131,-2.78,-1.91,-.644,.644,1.91,2.78,3.131]){m.box([x,.087,-1.471],[.128,.512,.488],iron,STEEL);for(const y of[-.061,.224])m.rod([x,y,-1.243],[x,y,-1.186],.036,.031,gold2,METAL,6)}for(const s of sides){m.box([s*.176,1.267,-.33],[.104,2.54,.867],iron,STEEL);m.box([s*.181,1.267,.102],[.036,2.54,.014],copper,METAL);m.box([s*3.638,-4.18,.438],[.539,14.451,.526],"54291e",WOOD);m.box([s*3.473,-4.18,.701],[.077,14.451,.044],"89402a",WOOD);for(const y of[1.1,.755,-1.42,-1.56,-3.2]){m.box([s*3.638,y,.438],[.57,.157,.55],iron,STEEL);m.box([s*3.638,y+.064,.438],[.581,.026,.563],copper,METAL);for(const u of sides)m.rod([s*3.638+u*.193,y,.689],[s*3.638+u*.193,y,.761],.03,.026,gold2,METAL,6)}m.rod([s*3.63,-.214,.441],[s*1.04,2.367,.441],.212,.219,"592f22",WOOD,4);m.rod([s*3.61,-.21,-1.741],[s*1.11,2.179,-1.741],.223,.221,"73271a",WOOD,4);m.rod([s*3.501,.251,.423],[s*3.501,-1.8,-1.71],.177,.189,"71271c",WOOD,4);m.box([s*3.638,-.912,-.86],[.43,.267,4.81],"60291e",WOOD);m.box([s*3.263,.594,-1.975],[.797,1.739,.715],"714236");m.rod([s*3.227,-.704,-1.511],[s*2.103,.118,-1.511],.163,.181,"5d3020",WOOD,4);cup(m,s*2.817,-2.747,-1.044)}for(let i=-11;i<=11;i++){m.box([i*.434,2.522,.91],[.424,.152,7.43],i%2?"533029":"532520",WOOD);if(i%4===0)m.box([i*.434,2.335,.932],[.203,.288,7.417],"71371f",WOOD)}for(const z of[-1.34,.421,1.935])m.box([0,2.112,z],[8.477,.295,.373],"592b25",WOOD)}var knot=[2.307,-.441,.217];function splice(m){for(const x of[2.272,2.332]){const path=row(21,t=>[x,.273*cos(t*TAU)-.17*t*t,.291*sin(t*TAU)]);m.tube(path,.044,"c29157",CLOTH,6);m.tube([[x,.089,.265],[x,-.231,.309],[x,-.436,.204]],.04,"c5935b",CLOTH,7)}for(let i=0;i<6;i++){const p2=[2.307,-.224-.039*i,.298-.015*i];m.tube(row(12,t=>[p2[0]+.078*cos(TAU*t),p2[1],p2[2]+.064*sin(TAU*t)]),.025,i===0||i===5?gold2:"b33019",CLOTH,5)}}function hawser(scene,paint){const meridians=7,rows=226,depth=10.5,vertices=(rows+1)*meridians*3;const g=new In;const attribute=name=>{const a2=new dn(new Float32Array(vertices*3),3);g.setAttribute(name,a2);return a2};const P=attribute("position"),N=attribute("normal"),C=attribute("pigment"),offset=attribute("lay");P.setUsage(Ai);N.setUsage(Ai);g.setAttribute("surface",new dn(new Float32Array(vertices).fill(CLOTH),1));const ndx=[],stride=meridians*3;for(let i=0;i<=rows;i++){const length=i*depth/rows;for(let s=0;s<3;s++){const a2=13.89*length+s*TAU/3;for(let j=0;j<meridians;j++){const k2=stride*i+s*meridians+j,p2=a2+TAU*j/meridians,l=k2+(j===meridians-1?1-meridians:1);offset.setXYZ(k2,.0325*cos(a2)+.031*cos(p2),.0325*sin(a2)+.031*sin(p2),length);const c=tint(s===1?"efbf7f":"dca364",.89+.146*cos(p2-a2));C.setXYZ(k2,...c);N.setXYZ(k2,cos(p2),0,sin(p2));if(i<rows)ndx.push(k2,k2+stride,l,l,k2+stride,l+stride)}}}g.setIndex(ndx);const mesh=new Un(g,paint);mesh.frustumCulled=false;mesh.name="Mara\u2019s wet hawser";scene.add(mesh);const q=new Bs,a=new Bs,b=new Bs,d=new Bs,u=new Bs,v=new Bs;const origin=new Bs(...knot);const rings=N.array.slice();return function lay(t,yoke2){q.copy(origin).applyQuaternion(yoke2.quaternion);const tension=smooth(-.4,.38,-sin(2.38*t-.16));function curve(length,V){const drag=(.041+.164*tension)*smooth(0,2.1,length),sag=smooth(2.75,8.1,length);V.set(q.x+.241*sin(length*.51)-sag*1.21+drag*sin(5.78*t+1.93*length),q.y-length,q.z+1.52*(1-Math.exp(-length*.37))+.16*sin(.67*length)+drag*.43*cos(5.86*t+1.51*length))}for(let i=0;i<=rows;i++){const length=i*depth/rows;curve(length,b);curve(length+.008,d);d.sub(b).normalize();if(i===0)a.copy(q);else a.addScaledVector(d,depth/rows);u.set(-d.y,d.x,0).normalize();v.crossVectors(d,u);for(let j=0;j<stride;j++){const k2=i*stride+j,x=offset.getX(k2),z=offset.getY(k2),nx=rings[k2*3],nz=rings[k2*3+2];P.setXYZ(k2,a.x+x*u.x+z*v.x,a.y+x*u.y+z*v.y,a.z+x*u.z+z*v.z);N.setXYZ(k2,nx*u.x+nz*v.x,nx*u.y+nz*v.y,nx*u.z+nz*v.z)}}P.needsUpdate=N.needsUpdate=true}}var wash=`
float hash(vec2 v){
 vec3 p=fract(v.xyx*vec3(.1087,.1573,.1289));
 p+=dot(p,p.zyx+16.91);
 return fract((p.x+p.y)*p.z);
}
float stain(vec2 v){
 vec2 f=fract(v),i=floor(v);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}`;function wet(uniforms){return new Yn({uniforms,side:p,vertexShader:`
 attribute vec3 pigment;
 attribute float surface;
 varying vec3 paint,N,local,world;
 varying float kind;
 void main(){
  kind=surface;paint=pigment;
  local=position;N=mat3(modelMatrix)*normal;
  vec4 p=modelMatrix*vec4(position,1.);
  world=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`,fragmentShader:`
 varying vec3 paint,N,local,world;
 varying float kind;
 uniform float time;
 ${wash}
 void main(){
  vec3 eye=normalize(cameraPosition-world),n=normalize(N);
  if(dot(eye,n)<0.)n=-n;
  vec2 p=local.xy+vec2(.59,-.33)*local.z;
  float dark=stain(p*4.16);
  float dapple=stain(p*23.72+.73*dark);
  float wet=stain(p*vec2(82.,4.)+.47*dapple);
  float flake=stain(p*133.);
  float brush=.76+.166*dark+.137*dapple+.139*flake;
  bool metal=abs(kind-1.)<.4||kind>14.5;
  bool rope=abs(kind-4.)<.4;
  bool wood=abs(kind-7.)<.4;
  bool glass=abs(kind-13.)<.4;
  if(metal||glass){
   n=normalize(n+vec3(.027*(wet-.5),.041*(dapple-.5),.021*(flake-.5)));
  }
  vec3 key=normalize(vec3(-.715,.235,.818)),blue=normalize(vec3(.86,-.14,-.572));
  vec3 low=normalize(vec3(.476,-.75,.622));
  float edge=pow(clamp(1.-dot(n,eye),0.,1.),2.58);
  float warm=max(0.,dot(n,key)),fill=max(0.,dot(n,blue)),bounce=max(0.,dot(n,low));
  vec3 lamp=vec3(abs(world.x)-2.817,world.y+2.508,world.z+1.044);
  float wick=(.651+.054*sin(13.2*time)+.034*cos(7.1*time))/(1.+3.117*dot(lamp,lamp));
  vec3 flame=vec3(1.,.504,.192),moon=vec3(.38,.643,.889);
  vec3 light=vec3(.213,.208,.347)+vec3(.699,.617,.477)*warm+vec3(.423,.259,.149)*bounce;
  light+=moon*(.734*fill+.32*edge);
  vec3 r=reflect(-eye,n);
  vec3 c=paint*brush*light;
  if(metal||glass||rope){
   float window=pow(max(0.,dot(r,key)),14.);
   float rim=pow(max(0.,dot(r,blue)),9.);
   float oil=1./(1.+19.*abs(r.y+.464+.175*r.x));
   float slit=pow(max(0.,1.-abs(r.x+.292+.081*r.y)),17.);
   float gold=smoothstep(.12,.73,paint.r-paint.b);
   float teeth=stain(p*vec2(13.,134.)+.32*dark);
   if(metal){
    c+=paint*(.167*teeth+.134*wet-.152);
    c+=vec3(.237,.152,.052)*gold*edge;
    c+=vec3(.041,.115,.106)*(1.-smoothstep(.32,.49,dark))*(1.-warm)*gold;
    c+=flame*(.361*oil+.226*slit)*(.28+.72*gold);
   }
   if(rope)c*=.73+.353*wet+.153*flake;
   c+=(moon*(.742*rim+.231*edge)+vec3(1.,.801,.477)*(.67*window+.412*window*window))*(rope?.62:.961);
   c+=moon*.224*pow(max(0.,dot(r,normalize(vec3(-.74,.047,-1.)))),5.);
   // Fine glints moving over beads of rain. Use the local surface so
   // a reversal in mid-swing doesn't leave the water traces behind.
   float bead=stain(p*vec2(69.,14.)+vec2(0.,8.71*time));
   c+=vec3(.52,.653,.78)*smoothstep(.782,.936,wet)*smoothstep(.655,.875,bead);
  }else{
   float timber=stain(p*vec2(45.,1.71)+.78*dapple);
   c*=wood?.647+.411*timber:.596+.237*dark;
   c+=moon*.29*fill*edge;
   c*=vec3(.69,.773,.95);
  }
  // Recess the ironwork and timbers into the blue of the storm.
  // Cast brass on the lip catches light from the two vigil cups below.
  float recess=max(smoothstep(.97,1.55,-world.z),smoothstep(2.57,3.26,abs(world.x)));
  c*=mix(vec3(1.),vec3(.648,.713,.872),recess);
  if(rope)c*=vec3(.824,.842,.893);
  if(metal||glass){
   float throat=smoothstep(.183,.362,paint.r)*(1.-smoothstep(.672,.82,paint.r));
   c*=1.-.141*throat;
   c+=vec3(.046,.104,.148)*throat*edge;
  }
  c+=flame*wick*(.733+.67*paint);
  if(abs(kind-3.)<.4)c=paint;
  float shadow=smoothstep(.11,1.54,world.y);
  c*=1.-.558*shadow;
  float farWall=smoothstep(.24,1.57,-world.z)*(1.-step(.5,kind));
  c*=1.-.21*farWall;
  c*=.68+.32*smoothstep(-6.7,-3.6,world.y);
  c+=vec3(.012,.019,.046);
  c=mix(c,.813+.191*(1.-exp(-max(vec3(0.),c-.813)*5.)),step(vec3(.813),c));
  if(world.z<-8.){
   c=mix(c,vec3(.049,.091,.151),.531);
   c=mix(c,vec3(.029,.049,.097),.871*smoothstep(.2,6.2,-world.y));
   if(abs(kind-3.)<.4)c+=flame*(.186+.019*sin(local.x*5.+time*3.))*(1.-smoothstep(3.,6.,-world.y));
  }
  gl_FragColor=vec4(c,1.);
 }`})}function sky(uniforms){const m=new Yn({uniforms,depthWrite:false,vertexShader:`
 varying vec3 ray;
 void main(){
  vec2 p=(position.xy+projectionMatrix[2].xy)/vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
  ray=vec3(p,-1.)*mat3(viewMatrix);
  gl_Position=vec4(position.xy,1.,1.);
 }`,fragmentShader:`
 uniform float time;
 varying vec3 ray;
 ${wash}
 void main(){
  vec3 v=normalize(ray);
  vec2 p=v.xy;
  vec2 q=p*vec2(4.8,14.)+vec2(time*.104,0.);
  float bank=stain(q);
  float brush=bank*.52+.316*stain(2.87*q+bank)+.129*stain(9.43*q+bank)+.035*stain(q*42.);
  vec3 c=mix(vec3(.023,.052,.12),vec3(.173,.297,.406),smoothstep(.301,.738,brush));
  vec2 moon=p-vec2(-.271,.205);
  float silver=1./(1.+25.*dot(moon,moon));
  c+=silver*vec3(.201,.235,.179)*(.52+brush);
  c+=vec3(.768,.559,.221)*(1.-smoothstep(.047,.049,length(moon)))*smoothstep(.301,.571,brush);
  c+=vec3(.206,.076,.042)*exp(-4.1*abs(p.y+.12))*(.58+brush);
  gl_FragColor=vec4(c,1.);
 }`});const o=new Un(new gl(2,2),m);o.frustumCulled=false;o.renderOrder=-2;return o}function cloud(n){const g=new In,rand=rng(n+1723),seeds=new Float32Array(n*3);for(let i=0;i<seeds.length;i++)seeds[i]=rand();g.setAttribute("position",new dn(seeds,3));return g}function rain(uniforms){const g=cloud(2120);const m=new Yn({uniforms,depthWrite:false,transparent:true,vertexShader:`
 uniform float time,shutter;
 varying float glow,trail;
 void main(){
  float t=time*(.835+.293*position.z);
  float x=mod(position.x*13.-t*3.23,13.)-6.5;
  float y=mod(position.y*11.-t*10.91,11.)-7.8;
  float z=-8.2+10.91*position.z;
  vec4 p=projectionMatrix*viewMatrix*vec4(x,y,z,1.);
  float nearPlane=smoothstep(1.8,4.4,p.w);
  float roof=smoothstep(1.11,2.39,abs(z));
  glow=(.479+.415*position.z)*roof*nearPlane;
  trail=shutter*.763+.237;
  gl_Position=p;
  gl_PointSize=clamp(154.*trail/max(2.,p.w),2.,29.);
 }`,fragmentShader:`
 varying float glow,trail;
 void main(){
  vec2 q=gl_PointCoord-.5;
  float thin=1.-smoothstep(.007,.052/trail,abs(q.x+.296*q.y));
  float fade=1.-smoothstep(.054,.49,abs(q.y));
  gl_FragColor=vec4(.758,.829,.91,thin*fade*glow);
 }`});const rain2=new Xo(g,m);rain2.frustumCulled=false;return rain2}function spatter(uniforms){const g=cloud(125);const m=new Yn({uniforms,depthWrite:false,transparent:true,vertexShader:`
 uniform float since;
 uniform vec3 strike;
 varying float glow;
 void main(){
  float t=max(0.,since-.036*position.x);
  vec3 speed=vec3(sign(strike.x)*(.66+2.931*position.y),.042+1.9*position.z,4.8*(position.x-.409));
  vec3 a=strike+speed*t-vec3(.61,4.905,0.)*t*t;
  vec4 p=projectionMatrix*viewMatrix*vec4(a,1.);
  glow=smoothstep(0.,.019,t)*(1.-smoothstep(.39,.89,t));
  gl_Position=p;
  gl_PointSize=clamp((8.+26.*position.z)/max(1.,p.w),1.,9.);
 }`,fragmentShader:`
 varying float glow;
 void main(){
  float d=length((gl_PointCoord-.5)*vec2(1.,.76));
  gl_FragColor=vec4(mix(vec3(.354,.623,.799),vec3(1.,.875,.644),gl_PointCoord.x),glow*(1.-smoothstep(.11,.388,d)));
 }`});const drops=new Xo(g,m);drops.frustumCulled=false;return drops}var[hands,iron2,silence]=cues.filter(c=>c.leaf==="flood").slice(-3);var end=leaves.find(c=>c.id==="flood").end-hands.start;var dip=iron2.start-hands.start;var hold=silence.start-hands.start;var swing=t=>(.197+.218*smooth(0,4.2,t))*cos(2.38*t-.16);var step=1/300;function ringing(){const x=t=>hinge*sin(swing(t)),y=t=>-hinge*cos(swing(t));const acceleration=(f,t)=>(f(t+step)+f(t-step)-2*f(t))/(step*step);let angle=-.088,velocity=.3;const positions2=[angle-swing(0)],impacts2=[];for(let i=0;i<=Math.ceil(end/step);i++){const t=i*step;velocity-=step*((9.81+acceleration(y,t))*sin(angle)/arm+acceleration(x,t)*cos(angle)/arm+.097*velocity);angle+=velocity*step;const a=swing(t+step),speed=(a-swing(t))/step;if(Math.abs(angle-a)>=limit){angle=a+Math.sign(angle-a)*limit;if(Math.abs(velocity-speed)>.2){const s=Math.sign(angle-a),r=1.516*s;impacts2.push({time:t+step,x:r*cos(a)+2.737*sin(a),y:r*sin(a)-2.737*cos(a)})}velocity=speed-.32*(velocity-speed)}positions2.push(angle-a)}return{positions:positions2,impacts:impacts2}}var{positions,impacts}=ringing();function clock(t){const start=hold+.075,span=1.46;const u=clamp((t-start)/span);return t-.94*(span*u*u*u*(1-.5*u)+Math.max(0,t-start-span))}function cameraMove(camera,t,aspect,a){const portrait=1-smooth(.62,1.45,aspect),pull=1-smooth(.22,2.91,t);const under=smooth(dip-1.68,dip+1.22,t)*(1-smooth(hold-1.17,hold+1.215,t));const late=smooth(hold-.636,end+.396,t),drift=smooth(0,end,t);const fov=mix(34,39,under);const span=4.99-2.536*pull-1.327*under+.307*late;const width=4.67-(2.31-.925*portrait)*pull-.698*under+.47*late;const slope2=Math.min(Math.tan(fov*PI/360),.413/aspect);const r=Math.max(span,width/aspect)/(2*slope2);const yaw=.084+.166*pull-.232*smooth(0,4.83,t)+under*(.194+.352*smooth(dip+.21,dip+1.58,t))+.219*late;const pitch=.278+.549*under+.068*drift-.123*pull+.17*late;const x=(1.39-.139*portrait)*pull+sin(a)*(1.064+.403*portrait)*(1-pull)-(.17+.184*portrait)*late;const y=-1.633+.241*pull-.83*under-.108*late;const z=.22+.687*pull;camera.fov=360/PI*Math.atan(slope2);camera.position.set(x+r*sin(yaw)*cos(pitch),y-r*sin(pitch),z+r*cos(yaw)*cos(pitch));camera.lookAt(x,y,z);camera.setViewOffset(1e3*aspect,1e3,0,58+14*portrait+8*late,1e3*aspect,1e3);camera.updateMatrixWorld(true)}function bell(){const scene=new la,camera=new Kn(34,1,.05,135);scene.background=new Qr(595755);const uniforms={time:{value:0},strike:{value:new Bs},since:{value:0},shutter:{value:1}};const paint=wet(uniforms);const add=(obj,name)=>{obj.name=name;scene.add(obj);return obj};const build=(parent,name,...parts)=>{const m=new Forge;for(const part of parts)part(m);const piece=m.bake(parent,paint);piece.name=name;return piece};add(sky(uniforms),"Blue storm");build(scene,"Candle Row belfry",tower);const pivot=build(scene,"Oak headstock",yoke,splice);build(pivot,"The flood bell",mantle);const hammer=build(pivot,"Clapper",tongue);hammer.position.y=-hinge;const rope=hawser(scene,paint);const weather=add(rain(uniforms),"Driving rain"),spray=add(spatter(uniforms),"Rain shaken loose");function tick(absoluteSeconds,aspect=1,reduced=false){const t=reduced?4.15:clamp(absoluteSeconds-hands.start,0,end);const u=clock(t),a=swing(u),i=Math.floor(u/step);pivot.rotation.z=a;hammer.rotation.z=mix(positions[i],positions[i+1],u/step-i);rope(u,pivot);uniforms.time.value=u;uniforms.shutter.value=1-.94*smooth(hold+.075,hold+1.535,t);const strike=impacts.findLast(h=>h.time<=u);const since=strike?u-strike.time:1;uniforms.since.value=since;uniforms.strike.value.set(strike?.x||0,strike?.y||0,.018);weather.visible=!reduced;spray.visible=!reduced&&since<.91;cameraMove(camera,t,aspect,a);scene.updateMatrixWorld(true)}function dispose(){const materials=new Set;scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)materials.add(o.material)});for(const m of materials)m.dispose();scene.clear()}tick(hands.start,16/9);return{scene,camera,tick,dispose}}export{bell};
