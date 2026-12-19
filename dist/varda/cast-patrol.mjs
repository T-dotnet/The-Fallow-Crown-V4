// The customs levy carries a warded key on every piece of official brass.
// Their drill uses the same shoulder, grip and planted step as the Fen patrol.
import {arc,zero,shift,TAU,PI,cos,sin,METAL,GLOW,ENAMEL,
 STEEL,BROCADE,WOOD,FUR,HORN,LEATHER,brass,gold,gilt} from '../shrine/forge.mjs';
import {enemy} from '../v2/glassfen/foes.mjs';
import {direct,remake,engrave,drop,bezel,sides,line} from '../v2/glassfen/foes-craft.mjs';
import {disc,livery,wire} from './cast-regalia.mjs';

const ash='161420',lead='324558',bone='efe6bf',copper='bd622c';
const dyes={
 feast:['a52621','5d1220','e5932a'],witness:['3b2e7f','221531','db9c34'],
 dye:['742484','2b1526','43b4ac'],cistern:['146358','102836','ff9733'],
 glass:['497e9f','163856','ecf7fc'],hospice:['af411d','4d1c2f','f1bd56'],
 lastkey:['941125','141738','3369ac'],courier:['154376','291b41','ec884c'],
 salvage:['116054','112442','b96623'],toll:['891429','431221','ed9320']
};
function key(m,base,r){
 const P=(x,y,z=0)=>shift(base,r*x,r*y,r*z);
 m.ring(P(0,.49),r*.241,r*.423,gilt,METAL,15,'xy');
 m.rod(P(0,.25),P(0,-.94),r*.083,r*.107,gold,METAL);
 for(const y of [-.41,-.72])m.rod(P(0,y),P(.37,y),r*.08,r*.08,gilt,METAL);
}
function sallet(m,[field,shade,trim],ranger){
 // Hollow visor, brass shutters over a dark recess. The bowman's two
 // flasks are carried behind the shoulder so they turn with the draw.
 m.lathe(zero,[[.003,.081,.09],[.042,.119,.116],[.125,.127,.13],[.185,.134,.14],
  [.249,.119,.121],[.298,.071,.077],[.317,.022,.02]],j=>j===2?ash:j===5?gold:shade,STEEL,18,0,.51);
 for(const h of [.043,.182,.199]){
  const rim=line(22,t=>arc(zero,t*TAU,h<.12?.122:.138,h));
  wire(m,rim,.007,h<.19?gold:gilt);
 }
 for(const s of sides){
  const P=(x,y,z)=>[x*s,y,z];
  const cheek=[P(.014,.131,.139),P(.101,.119,.085),P(.073,.024,.088),P(.018,-.01,.132)];
  bezel(m,cheek,P(.061,.084,.144),field,gold);
  for(let i=0;i<3;i++){
   const a=P(.027+.018*i,.092,.145-.005*i);
   wire(m,[a,shift(a,-.004*s,-.034,-.004)],.004,shade,STEEL);
  }
  const eye=[P(.014,.15,.131),P(.052,.145,.122),P(.099,.152,.087)];
  wire(m,eye,[.003,.006,.002],ranger?'77ebd1':'ff932e',GLOW);
  if(ranger){
   m.ring(P(.056,.146,.125),.021,.031,gilt,METAL,13,'xy');
   wire(m,[P(.094,.183,.092),P(.147,.212,.044),P(.156,.313,-.049)],[.022,.016,.002],trim,ENAMEL);
  }
 }
 if(ranger){
  const beak=[[0,.157,.137],[-.045,.114,.144],[0,.031,.245],[.045,.114,.144]];
  m.fan(beak,gold,METAL,[0,.118,.182]);
  m.fan(beak,brass,METAL,[0,.07,.137]);
  wire(m,[beak[0],[0,.123,.181],beak[2]],[.004,.006,.001],gilt);
  m.lathe(zero,[[.19,.166,.178],[.206,.171,.183],[.296,.076,.078],[.333,.022,.022]],
   j=>j?field:gilt,BROCADE,17,0,.28);
 }else{
  // A radial crest fitted to the top of the helm.
  for(let i=-5;i<=5;i++){
   const t=i*.139,h=.184-.004*Math.abs(i);
   const point=(d,r)=>[d,.25+r*cos(t),r*sin(t)-.025];
   const p=point(0,h);
   wire(m,[point(0,.037),point(.004,h*.79),p],[.012,.016,.012],i%3?field:trim,BROCADE,6);
   m.oval(p,[.011,.01,.01],gilt,METAL,6,3);
  }
  key(m,[0,.25,.147],.051);
 }
}

function pike(m,field,trim){
 m.rod([0,-.396,0],[0,1.027,0],.019,.015,'642e1b',WOOD,10);
 for(const [h,r] of [[-.398,.022],[-.325,.021],[-.064,.021],[.066,.021],[.711,.02],[.88,.023],[.955,.026]]){
  m.rod([0,h,0],[0,h+.034,0],r,r,gold,METAL,8);
 }
 m.lathe(zero,[[.878,.021],[.919,.042],[.951,.027],[.992,.024]],trim,ENAMEL,12);
 for(const s of sides){
  const P=(x,y,z=0)=>[x,y,z*s];
  const edge=[P(0,.953),P(-.059,1.064),P(0,1.305),P(.048,1.106),
   P(.119,1.165),P(.127,1.08),P(.079,1.029),P(.066,.978)];
  const crest=P(.004,1.076,.034);
  for(let i=0;i<edge.length;i++)m.tri(edge[i],edge[(i+1)%edge.length],crest,i%2?bone:lead,STEEL);
  wire(m,[edge[0],crest,edge[2]],[.007,.009,.001],gilt);
  drop(m,P(0,1.074,.033),.017,.029,field);
 }
}
function gate(m,field,shade,trim){
 const P=(x,y,h=0)=>[x,y,.116-x*x*.84+h];
 const outline=[[-.219,.232],[-.157,.315],[.157,.315],[.219,.232],[.219,-.209],[0,-.339],[-.219,-.209]];
 const shell=(r,h)=>outline.map(([x,y])=>P(x*r,y*r,h));
 const outside=shell(1,.004),behind=shell(1,-.053);
 m.fan(behind,shade,LEATHER,[0,0,.003]);
 m.join(behind,outside,brass,METAL);
 m.join(outside,shell(.92,.017),gilt,METAL);
 m.join(shell(.92,.017),shell(.86,.01),shade,ENAMEL);
 m.fan(shell(.86,.01),field,STEEL,P(0,0,.009));
 for(const s of sides){
  const x=s*.138;
  m.box(P(x,.027,.02),[.026,.382,.025],gold,METAL);
  m.box(P(x,.203,.023),[.056,.035,.028],trim,ENAMEL);
  for(let i=0;i<5;i++)disc(m,P(x,.151-.064*i,.04),.006,gilt);
 }
 const arch=line(20,u=>P(.137*cos(PI*u),.085+.145*sin(PI*u),.022));
 wire(m,arch,.011,gilt);
 for(const p of shell(.956,.023))disc(m,p,.012,trim,ENAMEL);
 key(m,P(0,.006,.034),.183);
}
function flasks(m,[field,shade,trim]){
 for(const s of sides){
  const p=[s*.145,.357,-.123];
  m.lathe(p,[[-.081,.049],[0,.052],[.047,.037],[.077,.016],[.12,.014],[.126,.019]],
   j=>j===1?trim:j===2?field:j===4?gold:shade,ENAMEL,10,0,.27);
  m.rod(shift(p,0,.121),shift(p,0,.15),.011,.015,copper,WOOD,7);
  for(const h of [-.042,.018,.094])wire(m,line(12,t=>arc(p,t*TAU,h>.09?.017:.054,h)),.005,gold);
  const pipe=[shift(p,0,.143),shift(p,s*.068,.167),shift(p,s*.079,.019),shift(p,s*.033,-.017)];
  wire(m,pipe,.008,brass);
 }
}

function ram(a,[field,shade,trim],hound){
 // The original four-leg solver retains all knee, hoof and jaw travel.
 // Recut the skull, eyes, harness, coat and tail on their own pivots.
 const fur=hound?'5c3829':'d0af81';
 remake(direct(a.neck),m=>{
  m.oval([0,.033,.065],[.173,.181,.214],fur,FUR,16,9,.69);
  m.oval([0,-.033,.216],[.116,.083,.137],hound?'342122':'996a45',FUR,14,7,.7);
  m.oval([0,-.022,.327],[.077,.039,.033],ash,LEATHER,9,5,.5);
  for(const s of sides){
   const P=(x,y,z)=>[s*x,y,z];
   if(!hound){
    const hook=t=>P(.147+.162*sin(t*2.23),.099+(.207-.14*t)*sin(t*5.76),
     .043+(.163-.084*t)*cos(t*5.76));
    m.tube(line(24,hook),line(24,t=>.063*(1-t)+.004),bone,HORN,9);
    for(let i=1;i<17;i++){
     const t=i/20;
     m.rod(hook(t),hook(t+.018),.069-.064*t,.066-.063*t,i%4?'a77747':gilt,i%4?HORN:METAL,9,false);
    }
   }
   const ear=[P(.067,.127,.068),P(.197,.386,-.073),P(.171,.064,.013)];
   m.fan(ear,fur,FUR,P(.151,.146,.053));
   m.fan(ear,shade,LEATHER,P(.122,.139,-.016));
   const ridge=[P(.047,.11,.246),P(.134,.123,.157),P(.175,.051,.064)];
   wire(m,ridge,[.015,.017,.011],gold);
   wire(m,[P(.041,.012,.297),P(.083,.039,.207),P(.106,.125,.116)],.012,shade,LEATHER);
  }
  m.oval([0,.142,.142],[.106,.101,.129],field,STEEL,10,5);
  m.rod([0,.193,.132],[0,.379,-.015],.045,0,gilt,METAL,9);
  drop(m,[0,.159,.273],.035,.051,trim);
 });
 remake(a.eyes,m=>{
  for(const s of sides){
   const p=[.106*s,.044,.205];
   m.oval(p,[.033,.022,.027],ash,FUR,8,5);
   m.oval(shift(p,.006*s,0,.016),[.017,.012,.016],trim,GLOW,7,4);
  }
 });
 remake(direct(a.jaw),m=>{
  m.oval([0,.009,.123],[.104,.044,.132],shade,FUR,11,5);
  for(const s of sides)m.rod([s*.08,.022,.175],[s*.093,.079,.201],.017,0,bone,HORN);
 });
 remake(direct(a.body),m=>{
  m.oval(zero,[.249,.251,.457],fur,FUR,19,9,.53);
  for(let j=0;j<4;j++){
   const z=-.329+j*.16,r=.231+.05*sin(j*PI/3);
   const rim=(x,h)=>line(15,t=>[sin((t-.5)*3.94)*(r+h),cos((t-.5)*3.94)*(r+h),z+x]);
   m.join(rim(-.1,-.027),rim(.073,.016),j%2?field:shade,STEEL,false);
   wire(m,rim(.071,.017),.014,gold);
   for(const s of sides){
    m.oval([s*(r-.004),.033,z],[.025,.046,.042],gold,METAL,7,4);
    m.oval([s*(r+.014),.033,z],[.016,.03,.036],trim,ENAMEL,7,4);
   }
  }
  for(let i=-2;i<=2;i++){
   const x=i*.079;
   wire(m,[[x,.138,.237],[x,.319,.187],[x,.349,-.071],[.9*x,.26,-.242]],[.021,.026,.029,.012],gold);
  }
 });
 remake(direct(a.tail),m=>{
  wire(m,[[0,0,0],[0,.104,-.11],[.027,.213,-.231],[.046,.353,-.277]],[.041,.062,.059,.002],fur,FUR,8);
 });
 a.neck.name=hound?'Crown hound · gold muzzle':'Toll ram · spiral horns';
 a.body.name='Laminated harness';
}
export function levy(art,board,unit){
 const {id,name}=unit;
 const a=enemy(art,id),colours=dyes[board.id]||dyes.feast;
 const [field,shade,trim]=colours;
 livery(a.root,field,shade,trim);
 a.root.name=name||id;
 if(id==='thorn')ram(a,colours,/hound/i.test(name));
 else{
  remake(direct(a.neck),m=>sallet(m,colours,id==='extra'));
  if(id==='mire'){
   remake(a.sword,m=>pike(m,field,trim));
   remake(a.guard,m=>gate(m,field,shade,trim));
   a.sword.name='Customs pike';a.guard.name='Toll gate shield';
  }else{
   engrave(direct(a.torso),m=>flasks(m,colours));
   a.sword.name='Apothecary bow';
  }
 }
 a.tick(0);
 return a;
}
