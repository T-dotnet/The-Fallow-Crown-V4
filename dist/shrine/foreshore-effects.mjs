// Act III–V battlefield illumination. Call after the stage and figures have
// been posed, before art.draw. The caller resets lacquer's energy and hit
// uniforms before each stage.tick, just as for other animated stage lights.
import {TAU,arc,clamp,sin} from './forge.mjs';
import {paintBox,gilt,foil,paper,pearl,ice,sea,jade,scarlet,flame,wine} from '../v2/effects-paint.mjs';
import {raise,place,pulse,phase,grain,sparks,flake} from './foreshore-effects-craft.mjs';
import {attack,ward} from './foreshore-effects-party.mjs';
import {boss} from './foreshore-effects-boss.mjs';
import {rite} from './foreshore-effects-rites.mjs';

function impacts(c){
 const {e,f,p,state,board,base,body}=c;
 const palm=e.kind==='boss'&&board.frost&&state.turn%2===1;
 const time=p-(palm?.46:.56);
 if(time<-.089)return;
 const flash=pulse(time,-.042,.016,.058,.227);
 const primary=e.kind==='attack';
 for(const h of e.hits){
  const q=base(h.id,h.at),point=body(h.id,h.at);
  if(h.heal!=null){
   ward(f,q,phase(time,-.026,.44),!!h.heal);
   if(h.heal)sparks(f,point,time,jade,10,.774,.317);
   continue;
  }
  const u=state.units.find(v=>v.id===h.id);
  const guarded=!h.damage||u?.guard;
  const tone=guarded&&!h.damage?sea:primary?gilt:e.kind==='boss'?flame:ice;
  if(guarded){
   const parry=pulse(time,-.083,.019,.106,.298);
   f.medallion(raise(q,.57),.538,ice,parry*(h.damage?.593:1),time,f.x,f.y);
   f.ring(raise(q,.082),.446,.018,sea,parry);
  }
  f.glow(point,.586,tone,.579*flash);
  f.gleam(point,.428,guarded?pearl:paper,flash,.328);
  if(primary)f.illuminate(point,tone,.847*flash,.084*flash);
  sparks(f,point,time,tone,primary?19:10,guarded?.713:.94);
  if(!h.dead&&!u?.yielded)continue;
  // A defeated soldier sheds pieces of the mosaic. The live boss yields
  // with a broken gold rim, and never receives a death animation.
  const a=pulse(time,.04,.157,.296,.432);
  if(!a)continue;
  if(!h.dead){
   for(let i=0;i<5;i++){
    const v=time*3+i*TAU/5;
    f.ring(point,.621+time,.016,foil,a,8,f.x,f.y,v,.72);
   }
   continue;
  }
  for(let i=0;i<16;i++){
   const k=phase(time,.038+.133*grain(i),.422);
   const v=i*2.399+k*1.215;
   const o=arc(q,v,.192+grain(i+17)*.336*k,.387+(.613+grain(i+34))*(k-.173*k*k));
   flake(f,o,v+k*4,.059+.017*grain(i),i%4?foil:scarlet,i%4?gilt:wine,a*sin(Math.PI*k));
  }
 }
}

export function effects(art,board){
 const f=paintBox(art);
 f.ink.mesh.name='Foreshore · enamel';
 f.light.mesh.name='Foreshore · leaf';
 const tiles=new Map(board.cells.map(c=>[c.id,c.p]));
 const tile=id=>tiles.get(id);
 // Cache immutable rig nodes, never their transforms. The shield swings,
 // ferries move, and even a direct seek must hit the correct prop.
 const rig=new Map();
 function props(name){
  if(!rig.has(name)){
   const found=[];
   art.solids?.traverse(n=>{if(n.name===name)found.push(n)});
   rig.set(name,found);
  }
  // The cutaway camera can hide an entire pier or arm when the player
  // orbits behind it. Never leave a light hanging on an invisible prop.
  return rig.get(name).filter(node=>{
   for(let current=node;current;current=current.parent)if(!current.visible)return false;
   return true;
  });
 }
 return function draw({event:e,p=0,state=e?.frame,positions={},models={},reduce=false,view=board.view}){
  f.begin(view);
  if(e&&!reduce){
   const base=(id,at)=>positions[id]||tile(at);
   const body=(id,at)=>{
    const h=id==='boss'?(board.charge?1.868:1.291):.811;
    const actor=models[id],torso=actor?.root?.visible===false?null:actor?.torso;
    return place(torso,[0,.171,.063],raise(base(id,at),h));
   };
   const origin=base(e.actor,e.from);
   const hit=e.hits.find(h=>h.at===e.to),target=hit?base(hit.id,hit.at):tile(e.to);
   const end=hit?body(hit.id,hit.at):raise(target,.739);
   const c={f,e,p:clamp(p),state,board,tile,base,body,props,origin,target,end,model:models[e.actor]};
   if(e.kind==='boss')boss(c);
   else if(['attack','art','guard'].includes(e.kind))attack(c);
   else rite(c);
   if(e.hits.length)impacts(c);
  }
  f.finish();
 };
}
