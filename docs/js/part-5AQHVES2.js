import{tint as tint2}from"./part-OZGHBJOW.js";import{figurePaint,paintFigure}from"./part-453WXYK5.js";import{cottage,cupola,doorway,hull,ripple,sack}from"./part-TKNLPOZC.js";import{cypress,spruce,tooth}from"./part-SALAQYGP.js";import"./part-KF3AECHO.js";import"./part-FBDZ5ZHZ.js";import{firepot,shard}from"./part-ME7AFN72.js";import{glassfen,outline}from"./part-NWVRSPDX.js";import{paintSampling}from"./part-XQUXAJ6V.js";import{wave}from"./part-BNHSTJAF.js";import{amber,frame,garnet,gold as gold2,leaf,rays,sapphire,stone}from"./part-AFTOSZTT.js";import{direct,drop,engrave,line,sides,wire}from"./part-WSZRDPVK.js";import{crag,lantern,lily,pennon,pillar,rush,strut}from"./part-BWQWAKRT.js";import"./part-KG2MYJYX.js";import{BROCADE,CLOTH,ENAMEL,ENEMY,FACE,FUR,Forge,GLAZE,GLOW,METAL,PI,SCALE,SKIN,STEEL,TAU,WOOD,arc,blend,cos,gilt,gold,lerp,mix,rgb,rng,shift,sin,smooth,tint,zero}from"./part-NJEMUQSR.js";import{Bs,In,Ms,Un,Yn,gl,p,wn}from"./part-F33OJNUO.js";import{mobileDisplay}from"./part-5XZAPMF6.js";import{enemyFamily}from"./part-FIAJAC4G.js";import"./part-X3OG5UUW.js";import"./part-LLZBV6DD.js";var vertexShader=`
 attribute vec3 pigment;
 varying vec3 leaf;
 varying vec2 pos;
 void main(){
  pos=position.xy;
  leaf=pigment;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`;var fragmentShader=`
 uniform sampler2D grain;
 uniform float clockTime;
 varying vec3 leaf;
 varying vec2 pos;
 void main(){
  vec3 sheet=texture2D(grain,pos*2.).rgb;
  float light=sin(pos.x*14.-pos.y*5.+clockTime*.39);
  float bloom=.91+.094*light+.167*(sheet.r-.5)+.161*(sheet.g-.5);
  gl_FragColor=vec4(leaf*bloom+.059*smoothstep(.65,.96,light),0.);
 }
`;var gilt2="ffca57";var ivory="ffe7a4";var ink="511d2c";var red="af3021";function nimbus({hidden,u}){const accent=red;const f=new Forge;const ring=(a,b,z,c)=>f.ring([0,0,z],a,b,c,0,64,"xy");ring(.082,.314,0,ink);ring(.084,.306,.002,gilt2);ring(.087,.289,.003,accent);ring(.09,.27,.004,"df9034");ring(.095,.245,.005,gilt2);ring(.152,.157,.006,ivory);ring(.239,.248,.006,ink);ring(.253,.262,.006,ivory);for(let i=0;i<32;i++){const a=i*TAU/32;const at=(r,k=0,z=.007)=>[r*cos(a+k),r*sin(a+k),z];f.tri(at(.234,-.055),at(.16),at(.234,.038),i%2?ivory:"d79230");f.quad(at(.274,-.034),at(.287),at(.274,.034),at(.262),ivory);if(i%4)continue;const peak=i%8===0?.381:.329;f.tri(at(.286,-.079),at(peak),at(.286),ivory);f.tri(at(.286),at(peak),at(.286,.079),"cc7326")}const disc=f.bake(hidden,new Yn({uniforms:{grain:u.grain,clockTime:u.clockTime},vertexShader,fragmentShader,side:p}));disc.name="Active turn";disc.visible=false;disc.scale.setScalar(.92);return disc}var weave=`
 if(abs(mode-14.)<.25||abs(mode-4.)<.25){
  bool tailored=st.x>=8.;
  bool mantle=st.x>2.&&st.x<3.&&st.y<.6666;
  #ifdef CIVIC_BROCADE
  // The watch uses the large square for its damask, not a mantle seal.
  mantle=false;
  #endif
  vec2 loomUV=tailored?st-vec2(8.,0.):mantle?vec2(st.x-2.,st.y*1.5):brush.xy*1.21;
  vec3 threadMap=texture2D(embroidery,loomUV).rgb;
  float gilt=smoothstep(.21,.66,threadMap.g);
  float red=smoothstep(.035,.30,col.r-max(col.g,col.b));
  float weaveAmount=tailored?.94:mantle?.42:mode>13.?.69:red*.42;
  vec3 leaf=vec3(1.,.72,.274)*(.78+.27*key+.17*sunValue);
  leaf+=vec3(.26,.25,.18)*smoothstep(.63,.91,threadMap.g);
  c*=.96+.10*threadMap.r;
  c=mix(c,leaf,gilt*weaveAmount);
 }
`;var arc2=(n,at)=>Array.from({length:n+1},(_,i)=>at(i/n));var locks=["6e2d20","9f4124","b74f2a","d06a37"];var pearl=(m,p2,r)=>m.oval(p2,[r,r*1.09,r],"ffe4be",ENAMEL,7,4,.77);function circlet(m,small){const n=small?16:32;const band=(t,h)=>{const a=(2*t-1)*1.42;return[.096*sin(a),.15+.011*sin(a*2)**2+h,.108*cos(a)-.01]};const rows=[-.005,.001,.005].map(h=>arc2(n,t=>band(t,h)));m.join(rows[0],rows[1],gold2[1],METAL,false);m.join(rows[1],rows[2],gold2[2],METAL,false);m.tube(rows[2],.0017,gold2[3],METAL,4);const P=frame([0,.156,.1],[0,.19,1]);for(const s of[-1,1]){leaf(m,small,(u,v,h)=>P(s*(.004+.032*u),.017*u+.005*v,.002+h*.004-.006*u),gold2);const p2=[.092*s,.07,.013];m.rod(p2,shift(p2,.003*s,-.029,.004),.0026,.0017,gold2[2],METAL,5);pearl(m,p2,.0058);pearl(m,shift(p2,.003*s,-.03,.004),.009)}stone(m,small,P,.0135,garnet,gold2,1.5)}function hair(m,head,small){const{pigment,surface}=head.geometry.attributes;for(let i=0;i<surface.count;i++){const material=surface.getX(i);const r=pigment.getX(i),g=pigment.getY(i),b=pigment.getZ(i);if(material===GLAZE)pigment.setXYZ(i,.068+r*1.82,.011+g*1.53,b*1.25);if(material===SKIN)pigment.setXYZ(i,r*1.22,g*1.45,b*1.78)}function curl(points,r,dye,phase=0){wave(m,points,[.25*r,.8*r,r,.63*r,.37*r,.009*r],dye,"f4934f",Math.sign(points[2][0]),small?9:17,phase)}for(const s of[-1,1]){const p2=(x,y,z)=>[x*s,y,z];for(let i=0;i<7;i++){const k=i/6,phase=i*2.13+s,bias=s<0?.016:-.012;const lift=.013*sin(phase),fly=.018*cos(phase);curl([p2(-.014*s,.217-.022*k,.055),p2(.026,.25-.057*k+lift,.049+.04*k),p2(.065,.249-.081*k+lift,.039+.046*k),p2(.099,.203-.064*k+.48*lift,-.005+.059*k),p2(.097+bias,.145-.053*k+fly,-.073+.045*k),p2(.08+bias+.031*k,.124-.044*k+fly,-.139+.033*k),p2(.087+fly+bias,.144-.071*k+lift,-.158+.029*k)],.025-.012*k,locks[(i+1)%3],phase);if(!small&&i%2===0)curl([p2(.04,.226-.026*k,.06),p2(.084,.228-.048*k+lift,.064),p2(.122+bias,.18-.051*k+lift,.039),p2(.11+bias,.13-.044*k,-.03),p2(.148+bias,.13-.062*k+fly,-.08),p2(.147+bias,.155-.068*k+fly,-.111)],.0045,locks[1],phase)}curl([p2(.047,.197,.078),p2(.076,.175,.072),p2(.087,.141,.057),p2(.075,.117,.066),p2(.078,.087,.075),p2(.093,.068,.072),p2(.09,.05,.065),p2(.079,.044,.063)],.0077,locks[1]);curl([p2(.063,.188,.068),p2(.085,.175,.056),p2(.106,.142,.041),p2(.103,.123,.022),p2(.098,.118,.015)],.0045,locks[2])}curl([[.012,.218,.061],[.002,.199,.083],[-.02,.18,.094],[-.046,.159,.097],[-.054,.14,.088],[-.064,.127,.079],[-.07,.111,.074]],.0051,locks[0]);curl([[.031,.205,.074],[.002,.249,.048],[-.031,.264,.033],[-.084,.235,.012],[-.092,.196,-.043],[-.071,.159,-.11],[-.117,.11,-.144]],.026,locks[2],1.3)}function braid(m,small){const spine=[[-.039,.562,-.135],[-.095,.526,-.119],[-.124,.503,-.043],[-.134,.477,.039],[-.144,.433,.095],[-.146,.387,.128],[-.123,.337,.158],[-.109,.284,.162]];const at=t=>{const v=t*(spine.length-1),j=Math.min(spine.length-2,Math.floor(v));return lerp(spine[j],spine[j+1],v-j)};for(let k=0;k<3;k++){const points=arc2(small?35:56,t=>{const a=TAU*(k/3+t*3.3),r=.024-.009*t;return shift(at(t),r*cos(a),.009*sin(a)*(1-t),r*sin(a))});m.tube(points,points.map((_,i)=>.023-.009*i/points.length),locks[k],GLAZE,small?5:7);m.tube(points.map((p2,i)=>shift(p2,-.009,0,.018-.007*i/points.length)),.0024,locks[3],GLAZE,4)}m.rod(at(.95),at(1),.029,.027,gold2[2],METAL,9);m.tube([at(1),[-.105,.26,.159],[-.089,.239,.161],[-.095,.209,.154]],[.026,.027,.017,.001],locks[1],GLAZE,8)}function scarf(m,small){const colors=["661328","a41723","c72a23","df4430","832023","b71e24","de382d","862021","cf2d24","dc4229"];const section=[[.305,.15,.14],[.337,.196,.175],[.349,.206,.182],[.365,.203,.178],[.369,.196,.17],[.375,.21,.175],[.394,.214,.171],[.407,.197,.152],[.404,.18,.146],[.428,.152,.125],[.417,.066,.081]];const folds=section.map(([h,w,d],j)=>arc2(small?24:40,t=>{const a=t*TAU,s=sin(a),c=cos(a),crease=.009*sin(a*4+j*.67);return[(w+crease)*s,h+.043*s-.028*c+.014*sin(a*2+j*.16),c*(d+crease)]}));for(let j=0;j<colors.length;j++)m.join(folds[j],folds[j+1],i=>tint(colors[j],.93+.07*cos(i*.67+j)),CLOTH,false);m.tube(folds[1],.004,gold2[1],METAL,5);const wheat2=frame([.086,.365,.17],[.39,.4,1]);m.rod(wheat2(-.045,-.041),wheat2(.028,.029),.003,.002,gold2[2],METAL);for(let i=-2;i<=2;i++){for(const s of[-1,1]){const stem=i*.012;leaf(m,small,(t,v,h)=>wheat2(stem+.017*t+s*.013*t+.005*v,stem+.017*t-s*.013*t-.005*v,.003+.006*h),gold2,gold2,4)}}for(let i=0;i<14;i++){const a=-.88+.089*i;pearl(m,[.174*sin(a),.301+.064*a*a+.014*a,.18*cos(a)],.0082)}braid(m,small)}var headpieces=new WeakMap;function dressHero(art,actor,job){if(actor?.id!=="mara"||!actor.neck)return;if(!job&&headpieces.has(actor))return;const warden=!job||job==="warden";let outfit=headpieces.get(actor);if(!outfit){const head=actor.neck.children.find(part=>part.isMesh);if(!head)return;const small=mobileDisplay(),m=new Forge,cloth=new Forge;hair(m,head,small);circlet(m,small);scarf(cloth,small);const comb=m.bake(head,art.paint),wrap=cloth.bake(actor.torso,art.paint);comb.name="Vesna\u2019s comb";wrap.name="Mara \xB7 sheaf and pearls";outfit={comb,wrap};headpieces.set(actor,outfit)}outfit.comb.visible=outfit.wrap.visible=warden}var silver="f7e5c8";var ink2="321d2a";var lac="ac3025";var mirror=s=>(x,y,z)=>[s*x,y,z];var fitted=new WeakSet;function unpick(mesh,id){const{surface,position}=mesh.geometry.attributes;const attrs=Object.values(mesh.geometry.attributes);let end=0;for(let i=0;i<surface.count;i+=3){const tag=surface.getX(i);if(tag===GLAZE&&position.getZ(i)>.12&&position.getY(i)>.13)continue;if(tag!==SKIN&&tag!==ENEMY&&tag!==FUR&&tag!==GLAZE&&(id==="marshal"||id==="healer"||position.getY(i)>.12))continue;if(end!==i)for(const a of attrs){const k=a.itemSize;a.array.copyWithin(end*k,i*k,(i+3)*k)}end+=3}for(const a of attrs){a.array=a.array.subarray(0,a.itemSize*end);a.count=end}}function wheat(m,start,end,width){const point=(t,d,h)=>shift(lerp(start,end,t),d*width,-d*width*.76,h*width);wire(m,[start,end],width*.14,gold);for(const s of sides)for(let i=0;i<4;i++){const t=.17+.158*i;const foot=point(t,0,.05),tip=point(t+.23,s,.1),spine=point(t+.106,s*.43,.49);m.fan([foot,point(t+.032,s*.72,.04),tip,point(t+.169,s*.28,.18)],s<0?gilt:gold,METAL,spine);m.tri(foot,spine,tip,s<0?"fff3be":gilt,METAL)}drop(m,point(.93,0,.19),width*.33,width*.82,"fff3bd")}function lock(m,path,w,shade,light,s,small,phase=0){wave(m,path,[.36*w,w,.84*w,.62*w,.015*w],shade,light,s,small?7:13,phase)}function archer(m,small){const fan=(t,d)=>[-.128-.108*t+.037*d*sin(t*PI),.218+.187*t+.025*d*sin(t*PI),.089-.103*t-.043*t*t+.011*d];const quill=line(14,t=>fan(t,0));wire(m,quill,.0037,gilt);for(const s of sides)for(let j=0;j<14;j++){const u=j/14,k=(j+1)/14,d=s*(j%4===1?.72:1);const edge=t=>t+.047*sin(PI*t);const c=j%4<2?"593b32":"eed6b6";m.quad(fan(u,0),fan(u,.52*s),fan(k,.52*s),fan(k,0),c,CLOTH);m.quad(fan(u,.52*s),fan(edge(u),d),fan(edge(k),s),fan(k,.52*s),c,CLOTH)}wheat(m,[-.128,.206,.098],[-.076,.28,.103],.016);for(const s of sides){const p2=mirror(s);for(let j=0;j<4;j++){const v=j*.027,d=.014*sin(j*4.26+1.7*s);lock(m,[p2(.054,.182,.074-v),p2(.094,.151,.084-v),p2(.113,.119+d,.082-v),p2(.136+d,.116+d,.061-v),p2(.131+d,.133+d,.052-v)],.013,"bd5322","ffb757",s,small,j);lock(m,[p2(.089,.119,.014-v),p2(.099,.074,.011-v),p2(.129-d,.041-d,-.013-v),p2(.136-d,.059,-.016-v),p2(.126-d,.061+d,-.023-v)],.017,"b7511c","ee9740",s,small,j)}}lock(m,[[.031,.187,.093],[.013,.172,.111],[.015,.153,.114],[.006,.146,.111],[-.003,.151,.108]],.012,"d4662a","ffc572",1,small)}function mage(m,small){for(const s of sides){const p2=mirror(s);for(let i=0;i<(small?4:7);i++){const t=i/(small?3:6),z=.08-.185*t,h=.026*t+.015*s+.03*sin(13*t+s),r=.014*sin(15*t);lock(m,[p2(.01,.257,-.018),p2(.099,.251+r,z),p2(.14,.195,z-.018),p2(.118+r,.139,z-.008),p2(.154-r,.074,z+.028),p2(.133+r,.009-h,z+.071),p2(.148+r,-.061-h,z+.105),p2(.177-r,-.048-h+r,z+.084),p2(.16,-.031-h+r,z+.058)],.02+.006*sin(5*t),i%2?"e6d9d8":"c3bfd0","fff4df",s,small,i)}lock(m,[p2(.013,.205,.093),p2(.055,.246,.098),p2(.097,.221,.091),p2(.067,.174,.108),p2(.081,.148,.098),p2(.115,.144,.079)],.023,"f3e8d9","fffbf6",s,small);lock(m,[p2(.089,.181,.073),p2(.103,.145,.074),p2(.087,.111,.09),p2(.102,.074,.094),p2(.118,.076,.091)],.009,"f8eddf","ffffff",s,small);wire(m,[p2(.104,.073,.085),p2(.114,.036,.107)],.003,silver,STEEL);drop(m,p2(.114,.026,.108),.012,.021,"04569a")}const crown=line(22,t=>{const a=(t-.5)*1.89;return[.112*sin(a),.159+.017*Math.abs(sin(1.85*a)),.127*cos(a)]});wire(m,crown,.0056,silver,STEEL);drop(m,[0,.167,.131],.015,.017,"9ad1f1");drop(m,[0,.149,.126],.009,.011,"1358a0")}function guard(m,small){const roll=(q,a)=>shift(q,0,.009*sin(2*a)-.006*cos(a));m.lathe(zero,[[.146,.114,.123],[.186,.128,.131],[.22,.124,.124],[.262,.113,.102,-.019,-.023],[.284,.079,.079,-.037,-.052],[.289,.027,.043,-.049,-.071]],(j,i)=>tint(j===0?"882421":lac,.94+.08*sin(1.7*i)),CLOTH,28,0,.51,roll);for(let i=0;i<36;i++){const a=TAU*i/36;const rib=(h,r,d)=>roll([r*sin(a),h,d*cos(a)],a);wire(m,[rib(.149,.114,.124),rib(.173,.125,.131),rib(.201,.126,.13)],[.004,.009,.008],i%2?"9b2521":"b93529",CLOTH)}for(const s of sides){const p2=mirror(s);for(let j=0;j<(small?5:8);j++){const t=j/(small?4:7),d=.015*sin(11*t+s);lock(m,[p2(.086,.156,.026-.125*t),p2(.113,.105,.023-.115*t),p2(.11,.059+d,.042-.132*t),p2(.137+d,.013,.025-.121*t),p2(.12,-.043+d,.018-.128*t)],.021,"b9a186","f6e6c6",s,small,j);lock(m,[p2(.083*t,.032+.029*t,.091-.043*t),p2(.016+.076*t,.006+.034*t,.107-.042*t),p2(.014+.067*t,-.032+.035*t,.119-.036*t),p2(.038+.058*t,-.063+.033*t,.131-.021*t),p2(.01+.068*t,-.121+.045*t,.156-.028*t)],.017,"dfc6a6","fff2d1",s,small,j)}lock(m,[p2(.003,.062,.1),p2(.027,.06,.113),p2(.056,.046,.105),p2(.08,.041,.089),p2(.089,.059,.072)],.009,"e2ccb4","fff0d3",s,small)}}function healer(m,small){const edge=(a,t,d=0)=>{const fold=.008*sin(8*a+3*t),back=Math.max(0,(t-.56)/.44);return[(.154+d+fold-.041*back)*sin(a),.099+(.196+d+fold)*cos(a)-.09*back*back-.022*t,.14-.317*t-.034*(1-cos(a))+.012*cos(5*a)*t]};const n=small?24:40;let last;for(const t of[0,.025,.098,.113,.28,.46,.67,.84,1]){const arc3=line(n,u=>edge((u-.5)*4.86,t));if(last)m.join(last,arc3,i=>t===.113?"bf4e33":t<.11?"fff4d8":blend("dfbb97","f8e7c6",.5+.46*sin(39*i/n+t*3)),CLOTH,false);last=arc3}m.fan(last,"e1c2a3",CLOTH,[0,.051,-.226]);wire(m,line(n,u=>edge((u-.5)*4.86,0)),.004,"f6dfb6",CLOTH);for(const s of sides)for(let j=0;j<18;j++){const a=j*.13*s;wire(m,[edge(a,.058,.003),edge(a+s*.07,.058,.003),edge(a+s*.13,.058,.003)],.002,lac,CLOTH);const tip=edge(a+s*.11,j%2?.024:.095,.003);wire(m,[edge(a,.058,.003),edge(a+s*.065,j%2?.041:.076,.004),tip],[.001,.005,.001],lac,CLOTH)}for(let i=-4;i<=4;i++){const x=i*.014;lock(m,[[0,.223,.041],[x*.77,.204,.092],[x+.005,.17,.105-6*x*x],[x,.144+.009*sin(4*i),.101-5*x*x]],.014,"4a2924","86503c",1,small,i)}}function smith(m,small){const folds=(p2,a)=>shift(p2,0,.013*sin(a)+.023*cos(a)+.005*sin(5*a),-.014);m.lathe(zero,[[.2,.117,.138],[.24,.124,.132],[.276,.102,.107,-.02,-.032],[.295,.076,.074,-.034,-.05],[.309,.031,.035,-.043,-.08]],(j,i)=>tint("d76123",.86+.16*cos(1.45*i+j*.9)),CLOTH,26,0,.6,folds);for(const s of sides){const p2=mirror(s);wire(m,[p2(.094,.076,.014),p2(.107,.077,.035),p2(.11,.079,.045)],.004,gold);wire(m,line(18,t=>p2(.109+.016*sin(t*TAU),.062+.018*cos(t*TAU),.045)),.004,gilt,METAL,5);for(let j=0;j<(small?5:9);j++){const t=j/(small?4:8);lock(m,[p2(.02+.061*t,.025+.021*t,.089-.034*t),p2(.031+.071*t,.002+.027*t,.119-.037*t),p2(.027+.062*t,-.03+.023*t,.157-.028*t),p2(.055+.053*t,-.066+.023*t,.177-.026*t),p2(.043+.046*t,-.077+.022*t,.181-.027*t)],.021,j%3?"60504a":"9d8979","dfc3a5",s,small,j)}}}function scout(m,small){for(const s of sides){const p2=mirror(s);wire(m,[p2(.093,.075,.051),p2(.097,.049,.071)],.0025,gold);drop(m,p2(.097,.041,.077),.014,.018,"e8a447");lock(m,[p2(.018,.198,.088),p2(.041,.178,.097),p2(.077,.148,.086),p2(.067,.123,.091),p2(.08,.091,.095),p2(.067,.066,.078)],.01,"30202b","ab7050",s,small)}lock(m,[[.067,.186,.073],[.04,.173,.099],[.024,.157,.106],[.021,.143,.104],[.011,.134,.102]],.008,"2c2026","9e6249",1,small);wheat(m,[-.094,-.113,.159],[-.035,-.047,.178],.017)}function torch(m,small){const knot=[-.121,.098,-.074];const fold=(v,a)=>shift(v,0,.019*sin(a)+.041*cos(a)+.005*cos(5*a),0);m.lathe(zero,[[.121,.113,.118],[.139,.13,.131],[.157,.124,.123],[.184,.135,.127,-.006,-.01],[.206,.132,.124,-.009,-.012],[.25,.118,.104,-.017,-.022],[.278,.08,.077,-.018,-.032],[.287,.03,.034,-.023,-.036]],(j,i)=>tint(j===0||j===2?"98221d":"c53929",.97+.11*sin(i*1.71+j*.52)),CLOTH,26,0,.53,fold);m.oval(knot,[.042,.041,.054],lac,CLOTH);for(const s of sides){const path=[knot,shift(knot,-.051,.043*s,-.027),shift(knot,-.065,.062*s,-.08),shift(knot,-.071,.084*s,-.136)];m.join(path.map((q,j)=>shift(q,-.009,-.025,.014*j)),path.map(q=>shift(q,.019,.025,-.009)),"d53721",CLOTH,false);wire(m,path,.007,"8a1922",CLOTH);const p2=mirror(s);const knotAt=t=>p2(.104+.032*sin(5*t),.087-.313*t,.017+.203*sin(t*1.35)-.071*(1-t)**2);for(let j=0;j<3;j++){const plait=line(small?17:30,t=>shift(knotAt(t),.015*sin(20*t+TAU*j/3),0,.014*cos(20*t+TAU*j/3)));wire(m,plait,.016,j===1?"492c24":"261924",FUR,5)}m.oval(knotAt(1),[.027,.015,.027],gold,METAL,8,3);lock(m,[p2(.048,.188,.087),p2(.09,.147,.071),p2(.11,.103,.069),p2(.081,.082,.074),p2(.078,.051,.082),p2(.094,.029,.091)],.012,ink2,"965835",s,small)}const pin=[-.091,.164,.088];for(const s of[-1,0,1]){const base=shift(pin,0,-.015),top=shift(pin,.023*s,s?.018:.043,.005);wire(m,[base,shift(pin,.012*s,.003,.007),top],[.005,.01,.001],gilt,METAL,6)}}function marshal(m,small){const n=small?20:32;const profile=[[.113,.167,.172],[.12,.169,.173],[.127,.154,.157],[.157,.135,.138],[.165,.132,.135],[.196,.128,.131],[.242,.11,.111],[.274,.081,.085],[.292,.046,.051],[.3,.021,.022]];const turn=(q,a,i,j)=>shift(q,0,(j<4?.024:.011)*cos(a),0);m.lathe(zero,profile,(j,i)=>j===0?"9fa6aa":j===1?"273042":tint("485b77",.93+.11*sin(i*4.2)),STEEL,n,0,.52,turn,false);const at=(j,a,d=.001)=>turn([(profile[j][1]+d)*sin(a),profile[j][0],(profile[j][2]+d)*cos(a)],a,0,j);m.join(line(n,t=>at(4,t*TAU)),line(n,t=>at(5,t*TAU,.003)),gold,METAL,false);for(let i=0;i<4;i++){const a=PI*i/2;const rib=s=>line(4,t=>at(5+4*t,a+s*.013/profile[5+4*t][1],.003));m.join(rib(-1),rib(1),gold,METAL,false)}for(let i=0;i<16;i++){const a=TAU*i/16;m.oval(lerp(at(4,a,.004),at(5,a,.004),.5),[.007,.007,.007],gilt,METAL,6,3)}m.oval([0,.299,0],[.029,.017,.029],gold,METAL,9,4);m.oval([0,.103,-.064],[.104,.096,.058],ink2,FUR,11,6);for(const s of sides){const p2=mirror(s);const strap=[p2(.112,.142,.068),p2(.108,.086,.062),p2(.105,.033,.072),p2(.1,-.022,.067)];m.join(strap.map(q=>shift(q,-.013)),strap.map(q=>shift(q,.013)),"583326",CLOTH,false);const b=strap[2];wire(m,[[1,1],[-1,1],[-1,-1],[1,-1],[1,1]].map(([x,y])=>shift(b,x*.016,y*.012,.003)),.0037,gilt);for(let i=0;i<3;i++)lock(m,[p2(.002,.063,.098),p2(.019,.061,.103),p2(.035,.052,.105),p2(.056,.04,.096),p2(.07,.043+.004*i,.084)],.009+.001*i,"48241c","af7047",s,small,i)}}function scarf2(coat,id){const dye=rgb({archer:"797645",mage:"465491",guard:"374666",healer:"ecd2ac",smith:"ebc998",scout:"187978",torch:"e89d2b",marshal:"282b4a"}[id]);const{position,surface,pigment}=coat.geometry.attributes;for(let i=0;i<surface.count;i++){const tag=surface.getX(i);if(position.getY(i)<.272||!(tag===BROCADE||tag===CLOTH||tag===FUR&&id==="smith"))continue;const k=.36+.38*pigment.getY(i);pigment.setXYZ(i,.49*pigment.getX(i)+k*dye[0],.49*pigment.getY(i)+k*dye[1],.49*pigment.getZ(i)+k*dye[2])}pigment.needsUpdate=true;if(!["healer","archer","scout"].includes(id))engrave(coat,m=>{wheat(m,[-.119,.312,.165],[-.061,.376,.144],.018)})}var cuts={archer,mage,guard,healer,smith,scout,torch,marshal};function fitCompanion(art,actor){const id=actor?.recruit||actor?.id;if(!Object.hasOwn(cuts,id)||!actor.neck||fitted.has(actor))return;const head=direct(actor.neck),coat=actor.torso&&direct(actor.torso);if(!head||!coat)return;if(["torch","marshal","healer","guard"].includes(id))unpick(head,id);const{pigment,surface,position}=head.geometry.attributes;for(let i=0;i<surface.count;i++){const mat=surface.getX(i),hair2=mat===GLAZE||mat===FUR;const r=pigment.getX(i),g=pigment.getY(i),b=pigment.getZ(i);if(id==="archer"&&hair2){pigment.setXYZ(i,r*1.31,g*1.39,b*1.18);const y=position.getY(i),z=position.getZ(i);if(y>.17&&z>.04)position.setZ(i,z-(z-.04)*Math.min(.55,(y-.17)*11))}if(id==="archer"&&mat===CLOTH&&g>r)pigment.setXYZ(i,.97*g,1.08*g,b*.89);if(id==="guard"&&hair2)pigment.setXYZ(i,.24+.91*r,.17+g,.126+b);if(id==="mage"&&hair2)pigment.setXYZ(i,r*1.1,g*.95,b*.99);if(id==="smith"&&mat===CLOTH)pigment.setXYZ(i,r*1.22,g*1.84,b*1.18)}engrave(head,m=>cuts[id](m,mobileDisplay()));scarf2(coat,id);fitted.add(actor)}var company=new Set(["mara","archer","mage","guard","healer","smith","scout"]);var rests={mara:{rx:.249,ry:-.019,lx:-.273,ly:.091},archer:{rx:.318,ry:.127,lx:-.154,ly:.047},mage:{rx:.316,ry:.196,lx:-.31,ly:.128}};var builds={guard:{torso:.83,limb:.8,head:.9,crown:.55,shield:.83},smith:{torso:.8,limb:.76,head:.9,crown:.55},marshal:{torso:.83,limb:.8,head:.9,crown:.6,shield:.85},healer:{torso:.88,limb:.86,head:.91,crown:.6},scout:{torso:.87,limb:.82,head:.89,crown:.55},torch:{torso:.88,limb:.86,head:.9,crown:.55},mire:{torso:.9,limb:.83,head:.85,crown:.65,shield:.88},extra:{torso:.84,limb:.85,head:.87,crown:.65}};function buildOf(actor){if(actor.fen)return actor.ranger?builds.extra:builds.mire;return builds[actor.recruit||actor.id]}function gather(part,k,width,brow){const g=part.geometry,p2=g.attributes.position,n=g.attributes.normal,s=part.scale;for(let i=0;i<p2.count;i++){let x=p2.getX(i)*s.x,y=p2.getY(i)*s.y,z=p2.getZ(i)*s.z,nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);if(Math.abs(x)>width){x=Math.sign(x)*(width+(Math.abs(x)-width)*k);nx/=k}if(y>brow){y=brow+(y-brow)*k;ny/=k}if(z<-.07){z=-.07+(z+.07)*k;nz/=k}const length=Math.hypot(nx,ny,nz)||1;p2.setXYZ(i,x/s.x,y/s.y,z/s.z);n.setXYZ(i,nx/length,ny/length,nz/length)}p2.needsUpdate=n.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()}function pauldron(p2,i,x,y,z,sign){const out=smooth(-.012,.124,sign*x),rim=1-smooth(.07,.195,-y);p2.setXYZ(i,x*(1-.069*rim),y-.018*out*rim,z*(1-.058*rim))}function forearm(p2,i,x,y,z){const taper=1+.044*smooth(.05,0,-y)-.039*smooth(.105,.2,-y);p2.setXYZ(i,x*taper,y,z*taper)}function calf(p2,i,x,y,z){const rise=Math.exp(-(((-y-.107)/.07)**2)),ankle=smooth(.158,.254,-y);p2.setXYZ(i,x*(1+.069*rise-.036*ankle),y,z*(1+.049*rise-.032*ankle)-.006*rise)}var tailored=new WeakSet;function fitCloth(joint,x,y,z,shape,sign){for(const part of joint.children){if(!part.isMesh||tailored.has(part.geometry))continue;tailored.add(part.geometry);part.scale.x*=x;part.scale.y*=y;part.scale.z*=z;if(!shape)continue;const p2=part.geometry.attributes.position;for(let i=0;i<p2.count;i++)shape(p2,i,p2.getX(i),p2.getY(i),p2.getZ(i),sign);p2.needsUpdate=true;part.geometry.computeBoundingSphere()}}function shoulderMotion(arms){const base=arms.map(arm=>arm.shoulder.position.clone());return(p2,t,active)=>{const action=active?smooth(0,.17,t)*(1-smooth(.74,.99,t)):0;for(let i=0;i<arms.length;i++){const{shoulder,sign}=arms[i],at=base[i],goal=sign===1?p2.hand:p2.left;const reach=smooth(.13,.42,goal.z),rise=smooth(.2,.54,goal.y);const swing=smooth(.22,.51,Math.abs(goal.x)),breath=Math.sin(p2.clock*1.91+.4*sign);shoulder.position.set(at.x+sign*(.006*swing-.008*reach),at.y-.011+.025*rise+.003*breath+.006*reach,at.z+.017*reach-.005*swing+.003*sign*action)}}}function fitStance(actor){if(!actor?.arms||!actor.legs||actor.royalBoar||!(company.has(actor.id)||actor.fen))return;const build=buildOf(actor);if(!actor.moveShoulders){for(const{shoulder,elbow,hand}of actor.arms){shoulder.position.x*=.964*(build?(1+build.torso)/2:1);elbow.position.y*=1.099;hand.position.y*=1.085;const glove=hand.children.find(m=>m.isMesh&&m!==actor.sword&&m!==actor.guard);glove?.scale.multiplyScalar(1.082)}for(const{shin,foot}of actor.legs){shin.position.y*=1.102;foot.position.y*=1.082}if(build){actor.guard?.scale.multiplyScalar(build.shield??1);for(const part of actor.neck?.children??[]){if(!part.isMesh)continue;gather(part,build.crown,actor.fen?.11:.1,actor.fen?.22:.17);part.scale.multiplyScalar(build.head)}}actor.restWrists=rests[actor.id];actor.moveShoulders=shoulderMotion(actor.arms)}const w=build?.limb??1;for(const{sign,shoulder,elbow}of actor.arms){fitCloth(shoulder,1.035*w,1.069,1.038*w,pauldron,sign);fitCloth(elbow,1.073*(1+w)/2,1.081,1.067*(1+w)/2,forearm)}for(const{thigh,shin,foot}of actor.legs){fitCloth(thigh,1.095*w,1.102,1.092*w);fitCloth(shin,1.051*(1+w)/2,1.082,1.052*(1+w)/2,calf);fitCloth(foot,1.06*(1+w)/2,1,1.06*(1+w)/2)}if(build){for(const joint of[actor.torso,actor.rig])if(joint)fitCloth(joint,build.torso,1,build.torso)}}var profiles={mara:{tag:FACE,eye:[.0368,.11765],mouth:[.0011,.0438,.0273],lid:[".705,.375,.221",".931,.635,.405"]},archer:{tag:ENEMY,eye:[.03536,.114],mouth:[0,.046,.031],lid:[".704,.381,.228",".919,.583,.327"]},mage:{tag:ENEMY,eye:[.03332,.114],mouth:[0,.046,.0232],lid:[".539,.267,.162",".762,.431,.281"]}};var pulse=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));function expressionAt(out,id,event,t,time,options={}){const kind=event?.kind,active=event?.actor===id;const down=options.dead||event?.defeated?.includes(id);if(options.reduce)return out.set(0,down?1:0,0,0);if(down)return out.set(0,options.dead?1:smooth(.42,.58,t),0,0);const beat=pulse(t,.05,.285,.54,.87),push=pulse(t,.2,.41,.54,.725);const hit=options.received;if(hit?.guarded||active&&kind==="parry"&&!options.riposte)return out.set(.69+.24*push,.121+.87*pulse(t,.412,.47,.504,.557),-.5,.61*push);if(hit?.damage>0||event?.hits?.includes(id))return out.set(.34+.53*push,pulse(t,.44,.49,.56,.72),-.37,.62*pulse(t,.43,.49,.58,.81));if(active){if(kind==="guard")return out.set(.58+.38*beat,.18,-.41,.21*beat);if(kind==="move"&&id==="mara")return out.set(.59,.115,-.21,.143);if(id==="archer"&&kind==="arrow"){const focus=pulse(t,.018,.205,.349,.626);return out.set(.93*focus,.31*focus,-1.34*focus,0)}if(id==="mage"&&["lightning","frost","ember","tempest","sanctuary","vesna"].includes(kind)){const gather2=pulse(t,.022,.118,.216,.313);return out.set(-.51*gather2+.93*pulse(t,.23,.36,.54,.82),gather2,-.17,.758*pulse(t,.186,.36,.531,.725)+.08*beat)}if(options.riposte||["strike","bash","lunge","spear"].includes(kind))return out.set(.37+.66*beat,.073+.12*push,-.32,.125*beat+.785*pulse(t,.164,.355,.512,.73))}const clock=(time+(id==="archer"?1.42:id==="mage"?.83:0))%5.3;const blink=pulse(clock,3.67,3.76,3.81,3.964);if(id==="archer")return out.set(-.25,blink,.14,0);if(id==="mage")return out.set(0,blink,0,0);if(event&&kind!=="idle"&&kind!=="inspect")return out.set(.19,.02,-.1,0);return out.set(.72-1.24*pulse(clock,.27,1.72,3.83,4.5),blink,-.16+1.01*pulse(clock,.43,1.67,3.35,4.14),0)}function shaders({tag,eye:[cx,eye],mouth:[centre,lip,width],lid},archer2){const header=`
#define FACIAL_POSE
uniform vec4 expression;
`;const vertex=header+`
float falloff(float distanceToMark,float spread){
 float k=distanceToMark/spread;
 return exp(-k*k);
}
vec3 poseFace(vec3 p,float faceMode){
 float x=p.x,y=p.y,ab=abs(x);
 if(abs(faceMode-${tag}.)>.2||p.z<.027||y>.185||ab>.076)return p;
 float mask=smoothstep(.034,.065,p.z)*(1.-smoothstep(.052,.073,ab));
 float chin=mask*(1.-smoothstep(.032,.055,y))*smoothstep(-.001,.018,y);
 float jaw=mask*(1.-smoothstep(.039,.051,y))*smoothstep(-.003,.014,y);
 float h=(x-${centre.toFixed(5)})/${width};
 float corners=mask*falloff(abs(h)-.91,.56)*falloff(y-${lip},.014);
 float mouth=mask*falloff(y-${lip},.009)*falloff(h,.94);
 float cheek=mask*falloff(ab-.046,.022)*falloff(y-.081,.021);
 float brow=mask*falloff(y-.137,.011)*falloff(ab-.032,.031);
 float inner=1.-smoothstep(.011,.045,ab);
 float orbit=mask*falloff(ab-${cx},.019)*falloff(y-${eye},.0098);
 float lid=mask*falloff(ab-${cx},.023)*falloff(y-${eye},.0072);
 float rise=${archer2?"(x>0.?1.23:.38)*":""}.0087*corners+.0033*cheek;
 p+=expression.x*vec3(-sign(x)*.00265*brow*inner,(.005-.015*inner)*brow+.0021*cheek,.0039*brow*inner+.002*cheek);
 p+=expression.y*vec3(0.,-(y-${eye})*.79*orbit-.0013*lid,.0029*lid+.0014*cheek);
 p+=expression.z*vec3(sign(x)*.002*corners,rise,.00255*cheek+.0017*corners);
 p+=expression.w*vec3(.0036*sign(x)*mouth,-.0118*jaw+.0056*mouth*tanh((y-${lip})*440.),-.0045*chin-.0047*mouth+.0012*corners);
 return p;
}
`;const fragment=header+`
vec3 expressionInk(vec3 ink,vec3 rest){
 float x=rest.x-${centre.toFixed(5)},y=rest.y;
 float aa=clamp(fwidth(y)*.8,.00054,.0027);
 if(rest.z<.038)return ink;
 const vec3 pen=vec3(.116,.043,.056);
 float h=x/${width},u=abs(h);
 float dy=y-(${lip}-.00185*h*h);
 float gap=(.0018+.0039*expression.w)*pow(max(0.,1.-h*h),.72);
 float opening=(1.-smoothstep(gap-aa*.7,gap+.72*aa,abs(dy)))*(1.-smoothstep(.89,1.025,u));
 vec3 inner=mix(vec3(.136,.043,.052),vec3(.34,.083,.086),smoothstep(0.,.004,-dy));
 float teeth=smoothstep(.0001,.0018,dy)*(1.-smoothstep(.003,.0045,dy))*(1.-smoothstep(.58,.86,u));
 inner=mix(inner,vec3(.993,.813,.599),.92*teeth);
 ${archer2?`
 // Close the painted grin as Ivo takes aim.
 float grip=y-.046-.004*h-.0025*h*h;
 float press=1.-smoothstep(.005,.011,abs(grip));
 float focus=smoothstep(.2,1.,expression.x)*press*(1.-smoothstep(.96,1.2,u));
 vec3 lips=mix(vec3(.863,.51,.315),vec3(.558,.248,.179),1.-smoothstep(0.,.008,abs(grip)));
 lips=mix(lips,pen,1.-smoothstep(.0013,.0033+aa,abs(grip)));
 ink=mix(ink,lips,focus);`:""}
 ink=mix(ink,inner,opening*smoothstep(.04,.36,expression.w));
 float offset=(abs(rest.x)-${cx})/.024;
 float v=y-${eye}-.0016*offset;
 float almond=1.-min(1.,offset*offset);
 float coverage=smoothstep(.39,.95,expression.y)*(1.-smoothstep(.86,1.23,abs(offset)))*
   (1.-smoothstep(.007*almond+.0017,.011*almond+.0055,abs(v)));
 vec3 skin=mix(vec3(${lid[0]}),vec3(${lid[1]}),smoothstep(-.004,.004,-v));
 skin+=.044*cos(v*703.+x*230.);
 float line=(1.-smoothstep(.00072,.00155+aa,abs(v+.0041*almond)))*smoothstep(0.,.24,almond);
 return mix(ink,mix(skin,pen,line),coverage);
}
`;return{vertex,fragment}}function fitExpression(actor,paint){const id=actor?.id;if(!Object.hasOwn(profiles,id)||actor.expression)return false;const profile=profiles[id];const head=actor.neck?.children.find(part=>part.isMesh&&part.geometry.attributes.surface?.array.some(tag=>(tag&127)===profile.tag));if(!head?.material?.isShaderMaterial)return false;const{vertex,fragment}=shaders(profile,id==="archer");const base=head.material;const material=base===paint?new Yn({side:base.side,uniforms:{...base.uniforms}}):base;material.vertexShader=vertex+base.vertexShader;material.fragmentShader=fragment+base.fragmentShader;const weights=new Ms(0,0,0,0);material.uniforms.expression={value:weights};material.needsUpdate=true;head.material=material;actor.expression=(event,t,time,options)=>expressionAt(weights,id,event,t,time,options);return true}var lapis=["0a1026","142650","304a90","9dc1ff"];var malachite=["052c29","0b564e","35b298","ccffe0"];var vermilion=["3e1016","9f1912","f04c18","ffe494"];var cream=["805728","e3bc75","ffedba","ffffe4"];var fitted2=new WeakSet;function bell(m,p2,k,small){const rows=[[-.067,.015],[-.059,.041],[-.053,.043],[-.047,.037],[-.019,.026],[-.009,.022],[0,.011]];const n=small?7:12;m.lathe(p2,rows.map(([h,r])=>[h*k,r*k]),(j,i)=>j===0?gold2[0]:j===3?gold2[1+(i%3===0)]:gold2[2],METAL,n);m.rod(shift(p2,0,-.064*k),shift(p2,0,-.083*k),.012*k,.004*k,vermilion[2],GLOW,6)}function mitre(m,small){const n=small?24:48;const profile=[[.144,.119],[.158,.129],[.182,.142],[.218,.147],[.267,.135],[.304,.108],[.331,.067],[.345,.022]];const at=(a,j)=>{const[y,r]=profile[j],fold=.5-.5*cos(a*8);const roll=r*(1+.076*fold);return[roll*sin(a),y+(.019*fold+.014*cos(a))*Math.max(0,1-j*.23),roll*cos(a)-.008-.005*j]};const rows=profile.map((_,j)=>line(n,t=>at(t*TAU,j)).slice(0,n));for(let j=1;j<rows.length;j++){m.join(rows[j-1],rows[j],i=>{if(j===1)return gold2[i%3?1:2];const f=.5-.5*cos((i+.5)*8*TAU/n);return tint(j===2?"8e211a":"c2321c",.67+.46*f+.078*sin(i*1.7))},j===1?METAL:ENAMEL)}m.fan(rows.at(-1),gold2[1],METAL);for(let i=0;i<8;i++){const a=i*PI/4;wire(m,profile.map((_,j)=>at(a,j)),.005,gold2[2]);const arch=line(n/8,t=>at(a+t*PI/4,0));wire(m,arch,.006,gold2[2])}const top=[0,.345,-.043];m.lathe(top,[[-.004,.034],[.009,.036],[.021,.018],[.042,.006]],j=>gold2[j+1],METAL,10);const ruby=frame([0,.192,.146],[0,.24,1]);stone(m,small,ruby,.036,garnet,gold2,1.62);for(const s of sides){wire(m,[[0,.14,.131],[.043*s,.179,.134],[.065*s,.228,.124],[.033*s,.205,.15],[0,.264,.136]],[.005,.009,.002,.008,.001],gold2[2]);const pin=[s*.131,.16,.053];stone(m,small,frame(pin,[s,.14,.5]),.025,garnet);const hook=shift(pin,s*.017,-.081,-.018);wire(m,[pin,shift(pin,.017*s,-.019),hook],.004,gold2[2]);bell(m,hook,.68,small)}}function plume(m,small,P){const n=small?8:16;for(const s of sides){const edge=line(n,(t,i)=>{const nick=i>1&&i<n-1&&(i+(s<0?1:0))%(n/4)===0;return P(t,s*(.012+.988*sin(t*PI)**.72)*(nick?.57:1),0)});for(let i=0;i<n;i++){const a=P(i/n,0,1),b=P((i+1)/n,0,1);const c=i%3===0?"ffe7c5":s<0?"cfaa86":"fff2cf";m.tri(a,edge[i],edge[i+1],c,ENAMEL);m.tri(a,edge[i+1],b,i%2?c:"f7daba",ENAMEL)}}wire(m,line(n/2,t=>P(t,0,1)),.0037,gold2[2])}function diadem(m,small){const n=small?12:24;const at=(a,h)=>{const roll=sin(PI*h),fold=.009*sin(6*a+3*h);const width=.125+.058*roll-.051*h+fold;const rise=.133+.075*roll-.038*h+fold;return[width*sin(a),.113+rise*cos(a)+.029*h,.069+.072*cos(a)-.261*h+.009*sin(3*a)]};const row=h=>line(n,t=>at((t-.5)*4.2,h));let last=row(0);for(const[h,colour]of[[.032,gold2[2]],[.083,"36614b"],[.18,"60805a"],[.34,"375840"],[.51,"487055"],[.7,"20392d"],[.87,"334734"],[1,"1a302c"]]){const next=row(h);m.join(last,next,colour,h===.032?METAL:ENAMEL,false);last=next}const pin=frame([0,.188,.149],[0,.13,1]);stone(m,small,pin,.025,garnet,gold2,1.44);for(const s of sides){const edge=line(n/2,t=>at(2.1*s*t,0));wire(m,edge,.0043,gold2[2]);const hook=[.122*s,.104,.076];const P2=frame(shift(hook,s*.012,-.053,.006),[s*.71,.1,.9]);wire(m,[hook,P2(0,.029,0),P2(0,-.046,0)],.003,gold2[2]);rays(m,P2,.034,8);stone(m,small,P2,.021,amber,gold2,1.22);m.oval(P2(0,-.048),[.008,.016,.008],gold2[2],METAL,6,4)}for(let j=0;j<3;j++){plume(m,small,(t,v,h)=>[.122+(.109+.062*j)*t+.053*v,.192+(.286-.087*j)*t+.055*sin(t*PI)-.027*v,.072-(.245+.057*j)*t+.055*sin(t*PI)+.019*h+.035*v])}const P=frame([.134,.197,.084],[.7,.31,1]);rays(m,P,.058,8);stone(m,small,P,.033,amber,gold2,1.29)}var crimson=["531723","8e201c","c63721","ed6a37"];var fir=["112c2a","234637","486849","92a267"];var snow=["53454c","bc9a7c","ffe5c7","fff5d9"];var indigo=["141924","212c4b","485a82","91a1b9"];var ochre=["361722","713523","b95d27","eda951"];var wing=["26324d","706d77","d3c5b8","fff4e1"];var fur={"glassfen-thorn":["151621","293030","4e6258","94a08c"],hound:["1a141e","3e2922","ac6231","e69a57"],bear:["412224","90471c","d08639","ffd38b"],stag:["31181c","793220","b64a24","eeb15f"],ox:["2c181d","602e20","965d42","d1946b"],ram:["57413b","b88d69","eecba7","fff2d1"],ibex:["584c46","a29986","f0d3ae","fff9dc"],wolf:["202435","5a5c6b","c4b9ab","fff3dd"],crane:["283459","637ba5","d9e0e7","ffefdb"]};function dyeCloth(actor,family,dye){const coat=fur[family],eel=family==="eel";const thread=dye?.map(rgb),hair2=coat?.map(rgb),scale=eel&&indigo.map(rgb);if(!thread&&!hair2&&!scale)return;actor.root.traverse(part=>{const attr=part.geometry?.attributes;if(!attr?.surface||!attr.pigment)return;const{surface,pigment}=attr;let changed=false;for(let i=0;i<surface.count;i++){const tag=surface.getX(i);const range=tag===FUR?hair2:tag===BROCADE||tag===CLOTH?thread:tag===SCALE?scale:null;if(!range)continue;const r=pigment.getX(i),g=pigment.getY(i),b=pigment.getZ(i);const light=Math.min(3,Math.max(r,g,b)*2.6+(r+g+b)*.31);const j=Math.min(2,Math.floor(light)),k=light-j,a=range[j],c=range[j+1];pigment.setXYZ(i,.17*r+.83*mix(a[0],c[0],k),.17*g+.83*mix(a[1],c[1],k),.17*b+.83*mix(a[2],c[2],k));changed=true}if(changed)pigment.needsUpdate=true})}var uniform={bow:crimson,frostbow:snow,pike:indigo,mason:ochre,kite:indigo};function armFan(m,small,s,archer2,dye){const wing2=archer2?.77:1;for(let j=0;j<3;j++){const blade=(t,v,h)=>[s*(.056+(.148+.029*j)*wing2*t+.051*sin(PI*t)+.025*h),.005+(.135-.049*j)*wing2*t-.049*v+.052*sin(PI*t),.071-.051*j-(.156+.046*j)*t-.042*v];leaf(m,small,blade,dye,gold2,7,true)}const P=frame([s*.121,.001,.062],[s,.61,.7]);rays(m,P,.064,8);stone(m,small,P,.033,archer2?amber:garnet,gold2,1.12)}function mantle(m,small,archer2,dye){const n=small?20:36;const width=archer2?.91:1;const profile=[[.184,.39,.168],[.21,.422,.173],[.2,.451,.156],[.222,.491,.172],[.225,.501,.176],[.193,.512,.142],[.115,.44,.116]];const folds=[0,2,1,2,2,3,0];const edge=(a,j)=>{const u=cos(a),v=sin(a),k=u*u;const[x,h,z]=profile[j];const fold=.013*sin(4*a+.65*j);return[width*(x+fold)*v,h-.063*u-.048*Math.max(0,u)+.016*k+.014*sin(3*a+.44*j),width*(z+fold)*u+.013*v]};const row=j=>line(n,t=>edge(t*TAU,j)).slice(0,n);let last=row(0);for(let j=1;j<=6;j++){const next=row(j);m.join(last,next,i=>j===4?gold2[2]:tint(dye[folds[j]],.96+.11*cos(TAU*i*5/n)),j===4?METAL:ENAMEL);last=next}for(const s of sides){const stem=(t,d=0)=>{const a=s*(.044+1.24*t);return shift(edge(a,1),sin(a)*(.007+d),0,cos(a)*(.011+d))};wire(m,line(small?7:13,t=>stem(t)),.0036,gold2[2]);const count=small?4:7;for(let i=0;i<count;i++){const t=i/count;for(const sign of sides){const q=shift(stem(t+.64/count,.004),0,sign*.013);const tip=shift(stem(t+.94/count),0,sign*.024);const point=shift(stem(t+.37/count,.004),0,sign*.009);m.tri(stem(t),q,point,gold2[3],METAL);m.tri(point,q,tip,gold2[2],METAL)}}}}function pectoral(m,small,archer2,dye){mantle(m,small,archer2,dye);const z=archer2?.153:.195;for(const s of sides){const chain=line(9,t=>[s*.137*t,.25+.102*t*t,z+.012-.076*t*t]);wire(m,chain,.005,gold2[2]);if(!small)for(let i=4;i<=8;i+=2)m.oval(chain[i],[.008,.008,.008],cream[2],ENAMEL,5,3)}const c=[0,.236,z+.014],P=frame(c,[0,.09,1]);m.rod(P(0,0,-.045),P(0,0,-.003),.048,.065,lapis[1],ENAMEL,12);rays(m,P,.094,8);stone(m,small,P,.043,archer2?sapphire:garnet,gold2,1.26)}function chimes(m,small){for(const s of sides){const outer=[s*.407,.428,-.142],inner=[s*.369,.412,.005];const hook=[s*.35,.384,.087];wire(m,[outer,[s*.412,.474,-.051],inner,hook],.008,gold2[2]);wire(m,[hook,[s*.322,.361,.071],[s*.269,.262,.052]],.004,gold2[2]);bell(m,hook,1.35,small);for(let j=0;j<3;j++){const quill=(t,v,h)=>[s*(.046+.067*j+(.042+.049*j)*t+.038*v),.096+.019*j+(.233+.019*j)*t-.017*v,.201-.043*j-(.07+.014*j)*t+.029*h+.018*sin(t*PI)];leaf(m,small,quill,gold2,gold2,8,true)}const rib=[[.018*s,.073,.234],[.126*s,.118,.205],[.221*s,.155,.137],[.329*s,.242,.06]];wire(m,rib,[.011,.024,.019,.003],gold2[2])}}function circlet2(m,small,x,y,z,h,dye,gem){const n=small?24:48;const point=(a,t)=>[x*sin(a)*(1+.12*t),y+t*h*(.72+.28*cos(a*12)),z*cos(a)*(1+.074*t)];const row=t=>line(n,a=>point(a*TAU,t)).slice(0,n);const base=row(0),edge=row(.19),top=row(1);m.join(base,edge,gold2[2],METAL);m.join(edge,top,i=>dye[Math.floor(i*24/n)%2+1],ENAMEL);for(let i=0;i<12;i++){const a=i*PI/6;wire(m,[point(a-PI/12,1),point(a,1),point(a+PI/12,1)],.005,gold2[2]);wire(m,[point(a,0),point(a,1)],.004,gold2[1]);const P=frame(point(a,.52),[sin(a),.01,cos(a)]);stone(m,small,P,h*.23,i%2?cream:gem,gold2,1.59)}}function choir(m,small,archer2){if(!archer2){circlet2(m,small,.177,.235,.209,.114,lapis,garnet);for(const s of sides){const p2=[s*.201,.207,.018],hook=[s*.223,.091,.019];wire(m,[p2,shift(p2,s*.016),hook],.005,gold2[2]);stone(m,small,frame(p2,[s,.18,.41]),.044,garnet);bell(m,hook,.85,small)}}else{for(const s of sides){const pivot=[s*.192,.213,.134];wire(m,[pivot,[s*.145,.321,.173],[s*.03,.385,.188]],.009,gold2[2]);for(let i=0;i<4;i++){leaf(m,small,(t,v,h)=>[s*(.164+(.119+.028*i)*t+.042*v),.186+(.36-.057*i)*t-.029*v+.048*sin(PI*t),.115-(.139+.029*i)*t+.027*h],i%2?vermilion:lapis,gold2,7,true)}const P2=frame(pivot,[s*.86,0,1]);rays(m,P2,.087,8);stone(m,small,P2,.045,amber)}const P=frame([0,.388,.189],[0,.41,1]);rays(m,P,.103,8);stone(m,small,P,.049,sapphire,gold2,1.38)}}function visor(m,small,type){const mason=type==="mason",kite=type==="kite";if(kite){for(const s of sides){for(let j=0;j<4;j++){plume(m,small,(t,v,h)=>[s*(.13+(.176+.027*j)*t+.035*v),.198+(.314-.056*j)*t+.069*sin(PI*t)-.053*v,.057-(.313+.021*j)*t+.015*h+.031*v])}const P=frame([.161*s,.206,.06],[s,.17,.5]);rays(m,P,.083,8);stone(m,small,P,.045,sapphire,gold2)}return}const dye=mason?ochre:malachite;const gem=mason?garnet:sapphire;if(mason)circlet2(m,small,.169,.261,.169,.166,dye,gem);else circlet2(m,small,.153,.223,.146,.096,dye,gem);for(const s of sides){const pivot=[s*(mason?.157:.135),mason?.245:.211,.069];const hook=shift(pivot,s*.043,-.111,-.026);wire(m,[pivot,shift(pivot,s*.029,-.023),hook],.006,gold2[2]);bell(m,hook,mason?1.24:.91,small);const P=frame(pivot,[s,.18,.67]);rays(m,P,.056,8);stone(m,small,P,.029,gem)}}function aigrette(m,small,p2,dye,k,side=lapis){for(let i=-1;i<=1;i++){leaf(m,small,(t,v,h)=>shift(p2,k*(i*.107*t+.046*v),k*((.312-.053*Math.abs(i))*t-.022*i*v),k*(-.153*t+.038*sin(PI*t)+.024*h)),i===0?dye:side,gold2,8,true)}const P=frame(shift(p2,0,.061*k,-.007*k),[0,.61,1]);rays(m,P,.081*k,8);stone(m,small,P,.04*k,dye===vermilion?amber:garnet,gold2,1.23)}function escort(m,small,type){if(type==="crane"){const P=frame([0,.018,.316],[0,.114,1]);rays(m,P,.106,8);stone(m,small,P,.053,garnet);for(const s of sides){const hook=[s*.129,-.044,.237];wire(m,[P(),[s*.102,.088,.269],hook],.007,gold2[2]);bell(m,hook,1.05,small)}}else if(type==="bull"||type==="wolf"||type==="eel"){const serpent=type==="eel",bull=type==="bull";aigrette(m,small,[0,bull?.201:.141,serpent?.064:.161],bull?ochre:serpent?gold2:wing,bull?1.08:serpent?.89:.73)}else if(type==="sentinel"||type==="coil"){const dye=type==="sentinel"?sapphire:amber;for(const s of sides){for(let i=-1;i<=1;i++){leaf(m,small,(t,v,h)=>[s*(.155+(.224-.076*Math.abs(i))*t-.037*i*v),i*(.213*t+.045*sin(PI*t))+.048*v,.022-.167*t+.052*sin(PI*t)+.027*h],i===0?gold2:dye,gold2,8,true)}const P=frame([s*.189,0,.052],[s*.26,0,1]);rays(m,P,.071,8);stone(m,small,P,.037,garnet)}}else visor(m,small,type)}var joints={mason:"Visor",duelist:"Visor",kite:"Visor",wolf:"Brow",bull:"Brow",eel:"Antennae",crane:"Keel",sentinel:"Eye of the prison",coil:"Eye of the prison"};function fit(parent,material,name,draw){const m=new Forge;draw(m);const mesh=m.bake(parent,material||parent.material);mesh.name=name;mesh.userData.v4Fitting=true}function watch(actor,small,opening,family){const head=direct(actor.neck),armour=direct(actor.torso),bow=actor.ranger;const dye=opening?bow?fir:crimson:uniform[family]||(bow?crimson:indigo);dyeCloth(actor,family,dye);if(opening){const seam2=actor.neck.userData.crestStart;if(Number.isInteger(seam2))head.geometry.setDrawRange(0,seam2);const old=head.getObjectByName(bow?"Ibis flight":"Broken sun");if(old)old.visible=false;fit(head,armour.material,bow?"Kingfisher diadem":"Mitre of the submerged bell",m=>(bow?diadem:mitre)(m,small))}fit(armour,null,"Enamel pectoral",m=>pectoral(m,small,bow,dye));for(const{sign,shoulder}of actor.arms){fit(direct(shoulder),null,"Pinion "+sign,m=>armFan(m,small,sign,bow,dye))}}function vestFoes(art,units,state){const canvas=art.gl?.domElement;const small=mobileDisplay()||Math.min(canvas?.clientWidth||globalThis.innerWidth||Infinity,canvas?.clientHeight||globalThis.innerHeight||Infinity)<=560;const opening=units.mire?.root.name==="Fen Warden"&&!units.mire.root.userData.company;for(const unit of state.units){const actor=units[unit.id];if(unit.side!=="enemy"||!actor?.root||fitted2.has(actor))continue;const family=enemyFamily(unit.name);if(actor.royalBoar){dyeCloth(actor,family);const head=direct(actor.neck);if(opening)fit(head,null,"Bells of the fen",m=>chimes(m,small));else{const dye=family==="glassfen-thorn"?gold2:family==="ram"||family==="ibex"?snow:family==="wolf"?wing:family==="hound"?crimson:ochre;fit(head,null,"Herald plume",m=>aigrette(m,small,[0,.19,.18],dye,.54,dye))}}else if(actor.fen&&actor.neck)watch(actor,small,opening,family);else if(actor.head&&actor.limbs){dyeCloth(actor,family,actor.stave?crimson:indigo);fit(direct(actor.head),null,"Choir circlet",m=>choir(m,small,!!actor.stave))}else if(Object.prototype.hasOwnProperty.call(joints,actor.type)){dyeCloth(actor,family,uniform[family]);const host=actor.root.getObjectByName(joints[actor.type]);if(host)fit(host,null,"Processional "+actor.type,m=>escort(m,small,actor.type))}fitted2.add(actor)}}var slate=["293a53","465069","6e7675","596478"];var ice=["43799d","61b0c4","94def1","cdeaff","87bcd7","58a6d9"];var jade=["137769","29a387","78eabb","439077","236775","25939a"];var amethyst=["762f91","b183e6","ecb5f3","9550b3","552975","864fb1"];function bank(m,r,snow2=false){crag(m,r,[0,.22,0],1.36,1.14,.34,snow2?"e2edf7":r.pick(slate));for(let i=0;i<7;i++){const p2=arc(zero,2.4*i,r(.47,.71),r(.045,.181));crag(m,r,p2,r(.34,.66),r(.28,.56),.24,snow2&&i%2?"c5dcf1":r.pick(slate))}}function marsh(m,r){bank(m,r);rush(m,r,[0,.211,0],.887,17);for(let i=0;i<5;i++)rush(m,r,arc([0,.135,0],2.4*i,.415),r(.43,.88),14,i%2===0);for(let i=0;i<4;i++)lily(m,r,arc([0,.019,0],.31+.319*i,r(.84,1.02)),r(.115,.23))}function reeds(m,r){marsh(m,r);lantern(m,[.32,.211,.026],1.16)}function ruin(m,r){marsh(m,r);pillar(m,r,[-.09,.2,0],1.04,.226);lantern(m,[-.09,1.24,0],1.24);pillar(m,r,[.46,.102,.183],.45,.147,void 0,true)}function pines(m,r){bank(m,r,true);spruce(m,r,[-.16,.2,-.12],1.681);spruce(m,r,[.36,.15,.081],1.04);spruce(m,r,[-.51,.09,.303],.771)}function ridge(m,r){bank(m,r,true);tooth(m,r,[-.17,.06,-.07],.51,1.67);tooth(m,r,[.36,.07,.218],.37,.91);spruce(m,r,[-.568,.087,.266],.846)}function hamlet(m,r){bank(m,r,true);cottage(m,[.11,.201,.12],.464,"7f2c1f","b7d7ee","f1d090");spruce(m,r,[-.488,.12,-.268],1.618)}function spire(m,r){bank(m,r);const p2=[-.12,.205,.031];m.lathe(p2,[[0,.416],[.111,.422],[.18,.362],[.991,.333],[1.073,.398]],j=>["5d4151","f3bc66","eed1a6","bc7432"][j],0,8);for(const s of[-1,1])doorway(m,shift(p2,0,.175,s*.35),.316,.621,"ffb53e","ab4326");cupola(m,shift(p2,0,1.067),.391);cypress(m,r,[.412,.111,-.219],1.343,.165);cypress(m,r,[.601,.092,.162],.836,.12)}function harbour(m,r){bank(m,r);pennon(m,r,[-.23,.181,-.134],1.67,-.26);for(const[x,z]of[[-.233,.286],[.127,.23],[.37,-.13]])sack(m,[x,.213,z],.625);lantern(m,[.477,.1,.29],.817)}function skiff(m){hull(m,2.17,.66,"a3291a");strut(m,[-.189,.29,0],[-.189,1.71,0],.031,"77391d",WOOD);const a=[-.166,1.63,0],b=[-.166,.542,0],c=[.874,.702,0],d=[.221,.814,.181];m.tri(a,b,d,"f1ba65",CLOTH);m.tri(a,d,c,"d43e1e",CLOTH);m.tri(b,c,d,"9a1d18",CLOTH);strut(m,a,c,.023,gilt);lantern(m,[-.648,.321,0],.811)}function floes(m,r){for(let i=0;i<8;i++){const p2=arc(zero,i*2.4,i?r(.43,.925):0,r(.042,.108));crag(m,r,p2,i?r(.24,.632):.932,i?r(.218,.464):.683,.166,r.pick(ice.slice(2,5)))}}function seam(m,r,colours=jade){bank(m,r);for(let i=0;i<8;i++){const p2=arc(zero,i*2.4,i?.48:0,.121);shard(m,p2,i?r(.39,1.21):1.752,i?.19:.343,colours,p2[0]*.61,i)}}function glacier(m,r){seam(m,r,ice)}function storm(m,r){seam(m,r,amethyst)}function brazier(m,r){bank(m,r);m.lathe([0,.182,0],[[0,.46],[.164,.463],[.278,.311],[.644,.317],[.704,.41]],j=>j%2?gold:"46212c",GLAZE,8);firepot(m,[0,.856,0],1.07);for(const s of[-1,1])firepot(m,[s*.556,.137,.143],.597)}var shores={1:{glassfen:[ruin,reeds,spire,marsh],choir:[spire,ruin,ruin,marsh],ford:[marsh,harbour,marsh,marsh],ferry:[skiff,ruin,harbour,marsh],archive:[glacier,ruin,glacier,floes],kiln:[brazier,ruin,brazier,marsh],gate:[harbour,brazier,spire,marsh],bell:[ruin,spire,ruin,marsh]},2:{scales:[pines,hamlet,ridge,floes],furrow:[hamlet,pines,pines,floes],orchard:[pines,ridge,hamlet,floes],weir:[glacier,pines,ridge,floes],mill:[hamlet,ridge,pines,floes],letter:[harbour,pines,hamlet,floes],rope:[ridge,pines,spire,floes],honey:[hamlet,pines,hamlet,floes],saltroad:[glacier,harbour,ridge,floes],gorge:[ridge,hamlet,ridge,floes],thresh:[pines,spire,hamlet,floes]},3:{feast:[spire,skiff,harbour,reeds],witness:[harbour,spire,spire,reeds],dye:[skiff,harbour,skiff,reeds],cistern:[ruin,spire,ruin,marsh],glass:[reeds,spire,pines,marsh],hospice:[spire,ruin,harbour,reeds],lastkey:[spire,harbour,skiff,reeds],courier:[harbour,skiff,spire,reeds],salvage:[skiff,ruin,skiff,marsh],toll:[skiff,harbour,spire,reeds]},4:{quarry:[seam,storm,seam,seam],rimeway:[glacier,hamlet,glacier,floes],stormlift:[storm,harbour,storm,storm],firebird:[brazier,spire,brazier,brazier],kiln:[seam,brazier,seam,seam]},5:{mooring:[skiff,harbour,skiff,reeds],rampart:[harbour,spire,skiff,reeds],seedvault:[skiff,spire,harbour,marsh],daybreak:[spire,spire,harbour,reeds]}};var heroic={quarry:[storm,seam,ridge,storm],rimeway:[pines,glacier,ridge,floes],stormlift:[storm,storm,spire,storm],daybreak:[spire,brazier,spire,brazier]};function outerShore(art,{act,id,heroic:challenge,name,centre:[cx,cz],size:[w,d]},level){const motifs=challenge?heroic[id]:shores[act][id];const seed=[...id].reduce((n,c)=>n*31+c.charCodeAt(0),act);const r=rng(seed),batch=new Forge,shadows=[];const scale=(w+d)/14*(id==="choir"?.8:1);const sites=[[-w-2.29*scale,d*r(-.184,.445),1.08,r(-.93,-.36)],[w+2.47*scale,d*r(-.511,.247),1,r(.12,.54)],[-w*r(.61,.922),-d-2.71*scale,.836,r(-.21,.27)],[w*r(.474,.703),d+1.683*scale,.667,r(-.71,.74)]];for(const[i,[x,z,size,yaw]]of sites.entries()){const p2=[cx+x,level,cz+z],k=size*scale;const island=new Forge;motifs[i](island,r);ripple(island,[0,.016,0],1.091,.863,"c19a55");for(let j=0;j<7;j++){const q=arc(zero,r(.17,6.23),r(.961,1.279),.038);const radius=r(.055,.161);crag(island,r,q,radius,radius*1.27,.086,j%3?slate[2]:gold)}batch.stamp(island,p2,motifs[i]===skiff?yaw-.37:yaw,k);if(i<2){const side=i?1:-1;for(let j=0;j<6;j++){const q=shift(p2,r(-.46,.41)*k,0,side*k*(1.25+j*.271));const w2=k*r(.26,.54)*(1-j*.107);const frozen=act===2||id==="rimeway"||id==="archive";crag(batch,r,shift(q,0,w2*.38),w2*1.31,w2,w2*.5,frozen?r.pick(ice.slice(2,5)):r.pick(slate));if(!frozen&&act!==4&&j%2===0)rush(batch,r,shift(q,0,w2*.29),w2*1.32,9)}}shadows.push(p2[0],p2[2],1/k)}batch.bake(art.hidden,art.paint).name=name+" \xB7 Outer shore";return shadows}var palettes={1:{shade:"0d2033",light:"10817b",enamel:"118783"},2:{shade:"192750",light:"508ec4",enamel:"549ed9"},3:{shade:"310e26",light:"972e38",enamel:"c83231"},4:{shade:"191637",light:"7244a2",enamel:"9654ce"},5:{shade:"4d230e",light:"cf9231",enamel:"f6bc43"}};var tableY=-.644;function lacquer(art){return new Yn({side:p,uniforms:{gouache:art.u.gouache,pigments:art.u.pigments,sun:art.u.sun,unitPixels:art.u.unitPixels,detailTier:art.u.detailTier,reflection:art.u.reflection},vertexShader:`
   attribute float surface;
   attribute vec3 pigment;
   uniform vec3 sun;
   varying vec3 tint;
   varying vec2 along;
   varying float kind,light;
   void main(){
    kind=surface;tint=pigment;
    vec2 tangent=vec2(normal.z,-normal.x);
    along=length(tangent)>.001?vec2(dot(position.xz,normalize(tangent)),position.y):position.xz;
    light=.76+.19*abs(dot(normal,sun))+.08*abs(normal.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:art.illumination.paintMap+`
   uniform float unitPixels,detailTier,reflection;
   varying vec3 tint;
   varying vec2 along;
   varying float kind,light;
   void main(){
    bool enamel=kind>7.5;
    vec2 uv=along*vec2(.193,.594)+vec2(.428,.617);
    uv.y+=.061*sin(along.x*1.43);
    float pressure=detailTier>.58&&reflection<.5?smoothstep(116.,310.,unitPixels):0.;
    vec3 loaded=layDetail(vec2(enamel?0.:1.,0.),uv,pressure);
    float bristle=texture2D(gouache,along*vec2(.317,1.643)).g-.54;
    float chip=smoothstep(.074,.197,bristle);
    vec3 tone;
    if(enamel){
     tone=tint*(.69+.69*loaded.g)+.096*loaded;
     tone+=vec3(.157,.174,.208)*bristle;
     tone+=vec3(.174,.093,.032)*chip*smoothstep(.173,.254,along.y);
    }else if(kind>6.5){
     tone=tint*(.31+.83*loaded)+vec3(.236,.116,.076)*bristle;
     tone+=vec3(.237,.134,.054)*chip;
     tone+=vec3(.151,.078,.046)*smoothstep(.565,.874,loaded.g);
    }else{
     // Scuffed leaf lets a little red clay show through the gold.
     tone=tint*(.448+.627*loaded)+vec3(.245,.296,.214)*bristle;
     tone+=vec3(.068,.116,.121)*(chip+.68*loaded.g);
     tone=mix(tone,vec3(.393,.166,.083),.59*(1.-smoothstep(-.167,-.042,bristle)));
    }
    gl_FragColor=vec4(tone*light,.28);
   }`})}function mount(art,profile){const board=new Forge;const{enamel}=palettes[profile.act];const band=profile.act===5?METAL:ENAMEL;const rows=[[.035,-.632,"241b2c",WOOD],[.143,-.542,"94602d",METAL],[.176,-.486,"f1bb54",METAL],[.176,-.445,"46201c",WOOD],[.106,-.409,"481920",WOOD],[.119,-.177,"742526",WOOD],[.152,-.134,"c79446",METAL],[.152,-.095,tint(enamel,.47),ENAMEL],[.117,-.047,enamel,band],[.129,.249,"ad6d2c",METAL],[.146,.285,"f6c869",METAL],[.134,.316,"cb8837",METAL],[.092,.316,enamel,band],[.041,.316,"f6d28a",METAL],[-.002,.307,"a4652e",METAL],[-.016,.261,"15364c",ENAMEL],[-.016,-.116,"13243d",ENAMEL]];const rise=y=>y+(profile.lift??0)*Math.max(0,(y+.095)/.411);const rims=rows.map(([offset,height])=>outline(offset,rise(height),profile));for(let i=1;i<rows.length;i++)board.join(rims[i-1],rims[i],rows[i-1][2],rows[i-1][3]);board.fan(rims[rims.length-1],"16314a",ENAMEL);const corners=outline(.143,0,profile);for(let i=0;i<corners.length;i++){const a=corners[i],b=corners[(i+1)%corners.length];const wide=i%2===0;const point=(t,y)=>shift(lerp(a,b,t),0,rise(y));for(const t of wide?[.046,.954]:[.5]){const w=wide?.014:.135;for(const s of[-1,1]){board.tri(point(t,.225),point(t+s*w,.102),point(t,.102),s>0?"eab957":"b97b29",METAL);board.tri(point(t,.102),point(t+s*w,.102),point(t,-.022),s>0?"80501d":"e4ad56",METAL)}}}board.bake(art.hidden,lacquer(art)).name=profile.name+" \xB7 Lacquer and gold leaf"}function table(art,profile){const{name,centre,size,chamfer,act}=profile;const{light,shade}=palettes[act];const shadows=outerShore(art,profile,tableY);const material=new Yn({uniforms:{gouache:art.u.gouache,pigments:art.u.pigments,ground:{value:[...centre,...size]},chamfer:{value:chamfer},lightWash:{value:rgb(light)},shadeWash:{value:rgb(shade)},shadows:{value:shadows}},vertexShader:`
   varying vec2 pos;
   void main(){
    vec4 world=modelMatrix*vec4(position,1.);
    pos=world.xz;
    gl_Position=projectionMatrix*viewMatrix*world;
   }`,fragmentShader:art.illumination.paintMap+`
   varying vec2 pos;
   uniform vec4 ground;
   uniform float chamfer;
   uniform vec3 lightWash,shadeWash,shadows[4];
   float hairline(float d,float width,float aa){
    return (1.-smoothstep(max(0.,width-aa),width+aa,abs(d)))*min(1.,width/aa);
   }
   float star(vec2 p){
    p=abs(p);
    vec2 q=abs(vec2(p.x-p.y,p.x+p.y))*.7071;
    return min(max(p.x,p.y)+4.8*min(p.x,p.y),1.53*(max(q.x,q.y)+4.8*min(q.x,q.y)));
   }
   float punch(vec2 p,float size){
    return 1.-smoothstep(size*.74,size,star(p));
   }
   void main(){
    vec2 plane=pos-ground.xy;
    vec2 edge=abs(plane-vec2(.26,-.13))-ground.zw;
    float distance=max(max(edge.x,edge.y),.7071*(edge.x+edge.y+chamfer));
    vec2 p=plane*(8.7/(length(ground.zw)-.36*chamfer));
    float r=length(p);
    float aa=clamp(.7*fwidth(r),.005,.13);
    vec2 panel=mat2(.925,.38,-.38,.925)*p;
    vec2 drag=.079*sin(p.yx*vec2(.37,.41));
    float stroke=texture2D(gouache,panel*vec2(.073,.132)+drag).g-.54;
    float wash=texture2D(gouache,p.yx*.19).g-.54;
    vec3 undercoat=layPaint(vec2(0.),panel*vec2(.052,.084)+drag+.38);
    vec3 scumble=layPaint(vec2(0.),p*vec2(.102,.127)-drag+.786);
    vec3 paint=mix(undercoat,scumble,.32+stroke*.71);
    float value=dot(paint,vec3(.24,.54,.22))-.32;
    float grain=value*.74+.72*stroke+.28*wash;

    // Light falls from the far left. A warmer reflection picks out
    // the bottom of the case, above the table's brushed undercoat.
    float key=clamp(.48-dot(p,vec2(.043,.027))+.59*grain,0.,1.);
    float lamp=1.-smoothstep(6.1,19.4,r+2.3*grain);
    vec3 dye=mix(shadeWash,lightWash,.12+.83*key);
    vec3 colour=mix(.32*shadeWash,dye,.14+.86*lamp);
    colour+=vec3(.119,.165,.16)*grain*(.39+.86*lamp);
    colour+=vec3(.04,.074,.079)*(paint-vec3(.21,.28,.54))*lamp;
    float bounce=exp(-.55*max(0.,distance-.7));
    colour+=vec3(.145,.105,.057)*bounce*(.51+.68*key+grain);

    // An interrupted gilt scale, with small eight-point stars at
    // the cardinal divisions. The undercoat shows through worn leaf.
    float angle=atan(p.y,p.x)*.159154943;
    float arc=(fract(angle*16.+.5)-.5)*3.72;
    float dial=r-9.56+.051*wash;
    float tick=abs(fract(angle*192.+.5)-.5)*.314;
    float gap=smoothstep(.29,.52,abs(arc));
    float leaf=hairline(dial-.084,.018,aa)+.67*hairline(dial+.077,.012,aa);
    leaf+=.63*hairline(dial-.22,.009,aa);
    leaf+=hairline(tick,.013,aa)*(1.-smoothstep(.05,.09,abs(dial)));
    leaf=leaf*gap+.52*hairline(length(vec2(arc,dial))-.233,.013,aa);
    leaf+=1.32*punch(vec2(arc,dial),.349);
    leaf+=.47*hairline(r-11.77+.06*wash,.012,aa);
    vec2 cell=floor(panel*.537);
    vec2 jitter=fract(sin(vec2(dot(cell,vec2(7.17,23.43)),dot(cell,vec2(27.71,9.67))))*349.358);
    vec2 speck=fract(panel*.537)-.21-jitter*.58;
    float pin=punch(speck,.022+.076*pow(jitter.x,4.));
    float wear=smoothstep(-.18,.15,grain+wash*.8);
    vec3 foil=mix(vec3(.513,.33,.156),vec3(.979,.812,.45),wear);
    float gilding=(.58*leaf+.87*pin)*(.26+.74*wear)*smoothstep(.59,2.19,distance);
    colour=mix(colour,foil,min(.86,gilding)*(.42+.58*lamp));
    colour*=.23+.77*smoothstep(.02,1.35,distance+.19*stroke);
    colour*=1.-.53*exp(-max(0.,distance)*2.83);
    // Soft contact beneath the four small islands. Kept on the cloth
    // so the silhouettes never cast a shadow over the playing surface.
    for(int i=0;i<4;i++){
     vec2 q=(pos-shadows[i].xy)*shadows[i].z-vec2(.17,-.065);
     colour*=.29+.71*smoothstep(.08,2.1,dot(q,q)+.16*stroke);
    }
    gl_FragColor=vec4(colour,0.);
   }`});const cloth=new Un(new gl(110,110),material);cloth.rotation.x=-Math.PI/2;cloth.position.y=tableY;cloth.name=name+" \xB7 Indigo table";art.hidden.add(cloth)}function basin(art,profile=glassfen){mount(art,profile);table(art,profile);const edge=outline(.006,0,profile);const verts=[];for(let i=0;i<edge.length;i++){const a=edge[i],b=edge[(i+1)%edge.length];verts.push(0,0,0,a[0],-a[2],0,b[0],-b[2],0)}const geometry=new In;geometry.setAttribute("position",new wn(verts,3));return geometry}function stageBoard(art,profile){if(!profile)return;art.diorama=profile;art.water.geometry.dispose();art.water.geometry=basin(art,profile)}function lensShader(){return`
uniform vec4 lensPlane; // horizontal axis, offset, clear half-width
uniform vec4 lensPrior;
uniform float lensHold;
uniform vec4 lensFrame; // world width and height, cosine and sine of pitch
uniform vec3 lensSpec;  // falloff, aperture in raster pixels, eye minus near
uniform float lensTilt;

// A single continuous circle of confusion. The distance comes from the
// painted surface, not a cutout around the feet or a band across the window.
float defocus(vec2 uv,float z){
 vec2 screen=(uv-.5)*lensFrame.xy;
 float forward=(lensSpec.z-z*depthRange)*lensFrame.z-screen.y*lensFrame.w;
 // Both subjects share the board contribution to tilt, even when their
 // action axes differ. Blend defocus without sweeping a plane across them.
 vec2 ground=vec2(screen.x,forward);
 float tilt=(-screen.y/max(.1,lensFrame.w)-forward)*lensTilt*lensPlane.y;
 float d=abs(dot(ground,lensPlane.xy)+tilt-lensPlane.z);
 float t=smoothstep(lensPlane.w,lensPlane.w+lensSpec.x,d);
 float blur=t*mix(.46,1.,t);
 if(lensHold>0.){
  float prior=abs(dot(ground,lensPrior.xy)+tilt-lensPrior.z);
  float p=smoothstep(lensPrior.w,lensPrior.w+lensSpec.x,prior);
  blur=mix(blur,p*mix(.46,1.,p),lensHold);
 }
 return blur;
}

// Extend the near blur a fraction of its radius onto the surface behind it.
// Otherwise a blurred moving sleeve can still leave a razor-sharp contour.
float foreground(vec2 offset,float z){
 vec2 uv=clamp(tex+offset*pixel,.5*pixel,1.-.5*pixel);
 float other=textureLod(sceneDepth,uv,0.).r;
 return smoothstep(.12,.6,(z-other)*depthRange)*defocus(uv,other);
}

// A sharp foreground occludes a soft backdrop. An out-of-focus foreground
// can blend with the colours behind it, including at hair and cloak edges.
vec4 lensTap(vec2 offset,float lod,float z,float reach){
 vec2 uv=clamp(tex+offset*pixel,.5*pixel,1.-.5*pixel);
 float other=textureLod(sceneDepth,uv,0.).r;
 float nearer=smoothstep(.045,.38,(z-other)*depthRange);
 float cover=smoothstep(.46*reach,1.12*reach,defocus(uv,other));
 float weight=mix(1.,cover,nearer);
 vec3 tap=textureLod(picture,uv,lod).rgb;
 // Accumulate a little more light from gold and enamel than from shadow.
 weight*=1.+.34*dot(tap,vec3(.27,.59,.14));
 return vec4(tap,1.)*weight;
}

vec3 developLens(vec3 colour,vec3 pigment){
 if(lensSpec.y<=0.)return colour;
 float z=texelFetch(sceneDepth,ivec2(gl_FragCoord.xy),0).r;
 float blur=defocus(tex,z);
 if(blur<.7&&lensSpec.y>2.){
  vec2 side=vec2(.21,.08)*lensSpec.y;
  vec2 up=vec2(-side.y,side.x);
  float nearField=foreground(side,z)+foreground(-side,z)+foreground(up,z)+foreground(-up,z);
  float spread=(1.-smoothstep(.36,.7,blur))*smoothstep(2.,4.,lensSpec.y);
  blur+=max(0.,nearField*.25-blur)*spread;
 }
 float radius=lensSpec.y*blur;
 if(radius<=.12)return colour;
 // Keep the same aperture pattern throughout a shot. A soft, overlapping
 // footprint on the existing colour pyramid fills gaps between the taps
 // without a stippled rim or a sharp duplicate of the original silhouette.
 float lod=max(0.,log2(radius*.46));
 vec3 centre=textureLod(picture,tex,lod).rgb;
 vec4 sum=vec4(mix(pigment,centre,min(1.,lod)),1.);
 vec2 disk=vec2(1.,0.);
 const mat2 stepAngle=mat2(-.737368879,.675490294,-.675490294,-.737368879);
 int pairs=detailTier<.6?4:8;
 for(int i=0;i<8;i++){
  if(i>=pairs)break;
  disk=stepAngle*disk;
  float t=(float(i)+.5)/float(pairs);
  float r=sqrt(t);
  vec2 offset=disk*(radius*r);
  float reach=blur*r;
  sum+=exp(-1.35*t)*(lensTap(offset,lod,z,reach)+lensTap(-offset,lod,z,reach));
 }
 return mix(colour,sum.rgb/sum.a,smoothstep(.12,1.48,radius));
}
`}function aperture(radius,{detailed,px,mode},coarse,wide=false){if(!detailed)return Math.min(1.4,radius*px);const limit=coarse&&mode!=="high"||mode==="balanced"?2.17:coarse?3.52:wide?6.6:7.92;return Math.min(limit,radius)*px}var panel={preamble:lensShader()+`
 uniform sampler2D gouache,grain;
 const vec3 toneWeights=vec3(.266,.624,.11);
 float toneOf(vec3 a){return dot(a,toneWeights);}
 // Put ink on the farther side of a silhouette. Subtract the slope of
 // each plane so a flat, tilted tile doesn't get a dark wash by mistake.
 float contour(vec2 stepUV,float z){
  float a=textureLod(sceneDepth,tex+stepUV,0.).r;
  float b=textureLod(sceneDepth,tex-stepUV,0.).r;
  return smoothstep(.07,.38,(2.*z-a-b)*depthRange);
 }
 `,paint:`
 // Scale from the visible panel so that Retina changes the resolution of
 // a brush impression but never the size of the mark.
 vec2 canvas=tex*vec2(pixel.y/pixel.x,1.);
 vec2 slant=mat2(.93,.367,-.367,.93)*canvas;
 float mark=texture2D(gouache,slant*vec2(3.6,5.3)).g;
 float bristle=clamp((mark-.54)*4.6,-1.,1.);
 float tooth=texture2D(gouache,canvas*vec2(12.,16.)).g-.54;
 float light=toneOf(c);
 float broken=.82*bristle+tooth;
 // Break up the value transitions, flecking the light side of a stroke
 // with warm shell and the exposed dark side with ultramarine.
 float lit=light+.074*broken;
 float levels=lit*8.;
 float value=(floor(levels)+smoothstep(.31,.69,fract(levels)))/8.;
 float load=smoothstep(.044,.29,light)*(1.-.69*smoothstep(.71,.97,light))*(.19+.81*smoothstep(.01,.16,ink.a));
 c+=load*(value-light)*vec3(.87,.818,.634);
 c+=load*vec3(.031,.011,-.023)*bristle;
 vec3 ridge=ink.rgb-mid;
 float line=smoothstep(.027,.168,abs(toneOf(ridge))+.034*broken);
 c+=line*clamp(ridge,vec3(-.15),vec3(.18))*.082;
 if(lensSpec.y>=0.){
  // Vary the nib with the paper tooth, never with the animation clock.
  float z=textureLod(sceneDepth,tex,0.).r;
  vec2 nib=pixel*clamp(.0013/pixel.y,.84,2.35);
  float edgeInk=max(contour(vec2(nib.x,0.),z),contour(vec2(0.,nib.y),z));
  float hatch=smoothstep(.038,.17,-toneOf(ridge)-.021*broken);
  float stroke=max(.57*edgeInk,.39*hatch)*(.86+.22*broken);
  vec3 umber=mix(vec3(.069,.065,.12),vec3(.206,.095,.066),smoothstep(.02,.34,c.r-c.b));
  c=mix(c,min(c,umber),stroke*smoothstep(.018,.19,ink.a));
 }
 c=developLens(c,ink.rgb);
 // Chiaroscuro with a restrained, creamy highlight. The table stays dark.
 float shadow=1.-smoothstep(.085,.43,toneOf(c));
 c=mix(c,vec3(.054,.065,.15),.179*shadow);
 if(lensSpec.y>=0.){
  vec2 paper=texture2D(grain,canvas*4.).gb-.5;
  float body=smoothstep(.035,.38,toneOf(c));
  c=mix(vec3(toneOf(c)),c,.94);
  c+=vec3(.045,.028,.009)*body;
  c+=(paper.x*.105+paper.y*.058+(grit-.5)*.037)*(.26+.74*body);
 }else c=mix(vec3(toneOf(c)),c,1.082);
 c-=.27*max(vec3(0.),c-vec3(.87,.804,.68));
 c*=1.-.115*smoothstep(.36,1.54,dot(v,v));
 `};var portraitDetail=`
#define CLOSE_PORTRAITS
${paintSampling}
vec3 resolvePigment(sampler2D plate,vec2 uv,vec3 original){
 if(reflection>.5||detailTier<=.58)return original;
 return magnifiedPaint(plate,uv,original);
}
`;var paintMap=`
uniform sampler2D gouache,pigments;
vec3 layPaint(vec2 panel,vec2 uv){
 vec2 q=fract(uv*.5)*2.-1.;
 vec2 p=panel*.5+.015+.47*(1.-abs(q));
 vec2 slope=sign(q)*vec2(-.47,.47);
 return textureGrad(pigments,vec2(p.x,1.-p.y),dFdx(uv)*slope,dFdy(uv)*slope).rgb;
}
// Preserve each broad stroke and pick up the bristle ridges from a
// much finer pass through the same pigment. A short difference across
// the stroke leaves the mean colour of the glaze unchanged.
vec3 layDetail(vec2 panel,vec2 uv,float pressure){
 vec3 body=layPaint(panel,uv);
 if(pressure>0.){
  vec2 stroke=mat2(.96,.28,-.28,.96)*uv*4.+vec2(.372,.694);
  vec2 lift=vec2(.002,.004);
  vec3 ridge=layPaint(panel,stroke-lift)-layPaint(panel,stroke+lift);
  body+=pressure*clamp(.34*ridge,vec3(-.095),vec3(.095));
 }
 return body;
}
`;var tempera=`
 {
  float value=dot(c,vec3(.26,.63,.11));
  float shadeWash=1.-smoothstep(.1,.61,value);
  vec3 ink=vec3(.042,.061,.142);
  vec3 cold=vec3(.102,.202,.384);
  vec3 vellum=vec3(.976,.845,.614);
  float pressure=detailTier>.58&&reflection<.5?smoothstep(168.,347.,unitPixels):0.;
  // Pale gesso on the upper planes, an ultramarine ground on cut stone.
  if(mode<.5){
   float chalk=smoothstep(.42,.75,col.r+.12*col.g+.12*tooth);
   float cut=value+.13*tooth+.024*broad;
   float midtone=smoothstep(.16,.46,cut);
   float height=smoothstep(.39,.75,cut);
   vec3 mineral=mix(ink,cold,midtone);
   mineral=mix(mineral,vec3(.517,.631,.704),height);
   vec3 gesso=mix(vec3(.271,.143,.109),vellum,smoothstep(.17,.77,cut));
   vec3 washStone=mix(mineral,gesso,chalk);
   // Pull a light, angular step along each bevel. Leave snow white.
   float raised=smoothstep(.54,.65,key+.113*tooth)*smoothstep(.2,.61,fres);
   washStone+=vec3(.18,.137,.065)*raised;
   float topPlane=smoothstep(.67,.98,n.y);
   // Keep the walking surface quieter than the relief on vertical faces.
   vec3 stone=col*(.65+.31*key+.045*tooth)+vec3(.012,.043,.079);
   c=mix(c,washStone,.56*(1.-smoothstep(.57,.93,col.b)));
   c=mix(c,stone,.69*topPlane);
   if(reflection<.5){
    // Flat, chisel-shaped strokes in the direction of the stone bed.
    // Larger and more colourful in the reveals between landings.
    vec2 cutUV=brush.xy*vec2(.316,.495)+col.gr*1.73;
    cutUV+=.036*sin(brush.yx*vec2(2.3,1.86));
    bool warm=col.r>.48&&col.r>col.b*1.02;
    vec3 loaded=layDetail(vec2(warm?1.:0.,0.),cutUV,pressure);
    float frost=smoothstep(.55,.87,col.b)*smoothstep(.54,.84,col.g);
    // Let whole dabs of the original paint show on large planes. The
    // raised edges catch a separate, light blue dry brush.
    float sunlit=smoothstep(.16,.62,key+.13*loaded.g);
    float gleam=smoothstep(.28,.62,loaded.b+.25*loaded.g);
    vec3 skylight=mix(vec3(.47,.52,.67),vec3(1.14,1.12,1.),.31*topPlane+.69*sunlit);
    vec3 flake=warm?vec3(.94,.6,.34):vec3(.32,.54,.6);
    vec3 body=loaded*skylight+flake*(.052+.11*gleam)*topPlane;
    body+=flake*smoothstep(.44,.79,loaded.g)*(.21+.26*raised);
    c=mix(c,body,(.86-.18*topPlane)*(1.-.86*frost));
    c+=vec3(.18,.114,.028)*raised*sunlit;
   }
   relief*=1.-.77*topPlane;
  }else if(abs(mode-1.)<.25){
   // Bands of ochre and cream on an undercoat of red bole.
   float gilt=smoothstep(.073,.34,col.r-col.b);
   vec3 ochre=layDetail(vec2(1.,0.),brush.xy*vec2(.37,.63)+col.rg,pressure);
   float buff=smoothstep(.19,.61,.34*value+.34*key+.42*ochre.g);
   vec3 foil=mix(vec3(.462,.164,.078),vec3(.98,.698,.274),buff);
   foil+=vec3(.117,.241,.256)*smoothstep(.64,.86,ochre.g+.28*key);
   c=mix(c,foil*(.59+.52*ochre),.84*gilt);
  }else if(abs(mode-7.)<.25){
   vec2 board=brush.xy*vec2(.244,.942);
   vec3 grain=layDetail(vec2(1.,0.),board+.09*sin(brush.xy),pressure);
   vec3 chestnut=vec3(.32,.135,.084)+vec3(.5,.49,.38)*grain*grain.g;
   c=mix(c,chestnut*(.65+.55*key),.66);
  }else if(abs(mode-2.)<.25||abs(mode-4.)<.25||mode>11.5){
   // Preserve heraldic colours. Build the folds out of two lighter tints
   // of the same pigment with a last narrow line of shell gold.
   float red=smoothstep(.08,.43,col.r-max(col.g,col.b));
   vec3 hue=mix(base,vec3(.754,.101,.075),.62*red);
   float line=smoothstep(.31,.46,key+.12*tooth);
   vec3 robe=hue*(vec3(.541,.483,.576)+vec3(.615,.528,.402)*line);
   robe+=vec3(.431,.281,.097)*smoothstep(.81,.957,fres+.072*tooth);
   c=mix(c,robe,mode<5.?.548:.24);
   if(abs(mode-2.)<.25&&reflection<.5){
    vec3 leaf=layDetail(vec2(1.),brush.xy*vec2(.4,-.32),pressure);
    c=mix(c,leaf*(.64+key*.63),red*.59);
   }
  }
  // One brush impression in the unposed coordinates of the sculpt.
  // Leave faces, icon paintings and the light of spells untouched.
  if(reflection<.5&&(mode<2.5||mode>11.5||abs(mode-4.)<.25||abs(mode-7.5)<.75)){
   c+=shadeWash*vec3(.021,.019,.054);
   c*=vec3(.962,.951,.982);
   bool robe=abs(mode-4.)<.25||mode>11.5;
   bool grainWood=abs(mode-7.)<.25;
   vec2 panel=brush.xy;
   if(robe||grainWood)panel=panel.yx;
   vec2 direction=mat2(.963,.269,-.269,.963)*panel;
   vec2 uvPaint=direction*(robe?vec2(.46,.72):grainWood?vec2(.228,.561):vec2(.293,.394));
   float mark=texture2D(gouache,uvPaint).g;
   float bristle=clamp((mark-.54)*4.,-1.,1.);
   float ridge=smoothstep(.626,.798,mark);
   // Thin ochre at the high edge and blue-grey in the exposed gaps.
   // Build colour from the local pigment to preserve the heraldry.
   float strength=abs(mode-1.)<.25?.39:robe?.86:.72;
   vec3 dry=vec3(.076,.061,.047)+.317*c;
   c+=strength*(dry*bristle+ridge*vec3(.109,.072,.027));
   c+=strength*vec3(.0,.011,.043)*max(0.,-bristle);
  }
 }
`;var sea=`
 {
  float ripple=smoothstep(.239,.632,wave+chop*.63+.06*b.x);
  vec3 lake=mix(vec3(.018,.065,.171),vec3(.063,.322,.396),n.x+.17*wave);
  lake+=vec3(.22,.142,.044)*ripple*(.12+.61*left);
  c=mix(c,lake,.62*(1.-.48*edge)*(1.-mineral));
  vec2 pigmentUV=v*vec2(.137,.456)+vec2(.012,-.026)*t;
  float stroke=texture2D(gouache,pigmentUV+.032*n.xy).g;
  c+=vec3(.117,.219,.257)*(stroke-.51)*2.42*(1.-.7*edge);
  vec3 oil=layPaint(vec2(0.,1.),v*vec2(.121,.217)+.026*n.xy+vec2(.006,-.012)*t);
  c=mix(c,oil*(.66+.31*daylight),.64*(1.-.75*edge)*(1.-mineral));
 }
`;var river=`
 {
  vec3 lake=mix(vec3(.033,.059,.193),vec3(.079,.307,.481),tideLight);
  c=mix(c,lake,.78-.44*shoal);
  vec2 pigmentUV=drift*vec2(.137,.456)+vec2(.012,-.026)*t;
  float stroke=texture2D(gouache,pigmentUV+.036*a.xy).g;
  c+=vec3(.113,.228,.276)*(stroke-.51)*2.62;
  vec2 bend=vec2(.012*slip,.018*roll+.041*sin(drift.x*.93+.37*t));
  vec3 oil=layPaint(vec2(0.,1.),drift*vec2(.146,.224)+bend+vec2(.009,-.011)*t);
  c=mix(c,oil*(.77+.29*lit),.83-.31*shoal);
 }
`;var stars=`
  vec2 cell=floor(chart);
  float mark=sin(dot(mod(cell,repeats),vec2(8.113,79.526)));
  vec2 point=abs(fract(chart)-.5-.287*vec2(mark,sin(mark*21.7)));
  float size=.027+.038*pow(abs(mark),4.);
  float diagonal=abs(point.x-point.y);
  float crossStar=min(max(point.x,point.y)+min(point.x,point.y)*4.6,
    1.17*(point.x+point.y)+3.63*diagonal);
  float gleam=1.-smoothstep(size*.73,size,crossStar);
  float distant=1.-smoothstep(.009,.024,length(point));
  vec3 leafTint=vec3(1.,.738,.324);
  pigment+=leafTint*(gleam*.468+distant*.186)*pulse*stain;
`;var lateSky=`
 {
  float stain=smoothstep(.163,2.34,h+.3*scribble);
  vec3 dusk=mix(vec3(.149,.238,.349),vec3(.051,.084,.178),smoothstep(.783,4.8,h));
  vec3 pigment=mix(horizon,dusk+.11*scribble,stain);
  float skyPaint=texture2D(gouache,vec2(u*6.,h*.159)).g;
  pigment+=stain*vec3(.214,.204,.21)*(skyPaint-.51);
  float repeats=48.;
  vec2 chart=vec2(u*repeats,h*.68);
  float pulse=.839+.146*cos(clock*.711+5.*cloud.r);
  ${stars}
  c=pigment;
 }
`;var sky=`
 {
  float stain=smoothstep(-.008,.229,h+.018*bark);
  vec3 dusk=mix(vec3(.158,.247,.362),vec3(.047,.073,.159),smoothstep(.114,.579,h));
  vec3 pigment=mix(horizon*.81,dusk,stain)+.043*(cloud.r-.5)+.019*(leaf.g-.5);
  float skyPaint=texture2D(gouache,p*vec2(2.,1.627)).g;
  pigment+=stain*vec3(.214,.204,.21)*(skyPaint-.51);
  float repeats=12.;
  vec2 chart=p*vec2(repeats,5.);
  ${stars}
  gl_FragColor.rgb=pigment;
 }
`;function workshop(art){const mounts=new Map;let disc,current;const fitted3=new WeakSet;function sizeHead(actor,scale){if(!actor?.neck||fitted3.has(actor.neck))return;for(const part of actor.neck.children)if(part.isMesh)part.scale.multiplyScalar(scale);fitted3.add(actor.neck)}const girth={Cuirass:.88,Tassets:.88,"Split tabard":.88,Cuisses:.83,Greaves:.85,Pauldron:.84,Brace:.86,Boot:.92,Hauberk:.86,Breeches:.84,Sabatons:.86,"Lamellar shoulder":.84,Bracer:.87};function slimKnight(actor){const joint=actor?.limbs?actor.head:["mason","kite","duelist"].includes(actor?.type)?actor.root.getObjectByName("Visor"):null;if(!joint||fitted3.has(joint))return;for(const part of joint.children)if(part.isMesh)part.scale.multiplyScalar(.82);actor.root.traverse(part=>{const k=part.isMesh&&Object.hasOwn(girth,part.name)&&girth[part.name];if(k){part.scale.x*=k;part.scale.z*=k}});fitted3.add(joint)}function costume(unit,job){fitCompanion(art,unit);dressHero(art,unit,job)}function dressForFilm(unit,job){if(unit.civilian)return paintFigure(unit.neck);costume(unit,job);paintFigure(unit.root)}function dress(unit,job){costume(unit,job);if(!job){fitStance(unit);fitExpression(unit,art.paint);const scale=(unit?.id==="mara"?1.38:1.28)*.88;sizeHead(unit,scale);paintFigure(unit?.root);tint2(unit)}}const pivots={mason:["Visor",.202,0,1.08],kite:["Visor",.174,0,1.04],duelist:["Visor",.174,0,1.04],sentinel:["Eye of the prison",0,0,1.1],coil:["Eye of the prison",0,0,1.1],crane:["Crimson poll",.068,.029,.79],eel:["Antennae",.096,.084,1.06],wolf:["Brow",.1,.091,.97],bull:["Brow",.149,.095,1.22]};function register(id,actor){if(!actor?.root)return;const{root,neck,head}=actor;function place(joint,y,z,scale){if(joint)mounts.set(id,{root,joint,offset:new Bs(0,y,z),scale})}if(neck){if(actor.royalBoar)place(neck,.167,.114,1.34);else if(actor.fen&&!actor.ally)place(neck,.198,0,1.04);else place(neck,.145,-.011,.92)}else if(head){if(actor.limbs)place(head,.205,0,actor.stave?.96:1.22);else place(head,.116,0,.92)}else if(id==="boss")place(root.getObjectByName("Cavalry helmet"),.152,0,1.04);else if(Object.prototype.hasOwnProperty.call(pivots,actor.type)){const[name,y,z,scale]=pivots[actor.type];place(root.getObjectByName(name),y,z,scale)}}function highlight(actor){if(!actor?.root){current=null;return}if(current?.root===actor.root)return;disc??=nimbus(art);register("selection",actor);current=mounts.get("selection")}function field(units,state,...bosses){vestFoes(art,units,state);for(const u of state.units){const actor=units[u.id];if(u.side==="hero")dress(actor);else{if(actor?.fen&&!actor.royalBoar){fitStance(actor);sizeHead(actor,1.18*.88)}else slimKnight(actor);paintFigure(actor?.root)}}for(const root of bosses)paintFigure(root);mounts.clear();for(const u of state.units)register(u.id,units[u.id]);disc??=nimbus(art);turn(state)}function turn(state,event){const id=event?.kind==="inspect"?state.active:event?.actor??state.active;const done=state.result||event?.kind==="win"||event?.kind==="loss";const alive=!done&&state.units.some(u=>u.id===id&&u.hp>0&&!u.dead&&!u.safe&&!u.yielded);current=alive?mounts.get(id):null}function frame2(){if(!disc)return;disc.visible=!!(current?.root.parent&&current.root.visible&&current.joint.visible);if(!disc.visible)return;const{joint,offset,scale}=current;joint.localToWorld(disc.position.copy(offset));disc.position.addScaledVector(art.u.eye.value,-.27*scale);disc.scale.setScalar(scale);disc.quaternion.copy(art.camera.quaternion)}const rimPoint=new Bs;function haloBounds(project){if(!disc?.visible)return;const[x,y]=project(disc.position.toArray());const rim=disc.localToWorld(rimPoint.set(.314,0,0));const radius=Math.abs(project(rim.toArray())[0]-x);return[x,y,radius,radius]}return{sky,lateSky,river,paintMap,basin,stageBoard,dress,dressForFilm,highlight,field,turn,frame:frame2,haloBounds}}export{aperture,figurePaint,paintMap,panel,portraitDetail,sea,tempera,weave,workshop};
