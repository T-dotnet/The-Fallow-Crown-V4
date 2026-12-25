// Three slender enamel beasts. All dimensions are in board units. The head,
// tail or wings have their own hinges, but every piece shares the court paint.
import {Forge,group,GLOW,METAL,ENAMEL,FUR,HORN,zero,shift,add,sub,mul,lerp,unit,rng,rgb,smooth,cos,sin,TAU} from '../../../../shrine/forge.mjs';
import {mobileDisplay} from '../../../../shrine/resolution.mjs';
import {paintFigure} from '../../../../v4/scene/figures.mjs';
import {ball,egg,bone,field,curve,sweep,leaf,spread,lock,eye,grain} from './spirit-sculpt.mjs';

const both=[-1,1],gold='efaf40',gilt='ffe8a0',white='fff6ce',lapis='131833';
// Slim figures need a little more size to read from the battle camera.
const STATURE=1.15;
function sculpt(parent,paint,name,at,draw){
 const m=new Forge();
 m.light=parent.userData.light;
 draw(m);
 const mesh=m.bake(parent,paint,mul(at,STATURE));
 mesh.geometry.scale(STATURE,STATURE,STATURE);
 mesh.name=name;
 return mesh;
}
const mixed=(a,b,t)=>lerp(rgb(a),rgb(b),t);
const round=r=>()=>[r,r];
const ring=(m,at,r,w,c)=>sweep(m,u=>[at[0]+r*sin(u*TAU),at[1],at[2]+r*cos(u*TAU)],round(w),c,METAL,{seg:32,n:8,face:[0,1,0]});
// A cut gem has a raised keel and two differently coloured faces on
// either side. Use the same cut for flame tongues, flight feathers and fur.
function cut(m,start,tip,edge,keel,shade,lit,mat=ENAMEL){
 const waist=lerp(start,tip,.45);
 const l=add(waist,mul(edge,-1)),r=add(waist,edge);
 const top=add(waist,keel),back=add(waist,mul(keel,-.64));
 for(const [a,b] of [[start,l],[l,tip],[tip,r],[r,start]]){
  m.tri(a,b,top,a===l||b===l?shade:lit,mat);
  m.tri(b,a,back,shade,mat);
 }
}

function collar(m,at,r,jewel){
 m.lathe(at,[[-.022,r*.91],[-.014,r*1.04],[.006,r],[.013,r*.91]],
  j=>j===1?gold:gilt,METAL,40,0,.8);
 // The pendant keeps its proportion to the neck it hangs from.
 const k=r/.09,p=shift(at,0,-.03*k,r);
 cut(m,shift(p,0,.036*k),shift(p,0,-.042*k),[.029*k,0,0],[0,0,.022*k],gold,gilt,METAL);
 cut(m,shift(p,0,.028*k,.012*k),shift(p,0,-.029*k,.012*k),[.02*k,0,0],[0,0,.018*k],jewel,white,GLOW);
}

function fox(root,paint){
 const fur='e23c14',orange='ff761e',ember='6a0f2c',cream='ffe7ac',flame='ffb12e';
 sculpt(root,paint,'Fox · ember coat',zero,m=>{
  const body=field([-.12,-.25,-.21],[.12,.2,.17],.0082*grain(m));
  body.join(egg([0,.012,.06],[.062,.074,.07],.024),bone([0,.02,.035],[0,.022,-.065],.052,.036,.024),
   egg([0,.012,-.108],[.054,.06,.06],.024),bone([0,.035,.076],[0,.162,.13],.048,.029,.022));
  for(const s of both){
   body.join(bone([s*.038,.022,.072],[s*.05,-.066,.064],.034,.019,.018),
    bone([s*.05,-.066,.064],[s*.055,-.19,.082],.019,.0105),
    bone([s*.055,-.19,.082],[s*.055,-.206,.092],.0105,.011),egg([s*.055,-.213,.103],[.018,.013,.028],.008));
   body.join(bone([s*.036,.012,-.11],[s*.062,-.07,-.07],.045,.024,.018),
    bone([s*.062,-.07,-.07],[s*.062,-.14,-.158],.023,.012),
    bone([s*.062,-.14,-.158],[s*.062,-.205,-.14],.012,.011),egg([s*.062,-.212,-.124],[.018,.013,.027],.008));
  }
  const coat=([x,y,z],n)=>{
   let c=mixed(orange,fur,smooth(.25,.85,n[1]));
   c=lerp(c,rgb(cream),smooth(.035,.085,z)*smooth(.045,.022,Math.abs(x))*smooth(-.1,-.04,y)*smooth(.12,.06,y)*smooth(-.2,.35,n[2]));
   c=lerp(c,rgb('ffc56c'),smooth(-.35,-.85,n[1])*smooth(-.08,-.03,y));
   return lerp(c,rgb(ember),smooth(-.075,-.15,y));
  };
  const skin=body.skin(m,coat,FUR),random=rng(41);
  for(const v of spread(skin,.019*grain(m),v=>v.p[1]>-.05&&v.p[1]<.15)){
   const c=coat(v.p,v.n);
   lock(m,v,[0,-.45,-1],random(.028,.052),random(.0085,.012),u=>lerp(c,rgb(u>.6?flame:fur),u>.6?.4:.08),FUR,.11);
  }
  // Long locks of the ruff fall over the breast in three courses.
  for(let row=0;row<3;row++)for(let i=-3+row%2;i<=3-row%2;i++){
   const hit=body.cast([i*.017,.105-.033*row,.3],[0,0,-1]);
   if(hit)lock(m,hit,[i*.16,-1,.1],.068-.007*Math.abs(i),.0115,u=>mixed(cream,white,u),FUR,.2);
  }
  for(const s of both)for(const [x,z,y] of [[.055,.082,-.19],[.062,-.14,-.188]]){
   ring(m,[s*x,y,z],.0125,.0034,gilt);
   for(const t of [-1,0,1])sweep(m,[[s*x+t*.008,-.212,z+.026],[s*x+t*.01,-.217,z+.038],[s*x+t*.01,-.224,z+.043]],
    u=>Array(2).fill(.0042*(1-u)),gold,METAL,{seg:6,n:6});
  }
  collar(m,[0,.102,.107],.047,'ff6016');
 });
 const head=sculpt(root,paint,'Fox · brass mask',[0,.172,.138],m=>{
  const skull=field([-.085,-.07,-.085],[.085,.085,.17],.0056*grain(m));
  skull.join(egg([0,.01,-.006],[.058,.054,.056],.018),bone([0,-.008,.028],[0,-.027,.128],.031,.011,.022),
   bone([0,-.03,.02],[0,-.042,.098],.021,.0075,.012),egg([0,-.022,.138],[.0125,.0105,.0115],.004));
  for(const s of both)skull.join(egg([s*.032,-.012,.012],[.032,.027,.032],.018),
   bone([s*.012,.037,.044],[s*.05,.04,.016],.0105,.006,.012));
  const face=([x,y,z])=>{
   let c=mixed(orange,fur,smooth(.004,.04,y));
   const bib=smooth(-.008,-.024,y+.0012*Math.max(0,z*400-30)-.35*Math.max(0,Math.abs(x)-.02));
   c=lerp(c,rgb(cream),bib);
   c=lerp(c,rgb(ember),smooth(.007,.001,Math.hypot(y+.034-.05*z,(x>0?x:-x)-.012))*smooth(.06,.1,z));
   return z>.131&&y>-.034?rgb(lapis):c;
  };
  const skin=skull.skin(m,face,FUR),random=rng(7);
  for(const v of spread(skin,.0165*grain(m),v=>v.p[2]<.03&&!(v.p[2]>.0&&v.p[1]>-.01&&Math.abs(v.p[0])<.05))){
   const c=face(v.p);
   lock(m,v,[v.p[0]*4,-.2,-1],random(.02,.038),random(.0052,.0074),()=>c,FUR,.2);
  }
  for(const s of both){
   sweep(m,[[s*.03,.042,-.012],[s*.062,.105,-.022],[s*.082,.19,-.042]],u=>[.034*(1-u**1.5),.012*(1-u)+.001],
    u=>mixed(fur,ember,smooth(.55,.95,u)),FUR,{seg:22,n:18});
   sweep(m,[[s*.037,.056,-.002],[s*.062,.11,-.011],[s*.076,.166,-.031]],u=>[.019*(1-u**1.4),.006*(1-u)],
    u=>mixed('ffd36a','ff8a3c',u),FUR,{seg:18,n:12});
   for(let i=0;i<3;i++)sweep(m,[[s*(.03+.004*i),.052-.004*i,.004],[s*(.047+.008*i),.098-.014*i,-.002],[s*(.062+.016*i),.128-.028*i,-.022]],
    leaf(.0055),u=>mixed(cream,white,u),FUR,{seg:10,n:6});
   for(const [y,len,z] of [[-.004,.11,.02],[-.022,.102,.012],[-.038,.084,.004]])
    sweep(m,[[s*.038,y,z+.012],[s*.07,y-.012,z-.012],[s*len,y-.008,z-.062]],leaf(.0125),
     u=>mixed(cream,u>.7?flame:white,u),FUR,{seg:14,n:8});
   eye(m,[s*.0325,.0115,.047],[s*.6,.12,.79],.0188,.0115,'ffb52a',{pupil:[.16,.72],tilt:s*.32});
   sweep(m,[[s*.008,.032,.072],[s*.036,.044,.056],[s*.066,.056,.022],[s*.082,.064,-.012]],
    u=>Array(2).fill(.0032*sin(.2+u*2.94)),gold,METAL,{seg:20,n:6});
   for(let i=0;i<3;i++)sweep(m,[[s*.012,-.024-.006*i,.118],[s*.05,-.02-.014*i,.108],[s*.098,-.012-.028*i,.078]],
    u=>Array(2).fill(.00095*(1-u*.8)),cream,GLOW,{seg:10,n:5});
  }
  cut(m,[0,.074,.02],[0,.018,.068],[.011,0,0],[0,.012,.009],orange,gilt,GLOW);
 });
 const tail=sculpt(root,paint,'Fox · three flames',[0,.022,-.166],m=>{
  const random=rng(19);
  for(const s of [0,...both]){
   const path=s?[[0,0,.012],[s*.05,.012,-.078],[s*.112,.07,-.14],[s*.15,.15,-.146],[s*.168,.232,-.096]]:
    [[0,0,.012],[0,.03,-.09],[0,.11,-.158],[0,.212,-.166],[0,.318,-.106]];
   const k=s?.78:1,line=curve(path),girth=u=>k*(.016+.046*sin(Math.min(1,u*1.12)*2.74)**1.2*(u<.9?1:(1-u)*10));
   const hue=u=>u>.8?mixed(flame,cream,smooth(.8,.95,u)):mixed(mixed(fur,orange,smooth(.15,.55,u)),flame,smooth(.55,.8,u));
   sweep(m,line,u=>Array(2).fill(girth(u)*.82),hue,u=>u>.78?GLOW:FUR,{seg:40,n:20});
   // Licks of flame spiral up the plume and leave the tip ragged.
   const count=s?46:62;
   for(let i=0;i<count;i++){
    const u=.06+.86*i/count,a=i*2.4+s,p=line(u),along=unit(sub(line(u+.02),line(u-.02)));
    const x=unit([along[2],0,-along[0]].map((v,j)=>v+(j?0:1e-4))),y=unit([along[1]*x[2]-along[2]*x[1],along[2]*x[0]-along[0]*x[2],along[0]*x[1]-along[1]*x[0]]);
    const out=add(mul(x,cos(a)),mul(y,sin(a))),len=k*random(.055,.092),r=girth(u)*.72;
    const root=add(p,mul(out,r));
    sweep(m,[root,add(root,add(mul(along,len*.55),mul(out,len*.2))),add(root,add(mul(along,len*1.08),mul(out,len*.12+random(-.008,.008))))],
     leaf(.0115*k),t=>hue(Math.min(1,u+t*.24)),u>.62?GLOW:FUR,{seg:6,n:5,face:out});
   }
   for(const side of both)sweep(m,path.map(([x,y,z],i)=>[x+side*.048*k*sin(i*.785),y,z]),
    u=>Array(2).fill(.0028*sin(u*3.1416)+.0005),gilt,METAL,{seg:28,n:5});
  }
 });
 return (time,ready,pounce)=>{
  head.rotation.x=-.12+.07*sin(2*time)+.227*ready-.133*pounce;
  head.rotation.y=.225*sin(1.47*time)-.094;
  tail.rotation.x=.114*sin(3.13*time)+.129*pounce;
  tail.rotation.y=-.52+.3*sin(2.24*time);
  tail.rotation.z=.12*cos(2.55*time)+.3*ready;
 };
}

function owl(root,paint){
 const blue='2075b1',cold='40e3fa',pale='e0ffff',shade='173886',mid='2f9bd2';
 // One vane: a soft quill up the middle and a lighter tip.
 const vane=(base,tip)=>(u,a)=>mixed(u>.74?tip:base,white,Math.max(0,sin(a))**9*.55*(1-u*.5));
 const plume=(m,points,w,colour,o={})=>sweep(m,points,leaf(w,w*.14),colour,ENAMEL,{seg:10,n:8,...o});
 sculpt(root,paint,'Owl · silver breast',zero,m=>{
  const body=field([-.13,-.22,-.12],[.13,.19,.12],.0095*grain(m));
  body.join(egg([0,-.012,0],[.078,.122,.068],.02),egg([0,.022,.014],[.072,.082,.062],.02),
   bone([0,-.07,-.01],[0,-.148,-.048],.052,.018,.02),bone([0,.07,0],[0,.138,.008],.056,.048,.02));
  for(const s of both)body.join(bone([s*.036,-.11,.008],[s*.046,-.17,.028],.028,.012,.014));
  const coat=([x,y,z],n)=>lerp(mixed(shade,blue,smooth(-.8,.3,n[1]+n[2])),rgb(pale),smooth(.3,.75,n[2])*smooth(.07,.03,Math.abs(x)));
  const skin=body.skin(m,coat,ENAMEL);
  // Scalloped courses of breast feathers, each lapping the one below.
  for(let row=0;row<8;row++){
   const y=.098-.027*row,count=row<1?9:11;
   for(let i=0;i<count;i++){
    const a=(i-(count-1)/2+(row%2?.25:-.25))*.235,hit=body.cast([sin(a)*.3,y,cos(a)*.3],[-sin(a),0,-cos(a)]);
    if(!hit)continue;
    const front=smooth(.75,.2,Math.abs(a));
    lock(m,hit,[0,-1,0],.046,.0135,(u,t)=>mixed(mixed(row%2?cold:mid,pale,front),u>.66?blue:white,u>.66?.6:Math.max(0,sin(t))**6*.6),ENAMEL,.17);
   }
  }
  const random=rng(23);
  for(const v of spread(skin,.0225*grain(m),v=>v.n[2]<.35&&v.p[1]>-.1))
   lock(m,v,[0,-1,-.3],random(.04,.06),.0115,vane(random()>.5?blue:shade,mid),ENAMEL,.14);
  for(let i=-3;i<=3;i++){
   const tip=[.043*i,-.32+.018*Math.abs(i),-.158+.004*Math.abs(i)];
   plume(m,[[.012*i,-.1,-.05],[.026*i,-.21,-.118-.002*(i%2)],tip],.022,vane(i%2?shade:blue,cold),{seg:18});
  }
  for(const s of both){
   const foot=[s*.046,-.196,.03];
   sweep(m,[[s*.046,-.158,.026],foot],u=>Array(2).fill(.0095-.001*u),gold,METAL,{seg:8,n:10});
   for(const [x,z] of [[-.028,.042],[0,.056],[.028,.042],[0,-.032]]){
    const toe=shift(foot,x,-.022,z);
    sweep(m,[foot,shift(foot,x*.6,-.006,z*.6),toe],u=>Array(2).fill(.0088-.0036*u),gold,METAL,{seg:10,n:10});
    sweep(m,[toe,shift(toe,x*.22,-.006,z*.22),shift(toe,x*.3,-.02,z*.26)],u=>Array(2).fill(.0052*(1-u)),lapis,HORN,{seg:8,n:8});
   }
  }
  collar(m,[0,.11,.004],.06,cold);
 });
 const head=sculpt(root,paint,'Owl · moonstone crown',[0,.187,.01],m=>{
  const skull=field([-.11,-.1,-.1],[.11,.1,.11],.0068*grain(m));
  skull.join(egg([0,.002,0],[.084,.076,.07],.02),egg([0,-.04,.008],[.058,.04,.052],.024));
  // Distance, in disc radii, from the nearer half of the heart-shaped face.
  const disc=(x,y)=>Math.hypot((Math.abs(x)-.033)/.045,(y+.004+.12*Math.abs(x))/.052);
  const face=([x,y,z],n)=>{
   const inside=smooth(1.08,.94,disc(x,y))*smooth(.02,.04,z);
   return lerp(mixed(shade,blue,smooth(-.6,.4,n[1])),mixed(white,pale,smooth(.1,.9,disc(x,y))),inside);
  };
  const skin=skull.skin(m,face,ENAMEL),random=rng(31);
  for(const v of spread(skin,.0158*grain(m),v=>!(v.p[2]>.025&&disc(...v.p)<1.02)))
   lock(m,v,[v.p[0]*5,-.3,-1],random(.022,.036),.0068,vane(random()>.4?blue:mid,cold),ENAMEL,.16);
  for(const s of both){
   // A ruff of fine feathers frames each facial disc.
   for(let i=0;i<30;i++){
    const a=i*TAU/30,x=s*(.033+.045*cos(a)),y=.052*sin(a)-.004-.12*Math.abs(x);
    if(Math.abs(x)<.012)continue;
    const hit=skull.cast([x,y,.2],[0,0,-1]);
    if(hit)lock(m,hit,[cos(a)*s,sin(a),-.25],.022,.0052,u=>mixed(pale,i%3?cold:gilt,u),ENAMEL,.3);
   }
   const rim=Array.from({length:17},(_,i)=>{
    const a=-2.5+i*5/16,x=s*(.033+.045*cos(a)),y=.052*sin(a)-.004-.12*Math.abs(x);
    return shift(skull.cast([x,y,.2],[0,0,-1])?.p||[x,y,.06],0,0,.004);
   });
   sweep(m,rim,u=>Array(2).fill(.0006+.0034*sin(u*3.1416)),gold,METAL,{seg:48,n:8});
   eye(m,[s*.0335,.001,.0665],[s*.24,0,.97],.0245,.0235,cold,{pupil:[.52,.55],tilt:s*.12,lid:'10234a'});
   for(const [i,[x,y,z,w]] of [[.142,.19,-.03,.014],[.156,.146,-.04,.0125],[.158,.104,-.044,.011],[.11,.172,-.014,.009]].entries())
    plume(m,[[s*(.034+.006*i),.055-.008*i,.028-.008*i],[s*(.08+.012*i),.108-.012*i,.004],[s*x,y,z]],w,vane(i%2?cold:blue,pale),{seg:16});
   sweep(m,[[s*.004,.036,.072],[s*.042,.062,.064],[s*.08,.066,.03],[s*.104,.092,-.002]],
    u=>Array(2).fill(.0046*(1-u*.85)),gilt,METAL,{seg:24,n:8});
  }
  sweep(m,[[0,.012,.07],[0,-.008,.089],[0,-.03,.09],[0,-.046,.076]],u=>[.0125*(1-u**2),.0105*(1-u**1.6)],
   u=>mixed(gilt,'b97a1c',u),HORN,{seg:18,n:14,face:[0,1,0]});
  for(let i=-1;i<=1;i++)cut(m,[.02*i,.05,.064],[.042*i,.142-.032*Math.abs(i),.034],
   [.011,0,0],[0,0,.014],blue,cold,GLOW);
 });
 const wings=both.map(s=>sculpt(root,paint,'Owl · glacier feathers',[.074*s,.05,-.014],m=>{
  const edge=u=>[s*(.268*u),.096*sin(u*2.5),-.052*u];
  const hang=(u,length,spread,z,w,colour,o)=>{
   const top=shift(edge(u),0,.004,z),end=shift(top,s*spread*length,-length,-.02);
   plume(m,[top,shift(lerp(top,end,.52),-s*.012,0,.004),end],w,colour,o);
  };
  // Primaries, secondaries and two courses of coverts, back to front.
  for(let i=0;i<12;i++){
   const u=.42+.57*i/11;
   hang(u*.97,.21-.075*Math.max(0,u-.72)*3.2,.04+1.15*(u-.42)**1.4*1.7,-.004-.0009*i,.0168,vane(i%2?blue:mid,pale),{seg:12});
  }
  for(let i=0;i<10;i++)hang(.02+.45*i/9,.145+.04*i/9,.02+.1*i/9,.002-.0005*i,.0188,vane(i%2?mid:blue,cold));
  for(let i=0;i<14;i++)hang(.02+.88*i/13,.086-.026*i/13,.08+.7*i/13,.009+.0004*(i%2),.0145,vane(shade,cold),{seg:10,n:8});
  for(let i=0;i<17;i++)hang(.01+.9*i/16,.048-.012*i/16,.12+.8*i/16,.015+.0005*(i%2),.0115,vane(i%3?blue:mid,pale),{seg:8,n:8});
  sweep(m,u=>shift(edge(u),0,.008,.012),u=>[.019*(1-u*.9),.0135*(1-u*.9)],(u,a)=>mixed(blue,cold,Math.max(0,sin(a))),ENAMEL,{seg:30,n:12});
  sweep(m,u=>shift(edge(u),0,.024-.012*u,.016),u=>Array(2).fill(.0042*(1-u*.8)),gold,METAL,{seg:30,n:8});
  for(let i=0;i<7;i++)hang(.06+.13*i,.055,.15+.1*i,.019,.0042,()=>cold,{seg:8,n:6});
 }));
 return (time,ready,pounce)=>{
  head.rotation.x=-.12+.04*cos(3*time)+.21*ready;
  head.rotation.y=.33*sin(1.33*time);
  for(const [i,wing] of wings.entries()){
   wing.rotation.z=both[i]*(.14+.43*sin(4.22*time)+.4*ready-.3*pounce);
   wing.rotation.x=-.179+.193*cos(4.22*time);
  }
 };
}

function ram(root,paint){
 const purple='9a6ee4',blue='443fa6',lilac='c9bcff',volt='e2f4ff',night='2a2468';
 const zig=(m,points,r)=>{
  for(let i=1;i<points.length;i++)sweep(m,u=>lerp(points[i-1],points[i],u),
   u=>Array(2).fill(r*(1-(i-1+u)/(points.length-1)*.85)),volt,GLOW,{seg:2,n:6});
 };
 sculpt(root,paint,'Ram · thundercloud',zero,m=>{
  const body=field([-.15,-.24,-.24],[.15,.21,.19],.0078*grain(m));
  body.join(egg([0,.014,.058],[.064,.072,.068],.022),bone([0,.022,.03],[0,.026,-.066],.056,.048,.022),
   egg([0,.014,-.11],[.058,.06,.062],.022),bone([0,.04,.078],[0,.164,.13],.046,.03,.02));
  // The fleece is a cloud: soft puffs heaped over the back, breast and nape.
  const random=rng(53),puffs=[];
  for(let row=0;row<9;row++){
   const z=.098-.028*row;
   for(let i=0;i<9;i++){
    const a=-2.5+i*.625+(row%2)*.31,hit=body.cast([sin(a)*.3,.016+cos(a)*.3,z],[-sin(a),-cos(a),0]);
    if(hit)puffs.push(ball(add(hit.p,mul(hit.n,-.003)),random(.018,.025),.005));
   }
  }
  for(let i=0;i<30;i++){
   const t=i/30,a=i*2.4,p=lerp([0,.05,.08],[0,.146,.125],t),hit=body.cast(add(p,[sin(a)*.2,0,cos(a)*.2]),[-sin(a),0,-cos(a)]);
   if(hit)puffs.push(ball(hit.p,.022-.008*t,.005));
  }
  body.join(...puffs,ball([0,.05,-.178],.03,.012),ball([0,.074,-.19],.022,.008));
  for(const s of both){
   body.join(bone([s*.04,.01,.072],[s*.052,-.07,.064],.035,.02,.012),
    bone([s*.052,-.07,.064],[s*.056,-.196,.086],.019,.0115,.01));
   body.join(bone([s*.038,.006,-.11],[s*.064,-.07,-.07],.046,.025,.012),
    bone([s*.064,-.07,-.07],[s*.062,-.138,-.158],.022,.0125,.01),
    bone([s*.062,-.138,-.158],[s*.062,-.196,-.14],.0125,.0115,.008));
  }
  const coat=([x,y,z],n)=>{
   const c=mixed(mixed(blue,purple,smooth(-.6,.25,n[1])),lilac,smooth(.45,.95,n[1]));
   return lerp(c,rgb(night),smooth(-.07,-.13,y));
  };
  const skin=body.skin(m,coat,FUR);
  // Curls break the outline of every puff.
  for(const v of spread(skin,.025*grain(m),v=>v.p[1]>-.045)){
   const c=coat(v.p,v.n),turn=random(0,TAU);
   const a=unit([v.n[1]*cos(turn)-v.n[2]*sin(turn),v.n[2]*cos(turn)-v.n[0]*sin(turn),v.n[0]*cos(turn)-v.n[1]*sin(turn)]);
   const b=[v.n[1]*a[2]-v.n[2]*a[1],v.n[2]*a[0]-v.n[0]*a[2],v.n[0]*a[1]-v.n[1]*a[0]];
   const curl=u=>add(v.p,add(mul(a,.0085*(1-u*.45)*cos(u*5.2)),add(mul(b,.0085*(1-u*.45)*sin(u*5.2)),mul(v.n,.002+.007*u))));
   sweep(m,curl,u=>Array(2).fill(.0036*(1-u*.8)),lerp(c,rgb(white),.2),FUR,{seg:8,n:4,face:v.n});
  }
  for(const s of both){
   for(const [x,z] of [[.056,.088],[.062,-.138]]){
    sweep(m,[[s*x,-.19,z],[s*x,-.214,z+.006],[s*x,-.234,z+.012]],u=>[.0135+.011*u,.0135+.012*u],u=>mixed(gilt,'c4861f',u),METAL,{seg:8,n:18});
    ring(m,[s*x,-.188,z],.0142,.0038,gilt);
   }
   // Forked lightning crawls along each flank.
   const flank=(y,z)=>{const hit=body.cast([s*.3,y,z],[-s,0,0]);return hit?shift(hit.p,s*.008):[s*.07,y,z]};
   zig(m,[flank(.066,.07),flank(.022,.022),flank(.038,.004),flank(-.006,-.042),flank(.01,-.062),flank(-.026,-.11)],.0062);
   zig(m,[flank(.022,.022),flank(-.014,.04),flank(-.02,.012),flank(-.042,.03)],.0038);
  }
  collar(m,[0,.106,.108],.052,lilac);
 });
 const head=sculpt(root,paint,'Ram · gilded spiral horns',[0,.178,.136],m=>{
  const skull=field([-.085,-.09,-.08],[.085,.095,.15],.0056*grain(m));
  skull.join(egg([0,.012,-.008],[.052,.054,.052],.018),bone([0,.006,.008],[0,-.032,.104],.042,.022,.022),
   egg([0,-.036,.108],[.026,.023,.022],.012),bone([0,-.024,0],[0,-.048,.088],.028,.012,.012));
  for(const s of both)skull.join(bone([s*.016,.028,.04],[s*.046,.024,.014],.013,.008,.012),
   egg([s*.026,-.016,.018],[.028,.03,.034],.018),ball([s*.012,-.031,.125],.0085,.006));
  const face=([x,y,z],n)=>{
   let c=mixed(night,blue,smooth(.0,.8,n[1]));
   c=lerp(c,rgb(lilac),smooth(.085,.112,z));
   c=lerp(c,rgb(lilac),smooth(.012,.003,Math.abs(x))*smooth(.02,.06,z)*.7);
   const nostril=Math.hypot(Math.abs(x)-.012,y+.031)<.0055&&z>.118;
   const mouth=Math.abs(y+.047+.06*Math.abs(x))<.0018&&z>.08;
   return nostril||mouth?rgb(lapis):c;
  };
  skull.skin(m,face,FUR);
  const random=rng(61),crown=field([-.07,.02,-.08],[.07,.12,.06],.0058*grain(m));
  for(let i=0;i<22;i++)crown.join(ball([random(-.028,.028),random(.05,.068),random(-.045,.018)],random(.012,.019),.004));
  crown.skin(m,(p,n)=>mixed(purple,lilac,smooth(-.3,.8,n[1])),FUR);
  for(const s of both){
   const spiral=u=>{
    const a=1.35+u*5.3,r=.088-.022*u+.012*sin(u*3.1416);
    return [s*(.03+.142*Math.max(0,u)**1.05),.008+r*sin(a),-.018+r*cos(a)];
   };
   const ridge=u=>Math.abs(sin(u*62))**.45;
   sweep(m,spiral,u=>Array(2).fill((.028*(1-u)**.75+.0018)*(.86+.17*ridge(u))),
    u=>mixed('8a4a20',mixed(gold,gilt,smooth(.3,1,u)),ridge(u)),METAL,{seg:120,n:20});
   sweep(m,[[s*.04,.008,-.014],[s*.085,-.012,-.026],[s*.122,-.05,-.038]],leaf(.02,.0055),
    (u,a)=>mixed(blue,lilac,Math.max(0,sin(a))*smooth(.9,.3,u)),FUR,{seg:18,n:14});
   eye(m,[s*.0415,.002,.0465],[s*.78,.12,.61],.0165,.0112,'8ff4ff',{pupil:[.66,.22],tilt:s*.2,lid:lapis});
  }
  zig(m,[[-.006,.074,.05],[-.016,.04,.056],[.006,.042,.062],[-.002,.006,.07],[.008,.008,.072],[0,-.014,.082]].map(p=>{
   const hit=skull.cast([p[0],p[1],.2],[0,0,-1]);
   return hit?shift(hit.p,0,0,.006):p;
  }),.0055);
 });
 return (time,ready,pounce)=>{
  head.rotation.x=-.08+.42*ready-.258*pounce+.08*sin(2.44*time);
  head.rotation.y=.16*sin(1.574*time);
  head.rotation.z=.1*sin(2.93*time);
 };
}

const sculptors={fire:fox,ice:owl,storm:ram};
export function spiritModel(art,element,{light=mobileDisplay()}={}){
 const root=group(art.actors??art.hidden);
 root.userData.light=light;
 root.name='Neutral spirit · '+element;
 root.visible=false;
 const pose=sculptors[element](root,art.paint);
 // V4 paints its visitors with the same broad planes as the company.
 paintFigure(root);
 return {root,pose};
}
