import {skyline} from './sanctuary-sky.mjs';
import {makePaint} from '../shrine/lacquer.mjs';
import {soldier} from '../shrine/figures.mjs';
import {enemy} from './foes.mjs';
import {recruit} from '../shrine/companions.mjs';
import {animate} from '../shrine/motion.mjs';
import {clamp,sin,cos,smooth,lerp,PI,shift} from '../shrine/forge.mjs';
import {build as courtyard} from './terrain.mjs';
import {build as sanctuary} from './sanctuary.mjs';
import {inlay} from './glass.mjs';
import {cells,cell,point,aim} from './board.mjs';

export const mainView={look:[.12,1.76,-.35],pitch:.386,yaw:-.092,span:16.55};
function cast(art){
 const list={mara:soldier('mara',art),ivo:recruit('archer',art),sela:recruit('mage',art),knight:enemy(art,'knight'),west:enemy(art,'cantor'),east:enemy(art,'cantor')};
 for(const [id,a] of Object.entries(list)){
  a.id=id;
  if(a.tick)art.actors.add(a.root);else a.root.scale.setScalar(id==='mara'?1:.93);
 }
 return list;
}
function combatEvent(e){
 if(!e)return null;
 const kind={pin:'arrow',volley:'arrow',storm:'lightning',slam:'bash',cleave:'strike',fire:'arrow',ring:'beacon',repair:'beacon'}[e.kind]||(e.kind==='strike'?({ivo:'arrow',sela:'frost'}[e.actor]||e.kind):e.kind);
 return {...e,kind,guard:'parry',hits:e.hits.filter(h=>h.damage>0).map(h=>h.id),defeated:e.hits.filter(h=>h.dead).map(h=>h.id)};
}
export async function makeScene(canvas){
 const art=await makePaint(canvas);
 const {u}=art,court=courtyard(art),vault=sanctuary(art),units=cast(art),grid=inlay(art);
 const [sky]=await Promise.all([skyline(art),court.ready,vault.ready,...Object.values(units).map(a=>a.ready)]);
 let width=1,height=1;
 function resize(w,h,q=1){width=w;height=h;art.resize(w,h,q)}
 function draw({state:s,mode='',target='',time=2.2,view=mainView,clip=null,reduce=false,clean=false,redraw=false}){
  const e=clip?.event,t=clip?.progress??1,event=combatEvent(e);
  const moment=reduce?2.45:time;
  u.climate.value=1;u.night.value=0;u.horizon.value.set(.82,.76,.61);u.deepTint.value.set(.015,.23,.265);u.shoalTint.value.set(.04,.55,.49);
  u.veil.value=.024;u.tide.value=s.tide*.13;u.hit.value=0;u.focus.value=view.span<6?.37:.065;
  u.energy.value.set(0,0,0);u.spell.value.set(0,1,0);u.wake.value.set(-50,-50);
  sky(view);court.tick(moment,view,reduce,s,clip);vault.tick(moment,view,reduce,s,clip);
  const light=point(e?.to);
  if(light&&['frost','storm','rally','ember','fire','ring','pin'].includes(e?.kind)){
   const energy=({frost:[.24,.77,1.3],storm:[.34,.73,1.32],rally:[.09,1,.49],ring:[1,.8,.21]})[e.kind]||[1,.26,.014];
   u.spell.value.set(...shift(light,0,.9));u.energy.value.set(...energy.map(v=>v*1.6*sin(t*PI)));
  }
  for(const a of s.units){
   const unit=units[a.id],active=e?.actor===a.id;
   const move=active&&e.kind==='move';
   let p=point(a.at),yaw=a.face,distance=1,dy=0;
   if(move){
    const d=(e.path.length-1)*smooth(0,1,t)*.35+(e.path.length-1)*t*.65;
    const i=Math.min(Math.floor(d),e.path.length-2),start=e.path[i],end=e.path[i+1];
    p=lerp(point(start),point(end),d-i);p[1]+=.08*sin(PI*(d-i));yaw=aim(start,end);
    u.wake.value.set(p[0],p[2]);
   }else if(active&&light&&cell(e.from)&&e.to!==e.from){
    const orient=aim(e.from,e.to);
    yaw+=Math.atan2(sin(orient-yaw),cos(orient-yaw))*smooth(0,.15,t);
    dy=light[1]-p[1];distance=Math.hypot(light[0]-p[0],light[2]-p[2]);
   }
   if(s.ice[a.at])p=[p[0],Math.max(p[1],u.sea.value+.05),p[2]];
   unit.root.position.set(...p);unit.root.rotation.y=yaw;
   if(unit.tick){
    const hit=e?.hits.find(h=>h.id===a.id&&h.damage);
    const struck=hit&&t>=.46;
    const action=a.hp<=0||struck&&hit.dead?'death':struck?'hurt':move?'move':active?(e.kind==='interrupt'?'stun':'attack'):s.intents.find(i=>i.actor===a.id&&i.interrupted)?'stun':'idle';
    unit.tick(moment,reduce,{action,bells:s.bells,kind:e?.kind,progress:a.hp<=0?1:struck?(t-.46)/.54:t,dead:a.hp<=0,distance,height:dy,steps:move?e.path.length-1:0});
   }else animate(unit,moment,event,t,{reduce,dead:a.hp<=0,guard:a.guard?'parry':null,distance,height:dy});
  }
  grid(s,mode,target,!!clip,clean);
  art.draw({...view,time:moment,moving:!!clip,redraw});
 }
 function pick(x,y){
  let nearest=null,z=Infinity;
  for(const a of cells){
   const q=art.project(a.p);
   const p=art.project(shift(a.p,.5,0)),r=art.project(shift(a.p,0,0,.5));
   const vx=p[0]-q[0],vy=p[1]-q[1],ux=r[0]-q[0],uy=r[1]-q[1],dx=x-q[0],dy=y-q[1],det=vx*uy-vy*ux;
   if(Math.abs((dx*uy-dy*ux)/det)<=1.053&&Math.abs((vx*dy-vy*dx)/det)<=1.07&&q[2]<z){
    z=q[2];nearest=a.id;
   }
  }
  return nearest;
 }
 return {draw,resize,art,units,pick,court,vault};
}
