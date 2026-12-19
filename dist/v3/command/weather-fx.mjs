import {clamp,smooth} from '../../shrine/forge.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {grain,lift,place} from '../../v2/effects-strokes.mjs';
import {weather,elemental,elementOf,soaked,raining} from '../weather.mjs';
import {current,flare,fracture,doused} from './weather-cast.mjs';
import {rime,dew} from './rime.mjs';

// Keep the procession's own stage clear, including the Lantern variants
// that temporarily borrow the Sanctuary pose for a summon.
const processions=new Set(['oath','vesna','harvest','deluge','veyrahour','summon','bastion','harbour','river']);
const room=(f,ink,light)=>f.ink.vertices+ink<=f.ink.mesh.geometry.attributes.position.count&&
 f.light.vertices+light<=f.light.mesh.geometry.attributes.position.count;

function foot(q,rig,tide){
 const p=rig?.root?.position;
 return [p?.x??q.x,Math.max(p?.y??q.y,tide)+.061,p?.z??q.z];
}

// All strokes are sampled after the original performance. A long circuit
// can use up both streams, in which case the actual hit takes precedence.
export function weatherFX(art,board,wet){
 const small=mobileDisplay()||(art.gl?.domElement?.clientWidth||globalThis.innerWidth||Infinity)<=540;
 const seen=new Set();
 return (f,s,units,clip,reduce,time)=>{
  const sky=weather(s,board),e=clip?.event;
  if(!sky||s.result||e?.kind==='summon'||processions.has(e?.order))return;
  const tide=art.u.sea.value,phase=clamp(clip?.progress??1);
  const t=reduce?+(phase>=.46):phase,clock=reduce?2.45:time;
  const key=e?.order??e?.kind;
  const spell=key==='strike'?e.element:key;
  const school=elementOf(spell);
  // Contact belongs to the moving joint when the earlier acts supply
  // a boss anchor. The integer tile remains the centre of its ground art.
  if(e&&!reduce){
   const caster=units[e.actor],from=board.cell(e.from);
   if(key==='doused'&&from&&room(f,36,72)){
    const hand=place(caster?.arms?.[1]?.hand,[.016,.031,.023],lift(foot(from,caster,tide),.828));
    doused(f,hand,t,small);
   }
   // A patrol can use the same motion for an ordinary arrow or ice
   // volley. Give that shot weather damage art only on a resolved bonus.
   if(school&&from&&t>.055&&t<.9&&(s.units.some(u=>u.id===e.actor&&u.side==='hero')||
      e.hits.some(h=>h.bonus||h.frozen||h.interrupted))){
    // A chain can jump from a dry square to a soaked enemy, or reach a
    // protected heart. Only forecast an order aimed at empty ground.
    const boost=t<.417&&(e.hits.length?e.hits.some(h=>h.bonus>0&&!h.dodged&&!h.heal&&h.damage!==0):
     board.cell(e.to)&&elemental(s,board,spell,{at:e.to},wet).bonus>0);
    if(boost&&room(f,36,456)){
     const source=foot(from,caster,tide);
     if(school==='storm'){
      const hand=place(caster?.arms?.[1]?.hand,[0,.06,.044],lift(source,.961));
      current(f,source,hand,t,.148,sky==='storm',small,true);
     }else if(school==='fire')flare(f,source,t,.187,small,true);
    }
    if(t>.403){
     for(const [i,h] of e.hits.entries()){
      if(h.heal||h.dodged||h.id===e.actor||!board.cell(h.at))continue;
      if(h.damage===0&&!h.frozen&&!h.interrupted)continue;
      const unit=s.units.find(u=>u.id===h.id);
      if(!unit||unit.side==='neutral'||!room(f,42,456))continue;
      const power=h.bonus||0;
      const p=foot(board.cell(h.at),units[h.id],tide),seed=grain(i+16);
      const joint=h.anchor??lift(p,.774);
      if(school==='storm'&&power>0)current(f,p,joint,t,seed,sky==='storm',small);
      if(school==='fire'&&power>0)flare(f,p,t,seed,small);
      if(school==='ice'&&(power>0||h.frozen||h.interrupted||h.soaked))
       fracture(f,h.anchor??lift(p,.43),t,seed,small);
     }
    }
   }
  }

  seen.clear();
  for(let i=0;i<s.units.length;i++){
   const u=s.units[i];
   if(!u.hp||u.safe||u.yielded||u.side==='neutral')continue;
   const q=board.cell(u.at),rig=units[u.id];
   if(!q||rig?.root?.visible===false)continue;
   // The capital's lamplighter can borrow the healer's name during a
   // performance. Her physical sleeve should only receive one set of drops.
   if(rig?.root){
    if(seen.has(rig.root))continue;
    seen.add(rig.root);
   }
   const h=e?.hits.find(hit=>hit.id===u.id);
   const live=h?.dead||h?.yielded?1-smooth(.412,.588,t):1;
   if(!live)continue;
   const thaw=key==='freeze'&&e.actor===u.id;
   const iced=thaw||u.frozen?1:h?.frozen?smooth(.512,.796,t):0;
   const seed=grain(i+13);
   if(iced){
    const melt=thaw?smooth(.088,.819,t):0;
    if(room(f,240,480))rime(f,foot(q,rig,tide),u.id==='thorn'?1.147:1,clock,seed,small,reduce,
     live*iced*(1-melt),melt);
    continue;
   }
   if(!rig?.root||!room(f,12,18))continue;
   const damp=h?.soaked||raining(sky)||soaked(s,board,u,wet);
   if(damp)dew(f,rig,foot(q,rig,tide),clock,seed,small,reduce,live);
  }
 };
}
