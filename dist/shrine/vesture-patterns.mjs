// Each panel uses the actual cape triangles as a cutting table. The badge
// bends with the moving cloth at the same folds as the hem and selvedge.
import {TAU,PI,cos,sin,shift,tint,METAL,BROCADE,LEATHER,gold} from './forge.mjs';
import {satin,embroidery} from './embroidery.mjs';
import {row,both,strip,paper,red} from './vesture-craft.mjs';

// Back length, flare, slant, scallops, scallop depth, trailing ribbon.
const cuts={
 ranger:[.654,.235,-.128,5,.052,.637],
 censer:[.827,.248,.012,3,.038,.914],
 scribe:[.744,.278,-.031,4,.061,.72],
 mender:[.695,.213,.045,4,.027,.657],
 lancer:[.772,.317,-.068,7,.044,.841],
 corsair:[.602,.274,.096,2,.055,.828],
 mason:[.452,.169,-.016,2,.014,.458],
 dancer:[.642,.243,-.146,3,.091,1.085],
 stargazer:[.845,.303,.001,5,.065,.921]
};
function insignia(sew,id,d){
 const stitch=(path,c=d.bright,r=.007,z=.003)=>satin(sew,path,r,c,z);
 const ellipse=(x,y,w,h=w,c=d.edge,r=.008)=>stitch(row(25,t=>[x+w*sin(t*TAU),y+h*cos(t*TAU)]),c,r);
 const gem=(x,y,w,h,c=d.bright,z=.0036)=>sew([[x,y-h],[x+w,y],[x,y+h],[x-w,y]],c,z);
 const points=(x,y,r,n=8,c=d.bright)=>{
  for(let i=0;i<n;i++){
   const p=(a,l)=>[x+r*l*sin((i+a)*TAU/n),y+r*l*cos((i+a)*TAU/n)];
   sew([p(-.481,.336),p(0,i%2?.587:1),p(.481,.336),[x,y]],c,.004);
  }
 };
 const pair=(s,x,y)=>[.5+x*s,y];
 if(id==='ranger'){
  // A hart with branching tines, suspended above a single arrow.
  for(const s of both){
   const p=(x,y)=>pair(s,x,y);
   stitch([p(0,.518),p(.128,.431),p(.223,.328),p(.272,.19)],d.edge,.017);
   for(let i=0;i<3;i++){
    stitch([p(.091+.059*i,.452-.066*i),p(.103+.04*i,.353-.066*i),p(.076+.04*i,.283-.066*i)]);
   }
   sew([p(.012,.502),p(.124,.454),p(.067,.558),p(.017,.583)],d.bright,.0028);
  }
  stitch([[.5,.297],[.5,.774]],d.bright,.01);
  gem(.5,.673,.069,.113,d.edge);gem(.5,.673,.03,.098);
 }else if(id==='censer'){
  for(const s of both){
   stitch([pair(s,0,.258),pair(s,.211,.585)],d.bright,.008);
   sew([pair(s,.188,.582),pair(s,0,.582),pair(s,0,.722),pair(s,.136,.663)],d.edge,.002);
   gem(.5+.08*s,.624,.029,.027,d.trim);
   sew([pair(s,.036,.536),pair(s,.108,.377),pair(s,.119,.492)],d.field,.002);
  }
  ellipse(.5,.232,.048,.037);gem(.5,.444,.055,.144);gem(.5,.737,.079,.047);
  stitch([[.267,.563],[.733,.563]],d.bright,.017);
 }else if(id==='scribe'){
  for(const s of both){
   const p=(x,y)=>pair(s,x,y);
   sew([p(.01,.362),p(.247,.287),p(.247,.609),p(.01,.683)],paper,.002,BROCADE);
   for(let i=0;i<5;i++)stitch([p(.042,.399+i*.05),p(.142+.066*(i%2),.354+i*.05)],i?d.trim:red,.007);
   stitch([p(.012,.712),p(.275,.636),p(.275,.329)],gold);
  }
  points(.5,.207,.102,6);
 }else if(id==='mender'){
  // A sprig of winter thyme between two cupped hands.
  for(const s of both){
   const p=(x,y)=>pair(s,x,y);
   stitch([p(.245,.375),p(.218,.548),p(.124,.638),p(.022,.68)],d.trim,.022);
   stitch([p(.184,.583),p(.132,.512),p(.081,.489)],d.trim,.019);
   for(let i=0;i<3;i++){
    const y=.285+.077*i;
    sew([p(0,y),p(.131,y-.061),p(.082,y+.009),p(.01,y+.035)],d.trim,.003);
   }
  }
  stitch([[.5,.189],[.5,.634]],gold,.013,.004);points(.5,.182,.062,6,gold);
 }else if(id==='lancer'){
  ellipse(.5,.42,.187,.135);
  for(let i=0;i<16;i++){
   const p=(a,r)=>[.5+r*sin((i+a)*PI/8),.42+.72*r*cos((i+a)*PI/8)];
   sew([p(-.4,.198),p(0,i%2?.276:.342),p(.4,.198)],i%2?d.edge:d.bright);
  }
  gem(.5,.425,.077,.191);stitch([[.5,.462],[.5,.774]],d.bright,.014);
  stitch([[.387,.561],[.613,.561]],d.bright,.009);
 }else if(id==='corsair'){
  ellipse(.5,.251,.074,.06,d.bright,.013);stitch([[.5,.311],[.5,.707]],d.bright,.019);
  stitch([[.364,.386],[.636,.386]],d.bright,.012);
  for(const s of both){
   const p=(x,y)=>pair(s,x,y);
   stitch([p(.253,.491),p(.198,.601),p(0,.714)],d.bright,.018);
   sew([p(.275,.411),p(.263,.554),p(.134,.502)],d.edge);
  }
  stitch(row(19,t=>[.177+.65*t,.757+.025*sin(TAU*t*3)]),d.gem,.011);
 }else if(id==='mason'){
  const arch=(a,r)=>[.5+r*cos(PI*a),.557-.983*r*sin(PI*a)];
  for(let j=0;j<9;j++){
   const p=r=>arch((j+.061)/9,r),q=r=>arch((j+.939)/9,r);
   sew([p(.181),p(.306),q(.306),q(.181)],j===4?d.gem:d.bright);
  }
  for(const s of both)stitch([pair(s,.244,.559),pair(s,.244,.794)],d.bright,.06);
  gem(.5,.576,.083,.176);
 }else if(id==='dancer'){
  for(const s of both){
   const swoop=row(16,t=>[.5+s*(.125+.103*cos(PI*t))*sin(PI*2*t),.204+.563*t]);
   stitch(swoop,d.edge,.019);stitch(swoop,d.bright,.006,.004);
   for(let i=1;i<5;i++)gem(.5+s*(.157+.032*i),.269+.084*i,.024,.03);
  }
  points(.5,.385,.081);points(.5,.646,.047);
 }else{
  ellipse(.5,.486,.27,.212,d.edge,.009);
  ellipse(.5,.486,.228,.179,d.bright,.005);
  stitch(row(28,t=>[.5+.157*sin(TAU*t)+.079*cos(TAU*t),.486+.147*sin(TAU*t)-.039*cos(TAU*t)]));
  for(let i=0;i<8;i++)points(.5+.287*sin(i*PI/4),.486+.228*cos(i*PI/4),.042,4);
  points(.5,.486,.113);gem(.5,.486,.023,.026,d.gem,.006);
 }
}
export function mantle(m,id,d){
 const [length,span,bias,lobes,scallop]=cuts[id];
 const P=(u,v)=>{
  const s=u*2-1,flute=.021*cos((lobes*2+3)*PI*u+v*1.637);
  const knee=id==='corsair'?.191*Math.abs(s):id==='ranger'||id==='dancer'?-.159*s:.038*(1-s*s);
  const fall=length+knee+scallop*cos(TAU*lobes*u);
  return [s*(.158+span*v)+v*(bias+.025*sin(5*u+2*v)),.401-v*fall,
   -.137-.173*v-.273*v*v+flute*(.6+.87*v)+.048*s*s];
 };
 const field=id==='scribe'||id==='lancer'?d.trim:d.base;
 for(let i=0;i<24;i++)for(let j=0;j<16;j++){
  const p=(x,y)=>P((i+x)/24,(j+y)/16);
  const trim=i===0||i===23||j===13||j===15;
  const c=trim?d.edge:j===14?d.trim:tint(field,[1.036,.906,1,.983,1.097,.969][i%6]);
  m.quad(p(0,0),p(1,0),p(1,1),p(0,1),c,trim?METAL:id==='mason'?LEATHER:BROCADE);
 }
 const sew=embroidery(m,24,16,P);
 for(let j=0;j<15;j++){
  const x=.1+j*.057;
  sew([[x-.019,.902],[x,.881],[x+.019,.902],[x,.931]],j%2?d.bright:d.gem,.002);
 }
 insignia(sew,id,d);
}

export function streamer(m,id,d,i){
 const long=cuts[id][5],s=i===0?-1:1;
 const free=id==='dancer',tail=id==='ranger'||id==='corsair';
 const P=(u,k)=>{
  const t=u-(1-Math.abs(k))*.062*u**5,h=sin(6*t+i*.753),w=free?.068:tail?.034:.051;
  const x=s*(.073+(.343+.099*sin(3*t+i))*t)+k*w*sin(4*t+.51*i);
  return [x,.379+.058*h-.023*i-t*(free?.102:tail?.279:.332)+.069*t*cos(7*t+i)+k*w*cos(5*t+i),-.147-t*long+.013*k*h];
 };
 for(let j=0;j<6;j++){
  const hem=j===0||j===5,c=hem?d.edge:j<3?d.field:d.trim;
  strip(m,16,(u,h)=>P(u,(j+.5+.5*h)/3-1),c,hem?METAL:BROCADE);
 }
 for(const t of [.714,.778,.902])strip(m,6,(u,k)=>shift(P(t+.009*k,u*2-1),0,-.002),d.bright,METAL);
}
