// Ground cut into columns. Dressed stone carries the gold line and the gilded
// steps of the first battle. Turf spills over bare rock, and slopes where the
// climb is a single step.
import {PI,TAU,sin,cos,mix,arc,shift,tint,blend,lerp,STONE,METAL,WOOD,CLOTH,GLAZE,GLOW,gold,gilt,brass} from '../../shrine/forge.mjs';
import {slab,dressFace,local,strut,cord} from '../../shrine/road-craft.mjs';
import {ENAMEL} from '../../shrine/materials.mjs';
import {verge} from '../../shrine/lapidary.mjs';
import {niche} from './holy.mjs';

const ways=[[0,1],[1,0],[0,-1],[-1,0]],pale=['8b97a0','98a3aa','7f8b96'];
const timbers=['7c4b2b','8f5733','6a3f29','9a6236'];

export function tuft(m,r,p,h,c,lean=null,w=.016){
 const a=lean??r(0,TAU),bend=h*r(.15,.55),mid=arc(p,a,bend*.35,h*.6),tip=arc(p,a,bend,h),s=arc([0,0,0],a+PI/2,w);
 const L=shift(p,...s),R=shift(p,-s[0],0,-s[2]),l=shift(mid,s[0]*.7,0,s[2]*.7),q=shift(mid,-s[0]*.7,0,-s[2]*.7);
 m.quad(L,R,q,l,tint(c,.8),CLOTH);m.tri(l,q,tip,c,CLOTH);
}
// One plank square, with posts down to the bed and a gilded cap on each.
function planking(m,r,t,b,pave){
 const rope=t.level>0;
 const run=ways.map(([x,z])=>{const n=b.cell(b.near(t.id,x,z));return !!n&&n.links.includes(t.id)&&n.kind!=='water'}),along=run[1]||run[3];
 const yaw=along?PI/2:0,P=local(t.p,yaw);
 const start=m.tags.length;
 for(let i=0;i<6;i++)m.box(P(r(-.02,.02),-.035+r(-.006,.006),(i-2.5)/6),[r(.92,1),.075,.152],r.pick(timbers),WOOD,yaw+r(-.02,.02));
 pave?.(m,start,t,'planks',along);
 for(const s of [-1,1]){
  m.box(P(.37*s,-.12,0),[.1,.12,1.02],'52301f',WOOD,yaw);
  const [dx,dz]=along?[0,-s]:[s,0],beside=b.cell(b.near(t.id,dx,dz));if(beside&&beside.kind!=='water')continue;
  for(const z of [-.4,.4]){
   m.rod(P(s*.47,-t.y-.35,z),P(s*.47,rope?.42:.16,z),.066,.052,'5b3625',WOOD,8);
   m.lathe(P(s*.47,rope?.34:.09,z),[[0,.062],[.03,.066],[.06,.058]],gold,METAL,8);
   m.oval(P(s*.47,rope?.44:.18,z),[.052,.045,.052],gilt,METAL,8,5);
  }
  if(rope){cord(m,P(s*.47,.36,-.4),P(s*.47,.36,.4),.017,.1);cord(m,P(s*.47,.36,.4),P(s*.47,.36,.6),.017,.02)}
 }
}
// A square of a ship: planks on top, courses of planking where a side shows.
function deck(m,r,t,at,{deck:planks,side,glint},pave){
 const p=[t.x,t.y,t.z];
 m.box(shift(p,0,-t.y/2-.12,0),[.97,t.y+.1,.97],side[0],GLAZE);
 const start=m.tags.length;
 for(let i=0;i<6;i++){
  const z=(i-2.5)/6,cut=r(-.3,.3),c=r.pick(planks);
  for(const [a,b] of [[-.498,cut-.006],[cut+.006,.498]]){m.box(shift(p,(a+b)/2,-.035+r(-.007,.004),z),[b-a,.07,.156],tint(c,r(.9,1.1)),GLAZE);for(const e of [-.035,.035])m.oval(shift(p,(a<0&&b<.4?a+.04:b-.04),.002,z+e),[.009,.006,.009],brass,METAL,5,3)}
 }
 pave?.(m,start,t,'planks');
 for(let j=0;j<4;j++){
  const n=at(t,...ways[j]),P=local(p,j*PI/2),yaw=j*PI/2,rise=n&&n.level-t.level,joined=!!n&&!!t.links?.includes(n.id);
  if(rise===1&&joined)for(let i=0;i<2;i++){
   const h=.38*(i+1)/3,z=.23+.135*i;
   m.box(P(0,h-.02,z+.0675),[.8,.04,.15],r.pick(planks),GLAZE,yaw);m.box(P(0,h/2-.02,z+.09),[.76,h,.1],side[1],GLAZE,yaw);m.box(P(0,h-.02,z-.006),[.8,.03,.014],i?gilt:gold,METAL,yaw);
   for(const s of [-1,1])m.box(P(s*.43,h/2+.03,z+.0675),[.06,h+.1,.16],side[2],GLAZE,yaw);
  }
  const drop=t.y-(n?.y??0);if(drop<.3)continue;
  const rows=Math.max(1,Math.round(drop/.19));
  for(let i=0;i<rows;i++)m.box(P(r(-.01,.01),-.09-i*drop/rows,.485+.012*(i%2)),[1,drop/rows-.012,.05],tint(r.pick(side),r(.85,1.12)),GLAZE,yaw);
  m.box(P(0,-.05,.525),[1.01,.055,.035],gold,METAL,yaw);m.box(P(0,-.12,.522),[1.01,.03,.03],brass,METAL,yaw);
  if(rise<=-2&&!joined)for(const x of [-.25,.25]){m.panel([P(x-.1,-.62,.535),P(x+.1,-.62,.535),P(x+.1,-.34,.535),P(x,-.24,.535),P(x-.1,-.34,.535)],glint,GLOW,.01);for(const e of [-.12,0,.12])m.rod(P(x+e,-.64,.55),P(x+e,-.3+(e?0:.08),.55),.012,.012,gold,METAL,5)}
 }
}
export function terrain(ctx,look){
 const {board:b,base:m,r}=ctx,ground=new Map([...b.cells,...b.solids].map(c=>[c.col+','+c.row,c]));
 const at=(t,x,z)=>ground.get((t.col+x)+','+(t.row+z));
 const dry=c=>c&&c.kind!=='water'&&c.kind!=='bridge';
 const pave=ctx.art.hall?.pave,wild=ctx.art.hall?.wilds?.(ctx,look);
 for(const t of ground.values()){
  const g=look.zone?.(t)??look,{rock,flag,soil,turf,blades,wear,tufts=58,tongue=1,beds}=g,p=[t.x,t.y,t.z],solid=!t.links;
  if(g.deck){deck(m,r,t,at,g,pave);continue}
  if(t.kind==='bridge'){planking(m,r,t,b,pave);continue}
  const earth=wild?.(t);
  if(t.kind==='water'){
   if(!t.level){
    // Pebbles and a drowned slab show where the bed is firm.
    for(let i=0;i<3;i++)slab(m,r,shift(p,r(-.36,.36),r(-.03,.018),r(-.36,.36)),r(.14,.34),r(.12,.26),.2,r.pick(rock),r(0,3),.04);
    continue;
   }
   // A basin of a spring, lined with stone. The water itself is laid by the scene.
   m.box(shift(p,0,-t.y/2-.14),[1,t.y+.02,1],r.pick(rock));
  }else if(!earth){
   m.box(shift(p,0,-t.y/2-.1),[.98,t.y+.06,.98],beds&&!t.paved?beds[0]:r.pick(rock),beds&&!t.paved?GLAZE:STONE);
   const head=m.tags.length;
   if(t.paved){slab(m,r,p,1,1,.16,r.pick(flag),0,.05);dressFace(m,head,p)}
   else{
    slab(m,r,shift(p,0,-.05),1.01,1.01,.13,r.pick(soil),0,.09);
    slab(m,r,p,.985,.985,.07,r.pick(turf),0,.1,GLAZE);
   }
   pave?.(m,head,t,t.paved?'paving':g.finish||'grass');
  }
  const climbs=ways.map(([x,z])=>{const h=at(t,x,z);return !!h&&h.level-t.level===1&&(t.level>0||t.kind==='bridge')&&!!t.links?.includes(h.id)&&t.kind!=='water'});
  const edges=ways.map(([x,z])=>{const n=at(t,x,z),floor=n?.kind==='water'&&!n.level?0:n?.y??0;return n?.kind==='bridge'&&n.level===t.level?0:Math.max(0,t.y-(n?.kind==='bridge'?0:floor))});
  for(let j=0;j<4;j++){
   const yaw=j*PI/2,P=local(p,yaw),drop=edges[j],n=at(t,...ways[j]);
   if(earth&&!(climbs[j]&&n.paved))continue;
   if(climbs[j]){
    // The way up belongs to the lower square, clear of its middle.
    if(t.paved||n.paved)for(let i=0;i<2;i++){
     const h=.38*(i+1)/3,z=.5-.27+.135*i;
     slab(m,r,P(0,h,z+.0675),.86,.15,h+.05,r.pick(flag),yaw,.014);
     m.box(P(0,h-.012,z+.004),[.84,.026,.02],i?gold:brass,METAL,yaw);
     for(const s of [-1,1])slab(m,r,P(s*.455,h+.05,z+.0675),.09,.17,h+.1,r.pick(pale),yaw,.014);
    }else{
     const a=P(-.48,.38,.5),q=P(.48,.38,.5),u=P(-.44,.012,.16),v=P(.44,.012,.16),c=r.pick(turf);
     m.quad(u,v,q,a,c,GLAZE);m.tri(P(-.48,0,.5),u,a,tint(c,.7),GLAZE);m.tri(v,P(.48,0,.5),q,tint(c,.7),GLAZE);
     for(let i=0;i<16*tufts/58;i++){const z=r(.18,.48);tuft(m,r,P(r(-.42,.42),(z-.16)/.34*.37,z),r(.08,.17),r.pick(blades),null,.014)}
    }
   }
   if(drop<.3||(n&&dry(n)&&t.y-n.y<.02))continue;
   const joined=n&&t.level-n.level===1&&n.links?.includes(t.id);
   if(!joined){
    // White stone has an arched door in every face, the way it does at Glassfen.
    if(t.paved&&drop>.7)niche(m,r,p,yaw,drop,flag,t.col+t.row+j);
    else{
     // Bedded rock: broad courses that lean out of the face, no two alike.
     const rows=Math.max(1,Math.round(drop/.4));
     for(let i=0;i<rows;i++)for(let k=0;k<3;k++){
      const w=r(.3,.5),x=(k-1)*.33+r(-.06,.06),y=-.1-i*drop/rows;
      if(beds&&!t.paved){
       // Sandstone keeps one colour for each bed all the way round the hill.
       const n=3;for(let q=0;q<n;q++){const Y=t.y+y-q*drop/rows/n,c=beds[((Math.round(Y*7.9)%beds.length)+beds.length)%beds.length];slab(m,r,P(x+r(-.03,.03),y-q*drop/rows/n,.46+r(-.03,.05)+(q%2)*.025),w+.06,r(.14,.22),drop/rows/n+.03,tint(c,r(.9,1.08)),yaw+r(-.08,.08),.035,GLAZE)}
      }else slab(m,r,P(x,y+r(-.05,.03),.46+r(-.03,.07)),w,r(.16,.3),drop/rows+.1,r.pick(rock),yaw+r(-.14,.14),.06);
     }
    }
    if(!t.paved)g.drape?.(m,r,P,drop,!n||n.kind==='water');
    // Loose blocks break the line where a cliff meets the water.
    if(!n||n.kind==='water')for(let i=0;i<2;i++)slab(m,r,P(r(-.45,.45),-t.y+r(.05,.2),.6+r(0,.16)),r(.2,.42),r(.16,.32),.4,r.pick(rock),r(0,3),.06);
   }
   if(t.paved)verge(m,P,edges[(j+3)%4]>.3,edges[(j+1)%4]>.3);
   else if(dry(t)){
    // Turf rolls over the lip and hangs in uneven tongues.
    for(let i=0;i<9;i++){
     const x=(i-4)/9*1.02+r(-.03,.03),w=r(.05,.09),d=r(.09,.3)*(joined?.5:1),c=r.pick(turf);
     m.quad(P(x-w,.004,.46),P(x+w,.004,.46),P(x+w*.8,-.07,.545),P(x-w*.8,-.07,.545),c,GLAZE);
     m.tri(P(x-w*.8,-.07,.545),P(x+w*.8,-.07,.545),P(x+r(-.03,.03),-.07-d*tongue,.54),tint(c,.8),GLAZE);
    }
    for(let i=0;i<13*tufts/58;i++)tuft(m,r,P(r(-.48,.48),0,r(.38,.5)),r(.1,.24),r.pick(blades),yaw+r(-1.1,1.1));
   }
  }
  if(earth)continue;
  if(!dry(t)||t.paved){
   if(t.paved&&tufts)for(let i=0;i<3;i++)if(r()<.5){const a=r.pick([-1,1])*r(.4,.47),q=r(-.45,.45),p0=r()<.5?shift(p,a,.004,q):shift(p,q,.004,a);for(let k=0;k<4;k++)tuft(m,r,shift(p0,r(-.05,.05),0,r(-.03,.03)),r(.04,.1),r.pick(blades))}
   continue;
  }
  // Grass stands taller toward the seams, so the squares can be read.
  for(let i=0;i<(solid?.8:1)*tufts;i++){
   const x=r(-.47,.47),z=r(-.47,.47),e=Math.max(Math.abs(x),Math.abs(z)),s=e/.47;
   tuft(m,r,shift(p,x,.002,z),mix(.035,.13,s**3)*r(.7,1.35),r()<.13?r.pick(wear):r.pick(blades),null,mix(.012,.017,s));
  }
  g.dress?.(m,r,p,t);
  if(t.kind==='reeds')g.rough?.(m,r,p);
 }
 // Marks on the ground: refuge, lookout and rune.
 for(const c of b.cells){
  const p=shift(c.p,0,.014),{rock,enamel}=look.zone?.(c)??look;
  if(c.kind==='shelter')for(const [x,z,h] of [[-.4,-.4,.34],[.4,-.4,.42],[.39,.4,.2]]){
   slab(m,r,shift(p,x,h,z),.19,.2,h+.05,r.pick(rock),r(0,2),.04);m.oval(shift(p,x,h+.05,z),[.05,.06,.05],gilt,METAL,8,5);
  }
  if(c.kind==='lookout'){m.ring(p,.27,.3,gold,METAL,28);for(let i=0;i<8;i++){const a=i*TAU/8;m.tri(arc(p,a,.44,.002),arc(p,a+.13,.31,.002),arc(p,a-.13,.31,.002),i%2?gilt:gold,METAL)}}
  if(c.kind==='rune'){
   m.ring(p,.34,.38,gold,METAL,32);m.ring(p,.2,.33,enamel,ENAMEL,32);
   for(let i=0;i<8;i++){const a=i*TAU/8;m.quad(arc(p,a,.07,.004),arc(p,a-.2,.19,.004),arc(p,a,i%2?.24:.32,.004),arc(p,a+.2,.19,.004),i%2?gold:gilt,METAL)}
  }
 }
}
