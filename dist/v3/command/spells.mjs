import {PI,TAU,arc,front,side,lerp,clamp,sin,smooth} from '../../shrine/forge.mjs';
import {mobileDisplay} from '../../shrine/resolution.mjs';
import {pearl,foil,gilt,ice,jade,sea,flame} from '../../v2/effects-paint.mjs';
import {pulse,grain} from '../../v2/effects-strokes.mjs';

// Match the inlaid forecast. Each family also has a different silhouette
// so a fire cast still reads differently from ice on a pale winter court.
const fire={mark:'flame',colour:flame,edge:foil,n:5};
const frost={mark:'crystal',colour:ice,edge:pearl,n:6};
const storm={mark:'bolt',colour:[.56,.42,1],edge:[.46,.86,1],n:5};
const balm={mark:'leaf',colour:jade,edge:foil,n:4};
const ward={mark:'shield',colour:sea,edge:pearl,n:4};
const sun={mark:'star',colour:gilt,edge:foil,n:8};
const gems={fire,ice:frost,storm,earth:{mark:'shield',colour:gilt,edge:foil,n:4}};
const arts={
 ember:fire,cast:fire,pyre:fire,frost,staff:frost,whiteout:frost,
 storm,tempest:storm,polestar:storm,nightreel:storm,
 mend:balm,rally:balm,poultice:balm,writ:balm,reedshot:balm,
 sanctuary:ward,masonward:ward,ransom:ward,
 lamp:sun,lantern:sun,sunburst:sun,sunpike:sun
};

// The order is authoritative. Summons, supplies and the new round's
// automatic recovery can all arrive with a spell as their animation alias.
function school(e,kind){
 if(!e.actor||e.kind==='summon'||e.kind==='varda')return;
 const key=e.order??e.kind;
 // A staff or lamp can take its charge from an equipped gem. Pin is
 // only elemental in the north, where the resolver supplies its school.
 if(key==='strike'&&(kind==='staff'||kind==='lamp'))
  return Object.hasOwn(gems,e.element)?gems[e.element]:arts[kind];
 if(key==='pin'&&e.element==='storm')return storm;
 // Stepping on a spring is a one-square blessing, not an aimed Rally.
 if(key==='rally'&&e.from===e.to&&e.tiles?.length===1)return;
 if(Object.hasOwn(arts,key))return arts[key];
}

// An open band between the caster's boots and the rim of their own tile.
// Leave the centre, where the base and allegiance colours sit, unpainted.
function imprint(f,style,p,yaw,t,small,alpha){
 const {mark,colour,edge,n}=style;
 const step=TAU/n,r=.313+.164*smooth(.018,.19,t)+.038*smooth(.22,.38,t);
 for(let i=0;i<n;i++){
  const theta=yaw+(i+.5)*step+.166*(t-.21);
  const at=(d,k)=>arc(p,theta+d*step,k*r);
  const root=at(0,.63),tip=at(0,1.31);
  f.ring(p,r,small?.019:.014,colour,alpha*.67,small?2:3,front,side,theta+.13*step,.74*step);
  if(mark==='crystal'){
   f.line(root,tip,.014,edge,alpha*.91,alpha*.62);
   const elbow=at(0,.894);
   for(const s of [-1,1])f.line(elbow,at(s*.167,1.061),.013,colour,alpha);
  }else if(mark==='bolt'){
   const a=at(-.146,.899),b=at(.146,1.021);
   f.light.tri(root,a,b,colour,alpha);
   f.light.tri(at(.095,1.344),b,at(-.072,.874),edge,alpha*.82);
  }else if(mark==='shield'){
   for(const s of [-1,1]){
    const corner=at(s*.169,.886);
    f.light.tri(root,corner,tip,colour,.56*alpha);
    f.line(corner,tip,.014,edge,alpha*.46,alpha*.92);
   }
  }else{
   const width=mark==='leaf'?.153:.11;
   const point=mark==='flame'?at(.109,1.353):mark==='star'&&i%2?at(0,1.112):tip;
   for(const s of [-1,1])f.light.tri(root,at(s*width,.973),point,s<0?edge:colour,alpha*(s<0?.84:.68));
  }
 }
}

const motes=Array.from({length:8},(_,i)=>({phase:grain(i),height:grain(i+9)}));
function rise(f,style,p,yaw,t,small){
 for(let i=0;i<(small?4:8);i++){
  const {phase,height}=motes[i];
  const u=clamp((t-.054-.129*phase)/.252);
  if(u===0||u===1)continue;
  const a=sin(PI*u),angle=yaw+i*2.39996;
  // Open the arc around the outer hem before curving in at the waist.
  const at=k=>arc(p,angle+.514*k,.502+.109*sin(PI*k)-.078*k*k,k*(.482+.586*height));
  const tip=at(u),tone=i%2?style.edge:style.colour;
  f.line(at(Math.max(0,u-.172)),tip,small?.019:.014,tone,.033*a,.87*a,.43);
  f.glow(tip,.091,tone,.48*a);
  if(i%3===0)f.gleam(tip,.073*a,style.edge,.81*a,angle+.451*u);
 }
}

// A brief three-point wake leans towards the selected tile. Self casts
// only rise, so a blessing never points at a bystander.
function release(f,style,p,yaw,t){
 const a=pulse(t,.192,.251,.281,.384);
 if(!a)return;
 const u=smooth(.188,.39,t);
 for(let i=-1;i<=1;i++){
  const angle=yaw+i*.384;
  const tail=arc(p,angle,.303+.106*u,.051+.113*u);
  const tip=arc(p,angle,.514+u*(i?.143:.291),.137+.211*u);
  const heel=lerp(tail,tip,.24);
  f.light.tri(arc(heel,angle+PI/2,.045),arc(heel,angle-PI/2,.045),tip,style.colour,.777*a);
  f.line(tail,tip,.014,style.edge,.107*a,.844*a);
  if(!i)f.glow(tip,.136,style.colour,.49*a);
 }
}

export function spellBrush(art,cell){
 const phone=mobileDisplay()||(art.gl?.domElement?.clientWidth||globalThis.innerWidth||Infinity)<=540;
 return (f,s,e,actor,kind,t,tide)=>{
  if(t<=.018||t>=.435)return;
  const style=school(e,kind);
  if(!style||!s.units.some(u=>u.id===e.actor&&u.side==='hero'))return;
  const from=cell(e.from),to=cell(e.to);
  if(!from||!to)return;
  // Existing art and damage strokes take precedence on a crowded cast.
  if(f.light.vertices+512>f.light.mesh.geometry.attributes.position.count)return;
  const root=actor?.root,foot=root?.position;
  const y=Math.max(from.y,foot?.y??from.y,tide+(s.ice?.[e.from]?.05:0));
  const p=[foot?.x??from.x,y+.088,foot?.z??from.z];
  const self=e.from===e.to;
  const yaw=self?root?.rotation?.y??0:Math.atan2(to.x-p[0],to.z-p[2]);
  const a=pulse(t,.018,.137,.234,self?.334:.399);
  // Tempest and Pole Star already carry a full ground medallion.
  if(a&&kind!=='tempest')imprint(f,style,p,yaw,t,phone,a);
  rise(f,style,p,yaw,t,phone);
  if(!self)release(f,style,p,yaw,t);
 };
}
