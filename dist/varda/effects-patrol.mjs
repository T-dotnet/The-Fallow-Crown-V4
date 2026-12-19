// Each performance is a sample of one resolved order. The tiled part of
// the drawing always follows e.tiles, including the holes left by cover.
import {PI,TAU,arc,add,sub,mul,shift,unit,cross,lerp,sin,cos,clamp,smooth,side,front,up} from '../shrine/forge.mjs';
import {flame,scarlet,foil,pearl,gilt,wine,sea as jade,ice,lapis} from '../v2/effects-paint.mjs';
import {impact,lift,pulse,release} from '../v2/effects-motion.mjs';
import {flight,sparks,ribbon,grain} from '../v2/effects-trails.mjs';

const midnight=[.045,.033,.131],bronze=[.483,.183,.046],silver=[.449,.651,.825];
const violet=[.557,.184,1],plum=[.247,.052,.46],both=[-1,1];
const colours={firewheel:flame,blackwrit:violet,vial:lapis,sluiceram:jade,sunshaft:foil,
 cinders:scarlet,westpike:gilt,eastbow:ice,chase:scarlet,harpoon:jade,scatter:silver};
export const patrolOrder=e=>!!e&&Object.hasOwn(colours,e.order);

// pose() samples the string immediately before release, including when
// seeking. Share only this frame's socket, never integrate a projectile.
const sockets=new WeakMap();
export function patrolPose(e,sample){
 if(sample?.tip)sockets.set(e,sample.tip);
 else sockets.delete(e);
}

function anchor(b,e){
 if(!e.device)return;
 const p=b.point(e.device),side=e.device===b.goals[0]?-1:1;
 switch(e.order){
  case 'blackwrit':return shift(p,0,.577,-.343);
  case 'vial':return shift(p,side<0?-.208:.202,.399,-.24);
  case 'sunshaft':return shift(p,side*.233,.572,-.236);
  case 'sluiceram':return shift(p,side*.186,.434,-.265);
  case 'cinders':return shift(p,side*.319,.643,-.311);
  case 'chase':return e.device===b.goals[0]?shift(p,.257,.08,-.228):lift(p,.818);
  default:return lift(p,.51);
 }
}

// A dark stroke under the gold preserves the silhouette on white steps.
function chased(f,p,q,w,tone,a){
 f.line(p,q,w,midnight,a,a,0,f.ink);
 f.line(p,q,w*.41,tone,a*.94);
}
function badge(f,p,r,tone,a,turn,n=8,x=f.x,y=f.y){
 if(a<.005)return;
 const at=(v,d)=>add(p,add(mul(x,cos(v)*r*d),mul(y,sin(v)*r*d)));
 f.ring(p,r,.012,tone,a*.84,n*3,x,y);
 for(let i=0;i<n;i++){
  const v=turn+i*TAU/n;
  const base=at(v,.16),mid=at(v,.64),tip=at(v+.167,1.13);
  for(const s of both){
   const edge=at(v+s*2.55/n,.539);
   f.ink.facet(base,edge,mid,midnight,s<0?bronze:tone,gilt,a);
   f.ink.facet(edge,tip,mid,s<0?bronze:tone,foil,gilt,a);
  }
  f.line(mid,tip,.009,foil,a*.74);
 }
 f.gleam(p,r*.573,foil,a*.82,turn);
}

// One fast stroke from the wrist. Curvature and the barb both follow
// the tangent at the live tip. A shield or a dodge changes the contact.
function shot(f,d,end,h=.46,barb=false){
 const {source,e,t,tone}=d,lead=release(e);
 const k=clamp((t-lead)/(impact-lead));
 const curve=u=>flight(source,end,u,h),tip=curve(k);
 const a=pulse(t,lead-.005,lead+.009,.465,barb?.64:.546);
 if(a>.005){
  const axis=unit(sub(curve(k+.005),curve(k-.005)));
  const right=unit(cross(axis,Math.abs(axis[1])>.95?side:up));
  const point=(u,v)=>add(tip,add(mul(axis,-u),mul(right,v)));
  const tail=point(barb?.818:.603,0);
  chased(f,tail,tip,.022,tone,a);
  for(const s of both){
   const hook=point(barb?.261:.162,s*(barb?.122:.057));
   f.ink.facet(tip,hook,point(.083,0),pearl,s<0?bronze:silver,foil,a);
   f.line(tip,hook,.011,foil,a);
   if(barb)chased(f,hook,point(.183,s*.139),.019,gilt,a);
   else f.ink.tri(tail,point(.57,.066*s),point(.418,0),tone,a);
  }
  ribbon(f,curve,tone,.62*a,.031,9,Math.max(0,k-.354),k,foil);
 }
 return tip;
}

function wheel(f,d){
 const {e,t,base,each}=d;
 const axis=e.axis==='column'?front:side;
 const a=pulse(t,.272,.43,.546,.791);
 const p=lift(base,.461-.231*smooth(impact,.827,t));
 const tip=shot(f,d,p,.726);
 badge(f,tip,.196+.211*smooth(.37,.57,t),flame,a,t*11,8,axis,up);
 each((q,i)=>{
  const delta=sub(q,base),dist=Math.abs(delta[0])+Math.abs(delta[2]);
  const u=clamp((t-.389-dist*.039)/.418),k=sin(PI*u);
  if(k<.004)return;
  const dir=delta[0]+delta[2]<0?-1:1;
  f.ring(q,.127+.251*u,.015,flame,k*.81,16);
  for(const s of [-1,0,1]){
   const at=v=>lift(add(q,mul(axis,s*.194+dir*(v-.51)*.39)),v*(1-v)*(1.82+grain(i+s))+.043);
   const root=at(u*.3),end=at(u),left=add(root,mul(axis,.088));
   f.ink.facet(root,left,end,wine,scarlet,gilt,k*.96);
   ribbon(f,at,flame,k*.81,.042,6,u*.32,u,foil);
  }
 });
}

function writ(f,d){
 const {e,t,device,each,floor}=d;
 const rise=smooth(.132,.372,t),fold=smooth(.563,.812,t);
 const center=lift(device,.065+.688*rise-.69*fold);
 const a=pulse(t,.119,.224,.601,.782);
 shot(f,d,device);
 // The writ unrolls over the book, exposing a gilded initial and three
 // lines of black letter. A successful guard reverses the Focus flow.
 const uv=(u,v)=>add(center,add(mul(f.x,.342*u*(.18+.82*rise)),mul(f.y,.407*v+.056*cos(PI*u))));
 for(let i=-4;i<4;i++){
  const u=i/4,v=u+.25;
  f.ink.quad(uv(u,-1),uv(v,-1),uv(v,1),uv(u,1),i===-4||i===3?bronze:midnight,a);
  for(const s of both)f.line(uv(u,s),uv(v,s),.017,gilt,a);
 }
 badge(f,uv(0,.539),.118,foil,a,.15,6);
 for(let j=0;j<3;j++)f.line(uv(-.56,.021-j*.26),uv(j===2?.216:.56,.021-j*.26),.012,foil,.773*a);
 each((q,i,id,h)=>{
  const k=pulse(t,.29,.449,.594,.882);
  const colour=h?.guarded?jade:violet;
  f.ring(q,.337,.015,colour,k,8,side,front,t);
  for(let j=0;j<3;j++){
   const v=clamp((t-.357-j*.036)/.386);
   const p=arc(q,j*2.094+v,.278,v*.4);
   f.ink.facet(q,p,arc(p,t*8,.118,.33*v),midnight,plum,colour,k*.88);
  }
 });
 for(const h of e.hits)for(let i=0;i<Math.abs(h.focus||0);i++){
  const u=clamp((t-impact-.061*i)/.37),head=lift(floor(h.at),1.293);
  const at=v=>flight(device,head,h.focus>0?v:1-v,.568);
  const p=at(u),k=sin(PI*u),tone=h.focus>0?jade:violet;
  ribbon(f,at,tone,k,.024,9,Math.max(0,u-.38),u);
  f.gem(lift(p,-.119),lift(p,.125),.088,plum,tone,k,t*6);
 }
}

function vial(f,d){
 const {device,t,each}=d;
 const a=pulse(t,.058,.249,.423,.481);
 shot(f,d,device,.731);
 // The glass catches the arrow at the vat lip and breaks outwards.
 const p=lift(device,.234+.16*sin(t*PI));
 const point=(j,h,r)=>arc(p,j*PI/4+t*3,r,h);
 for(let i=0;i<8;i++){
  const q=(y,r)=>point(i,y,r),next=(y,r)=>point(i+1,y,r);
  f.ink.quad(q(-.21,.104),next(-.21,.104),next(.043,.174),q(.043,.174),i%2?plum:violet,a);
  f.ink.quad(q(.043,.174),next(.043,.174),next(.139,.071),q(.139,.071),lapis,a);
  f.line(q(.043,.174),next(.043,.174),.014,ice,a);
 }
 f.ring(lift(p,.162),.081,.025,gilt,a,12);
 each((q,i)=>{
  const u=clamp((t-.414-i*.003)/.256),k=sin(PI*u);
  const arcTo=v=>flight(device,q,v,.328+.372*grain(i));
  const tip=arcTo(u);
  ribbon(f,arcTo,violet,k,.052,9,u*.63,u,ice);
  f.gem(tip,lift(tip,.132),.068,plum,ice,k,5*t+i);
  const wash=pulse(t,.428,.572,.74,.959);
  for(let j=0;j<9;j++){
   const edge=n=>arc(q,n*TAU/9,(.281+.115*grain(i+n))*wash,.031);
   f.ink.facet(q,edge(j),edge(j+1),plum,lapis,violet,.78*wash);
   f.line(edge(j),edge(j+1),.012,ice,wash*.631);
   if(!(j%2))f.gem(edge(j),lift(edge(j),.251*k),.034,lapis,pearl,k,i+j);
  }
 });
}

function sluice(f,d){
 const {t,device,hand,base,each}=d;
 const a=pulse(t,.031,.218,.362,.517),turn=t*5.36;
 badge(f,device,.269,jade,a,turn,7);
 const water=v=>flight(device,hand,v,.891);
 ribbon(f,water,ice,a*.81,.047,17,smooth(.254,.475,t),smooth(.092,.37,t));
 const direction=unit(sub(base,hand)),across=unit(cross(direction,up));
 for(const s of both){
  const at=v=>add(lerp(hand,base,v),add(mul(across,.293*s*sin(PI*v)),mul(up,.299*sin(PI*v))));
  ribbon(f,at,jade,pulse(t,.256,.363,.478,.651),.036,10,0,smooth(.239,impact,t));
 }
 // Seven curled teeth rise from each live water tile. The trough has
 // opaque blue ink, while only the thin lip catches reflected light.
 each((p,i)=>{
  const u=clamp((t-.378-i*.006)/.459),k=sin(PI*u);
  if(k<.009)return;
  const a=Math.atan2(p[0]-hand[0],p[2]-hand[2]),slope=(v,j)=>arc(p,a+v,
   .038+.386*u+j*(.16-.38*u),.054+k*j*(.455+.173*cos(v*8+u*7)));
  for(let j=0;j<7;j++){
   const angle=-1.26+.36*j;
   const l=slope(angle,0),r=slope(angle+.36,0),top=slope(angle+.36,1),left=slope(angle,1);
   f.ink.facet(l,r,top,midnight,lapis,jade,.737*k);
   f.ink.facet(l,top,left,midnight,ice,pearl,.787*k);
   f.line(left,top,.021,pearl,k*.747);
   const bead=arc(top,angle+a,.149*u,.129*k);
   f.line(bead,left,.011,jade,.82*k,.04*k);
  }
 });
}

function shaft(f,d){
 const {t,device,base,each}=d;
 const charge=pulse(t,.063,.266,.405,.596),beam=pulse(t,.34,.424,.51,.741);
 const end=lift(base,.601);
 shot(f,d,device,.264);
 // A faceted lens splits the reflected ray, keeping the brightest
 // portion at the mirror itself, outside the painted figures.
 badge(f,device,.264,foil,charge,-3*t,6);
 const edge=unit(cross(sub(end,device),f.eye));
 const lead=lerp(device,end,smooth(.348,impact,t));
 for(const [i,tone] of [scarlet,foil,pearl,jade,lapis].entries()){
  const p=add(lead,mul(edge,(i-2)*.026*beam));
  f.line(device,p,.013,tone,beam*.73,beam*.532);
 }
 each((p,i)=>{
  const a=pulse(t,.321,.474,.584,.812);
  const q=lift(p,.428+.148*sin(PI*t));
  f.line(end,q,.024,foil,a*.617,a*.29);
  const turn=i*.618+t*3;
  for(let j=0;j<4;j++){
   const v=turn+j*PI/2;
   const base=arc(p,v,.223),tip=arc(p,v,.31,.729*a);
   f.ink.facet(base,arc(base,v+1.5,.118,.272*a),tip,lapis,j%2?ice:foil,pearl,a*.637);
   f.line(base,tip,.011,j%2?jade:foil,a*.73);
  }
  f.ring(p,.356,.014,foil,a*.737,4,side,front,turn);
 });
}

function cinders(f,d){
 const {t,each,base}=d;
 const pyre=lift(base,1.814);
 const seed=shot(f,d,pyre,.528);
 f.gleam(seed,.217,flame,pulse(t,.317,.397,.472,.582),t*9);
 // An ascending fuse opens into a golden star over the ward. Each
 // live tile catches its own handful of sparks from that same point.
 badge(f,pyre,.129+.177*smooth(.443,.554,t),flame,pulse(t,.435,impact,.493,.631),t*4,6);
 each((p,i)=>{
  f.ring(p,.315,.017,scarlet,pulse(t,.288,.411,.507,.691)*.773,12);
  for(let j=0;j<4;j++){
   const n=4*i+j,weight=grain(n);
   const end=arc(p,2.4*n,j?.299:0);
   const u=clamp((t-impact)/(.156+weight*.188));
   if(u<=0||u>=1)continue;
   const at=v=>arc(flight(pyre,end,v,.414+.328*weight),n*2.4,.251*sin(PI*v));
   const q=at(u),a=sin(PI*u);
   f.gem(q,lift(q,.156),.039,wine,flame,a,n);
   f.line(at(Math.max(0,u-.32)),q,.038,scarlet,0,a*.712,.843);
   f.line(at(Math.max(0,u-.14)),q,.011,foil,0,a);
  }
  const k=pulse(t,.407,.538,.648,.883);
  for(let j=0;j<5;j++){
   const turn=i+j*2.4+t*2.1;
   const u=clamp((t-.413-.027*j)/.38),q=arc(p,turn,.38*u,.71*sin(u*PI));
   f.ink.facet(q,arc(q,turn,.048),lift(q,.139),wine,flame,gilt,.827*k);
  }
  sparks(f,p,t-.567,flame,6,.559,.283);
 });
}

// Black iron links alternate edge-on and face-on, in the bridge's red
// and blue files. The dock hook uses a bowed, tarred rope instead.
function chain(f,a,b,tone,alpha,u=1){
 if(alpha<.005||u<.005)return;
 const delta=sub(b,a),span=Math.hypot(...delta);
 if(span<.05)return;
 const n=Math.min(31,Math.ceil(span*4.9)),lateral=unit(cross(unit(delta),up));
 const at=v=>flight(a,b,v,-Math.min(.247,span*.092));
 let p=a;
 for(let i=0;i<n&&i/n<u;i++){
  const t=Math.min((i+1)/n,u),q=at(t),center=lerp(p,q,.5);
  const short=i%2?mul(lateral,.052):mul(up,.062);
  for(const s of both){
   const mid=add(center,mul(short,s));
   chased(f,p,mid,.017,s>0?tone:silver,.895*alpha);
   chased(f,mid,q,.017,s>0?tone:silver,.754*alpha);
  }
  p=q;
 }
}

function bridge(f,d){
 const {t,e,source,hand,device,tone,each,mark}=d;
 const west=e.order==='westpike',a=pulse(t,.049,.183,.37,.587);
 const advance=smooth(west?.253:.36,impact,t);
 chain(f,device,hand,tone,.677*a,smooth(.054,.28,t));
 const k=pulse(t,.265,.416,.51,.749);
 if(west){
  const contact=e.hits[0]?.at||e.to;
  const end=mark(contact);
  const p=lerp(hand,end,advance);
  chased(f,hand,p,.046,foil,k);
  // Two red pennons fold back along the moving blade.
  const across=unit(cross(sub(end,device),up));
  for(const s of both){
   const foot=add(p,mul(across,s*.231)),tip=lift(foot,-.283+.145*sin(t*21));
   f.ink.facet(p,foot,tip,gilt,scarlet,wine,k*.95);
   f.line(foot,tip,.014,foil,k*.765);
  }
 }else{
  const tip=shot(f,d,mark(e.to),.381);
  chain(f,source,tip,ice,k);
 }
 each((q,i,id)=>{
  const p=mark(id);
  if(!west&&id!==e.to){
   const origin=lerp(source,mark(e.to),.686);
   const tip=lerp(origin,p,smooth(.417,impact,t));
   const fade=pulse(t,.413,.441,.481,.621);
   chased(f,origin,tip,.023,ice,fade);
   f.gem(lerp(tip,origin,.142),tip,.058,midnight,ice,fade,i);
  }
  const turn=i+(west?t:-t)*4;
  f.ring(q,.153+k*.143,.012,tone,k*.81,6,side,front,turn);
  f.ring(q,.321,.011,west?scarlet:ice,k*.647,6,side,front,turn+.523);
  sparks(f,q,t-impact,tone,5,.658,.319);
 });
}

function chase(f,d){
 const {e,t,base,device,hand,each}=d;
 // A scarlet scent curls from the packet to the hound's muzzle. The
 // prints follow the declared track even after the courier has fled.
 const scent=v=>arc(flight(device,hand,v,.362),v*7+t*4,.106*sin(PI*v));
 ribbon(f,scent,scarlet,pulse(t,.058,.206,.341,.467),.023,15,0,smooth(.033,.339,t));
 each((p,i)=>{
  const start=.104+.182*i/e.tiles.length,k=pulse(t,start,start+.106,.476,.798);
  const foot=shift(p,i%2?.061:-.061,.014);
  const angle=Math.atan2(base[0]-p[0],base[2]-p[2]);
  for(let j=-1;j<=1;j++){
   const q=arc(foot,angle+j*.682,.211);
   f.gem(q,lift(q,.106),.066,wine,flame,k,angle);
   f.ring(q,.065,.011,gilt,k*.718,7);
  }
  f.ring(foot,.115,.024,scarlet,k*.838,8);
 });
 const reach=smooth(.234,impact,t),fade=pulse(t,.278,.421,.533,.718);
 for(const s of [-1,0,1]){
  const claw=v=>add(lerp(hand,lift(base,.314),v),add(mul(f.x,.143*s*v),mul(up,sin(v*PI)*.506)));
  ribbon(f,claw,scarlet,fade,.036,11,smooth(.432,.691,t),reach,gilt);
 }
}

function hook(f,d){
 const {e,t,mark,source,hand,each}=d;
 const p=shot(f,d,mark(e.to),.258,true);
 const pull=e.hits.some(h=>h.damage&&!h.dodged&&!h.guarded);
 const taut=pulse(t,.385,.43,.551,pull?.874:.693);
 const start=lerp(source,hand,smooth(.464,.612,t));
 const retreat=smooth(pull?.65:.49,pull?.883:.723,t);
 const sag=.227*(1-smooth(.378,.515,t))+.057+.235*retreat;
 let last=start;
 for(let j=1;j<=17;j++){
  const q=flight(start,p,(1-retreat)*j/17,-sag);
  chased(f,last,q,.018,j%2?gilt:bronze,taut);
  last=q;
 }
 each((q,i,id,h)=>{
  const power=pulse(t,.403,.494,.621,.818);
  if(id!==e.to)chased(f,p,mark(id),.016,jade,power);
  for(let j=0;j<3;j++){
   const u=clamp((t-impact-j*.037)/.315);
   const drag=h?.damage&&!h.guarded;
   const axis=unit(sub(start,q)),edge=unit(cross(axis,up));
   const tip=add(q,mul(axis,drag?.071+.312*u:.121));
   for(const s of both)f.line(add(q,mul(edge,s*.145)),tip,.014,drag?jade:silver,power*sin(u*PI));
  }
 });
}

function scatter(f,d){
 const {t,source,hand,e,floor,mark}=d;
 if(!e.tiles.length)return;
 // Twelve embossed pennies, not twelve additional arrows. Their second
 // bounce is smaller than the first and follows the local tread height.
 for(let i=0;i<12;i++){
  const tile=e.tiles[i%e.tiles.length],end=mark(tile);
  const face=grain(i+3),angle=i*2.399;
  const u=clamp((t-release(e))/(impact-release(e)));
  const v=clamp((t-impact)/(.338+face*.157));
  const gather=pulse(t,.094+.015*i,.332,.346,release(e));
  let p;
  if(t<release(e))p=arc(hand,angle+t*5,gather*.294,.168*cos(angle+5*t)*gather);
  else if(t<impact)p=flight(source,end,u,.311+.92*face);
  else{
   const hop=v<.611?sin(PI*v/.611):.331*sin(PI*(v-.611)/.389);
   p=arc(lerp(end,floor(tile),smooth(0,.61,v)),angle,.39*v,.043+hop*(.244+face*.452));
  }
  const a=pulse(t,.121+i*.013,.339,.561,.931)*(1-smooth(.642,1,v));
  if(a<.001)continue;
  const r=.074+.032*face,spin=angle+t*12;
  const right=add(mul(f.x,cos(spin)),mul(f.eye,sin(spin)));
  const rim=k=>add(p,add(mul(right,r*cos(k)),mul(f.y,r*sin(k))));
  for(let j=0;j<8;j++){
   const x=rim(j*PI/4),y=rim((j+1)*PI/4);
   f.ink.facet(x,p,y,midnight,j<4?pearl:silver,j<4?silver:pearl,a);
   f.line(x,y,.007,foil,a*.68);
  }
  f.line(rim(0),rim(PI),.009,gilt,a*.83);
  if(u>0&&u<1)f.line(flight(source,end,u*.737,.311+.92*face),p,.016,pearl,0,.743*a);
 }
 d.each(q=>f.ring(q,.081+.264*smooth(.399,.76,t),.011,foil,pulse(t,.43,.519,.604,.801)*.63,12));
}

function interrupt(f,d){
 const {t,e,device,actor,tone,base}=d;
 const breaker=actor?.contact?.('head')||lift(base,e.actor==='thorn'?.891:1.418);
 const mark=add(lift(breaker,.22),mul(f.eye,.198));
 if(e.device){
  const echo=u=>flight(device,mark,u,.667);
  const k=pulse(t,.012,.138,.354,.586);
  badge(f,device,.291,jade,k,t*2,6);
  ribbon(f,echo,jade,k,.029,15,smooth(.254,.528,t),smooth(.051,.328,t),pearl);
 }
 // The attack's own enamel breaks into two falling halves. A cool
 // diagonal stroke cuts across them instead of lighting damage tiles.
 const a=pulse(t,.068,.202,.582,.897),u=smooth(.291,.943,t);
 for(const s of both){
  const p=add(lift(mark,-u*u*.636),mul(f.x,s*u*.427));
  const start=s*PI*.5+u*.953*s;
  f.ring(p,.242,.019,tone,a,15,f.x,f.y,start,PI*.929);
  for(let j=0;j<4;j++){
   const w=start+(.134+j*.221)*PI;
   const v=add(mul(f.x,cos(w)),mul(f.y,sin(w)));
   f.gem(add(p,mul(v,.128)),add(p,mul(v,.293)),.045,midnight,tone,a,w);
  }
 }
 const axis=add(mul(f.x,.29),mul(f.y,.314)),cut=pulse(t,.163,.289,.442,.668);
 chased(f,sub(mark,axis),add(mark,mul(axis,2*smooth(.17,.333,t)-1)),.032,pearl,cut);
 sparks(f,mark,t-.295,jade,9,.671,.58);
 f.illuminate(mark,jade,.461*cut);
}

const performances={firewheel:wheel,blackwrit:writ,vial,sluiceram:sluice,sunshaft:shaft,cinders,
 westpike:bridge,eastbow:bridge,chase,harpoon:hook,scatter};

export function patrolEffect(f,board,actor,e,t,sea){
 if(!patrolOrder(e)||t<=0||t>=1)return;
 const floor=id=>{
  const [x,y,z]=board.point(id);
  return [x,Math.max(y,sea)+.072,z];
 };
 const hit=id=>e.hits.find(h=>h.at===id);
 const mark=id=>{
  const target=hit(id);
  const height=target?.id?.startsWith('patient') ? .59 :
   target?.guarded ? .854 : target?.damage ? .779 : .047;
  return shift(floor(id),target?.dodged ? .35 : 0,height);
 };
 const each=draw=>{
  for(const [i,id] of e.tiles.entries()){
   const h=hit(id),p=floor(id);
   if(h?.dodged)f.ring(p,.282,.011,ice,pulse(t,.343,.449,.481,.671)*.419,12);
   else draw(p,i,id,h);
  }
 };
 const tone=colours[e.order],base=floor(e.to);
 const hand=actor?.contact?.('tip')||lift(floor(e.from),e.actor==='thorn'?.714:1.071);
 const device=anchor(board,e)??base,source=sockets.get(e)??hand;
 const data={e,t,tone,actor,hand,source,device,base,floor,each,mark};
 if(e.kind==='interrupt')return interrupt(f,data);
 const charge=pulse(t,.041,.245,.324,.413),force=pulse(t,.342,.476,.535,.876);
 f.gleam(hand,.198,tone,charge*.847,t*3);
 if(e.device&&e.order!=='chase'&&e.order!=='cinders')
  f.ring(device,.243+.106*charge,.013,tone,charge*.901,18,f.x,f.y);
 performances[e.order](f,data);
 const center=lerp(hand,lift(base,.48),smooth(.329,impact,t));
 f.illuminate(center,tone,.294*charge+.624*force);
}
