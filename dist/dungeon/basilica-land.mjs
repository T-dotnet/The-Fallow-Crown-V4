// The royal basilica, cut open along the nave. The far wall is whole, with
// the queen's glass set over the altar. The arcades fall away toward the
// camera, and the river still stands in both aisles.
import {Group} from '../shrine/vendor/three.module.min.js';
import {Forge,TAU,PI,zero,arc,shift,sin,cos,mix,smooth,rng,tint,blend,STONE,METAL,GLAZE,GLOW,CLOTH,WOOD,gold,gilt,brass,ink,ivory} from '../shrine/forge.mjs';
import {arch,pillar,star,chain,lantern,crown,strut,ray,stamp} from '../shrine/road-craft.mjs';
import {banks,rim} from '../lantern/land-tools.mjs';
import {makeLand} from '../lantern/land.mjs';
import {queensGlass,window_,sill} from './basilica-glass.mjs';
import {flames} from './basilica-night.mjs';

const look={kind:'rimeway',dusk:.42,mist:.012,horizon:'0b1022',sunrise:'2a2438',sky:'070b1a',deep:'061825',shoal:'1b5c66',
 stone:['a9aeb2','bcc0c0','9ea5ab','c6c7c2','b0b5b7'],wall:['3a4358','475068','323b50','56607a'],
 lacquer:'1d4f66',leaf:'ffd98c',glow:'ffcf6b',metal:'b98a45'};
const plaster=['d8cdb8','e4dac6','c9bda6','d3c7b0'],teal='7c1a24',deepTeal='133840',crimson='8f1d25';
const back=-7.35;

// A bay with a round gable, the shape that carries the roof outside.
function gable(m,x,half,spring,z,depth,c,face=GLAZE){
 const line=[[x-half,-.1]],n=18;
 for(let i=0;i<=n;i++){const a=PI-PI*i/n;line.push([x+half*cos(a),spring+half*sin(a)])}
 line.push([x+half,-.1]);
 const f=line.map(([a,b])=>[a,b,z]),mid=[x,spring*.5,z];
 m.fan(f.slice().reverse(),c,face,mid);
 const b=f.map(p=>shift(p,0,0,-depth));
 m.fan(b,plaster[2],STONE,shift(mid,0,0,-depth));
 m.join(f,b,plaster[1],STONE);
}
function striped(m,r,p,ri,ro,d,n=17,a=0,b=PI){
 for(let i=0;i<n;i++){
  const t=a+(b-a)*(i+.02)/n,u=a+(b-a)*(i+.98)/n;
  arch(m,r,p,ri,ro,t,u,d,i%2?crimson:'d9a24a',i%2?GLAZE:METAL,1);
 }
}
function onion(m,p,k,drum=1.1){
 const P=shift(p,0,drum*k);
 m.lathe(p,[[0,.62*k],[.1*k,.62*k],[.12*k,.5*k],[drum*k-.14*k,.5*k],[drum*k-.1*k,.64*k],[drum*k,.64*k]],i=>i===2?plaster[1]:i>2?gold:plaster[0],STONE,12);
 for(let i=0;i<8;i++){
  const a=i*TAU/8+PI/8,q=arc(p,a,.505*k,.2*k),w=.085*k,h=(drum-.5)*k,side=[cos(a)*w,0,-sin(a)*w];
  const L=[q[0]-side[0],q[1],q[2]-side[2]],R=[q[0]+side[0],q[1],q[2]+side[2]];
  m.quad(L,R,shift(R,0,h),shift(L,0,h),'2c4a78',GLAZE);
  m.tri(shift(L,0,h),shift(R,0,h),shift(q,0,h+.1*k),'2c4a78',GLAZE);
 }
 const skin=[[0,.5],[.09,.63],[.28,.78],[.5,.8],[.74,.66],[.96,.42],[1.16,.2],[1.4,.07],[1.62,.03]].map(([y,w])=>[y*k,w*k]);
 // Gilt gores, alternately burnished and chased.
 m.lathe(P,skin,(j,i)=>i%2?gilt:gold,METAL,16,0,.5);
 for(let i=0;i<8;i++)m.tube(skin.map(([y,w])=>arc(P,i*TAU/8+PI/16,w*1.012,y)),.016*k,'fff0b8',METAL,3);
 m.oval(shift(P,0,1.7*k),[.09*k,.09*k,.09*k],gilt,METAL,8,5);
 star(m,shift(P,0,1.96*k),.23*k,gilt,8);
}
// The first queens of Varda. Each wears a circlet of the fallow ground's
// dark earth, as in the coronation story.
function queen(m,p,w,h,robe){
 const P=(x,y,z=0)=>shift(p,x*w,y*h,z);
 const head=(n=12)=>Array.from({length:n+1},(_,i)=>{const a=PI*i/n;return P(.44*cos(a),.7+.26*sin(a))});
 m.fan([P(-.44,.04),P(.44,.04),...head()],'e0a43c',METAL,P(0,.5));
 m.tube([P(-.45,.03,.02),P(-.45,.7,.02),...head().reverse().map(q=>shift(q,0,0,.02)),P(.45,.7,.02),P(.45,.03,.02)],.026,gilt,METAL,4);
 m.ring(P(0,.7,.018),0,.235*w,'ffd873',METAL,18,'xy');
 m.ring(P(0,.7,.022),.235*w,.262*w,crimson,GLAZE,18,'xy');
 m.fan([P(-.3,.06,.03),P(.3,.06,.03),P(.27,.42,.03),P(.14,.56,.03),P(-.14,.56,.03),P(-.27,.42,.03)],robe,GLAZE,P(0,.32,.03));
 m.quad(P(-.055,.06,.036),P(.055,.06,.036),P(.045,.5,.036),P(-.045,.5,.036),'f0c25a',METAL);
 m.oval(P(0,.665,.03),[.15*w,.115*h,.03],tint(robe,.74),GLAZE,12,6);
 m.oval(P(0,.655,.05),[.093*w,.082*h,.035],'d9a878',STONE,12,6);
 m.oval(P(0,.752,.052),[.13*w,.017*h,.035],'33241d',STONE,10,4);
 for(const s of [-1,1])m.oval(P(s*.15,.36,.045),[.045*w,.03*h,.018],'d9a878',STONE,7,4);
}
function screen(m,r,x,base){
 // Two tiers of icons on each side of the glass.
 const w=2.35,robes=['7b1f2b','1f4f72','2d6a55','5a2a5e','8a4a1f','24406a'];
 m.box([x,base+1.32,.16],[w+.22,2.75,.2],deepTeal,GLAZE);
 for(const [y,h] of [[.02,.12],[1.42,.11],[2.66,.16]]){
  m.box([x,base+y,.29],[w+.34,h,.16],gold,METAL);
  m.box([x,base+y+h*.62,.3],[w+.24,h*.3,.18],crimson,GLAZE);
 }
 for(let t=0;t<2;t++)for(let i=0;i<3;i++){
  const cx=x+(i-1)*.78;
  queen(m,[cx,base+.1+t*1.4,.29],.76,1.26,robes[(i+t*3+(x>0?2:0))%6]);
 }
 for(let i=0;i<4;i++){
  const cx=x+(i-1.5)*.78;
  for(let j=0;j<2;j++)m.lathe([cx,base+.08+j*1.42,.36],[[0,.055],[.05,.06],[.08,.036],[.6,.045],[1.15,.034],[1.2,.06],[1.26,.05]],i=>i%2?gilt:gold,METAL,7);
  m.lathe([cx,base+2.76,.3],[[0,.045],[.05,.075],[.13,.06],[.24,.008]],gilt,METAL,8);
 }
}
// Red candles standing in a gold bowl, as they do all over Varda. These wait
// in the dark and catch only when the glass wakes.
const bowl=(i,n)=>i===n-1?[0,.55,0]:arc(zero,i*TAU/(n-1),.21,.55),tall=i=>.34+.13*((i*5)%3);
function candles({landmark,make,updates,art},name,p,k=1,n=5){
 const stand=landmark(name,p,m=>stamp(m,zero,0,k,t=>{
  t.lathe(zero,[[0,.24],[.05,.25],[.1,.09],[.3,.06],[.36,.09],[.44,.2],[.52,.33],[.6,.36],[.62,.3]],i=>i===2||i===3?brass:i%2?gold:gilt,METAL,14);
  for(let i=0;i<n;i++)t.lathe(bowl(i,n),[[0,.062],[tall(i),.055],[tall(i)+.02,.03]],i%2?'c4221f':'a51820',GLAZE,8);
 }));
 const fire=make(name+' · flames',zero,m=>stamp(m,zero,0,k,t=>{for(let i=0;i<n;i++)flames(t,shift(bowl(i,n),0,tall(i)+.03),.8)}),stand);
 updates.push(()=>{fire.visible=art.nave.all.value>.1});
}
function banner(m,p,h,c){
 const P=(x,y,z=0)=>shift(p,x,y,z);
 strut(m,P(-.42,0),P(.42,0),.03,gilt);
 const at=(u,v)=>P(u*.36,-.05-h*v,.045*sin(v*5+u*2));
 for(let i=0;i<4;i++)for(let j=0;j<7;j++){
  const u=i/2-1,v=j/7,U=(i+1)/2-1,V=(j+1)/7;
  m.quad(at(u,V),at(U,V),at(U,v),at(u,v),i%3===0?gold:j===6?gold:c,CLOTH);
 }
 for(let i=0;i<5;i++)m.tri(at(-1+i*.4,1),at(-.6+i*.4,1),shift(at(-.8+i*.4,1),0,-.15),gilt,CLOTH);
 star(m,shift(at(0,.45),0,0,.04),.2,gilt,8);m.ring(shift(at(0,.45),0,0,.035),.22,.26,gilt,METAL,18,'xy');
}
function wall(ctx){
 const {r,k,landmark,board}=ctx,{half,centre,border}=window_,g=half+border;
 const far=landmark('Basilica · the great wall',[0,0,back],m=>{
  // Steps of the altar platform, up to the foot of the glass.
  m.box([0,.36,.32],[12.9,1.1,1.5],k.stone[2],STONE);
  m.box([0,.93,.3],[12.95,.07,1.56],gold,METAL);
  m.box([0,.62,1.08],[12.9,.16,.02],crimson,GLAZE);
  for(const s of [-1,1])gable(m,s*4.95,1.62,4.6,-.02,.5,teal);
  gable(m,0,g+.42,centre,.02,.62,deepTeal);
  // Painted stars on the plaster.
  for(const s of [-1,1])for(let i=0;i<13;i++){
   const x=s*4.95+r(-1.35,1.35),y=r(3.95,5.75);
   if(Math.hypot(x-s*4.95,Math.max(0,y-4.6))<1.32)star(m,[x,y,.012],r(.06,.13),gilt,8);
  }
  // White courses frame the outside of every gable.
  arch(m,r,[0,centre,.3],g+.36,g+.6,0,PI,.95,plaster,STONE,27);
  striped(m,r,[0,centre,.24],g+.03,g+.36,.3,31);
  for(const s of [-1,1]){
   arch(m,r,[s*4.95,4.6,.16],1.5,1.76,0,PI,.75,plaster,STONE,15);
   striped(m,r,[s*4.95,4.6,.1],1.28,1.5,.18,17);
  }
  // Piers between the bays, with cushion capitals.
  for(const s of [-1,1])for(const [x,top] of [[g+.32,centre],[6.52,4.6]]){
   for(let j=0;j<9;j++){const h=(top-.9)/9;m.box([s*x,.9+h*(j+.5),.2],[.5,h-.018,.72],r.pick(plaster),STONE)}
   m.box([s*x,top-.02,.22],[.66,.2,.86],gold,METAL);m.box([s*x,top-.2,.22],[.58,.16,.8],crimson,GLAZE);
   m.box([s*x,1,.22],[.64,.22,.84],k.stone[0],STONE);
  }
  for(const s of [-1,1])screen(m,r,s*4.92,.97);
  // The dark bed the glass was pressed into.
  m.box([0,(sill+centre)/2,-.02],[2*g,centre-sill,.05],'20160f',STONE);
  // Dome, drum and the four small cupolas that keep it company.
  onion(m,[0,centre+g+.5,-.28],1.02,.9);
  for(const s of [-1,1])onion(m,[s*4.95,6.3,-.28],.72,.85);
 });
 queensGlass(ctx,far,[0,0,.56]);
 // Candles stand to either side, so nothing covers the houses on her hem.
 for(const s of [-1,1])candles(ctx,'Basilica · altar candles '+s,[s*3.05,.94,-6.2],1.02,6);
 landmark('Basilica · oath book',[0,.94,-6.32],m=>{
  // The bell roll of the wards lies open below the glass.
  m.lathe(zero,[[0,.3],[.06,.31],[.1,.1],[.42,.08],[.46,.17]],i=>i%2?gold:brass,METAL,8);
  for(const s of [-1,1]){
   m.quad([0,.53,.17],[s*.34,.57,.15],[s*.34,.72,-.17],[0,.68,-.17],ivory,CLOTH);
   m.quad([0,.49,.19],[s*.38,.53,.17],[s*.38,.68,-.19],[0,.64,-.19],crimson,GLAZE);
   for(let i=0;i<4;i++)strut(m,[s*.07,.565+.032*i,.11-.068*i],[s*.28,.59+.032*i,.1-.068*i],.007,ink,CLOTH);
  }
 });
}
function arcades(ctx){
 const {r,k,landmark,make,updates}=ctx;
 const heights=[4.1,3.3,1.7,.85];
 for(const s of [-1,1]){
  for(const [i,h] of heights.entries()){
   const z=-5.05+i*2.35,x=s*(7.05+.08*i);
   landmark('Basilica · column '+s+i,[x,-.1,z],m=>{
    m.box([0,.12,0],[1,.24,1],k.stone[2],STONE);
    if(i<2)pillar(m,r,[0,.24,0],h,.33,k.stone);
    else{
     pillar(m,r,[0,.24,0],h,.33,k.stone,true);
     // The rest of the shaft lies where the flood dropped it.
     m.rod([s*.15,.06,.75],[s*.35,.1,1.6],.3,.29,r.pick(k.stone),STONE,10);
    }
   });
   if(i===0)landmark('Basilica · arch '+s,[x,h+.32,z+1.175],m=>{
    stamp(m,zero,PI/2,1,t=>{striped(t,r,[0,-.4,.24],.86,1.16,.48,13);
     t.box([0,.95,0],[2.5,.24,.6],plaster[0],STONE);t.box([0,1.09,0],[2.6,.07,.7],gold,METAL)});
   });
  }
  const cloth=make('Basilica · banner '+s,[s*6.35,4.05,-5.2],m=>banner(m,zero,1.35,s<0?crimson:'1f4a74'));
  updates.push((t,q,v,still)=>{cloth.rotation.x=still?0:.035*sin(t*.9+s)});
  for(const [x,z,size] of [[7.55,-1.55,1],[7.35,3.5,.9],[5.7,5.35,.8]])
   candles(ctx,'Basilica · candles '+s+z,[s*x,.02,z],size,6);
 }
}
// Six stands of three red candles. The flames shrink to nothing when a stand
// gutters, and a curl of smoke is left over the wicks.
function stands({board:b,make,updates,art}){
 const cups=[[-.23,1.0,.03],[0,1.2,0],[.23,1.0,.03]],heights=[.27,.33,.22];
 b.controls.forEach((id,i)=>{
  const p=shift(b.point(id),0,0,-.3);
  make('Stand '+id,p,m=>{
   m.lathe(zero,[[0,.3],[.05,.31],[.1,.13],[.2,.07],[.55,.05],[.6,.1],[.66,.05],[1.12,.04],[1.18,.05]],j=>j===2||j===5?brass:j%2?gold:gilt,METAL,12);
   for(const s of [-1,1])m.tube([[0,.62,0],[s*.13,.68,.02],[s*.23,.82,.03],[s*.23,.99,.03]],.026,gilt,METAL,5);
   star(m,[0,.86,.07],.13,gilt,8);
   for(const [j,q] of cups.entries()){
    m.lathe(q,[[-.03,.02],[0,.1],[.04,.12],[.05,.05]],gold,METAL,10);
    m.lathe(shift(q,0,.03),[[0,.055],[heights[j],.05],[heights[j]+.02,.02]],j%2?'c4221f':'a51820',GLAZE,8);
   }
  });
  const fires=cups.map((q,j)=>make('Flame '+id+j,shift(p,q[0],q[1]+heights[j]+.05,q[2]),m=>flames(m,zero,1.15)));
  const smoke=cups.map((q,j)=>make('Smoke '+id+j,shift(p,q[0],q[1]+heights[j]+.1,q[2]),m=>{
   for(let n=0;n<4;n++)m.oval([.03*sin(n*2.1),.13*n,.02*cos(n*1.7)],[.03+.018*n,.05,.03+.018*n],'8d93a8',GLOW,6,4);
  }));
  updates.push((t,s,v,still,clip)=>{
   const next=clip?.event?.frame||s,k=clip?.progress??1,was=!!s.solved||s.bells.includes(id),now=!!next.solved||next.bells.includes(id);
   const time=still?2.4:t;
   fires.forEach((f,j)=>{
    // One wick after another.
    const on=mix(+was,+now,smooth(.16+.13*j,.5+.13*j,k));
    f.visible=on>.03;
    f.scale.set(.55+.45*on,Math.max(.05,on)*(1+.11*sin(time*8+j*2+i)),.55+.45*on);
    f.rotation.z=.07*sin(time*2.3+j+i);
    const puff=was&&!now?smooth(.25+.1*j,.95,k):0;
    smoke[j].visible=puff>.01&&puff<.99;
    smoke[j].scale.setScalar(Math.max(.05,sin(PI*puff)));smoke[j].position.y=p[1]+cups[j][1]+heights[j]+.1+.5*puff;
   });
  });
 });
}
// A crimson runner from the porch to the altar.
function runner({board:b,base:m}){
 const col=6;
 for(const t of b.cells){
  if(t.col!==col||t.kind==='water'||t.kind==='rune')continue;
  const north=b.cell(b.near(t.id,0,-1)),climb=north&&north.level>t.level;
  const z0=climb?-.03:-.5,z1=.38+(b.cell(b.near(t.id,0,1))?.level===t.level?.12:0);
  const q=(x,z,y=.0125)=>shift(t.p,x,y,z);
  m.quad(q(-.3,z0),q(-.3,z1),q(.3,z1),q(.3,z0),'9c1f28',CLOTH);
  for(const s of [-1,1]){const x=s*.265;m.quad(q(x-.018,z0,.015),q(x-.018,z1,.015),q(x+.018,z1,.015),q(x+.018,z0,.015),gilt,CLOTH)}
  star(m,q(0,(z0+z1)/2,.016),.15,gilt,8,'xz',CLOTH);
 }
}
// Candles the flood carried off, still drifting in the aisles.
function water({board:b,make,updates,r,art}){
 const spots=[];
 const raft=make('Basilica · floating candles',zero,m=>{
  for(const q of b.pools)if(r()<.75){
   const t=b.cell(q),p=[t.x+r(-.25,.25),.1,t.z+r(-.25,.25)];
   m.lathe(p,[[0,.09],[.03,.13],[.05,.11]],'8a4a24',WOOD,8);
   m.lathe(shift(p,0,.04),[[0,.04],[.12,.036]],'c4221f',GLAZE,7);spots.push(shift(p,0,.17));
  }
 });
 const fire=make('Basilica · floating flames',zero,m=>spots.forEach(p=>flames(m,p,.7)),raft);
 updates.push((t,s,v,still)=>{raft.position.y=.015*sin((still?2.4:t)*1.1);fire.visible=art.nave.all.value>.1});
}

export function buildBasilica(art,board){
 return makeLand(art,board,{...look,act:'The Royal Basilica',peak:board.vista,skyDistance:11.8,flame:[0,2.9,-5.9],
  workshop:async()=>({landscape(ctx){
   ctx.r=rng(board.dungeon.seed);
   wall(ctx);arcades(ctx);stands(ctx);runner(ctx);water(ctx);banks(ctx);
  }})});
}
