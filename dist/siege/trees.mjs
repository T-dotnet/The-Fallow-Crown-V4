// Trees at the scale of the figures. Each bough and leaf carries a soft
// normal that points away from the trunk, so a crown takes the light as one
// round mass and does not break into black and white facets.
import {Mesh} from '../shrine/vendor/three.module.min.js';
import {Forge,group,rng,TAU,arc,shift,lerp,tint,unit,clamp,smooth,sin,cos,GLAZE,WOOD} from '../shrine/forge.mjs';
import {willow,willowSeat,foliage,castOff} from '../v2/glassfen/grove.mjs';
import {alder} from '../shrine/road-ford.mjs';

const firs=[['1f4a38','2f6a48','4c8a55','78ab66'],['1d4640','2c6552','478669','72a77c'],['28492f','3f6b3c','5f8c48','8dae5a']],snow=['f4f8fb','e2ecf4','ffffff'];
const bark=['5b4436','6d5342','4a382e'];

// A fir. Boughs come out in whorls, sag under their own weight and turn up at
// the tips. Each one is a ridge with two sloping sides and a ragged fringe.
export function fir(m,r,p,h,{white=0,hue=r.pick(firs),broad=.3}={}){
 const tiers=Math.round(7+Math.min(7,h*2.2)),lean=r(-.03,.03)*h;
 m.rod(shift(p,0,-.06),shift(p,lean,h*.9),h*.036,h*.008,r.pick(bark),WOOD,7);
 for(let j=0;j<tiers;j++){
  const t=j/(tiers-1),y=h*(.13+.8*t),w=h*broad*(1-t)**.82+h*.035,n=Math.round(9-3.4*t),spin=j*1.13+r(-.2,.2);
  for(let i=0;i<n;i++){
   const a=spin+i*TAU/n+r(-.12,.12),reach=w*r(.86,1.12),sag=r(.34,.5),root=shift(p,lean*(y/h),y);
   const out=[sin(a),0,cos(a)],side=[cos(a),0,-sin(a)];
   const at=(s,k,low=0)=>{const d=reach*s;return [root[0]+out[0]*d+side[0]*k,root[1]-reach*(sag*s**1.35-.16*s**5)-low,root[2]+out[2]*d+side[2]*k]};
   const N=(k,up=.62)=>unit([out[0]+side[0]*k,up,out[2]+side[2]*k]);
   const cut=[0,.36,.7,1],half=[.07,.27,.2,0].map(v=>v*reach);
   for(let g=0;g<3;g++){
    const s0=cut[g],s1=cut[g+1],c=tint(hue[Math.min(3,g+(t>.5||r()<.3?1:0))],r(.92,1.08));
    for(const s of [-1,1]){
     const a0=at(s0,0),a1=at(s1,0),b0=at(s0,s*half[g],half[g]*.42),b1=at(s1,s*half[g+1],half[g+1]*.42);
     const q=s>0?[a0,b0,b1,a1]:[a0,a1,b1,b0],ns=s>0?[N(0),N(.6),N(.6),N(0)]:[N(0),N(0),N(-.6),N(-.6)];
     m.quad(...q,c,GLAZE,ns);
     // The needles hang below each edge. They are darker, and give depth.
     if(g){
      const e=lerp(b0,b1,.5),tip=at((s0+s1)/2+.12,s*(half[g]+half[g+1])*.72,reach*.2),nn=[N(s*.7,.2),N(s*.7,.2),N(s*.7,.2)];
      m.tri(b0,tip,e,tint(c,.8),GLAZE,nn);
      m.tri(e,at(s1+.04,s*half[g+1]*1.25,reach*.13),b1,tint(c,.88),GLAZE,nn);
     }
    }
   }
   // Snow lies along the top of the bough.
   if(r()<white){
    const up=[0,.012*h,0],k=.8,u=q=>[q[0]+up[0],q[1]+up[1],q[2]+up[2]],c=r.pick(snow),nn=[N(0,1.3),N(0,1.3),N(0,1.3),N(0,1.3)];
    m.quad(u(at(.2,-half[1]*k*.7,.01)),u(at(.2,half[1]*k*.7,.01)),u(at(.66,half[2]*k,.01)),u(at(.66,-half[2]*k,.01)),c,GLAZE,nn);
    m.tri(u(at(.66,-half[2]*k,.01)),u(at(.66,half[2]*k,.01)),u(at(.96,0)),c,GLAZE,nn);
   }
  }
 }
 const top=shift(p,lean,h*.9);
 m.rod(top,shift(top,0,h*.13),h*.022,0,white>.5?snow[0]:hue[2],GLAZE,6,false);
}
// A small wood: one tall fir with younger ones around it.
export function wood(m,r,p,h,n=3,white=0){
 for(let i=0;i<n;i++)fir(m,r,i?arc(p,i*2.39+r(-.3,.3),h*r(.2,.27)):p,h*(i?r(.42,.66):1),{white});
}
// The great trees come from the older battles: the red willow of Glassfen and
// the copper alders of Alder Ford. They keep their painted bark, their wind and
// their falling leaves. A crown dissolves where it would cover a fighter.
const crowns={copper:null,crimson:['8f1f14','b32a18','d1451f','a3231a','e2652a','7c1a16'],
 olive:['4f6b2c','6d8a35','8aa342','3f5a28','b0a743','d3a93a']};
export function grove(ctx,plan){
 const {art,root,board:b,updates}=ctx,small=new Map(),air=group(art.hidden),red=foliage(art),own=foliage(art,true),falling=[];
 function seat(parent,{at,yaw=0,size=1}){const g=group(parent);g.position.set(...at);g.rotation.y=yaw;g.scale.setScalar(size);return g}
 for(const [i,t] of plan.entries()){
  const g=seat(root,t);
  if(t.kind==='willow'){
   const m=new Forge();willow(m,art.illumination);
   const o=m.bake(g,red.paint,willowSeat.map(v=>-v));o.name='Red willow '+i;
   const drift=seat(air,t),q=castOff(drift,red.clock);q.position.set(...willowSeat.map(v=>-v));falling.push(drift);
  }else{
   // Two shapes in each colour are enough once they are turned and scaled.
   const hue=t.hue||'copper',key=hue+(i%2)+!!t.rich;
   if(!small.has(key)){const m=new Forge();alder({r:rng(91+37*(i%2)),hues:crowns[hue]||undefined,prop:(p,k,f)=>f(m)},[0,1.6,0],1,!!t.rich,false);small.set(key,m.geometry())}
   const o=new Mesh(small.get(key),own.paint);o.position.y=-1.6;o.name='Alder '+i;g.add(o);
  }
 }
 const near=p=>Math.min(...plan.map(t=>Math.hypot(p[0]-t.at[0],p[2]-t.at[2])));
 updates.push((t,s,v,still,clip)=>{
  const e=clip?.event,q=clamp(clip?.progress??1),spots=[];
  for(const u of s.units||[]){
   if(!u.at||!(u.hp>0))continue;
   let p=b.point(u.at);
   if(e?.kind==='move'&&e.actor===u.id&&e.path?.length){const f=q*(e.path.length-1),j=Math.floor(f);p=lerp(b.point(e.path[j]),b.point(e.path[j+1]??e.path[j]),f-j)}
   spots.push(p);
  }
  spots.sort((a,c)=>near(a)-near(c));
  for(const o of falling)o.visible=!still;
  for(const {clock,uniforms,positions} of [red,own]){
   clock.value=still?2.45:t;
   uniforms.closeView.value=1-smooth(5.5,9.3,v?.span??16);uniforms.focus.value.set(...(v?.look??[0,0,0]));
   positions.forEach((o,i)=>spots[i]?o.set(spots[i][0],spots[i][1]+.69,spots[i][2],1):o.set(0,0,0,0));
  }
 });
}
