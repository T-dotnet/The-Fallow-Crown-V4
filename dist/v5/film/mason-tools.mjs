// The mason's tool is built about his palm, with the original striking
// centre at y=.417. Keep the two faces on the local Z axis for the bell.
import {Forge,TAU,PI,sin,cos,zero,arc,shift,tint,brass,gold,gilt,
 METAL,STEEL,LEATHER,SKIN,WOOD,CLOTH,ENAMEL} from '../../shrine/forge.mjs';
import {carve,star} from '../../shrine/foreshore-quarry-craft.mjs';

const dark='311d1c',hide='67321b',rim='bb7541',edge='d8aa70',iron='263644',aqua='14757a';
const skin='b15e37',lit='da8a53',pale='e7ab73',almond='8a3d24';
const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const sides=[-1,1];

// The chamfers are much narrower than the flats, even at the poll.
function block(m,profile,metal=STEEL){
 const corners=[[.7,1],[-.7,1],[-1,.7],[-1,-.7],[-.7,-1],[.7,-1],[1,-.7],[1,.7]];
 let prev;
 for(const [z,w,h,c] of profile){
  const ring=corners.map(([x,y])=>[w*x,.417+h*y,z]);
  if(prev)m.join(prev,ring,i=>i%2?tint(c,1.16):c,metal);
  else m.fan([...ring].reverse(),c,metal);
  prev=ring;
 }
 m.fan(prev,profile.at(-1)[3],metal);
}
function face(m,s){
 const surface=.154*s,centre=[0,.417,surface];
 // A softer steel insert with a polished edge, dinged at the corners.
 m.ring(centre,.045,.047,'455065',STEEL,8,'xy',PI/8,TAU+PI/8);
 m.ring(shift(centre,0,0,.0006*s),.042,.0435,'97a7b3',STEEL,8,'xy',PI/8,TAU+PI/8);
 for(let i=0;i<5;i++){
  const a=i*2.39,b=.054-i*.001;
  m.rod(shift(centre,b*sin(a),b*cos(a),0),shift(centre,(b+.007)*sin(a),(b+.004)*cos(a),0),
   .0012,.0002,'404c5d',STEEL,4,false);
 }
}
export function hammer(m){
 // Tapered walnut handle, raised leather binding, brass pommel and ferrule.
 m.lathe(zero,[[-.162,.014],[-.148,.021],[-.116,.019],[-.088,.017],[.078,.017],
  [.11,.019],[.261,.017],[.332,.023],[.365,.028],[.482,.023]],
  (j,i)=>['582a18','703514','8d421b','67321b','89401c'][i%5],WOOD,18,0,.87);
 for(let i=-6;i<6;i++){
  const y=i*.016;
  m.lathe(zero,[[y,.0188],[y+.002,.0203],[y+.013,.0201],[y+.016,.0189]],
   j=>j===1?i%2?'55201b':'642821':dark,LEATHER,16,0,.64,(q,a)=>shift(q,0,.008*cos(a)),false);
 }
 for(const [y,w,h] of [[-.157,.024,.021],[-.114,.022,.012],[.099,.022,.013],[.261,.024,.019],[.304,.028,.028],[.482,.031,.017]]){
  m.lathe(zero,[[y,w*.8],[y+.002,w],[y+h*.73,w],[y+h,w*.83]],j=>[gilt,brass,gold][j],METAL,16,0,.37);
 }
 m.lathe(zero,[[.274,.022],[.291,.025],[.354,.034]],iron,STEEL,12,0,.18);
 for(let i=0;i<3;i++)m.tube(line(20,t=>arc([0,.285,0],TAU*t,.024,.008*i+.003*sin(TAU*t))),.0019,gold,METAL,5);
 block(m,[
  [-.153,.056,.055,'738393'],[-.145,.066,.065,'c7c9bd'],[-.13,.067,.067,'526175'],
  [-.113,.065,.066,'405166'],[-.099,.057,.058,'1f2c3c'],[-.072,.053,.056,'445165'],
  [-.055,.058,.061,'2c3643'],[-.045,.061,.064,'758395'],[.045,.061,.064,iron],
  [.055,.058,.061,'465b6e'],[.072,.053,.056,'243240'],[.099,.057,.058,'445165'],
  [.113,.065,.066,'769094'],[.13,.067,.067,'34465f'],[.145,.066,.065,'53667e'],
  [.153,.056,.055,'748091']
 ]);
 for(const s of sides){
  const band=(at,w,h)=>block(m,[[at-.008,w,h,brass],[at-.005,w+.003,h+.003,gilt],
   [at+.005,w+.003,h+.003,'ac6024'],[at+.008,w,h,gold]],METAL);
  band(s*.107,.063,.065);band(s*.043,.061,.065);
  face(m,s);
  const mark=new Forge();
  mark.rod([0,0,0],[0,0,.005],.041,.039,'ad6726',METAL,8);
  mark.rod([0,0,.005],[0,0,.006],.034,.034,'132d32',ENAMEL,8);
  mark.ring([0,0,.0067],.031,.032,gilt,METAL,24,'xy');
  star(mark,[0,0,.007],.029,gilt,gold,6);
  mark.oval([0,0,.011],[.009,.009,.005],aqua,ENAMEL,10,5);
  for(const a of [-1,1])for(const b of [-1,1])
   mark.oval([.03*a,.037*b,.001],[.004,.004,.004],gilt,METAL);
  m.stamp(mark,[s*.061,.417,0],s*PI/2);
 }
 closedHand(m);
}

// The end of the forearm disappears under the heel of this glove. The
// bare fingertips turn back around the wood instead of lying over it.
function closedHand(m){
 m.oval([.017,0,-.026],[.033,.048,.028],hide,LEATHER,16,10,.88);
 m.oval([.009,-.005,-.046],[.033,.036,.027],dark,LEATHER,14,9,.91);
 m.oval([.034,-.001,-.012],[.016,.043,.033],'50271e',LEATHER,12,8,.89);
 for(let i=0;i<4;i++){
  const y=.0305-i*.0206,r=[.0109,.0112,.0103,.0089][i];
  const row=(x,z,h=0,k=1)=>[x,y+h,z,r*k];
  const d=.002*i;
  carve(m,[row(.028,-.032,0,1.35),row(.038,-.014,0,1.21),row(.035,.01,0,1.17),row(.027,.024,0,1.09)],
   (k,j)=>j===7?rim:hide,LEATHER,9,8);
  carve(m,[row(.031,.018),row(.021,.028),row(.001,.032,-d),row(-.019,.025,-d,.93),
   row(-.029,.01,-d,.82),row(-.028,.002,-d,.36)],(k,j)=>j<3?lit:j===6?almond:skin,SKIN,10,12);
  m.oval([-.036,y-d,.009],[.002,.006,.007],pale,SKIN,8,5,.88);
  m.rod([.021,y-.004,.038],[.018,y+.004,.038],.0006,.00045,edge,SKIN,5,false);
 }
 carve(m,[[.01,.016,-.027,.023],[-.011,.033,-.027,.021],[-.028,.039,-.012,.016],
  [-.036,.032,.006,.014]],hide,LEATHER,10,10);
 carve(m,[[-.035,.035,.002,.013],[-.039,.028,.016,.013],[-.035,.019,.027,.012],
  [-.03,.017,.031,.006]],lit,SKIN,10,10);
 m.oval([-.04,.022,.031],[.007,.008,.003],pale,SKIN,9,5,.91);
}

function fingerSegment(parent,paint,length,r,base,tip){
 const m=new Forge();
 const h=base?length*.76:0;
 if(base){
  m.lathe(zero,[[-.004,r],[.001,r*1.17],[h-.004,r*1.13],[h,r*1.12],[h+.001,r]],
   j=>j===2?rim:hide,LEATHER,10,0,.82);
  m.oval([0,.005,r*.83],[r*.71,r*.58,.002],dark,LEATHER,8,4);
 }
 m.lathe(zero,[[h-.003,r*.9],[h+.0003,r*.96],[length*.88,r*.93],[length,r*(tip?.78:1)],
  [length+r*.49,r*(tip?.54:.83)],[length+r*.78,r*.27]],
  j=>[skin,lit,skin,skin,lit][j],SKIN,10,0,.86);
 if(tip)m.oval([0,length-.003,r*.8],[r*.59,r*.78,r*.178],pale,SKIN,10,6,.86);
 return m.bake(parent,paint);
}

// The open hand has separate knuckles and two smaller joints per finger.
// Palm up on the question, index extended on "look", loose at his side.
export function freeHand(parent,paint){
 const m=new Forge();
 m.lathe(zero,[[-.022,.028,.022],[-.009,.032,.024],[.009,.034,.022],[.034,.041,.018],
  [.057,.043,.015],[.068,.038,.011]],j=>[dark,hide,dark,'653121',hide][j],LEATHER,18,0,.91);
 m.lathe(zero,[[-.008,.034,.025],[-.006,.035,.026],[.001,.036,.026],[.003,.034,.024]],
  j=>[rim,'773c23',dark][j],LEATHER,16,0,.66);
 m.oval([.023,.024,-.008],[.022,.028,.019],hide,LEATHER,12,7,.87);
 m.tube([[-.028,.038,.014],[0,.016,.025],[.028,.036,.014]],.0018,edge,CLOTH,6);
 m.oval([0,.023,.022],[.005,.005,.003],gold,METAL);
 const palm=m.bake(parent,paint);palm.name='Stonecutter · chalk';
 const digits=[];
 for(let i=0;i<4;i++){
  const r=[.0103,.0108,.0099,.0086][i],len=[.031,.035,.032,.026][i];
  const a=fingerSegment(palm,paint,len,r,true,false);
  const b=fingerSegment(a,paint,len*.68,r*.93,false,false);
  const c=fingerSegment(b,paint,len*.52,r*.81,false,true);
  a.position.set(.03-i*.02,.057-.002*(i-1)**2,0);
  b.position.y=len;c.position.y=len*.68;
  digits.push([a,b,c]);
 }
 const thumb=fingerSegment(palm,paint,.032,.013,true,false);
 const tip=fingerSegment(thumb,paint,.022,.0116,false,true);
 thumb.position.set(.029,.028,-.006);tip.position.y=.032;
 return {palm,flex(open,point){
  digits.forEach(([a,b,c],i)=>{
   const curve=(1-open)*(.72+i*.086)*(1-point*(i===0?1:.08));
   a.rotation.set(-.11-.65*curve+.1*point*(i===0),0,(i-1.42)*(.058+.097*open));
   b.rotation.x=-.14-1.07*curve;
   c.rotation.x=-.07-.66*curve;
  });
  thumb.rotation.set(-.68,.22,-.79-.28*open);
  tip.rotation.x=-.47+.31*open;
 }};
}
