// The halls under the river. The floor comes from the survey. Everything
// else is chosen from the region's own quarry of parts by the run's seed.
import {Group} from '../shrine/vendor/three.module.min.js';
import {TAU,PI,zero,arc,shift,sin,cos,mix,smooth,rng,tint,STONE,METAL,GLAZE,GLOW,gold,gilt,brass,ink,ivory} from '../shrine/forge.mjs';
import {arch,pillar,crag,star,chain,lantern,crown,strut,ray,stamp} from '../shrine/road-craft.mjs';
import {banks,rim,shard} from '../lantern/land-tools.mjs';
import {makeLand} from '../lantern/land.mjs';

const looks={
 crypt:{kind:'rimeway',dusk:.52,mist:.074,horizon:'1b4550',sunrise:'3f7f7d',sky:'0e2036',deep:'061c2a',shoal:'1c6b6d',
  stone:['65787c','7c8d8d','70838a','596e78','87969a'],wall:['1b3440','294653','203a4c','355461'],
  lacquer:'174c55',leaf:'a9f0dc',glow:'7ff2d8',metal:'5f8a82'},
 foundry:{kind:'firebird',dusk:.56,mist:.052,horizon:'45211c',sunrise:'8a3b1f',sky:'1d1118',deep:'1a0c10',shoal:'6a2717',
  stone:['6d5750','7d625a','5f4c49','8a6b5c','73594f'],wall:['2f1f22','402728','35231f','4c2d28'],
  lacquer:'7a2214',leaf:'ffb455',glow:'ff8a2b',metal:'9a5a34'},
 court:{kind:'stormlift',dusk:.6,mist:.064,horizon:'251f49',sunrise:'5c4685',sky:'100d28',deep:'0b0a24',shoal:'39306f',
  stone:['6c6484','7d7597','5e5877','8d84a3','706a8d'],wall:['221d3f','2e2850','292348','3b3463'],
  lacquer:'3d2a78',leaf:'f0d48c',glow:'cdb6ff',metal:'b08d4a'}
};

// ---- Pieces for the far wall
function vault(m,r,k,w,h){
 const piers=Math.max(3,Math.round(w/2.6)),step=w/piers;
 for(let i=0;i<=piers;i++){
  const x=-w/2+i*step;
  m.box([x,h*.5,0],[.52,h,.62],r.pick(k.wall),STONE);
  m.box([x,h+.06,0],[.74,.17,.8],k.metal,METAL);
  m.box([x,.13,.04],[.7,.3,.78],r.pick(k.stone),STONE);
  if(i===piers)continue;
  const c=[x+step/2,h*.58,0];
  arch(m,r,c,step*.36,step*.36+.3,0,PI,.42,k.stone,STONE,11);
  m.box([c[0],h*.29,-.26],[step*.74,h*.58,.1],tint(k.wall[0],.62),STONE);
 }
 m.box([0,h+.34,0],[w+.7,.4,.56],k.wall[2],STONE);
 for(let i=0;i<piers*3;i++){
  const x=-w/2+(i+.5)*w/(piers*3);
  if(r()<.24)continue;
  m.box([x,h+.7+r(0,.07),0],[w/(piers*3)-.1,.36,.46],r.pick(k.stone),STONE);
 }
}
function crypt({r,k,landmark,make,updates,board}){
 landmark('Crypt · far arcade',[0,-.1,-7.05],m=>vault(m,r,k,12.4,4.1));
 for(const s of [-1,1]){
  landmark('Crypt · keeper '+s,[s*6.9,-.1,-4.9],m=>{
   // A hooded mourner carved into the end of each aisle.
   m.box([0,.4,0],[1.1,.8,1.1],k.wall[1],STONE);
   m.lathe([0,.8,0],[[0,.46],[.5,.41],[1.2,.33],[1.72,.36],[2.02,.3],[2.36,.21],[2.6,.03]],i=>i>2?k.stone[1]:k.stone[i%4],STONE,9,.2);
   m.oval([0,2.98,.2],[.15,.2,.09],ink,STONE);
   m.box([0,2.08,.34],[.5,.17,.2],k.stone[2],STONE);
   m.oval([0,2.28,.42],[.11,.15,.11],k.glow,GLOW);
  });
  for(let i=0;i<3;i++){
   const at=[s*(7.25+r(0,.5)),-.1,-2.6+i*2.5];
   landmark('Crypt · tomb '+s+i,at,m=>{
    m.box([0,.27,0],[.82,.54,1.62],r.pick(k.wall),STONE);
    m.box([r(-.09,.09),.6,r(-.1,.1)],[.96,.16,1.76],r.pick(k.stone),STONE,r(-.12,.12));
    m.box([0,.7,0],[.12,.03,1.06],k.metal,METAL);m.box([0,.7,-.24],[.46,.03,.12],k.metal,METAL);
    lantern(m,[0,.7,.63],.52,true,k.lacquer);
   });
  }
 }
 const lamps=make('Crypt · hanging lamps',zero,m=>{
  for(const x of [-3.9,0,3.9]){
   chain(m,[x,4.46,-6.35],[x,3.05,-6.35],.07);
   lantern(m,[x,2.3,-6.35],.92,true,k.lacquer);
  }
 });
 updates.push((t,s,v,still)=>{lamps.rotation.z=still?0:.009*sin(t*.83)});
}
function foundry({r,k,landmark,make,updates,vents}){
 landmark('Foundry · back wall',[0,-.1,-7.2],m=>{
  vault(m,r,k,11.8,3.1);
  for(const x of [-2.6,0,2.6]){
   m.rod([x,1.46,.17],[x,1.46,.27],.55,.55,'ff6a16',GLOW,18);
   rim(m,[x,1.46,.35],.53,.69,.16,k.metal,18);
   for(let i=-2;i<=2;i++)strut(m,[x+i*.2,.98,.39],[x+i*.2,1.94,.39],.03,ink);
  }
 });
 for(const [i,x] of [-5.4,-1.7,2.1,5.5].entries()){
  const h=r(4.6,6.3);
  landmark('Foundry · chimney '+i,[x,-.1,-8.15],m=>{
   m.lathe(zero,[[0,.92],[.6,.8],[h*.5,.62],[h-.4,.52],[h-.34,.68],[h,.68]],(j)=>j===3?k.metal:r.pick(k.wall),STONE,12);
   for(let j=1;j<5;j++)m.ring([0,h*j/5.4,0],.62+.2*(1-j/5),.72+.22*(1-j/5),k.metal,METAL,16);
   m.lathe([0,h-.02,0],[[0,.46],[.03,.4]],'ff8022',GLOW,12);
  });
  vents.push([x,h,-8.15]);
 }
 for(const s of [-1,1]){
  landmark('Foundry · crucible '+s,[s*7.1,-.1,-3.5],m=>{
   for(const z of [-.75,.75]){m.box([0,1.05,z],[.3,2.1,.24],k.wall[1],METAL);m.box([0,2.12,z],[.46,.17,.36],k.metal,METAL)}
   m.lathe([0,.92,0],[[0,.26],[.2,.5],[.66,.63],[.98,.6],[1.03,.68],[1.13,.67]],i=>i>2?gold:ink,METAL,14);
   m.lathe([0,1.96,0],[[0,.56],[.05,.44],[.08,.1]],i=>i?'ffd35a':'ff7a1e',GLOW,14);
   m.box([-s*.72,1.72,0],[.6,.1,.28],k.metal,METAL);
   m.rod([-s*.98,1.7,0],[-s*1.05,.02,0],.075,.115,'ff8c26',GLOW,7);
  });
  for(let i=0;i<2;i++)landmark('Foundry · slag '+s+i,[s*r(7,7.9),-.1,.2+i*2.6],m=>{
   crag(m,r,zero,1.1,1,r(.5,1.05),k.wall[3]);
   for(let j=0;j<3;j++)m.oval([r(-.35,.35),r(.35,.62),r(-.3,.3)],[.1,.07,.1],'ff7c22',GLOW,6,4);
  });
 }
 const gantry=make('Foundry · gantry chains',zero,m=>{
  for(const x of [-4.1,-1.3,1.4,4.2]){chain(m,[x,4.4,-6.3],[x,2.7,-6.3],.075);
   m.ring([x,2.5,-6.3],.12,.2,k.metal,METAL,12,'xy')}
 });
 updates.push((t,s,v,still)=>{gantry.rotation.z=still?0:.011*sin(t*1.1)});
}
function court({r,k,art,board,landmark,make,updates}){
 landmark('Court · colonnade',[0,-.1,-7.35],m=>{
  for(let i=-3;i<=3;i++)if(i){
   pillar(m,r,[i*1.95,0,Math.abs(i)*.2],4.7-Math.abs(i)*.34,.42,k.stone,r()<.25);
   crown(m,[i*1.95,5.1-Math.abs(i)*.34,Math.abs(i)*.2],.3,k.metal);
  }
  m.box([0,.2,-.2],[13,.5,1.4],k.wall[0],STONE);
 });
 if(!board.heroic)landmark('Court · empty throne',[0,-.1,-6.8],m=>{
  m.box([0,.4,0],[2.3,.8,1.2],k.wall[1],STONE);m.box([0,.9,.05],[1.5,.24,.95],k.lacquer,GLAZE);
  m.panel([[-.8,.95,-.36],[-.92,3.6,-.36],[-.34,3.1,-.36],[0,4.5,-.36],[.34,3.1,-.36],[.92,3.6,-.36],[.8,.95,-.36]],k.lacquer,GLAZE,.24,gold);
  star(m,[0,3.12,-.3],.44,gilt,12);
  m.oval([0,3.12,-.26],[.12,.12,.06],k.glow,GLOW);
  for(const s of [-1,1]){m.box([s*.86,1.2,.12],[.2,.5,.8],k.metal,METAL);m.oval([s*.86,1.55,.46],[.15,.15,.15],gilt,METAL)}
 });
 for(const s of [-1,1])for(let i=0;i<3;i++)landmark('Court · mirror '+s+i,[s*(7.35+(i%2)*.35),-.1,-3.7+i*2.7],m=>{
  m.box([0,.14,0],[.95,.28,.7],k.wall[1],STONE);
  m.panel([[-.4,.28,.05],[-.46,1.7,.05],[0,2.3,.05],[.46,1.7,.05],[.4,.28,.05]],'a7b5ef',GLAZE,.1,gold);
  m.tri([-.3,.5,.06],[.1,1.9,.06],[-.32,1.6,.06],ivory,GLAZE);
  star(m,[0,2.42,.03],.17,gilt,8);
 });
 // The star clock over the hall keeps the round. It never keeps time.
 const clock=new Group();art.solids.add(clock);clock.name='Court · star clock';
 clock.position.set(0,board.heroic?8.6:6.2,-7.6);
 const rings=[[1.5,.11],[1.12,.08],[.74,.06]].map(([size,w],n)=>make('Star ring '+n,zero,m=>{
  m.ring(zero,size-w,size,n%2?gilt:k.metal,METAL,36,'xy');
  for(let i=0;i<8;i++)star(m,ray(zero,size-w/2,i*TAU/8+n),.13,i%2?gilt:k.glow,6,'xy',i%2?METAL:GLOW);
 },clock));
 updates.push((t,s,v,still)=>{
  for(const [i,o] of rings.entries()){o.rotation.z=(still?1:t)*(i%2?-.13:.09)*(1+i*.4);o.rotation.x=.46*sin(i*2.1+(still?0:t*.21))}
 });
}

// ---- Things to touch
export function mechanisms(ctx){
 const {board:b,make,updates,k,r}=ctx,{task,floor,keeper}=b.dungeon;
 const after=e=>e?.frame;
 const live=(id,fn)=>updates.push((t,s,v,still,clip)=>{
  const p=clip?.progress??1,next=after(clip?.event)||s;
  const from=+s.bells.includes(id),to=+next.bells.includes(id);
  fn(from===to?to:mix(from,to,smooth(.2,.7,p)),still?2.4:t,s,next);
 });
 for(const [i,id] of b.controls.entries()){
  const p=b.point(id),glow=k.glow;
  if(task==='plates'){
   const plate=make('Pressure plate '+id,p,m=>{
    m.box([0,.045,0],[.72,.09,.72],k.metal,METAL);m.box([0,.094,0],[.56,.014,.56],k.lacquer,GLAZE);
    star(m,[0,.107,0],.21,gilt,8,'xz');
   }),light=make('Plate light '+id,p,m=>m.ring([0,.012,0],.39,.455,glow,GLOW,24));
   updates.push((t,s,v,still,clip)=>{
    const on=(clip?.event?.kind==='move'&&(clip.progress??1)<.9?s:clip?.event?.frame||s).units.some(u=>u.hp&&u.side==='hero'&&u.at===id)||s.solved;
    plate.position.y=p[1]-(on?.07:0);light.scale.setScalar(on?1.06:.72);
   });
   continue;
  }
  if(task==='vault'){
   make('Barred door '+id,shift(p,0,0,-.43),m=>{
    for(const s of [-1,1])m.box([s*.46,.82,0],[.15,1.64,.18],k.wall[1],STONE);
    arch(m,r,[0,1.5,0],.38,.55,0,PI,.2,k.stone,STONE,9);star(m,[0,2.12,.03],.15,gilt,8);
   });
   const leaf=make('Door leaf '+id,shift(p,-.37,0,-.43),m=>{
    m.box([.37,.76,0],[.74,1.5,.09],k.lacquer,METAL);
    for(const y of [.3,.76,1.2])m.box([.37,y,.055],[.74,.07,.03],k.metal,METAL);
    m.ring([.6,.74,.08],.05,.09,gilt,METAL,12,'xy');
   });
   live(id,open=>{leaf.rotation.y=-1.75*open});
   continue;
  }
  if(task==='rout'){
   // An open stairwell. It only matters once the hall is quiet.
   make('The way down '+id,p,m=>{for(const s of [-1,1])m.box([s*.4,.1,-.36],[.14,.2,.16],k.metal,METAL);
    m.ring([0,.011,0],.24,.29,k.metal,METAL,20)});
   continue;
  }
  const back=shift(p,0,0,-.31);
  if(task==='braziers'){
   make('Brazier '+id,back,m=>{
    m.lathe(zero,[[0,.2],[.05,.21],[.12,.08],[.4,.075],[.5,.19],[.58,.235],[.63,.22]],i=>i>3?gold:ink,METAL,10);
    for(let j=0;j<=i;j++)m.box([(j-i/2)*.11,.07,.21],[.05,.09,.02],gilt,METAL);
   });
   const flame=make('Flame '+id,shift(back,0,.6),m=>m.lathe(zero,[[0,.17],[.1,.19],[.34,.1],[.62,.005]],i=>i?'ffd766':'ff7a1c',GLOW,8,0,0,(q,a,x,j)=>shift(q,.05*sin(j*2),0,.03*cos(j*3))));
   live(id,(on,t)=>{flame.visible=on>.02;flame.scale.set(on,on*(1+.12*sin(t*7+i*2)),on);flame.rotation.y=t*1.3+i});
   continue;
  }
  if(b.heroic&&floor===5){
   make('Open grave '+id,p,m=>{
    m.box([0,.03,0],[.6,.05,.84],ink,STONE);
    for(const s of [-1,1]){m.box([s*.35,.07,0],[.1,.14,.92],k.stone[1],STONE)}
    m.box([0,.44,-.42],[.44,.72,.1],k.stone[3],STONE);star(m,[0,.55,-.36],.12,glow,6,'xy',GLOW);
   });
   const lid=make('Grave lid '+id,p,m=>{m.box([0,.17,0],[.72,.11,.95],k.wall[3],STONE);m.box([0,.235,0],[.08,.02,.7],gold,METAL)});
   const soul=make('Grave light '+id,shift(p,0,.05),m=>m.lathe(zero,[[0,.2],[.5,.13],[1.1,.01]],glow,GLOW,7));
   live(id,(on,t)=>{lid.position.x=p[0]+.62*(1-on);lid.rotation.z=-.5*(1-on);soul.visible=on<.95;soul.scale.set(1-on,(1-on)*(1+.18*sin(t*2+i)),1-on)});
   continue;
  }
  if(b.heroic&&floor===10){
   make('Cold font '+id,back,m=>m.lathe(zero,[[0,.27],[.08,.28],[.17,.11],[.42,.12],[.55,.29],[.66,.34],[.7,.31]],i=>i>3?'b9d8df':k.stone[i%4],STONE,12));
   const water=make('Font water '+id,shift(back,0,.6),m=>{m.lathe(zero,[[0,.29],[.05,.27],[.07,.02]],'a8f6ff',GLOW,12);
    for(let j=0;j<5;j++)shard(m,arc(zero,j*TAU/5,.13),.36+.09*(j%3),.055,['8be6f5','d7fbff'])});
   live(id,(on,t)=>{water.scale.set(.5+.5*on,Math.max(.05,on),.5+.5*on);water.rotation.y=t*.3});
   continue;
  }
  // Sigil stones, and the pillars that hold the King's storm.
  const h=b.heroic?1.35:.8;
  make('Sigil stone '+id,back,m=>{
   m.box([0,.07,0],[.5,.14,.32],k.wall[1],STONE);
   m.lathe([0,.12,0],[[0,.17],[h*.8,.125],[h,.15],[h+.05,.02]],j=>k.stone[j%4],STONE,6,.3);
   for(let j=0;j<=i;j++)m.box([(j-i/2)*.1,.16,.17],[.05,.05,.03],gilt,METAL);
  });
  const mark=make('Sigil '+id,shift(back,0,h+.34),m=>{
   star(m,zero,.19,glow,4+i*2,'xy',GLOW);m.ring(zero,.2,.24,gilt,METAL,18,'xy');
  });
  live(id,(on,t)=>{mark.rotation.y=t*(.4+on);mark.scale.setScalar(.62+.5*on);mark.position.y=p[1]+h+.34+.05*sin(t*1.7+i)*on});
 }
 if(keeper)ctx.keeper=keeper;
}
function planks({board:b,base:m,k,art}){
 for(const id of b.bridges){
  const p=b.point(id);
  if(art.hall?.bridge){art.hall.bridge(m,p,!b.bridges.includes(b.near(id,0,1)));continue}
  for(let i=-2;i<=2;i++)m.box(shift(p,0,-.04,i*.2),[.9,.075,.17],i%2?k.metal:'5d3a2a',i%2?METAL:STONE);
  for(const s of [-1,1]){
   strut(m,shift(p,s*.46,.02,-.5),shift(p,s*.46,.02,.5),.035,k.metal);
   strut(m,shift(p,s*.46,0,0),shift(p,s*.46,.36,0),.03,gold);
   strut(m,shift(p,s*.46,.34,-.5),shift(p,s*.46,.34,.5),.018,k.metal);
  }
 }
}
export function buildLand(art,board){
 const {theme,seed,floor}=board.dungeon,look=looks[theme],scenery={crypt,foundry,court}[theme];
 return makeLand(art,board,{...look,act:'Under the river',peak:board.vista,skyDistance:11.4,
  flame:theme==='foundry'?[0,1.6,-6.7]:[0,2.6,-6.2],
  workshop:async()=>({landscape(ctx){
   ctx.r=rng(seed%65521+floor*977);
   (art.hall?.scenery??scenery)(ctx);mechanisms(ctx);planks(ctx);banks(ctx);
  }})});
}
