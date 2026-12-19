import {PI,TAU,sin,arc,mul,lerp,shift,smooth,clamp} from '../../shrine/forge.mjs';
import {pearl,ice,foil,flame,scarlet} from '../../v2/effects-paint.mjs';
import {grain,pulse,lift} from '../../v2/effects-strokes.mjs';

const lilac=[.437,.357,1],blaze=[1,.155,.014],coal=[.57,.026,.008];

// Secondary current follows the wet coat to the ground. Each return
// leader has a fixed path through the corona, including on a replay.
function leader(f,start,end,t,seed,a,n){
 let p=start;
 for(let i=1;i<=n;i++){
  const u=i/n,k=i*7+seed;
  const r=.16*sin(u*PI)*(.77+.21*sin(12*t+k));
  const q=i===n?end:arc(lerp(start,end,u),TAU*grain(k),r,.073*(grain(k+1)-.5));
  f.line(p,q,.055,lilac,.286*a,.238*a,.969);
  f.line(p,q,.012,pearl,.843*a,.773*a);
  p=q;
 }
}

export function current(f,p,tip,t,seed,storm,small,wind=false){
 const a=wind?pulse(t,.139,.236,.297,.417):pulse(t,.425,.503,.601,.821);
 if(a<=.01)return;
 const count=(small?1:2)+(storm?1:0);
 for(let i=0;i<count;i++){
  const q=seed*TAU+i*TAU/count;
  const end=arc(p,q,wind?.383:.453,.031);
  const splash=arc(end,q+.72,.128,.018);
  const power=a*(wind?.679:1)*(.838+.152*sin(19*t+i));
  leader(f,tip,end,t,seed+i*17,power,small?5:7);
  if(storm){
   const fork=lerp(tip,end,.479);
   leader(f,fork,arc(end,q+1.79,.294,.136),t,seed+i*13+2,.816*power,3);
  }
  f.line(splash,end,.025,ice,.011,power,.618);
  f.glow(end,.156,ice,.626*power,.067);
 }
 if(storm&&!wind)f.gleam(tip,.197,pearl,a*.593,.136+t*.786);
}

// Split gold and vermilion tongues curve inward as the hot air rises.
// The toe of each flame stays put on the contact tile.
export function flare(f,p,t,seed,small,wind=false){
 const a=wind?pulse(t,.056,.197,.278,.394):pulse(t,.408,.49,.626,.899);
 if(a<=.01)return;
 const n=small?3:5;
 for(let i=0;i<n;i++){
  const q=TAU*(i/n+seed);
  const h=(wind?.526:.879)*(.693+.383*grain(i+seed))*a;
  const r=wind?.414:.491;
  const tip=arc(p,q+.36+.233*sin(t*16+i),r*.794,h+.077);
  const root=arc(p,q,r,.034);
  const knee=arc(p,q-.083,r+.058,.035+.323*h);
  const wing=arc(p,q+.203,r+.039,.051+.183*h);
  f.ink.facet(root,knee,tip,coal,blaze,flame,.668*a);
  f.light.tri(root,wing,tip,flame,.715*a);
  f.line(knee,tip,.013,foil,.719*a,.11*a);
  f.glow(knee,.097,scarlet,.479*a,.141);
  if(!small){
   const u=clamp((t-(wind?.097:.413)-.04*grain(i))/(wind?.283:.479));
   const spark=arc(tip,q+.147,.115*u,u*.193);
   f.line(lift(spark,-.053),spark,.011,foil,.06,a*sin(PI*u));
  }
 }
}

// A brief flurry of broken ice at a struck joint. A boss interruption
// ends here. Only a genuinely frozen combatant keeps a cuff of rime.
export function fracture(f,p,t,seed,small){
 const u=smooth(.437,.863,t),a=pulse(t,.433,.497,.58,.842);
 if(a<=.01)return;
 const n=small?4:7;
 for(let i=0;i<n;i++){
  const q=(seed+i/n)*TAU+.216*u;
  const r=.108+.437*u;
  const base=arc(p,q,r,u*(.672+grain(i)-1.44*u));
  const tip=arc(base,q,.092+.061*grain(i),.123);
  const edge=arc(base,q+1.372,.062,.032);
  f.ink.facet(base,edge,tip,[.04,.267,.623],ice,pearl,.86*a);
  f.line(edge,tip,.012,pearl,a,.617*a);
  if(!small&&!(i%2))f.gleam(tip,.071,ice,.824*a,q);
 }
}

export function doused(f,p,t,small){
 const a=pulse(t,.009,.139,.302,.901),heat=1-smooth(.071,.317,t);
 if(a<=.01)return;
 f.glow(p,.252,flame,a*heat);
 for(let i=0;i<(small?3:5);i++){
  const q=i*2.39,u=clamp((t-.023*i)*1.13);
  const centre=arc(p,q,.067+.294*u,u*(.357+.386*grain(i)));
  const r=.065+.162*u;
  const steam=a*(1-heat)*(.321+.105*grain(i+2));
  f.ink.spot(centre,mul(f.x,r),mul(f.y,r*1.35),pearl,steam);
  const drop=arc(p,q,.449*u,u*(.509-1.09*u));
  f.line(shift(drop,0,.062),drop,.014,ice,.017,a*.92);
  f.light.tri(shift(centre,-.014),centre,lift(centre,.072),foil,heat*a);
 }
}
