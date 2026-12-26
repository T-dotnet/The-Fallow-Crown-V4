// Each creature's blow is drawn its own way. All of it is a function of the
// clip clock, so a paused or replayed attack always looks the same.
import {PI,TAU,sin,cos,smooth,arc,shift,add,mul,sub,lerp,unit} from '../shrine/forge.mjs';
import {gilt,foil,paper,pearl,ice,lapis,sea,flame,scarlet,wine,stone} from '../v2/effects-paint.mjs';
import {impact,flight,grain,lift,pulse,ribbon} from '../v2/effects-strokes.mjs';
import {stroke,flake} from '../lantern/phoenix-fire-brush.mjs';
import {chips,bolt} from '../lantern/elemental-strikes.mjs';

const bone=[.94,.86,.66],earth=[.3,.19,.11],ghost=[.25,.95,.74],violet=[.62,.4,1],soot=[.09,.075,.11],rope=[.72,.55,.32],blood=[.62,.05,.13],rose=[1,.36,.42];
const waxy={base:[.62,.19,.03],wash:flame,fillet:foil},tide={base:[.02,.24,.36],wash:sea,fillet:pearl},dusk={base:[.19,.1,.42],wash:violet,fillet:pearl},spectre={base:[.03,.3,.28],wash:ghost,fillet:paper},sunny={base:[.55,.28,.04],wash:gilt,fillet:paper};
const both=[-1,1],hitAt=t=>pulse(t,.4,impact,.52,.8);
// Nearer squares go first, so a lane or a wave visibly travels.
const order=(src,tiles)=>tiles.map(p=>[p,Math.hypot(p[0]-src[0],p[2]-src[2])]).sort((a,b)=>a[1]-b[1]);
const stagger=(t,i,n,from=.3,to=.5)=>{const a=from+(to-from)*i/Math.max(1,n);return pulse(t,a,a+.06,a+.17,a+.36)};
const fall=(t,i,from=.2)=>smooth(from+.05*grain(i),impact+.04*grain(i+5),t);
function tongue(f,p,h,k,i,tone=flame){f.gem(p,arc(p,i*2.4,.05,h*k),.11*k,wine,tone,k,i);f.gem(lift(p,.02),arc(p,i*2.4+1,.03,h*.62*k),.06*k,flame,foil,k,i)}

// ---- The Drowned Crypt
function furrow({f,t,src,goal,tiles,travel,cast}){
 const list=order(src,tiles);
 list.forEach(([p],i)=>{
  const k=stagger(t,i,list.length,.27,.47);
  for(const s of both)for(let j=0;j<2;j++){const q=shift(p,s*(.13+.13*j),0,(j-.5)*.4);f.gem(q,shift(q,s*.2*k,(.24+.2*grain(i*4+j))*k,0),.12*k,earth,j?bone:gilt,k,i+j)}
  f.line(shift(p,-.3,.02,.3),shift(p,.3,.02,-.3),.07,stone,.8*k,.5*k,0,f.ink);chips(f,p,t,i,false,3);
 });
 const p=lerp(src,goal,travel);f.gem(p,lift(p,.3),.13,earth,bone,cast);return p;
}
function waxfire({f,t,src,goal,base,cast,travel}){
 const at=u=>flight(src,goal,u,.3);stroke(f,u=>at(u*travel),.07,cast*travel,waxy,12);
 for(let i=0;i<9;i++){const a=i*TAU/9,k=pulse(t,.38+.01*i,.47,.62,.93),p=arc(base,a,.12+.23*smooth(.4,.62,t));tongue(f,p,.3+.35*grain(i),k,i)}
 for(let i=0;i<6;i++){const v=smooth(.42,.9,t),a=i*1.05,q=arc(base,a,.5*v,.55*sin(PI*v));f.gem(q,lift(q,.1),.045,wine,foil,hitAt(t),i)}
 return at(travel);
}
function weeping({f,t,src,goal,tiles,cast}){
 tiles.forEach((p,i)=>{
  const v=fall(t,i,.18),a=pulse(t,.16,.28,.5,.72),q=lift(p,2.1*(1-v)+.06);
  f.line(lift(q,1.1),q,.05,ice,.02,.5*a,.9);f.gem(lift(q,.22),q,.1,lapis,pearl,a,i);
  const s=smooth(.42,.72,t);f.ring(p,.06+.34*s,.02,ice,hitAt(t),18);f.ring(p,.03+.2*s,.013,pearl,hitAt(t),14);
 });
 f.line(src,lift(src,1.4),.06,ice,.8*cast,.02,.8);return goal;
}
function coldRain({f,t,src,base,tiles,cast}){
 tiles.forEach((p,i)=>{
  for(let j=0;j<4;j++){const v=fall(t,i*4+j,.16),q=add(p,[.55*(1-v)+.3*(grain(i*7+j)-.5),1.9*(1-v),-.3*(1-v)+.3*(grain(i*5+j)-.5)]),a=pulse(t,.15,.27,.46,.6);f.line(add(q,[.16,.5,-.09]),q,.018,ice,.02,a);f.gem(q,add(q,[.05,.16,-.03]),.035,lapis,pearl,a,j)}
  const k=hitAt(t);for(const s of both)f.line(shift(p,-.34*k,.03,-.34*s*k),shift(p,.34*k,.03,.34*s*k),.022,pearl,.9*k,.2*k);chips(f,p,t,i,true,3);
 });
 for(let i=0;i<5;i++){const a=(i-2)*.5+t*2;vaneOf(f,src,a,.5*cast,ice)}
 return lift(base,.5);
}
function vaneOf(f,p,a,k,tone){const d=add(mul(f.x,sin(a)),mul(f.y,cos(a)));f.gem(add(p,mul(d,.1*k)),add(p,mul(d,.62*k)),.07*k,stone,tone,k)}
function noose({f,t,src,goal,e,ground,cast}){
 const h=e.hits?.[0],caught=h?.to&&h.at!==h.to,v=smooth(.44,.93,t);
 const aim=caught?lift(lerp(ground(h.at),ground(h.to),v),.74):goal,out=smooth(.2,.42,t)*(1-(caught?smooth(.86,.99,t):smooth(.55,.85,t)));
 const end=flight(src,aim,out,.5*(1-v)),a=pulse(t,.18,.27,.84,.98);
 let last=src;for(let i=1;i<=18;i++){const u=i/18,q=shift(flight(src,end,u,.12-.3*(1-out)),.035*sin(i*1.9+t*9),.03*cos(i*1.7),0);f.line(last,q,.032,earth,a,a,0,f.ink);f.line(last,q,.016,i%2?rope:gilt,a,a);last=q}
 const w=.34-.17*smooth(.38,.5,t);f.ring(end,w,.036,earth,a,22);f.ring(lift(end,.012),w,.019,rope,a,22);f.ring(lift(end,-.05),w*.94,.014,gilt,a*.8,18);
 return end;
}
function toll({f,t,src,tiles,burst}){
 const c=shift(src,0,-.36);
 for(let i=0;i<4;i++){const u=smooth(.2+.07*i,.62+.07*i,t),k=pulse(t,.2+.07*i,.3+.07*i,.42+.07*i,.66+.07*i);f.ring(lift(c,.12*i),.2+2.35*u,.05*(1-u)+.012,i%2?foil:ice,k,48);f.ring(c,.16+2.2*u,.02,sea,.6*k,40)}
 tiles.forEach((p,i)=>{const k=hitAt(t);f.gem(p,arc(p,i,.05,.3*k),.07*k,lapis,foil,k,i);if(i%2===0)bolt(f,lift(p,.5*k),p,t,i,.5*k,.015,4)});
 f.glow(src,.7,foil,.5*burst);return lift(src,.1);
}
function spadeful({f,t,src,goal,tiles,travel,cast}){
 tiles.forEach((p,i)=>{for(let j=0;j<6;j++){const v=fall(t,i*6+j,.22),q=add(flight(src,p,v,1.1+.5*grain(j+i)),[.4*(grain(i*3+j)-.5)*v,0,.4*(grain(i*9+j)-.5)*v]);f.gem(q,arc(q,j,.05,.11),.075,earth,j%3?stone:bone,pulse(t,.2,.28,.55,.74),j+t*7)}const k=hitAt(t);f.gem(p,lift(p,.24*k),.3*k,earth,stone,k,i)});
 return flight(src,goal,travel,1);
}
function grasp({f,t,base,goal,cast}){
 const close=smooth(.3,.48,t),a=pulse(t,.18,.32,.62,.9);
 for(let i=0;i<5;i++){const an=i*TAU/5+.3,root=arc(base,an,.5,0),mid=arc(base,an,.52-.12*close,.62),tip=arc(base,an+.2*close,.4-.32*close,.95-.22*close);
  for(const [x,y,w] of [[root,mid,.06],[mid,tip,.05]]){f.line(x,y,w*1.5,stone,a,a,0,f.ink);f.line(x,y,w,bone,a,a)}f.gem(mid,lift(mid,.07),.06,stone,bone,a);f.glow(tip,.12,scarlet,a*.6)}
 f.ring(lift(base,.02),.55-.2*close,.02,ghost,a,20);return goal;
}
// ---- The Ember Foundry
function anvil({f,t,src,base,goal,tiles,travel,cast,burst}){
 const p=lerp(src,goal,travel);for(const s of both)stroke(f,u=>shift(lerp(src,p,u),.18*s*sin(PI*u),0,.1*s),.07,cast*travel,waxy,12);
 for(let i=0;i<12;i++){const a=i*TAU/12,u=smooth(.43,.8,t);f.line(arc(base,a,.2+.7*u,.08),arc(base,a,.42+1.05*u,.08+.55*sin(PI*u)),.022,i%2?foil:flame,hitAt(t),.05)}
 tiles.forEach((q,i)=>{const k=hitAt(t);f.gem(shift(q,-.16,0,0),shift(q,-.2,.24*k,0),.13*k,stone,flame,k,i);f.gem(shift(q,.17,0,.1),shift(q,.24,.16*k,.1),.11*k,stone,gilt,k,i)});
 f.ring(base,.15+1.1*smooth(.44,.75,t),.045,foil,burst,30);f.gleam(lift(base,.4),.6,paper,burst,.4);return p;
}
function slag({f,t,src,base,tiles,cast,travel,goal}){
 const a=pulse(t,.17,.28,.52,.7);
 for(let j=0;j<4;j++)stroke(f,u=>add(flight(src,base,u*travel,.7),[.07*sin(j*2+u*6),0,.07*cos(j*2+u*5)]),.075,a,waxy,14);
 tiles.forEach((p,i)=>{const s=smooth(.4+.03*i,.62+.02*i,t),k=pulse(t,.4+.02*i,.5,.74,.97);for(let j=0;j<7;j++){const q=arc(p,j*.9+i,.36*s*grain(i*7+j+1),.015);f.gem(q,arc(q,j,.02,.09+.08*sin(t*22+j)),.15*k,scarlet,j%2?foil:flame,k,j)}f.glow(p,.55,flame,.6*k,.3)});
 return flight(src,goal,travel,.6);
}
function emberRing({f,t,src,base,tiles,cast,travel,goal}){
 const u=smooth(.26,.47,t),a=pulse(t,.2,.3,.5,.75);
 for(const [r,w,c] of [[1.95,.05,flame],[1.75,.02,foil],[2.12,.016,scarlet]])f.ring(lift(base,.05),r*u,w,c,a,48,undefined,undefined,t*3,TAU*.94);
 tiles.forEach((p,i)=>{const v=fall(t,i,.24),q=flight(lift(base,1.6),p,v,.3);f.line(flight(lift(base,1.6),p,Math.max(0,v-.16),.3),q,.045,flame,.02,a,.8);f.gem(q,lift(q,.12),.075,wine,foil,a,i);tongue(f,p,.42,hitAt(t),i)});
 f.gleam(lift(base,1.5),.4,foil,a,t*3);return lift(base,.6);
}
function pirouette({f,t,src,tiles,goal,cast}){
 const c=shift(src,0,-.3),a=pulse(t,.18,.3,.58,.84);
 for(let j=0;j<3;j++)stroke(f,u=>arc(c,TAU*(u*.9+t*3.4)+j*TAU/3,.35+.5*u,.12*sin(u*9+j)),.045,a,dusk,18);
 order(c,tiles).forEach(([p,d],i)=>{const k=stagger(t,d,4,.3,.46);f.line(lift(p,.62),p,.02,gilt,.1*k,k);bolt(f,lift(lerp(c,p,.72),.32),lift(p,.05),t,i,.85*k,.02,5);f.ring(p,.18+.16*k,.016,ice,k,6,undefined,undefined,t*6)});
 return goal;
}
function tithe({f,t,src,goal,base,cast}){
 const home=smooth(.46,.86,t),a=pulse(t,.36,.46,.8,.96);
 f.medallion(lift(base,1.5-.6*smooth(.2,.44,t)),.36,gilt,pulse(t,.16,.3,.48,.62),t*3,f.x,f.y,8);
 for(let i=0;i<13;i++){const v=smooth(.42+.02*i,.72+.018*i,t),q=add(flight(goal,src,v,.55+.3*grain(i)),[.22*sin(i*2.4)*(1-v),.2*cos(i*1.7)*(1-v),0]);f.ring(q,.062,.022,i%3?gilt:foil,a,10,f.x,mul(f.y,cos(t*20+i)));f.glow(q,.09,i%2?gilt:scarlet,.4*a)}
 return lerp(goal,src,home);
}
function flue({f,t,src,goal,tiles,cast,travel}){
 tiles.forEach((p,i)=>{const v=fall(t,i,.2),a=pulse(t,.17,.29,.55,.88);for(let j=0;j<6;j++){const u=(j+.5)/6,q=arc(lift(p,(1.9*(1-v)+.12)*(.25+u)),j*1.4+t*6,.09+.12*u);f.ink.spot(q,mul(f.x,.2+.1*u),mul(f.y,.17+.08*u),j%2?soot:stone,.72*a);if(j%2)f.glow(q,.06,flame,.7*a)}const s=smooth(.44,.8,t);f.ring(p,.1+.32*s,.05*(1-s)+.01,flame,hitAt(t),16);chips(f,p,t,i,false,2)});
 return flight(src,goal,travel,.9);
}
// ---- The Hollow Court
function reaping({f,t,src,goal,tiles,cast}){
 const xs=tiles.map(p=>p[0]),l=Math.min(...xs)-.5,r=Math.max(...xs)+.5,y=goal[1]+.12,z=goal[2],v=smooth(.27,.5,t),a=pulse(t,.24,.32,.52,.78);
 const at=u=>{const x=l+(r-l)*u*v;return [x,y+.28*sin(PI*u*v),z+.5*sin(PI*u*v)-.25]};
 stroke(f,at,.13,a,dusk,28);stroke(f,u=>lift(at(u),.13),.035,a,sunny,28);f.gleam(at(1),.5,pearl,a,.5);
 tiles.forEach((p,i)=>{const k=stagger(t,(p[0]-l)/(r-l),1,.3,.48);f.line(shift(p,-.42,.03,.1),shift(p,.42,.05,-.1),.04,violet,.2*k,k);chips(f,p,t,i,false,2)});return at(1);
}
function whiteRoad({f,t,src,tiles}){
 const list=order(src,tiles),far=list.at(-1)?.[0]||src;
 list.forEach(([p],i)=>{const k=stagger(t,i,list.length,.25,.5);for(const s of both)for(let j=0;j<3;j++){const q=shift(p,s*(.2+.09*j),0,(j-1)*.28);f.gem(q,shift(q,s*.12*k,(.34+.5*grain(i*3+j))*k,0),.1*k,lapis,j%2?pearl:ice,k,i+j)}f.ring(lift(p,.01),.3,.03,pearl,.5*k,6)});
 const v=smooth(.25,.52,t),p=lift(lerp(src,far,v),.1);f.glow(p,.8,ice,pulse(t,.22,.3,.5,.62));return p;
}
function hymn({f,t,src,base,goal,tiles,cast}){
 tiles.forEach((p,i)=>{const shut=smooth(.3,.47,t),a=pulse(t,.18,.3,.56,.82),c=lift(p,.42);
  for(const s of both){const at=u=>add(add(c,mul(f.x,(u-.5)*.86)),mul(f.y,s*(.04+(.4-.3*shut)*sin(PI*u))));stroke(f,at,.045,a,{base:wine,wash:blood,fillet:rose},10);for(let j=1;j<6;j++){const q=at(j/6);f.gem(q,add(q,mul(f.y,-s*.15)),.045,stone,bone,a,j)}}});
 for(let i=0;i<8;i++){const v=smooth(.5+.02*i,.84+.015*i,t),q=arc(lerp(base,src,v),i*.8+t*5,.4*(1-v),.4+.4*sin(PI*v));f.glow(q,.1,rose,pulse(t,.48,.56,.86,.97));f.gem(q,lift(q,.07),.04,wine,rose,pulse(t,.48,.56,.86,.97))}
 return goal;
}
function starfall({f,t,src,goal,tiles,cast}){
 let last=null;tiles.forEach((p,i)=>{const up=lift(p,2.3),v=fall(t,i,.26),q=lerp(up,p,v),a=pulse(t,.12,.24,.52,.78);
  if(last&&i%3)f.line(last,up,.012,violet,.6*a*(1-v),.6*a*(1-v));last=up;
  f.line(lift(q,.9),q,.05,violet,.01,.8*a,.9);f.gleam(q,.24+.12*hitAt(t),i%2?foil:pearl,a,.4+i);const k=hitAt(t);for(let j=0;j<4;j++)f.line(p,arc(p,j*PI/2+.4,.42*k,.03),.018,foil,k,.03)});
 return lift(goal,.6);
}
function graveSong({f,t,src,goal,e,colour,travel,cast}){
 // Two staves of music cross the hall. Notes for a friend, thorns for a foe.
 const kind=e.aid||e.hits?.some(h=>h.heal>0)||!e.power?ghost:violet,a=pulse(t,.16,.3,.66,.92);
 for(let j=0;j<4;j++){const at=u=>add(flight(src,goal,u*travel,.42),mul(f.y,.09*(j-1.5)+.06*sin(u*9-t*12)));let last=at(0);for(let i=1;i<=16;i++){const q=at(i/16);f.line(last,q,.011,j%2?paper:kind,a,a);last=q}}
 for(let i=0;i<7;i++){const u=(t*1.7+i/7)%1,q=add(flight(src,goal,u*travel,.42),mul(f.y,.1*sin(i*2.2)));f.gem(q,add(q,mul(f.y,.05)),.055,stone,kind,a*sin(PI*u));f.line(add(q,mul(f.x,.04)),add(add(q,mul(f.x,.04)),mul(f.y,.2)),.012,paper,a*sin(PI*u),a*sin(PI*u))}
 for(let i=0;i<3;i++)f.ring(lift(goal,-.5+.42*i+.3*smooth(.45,.9,t)),.3+.06*i,.018,kind,hitAt(t),24);return lerp(src,goal,travel);
}
function undertow({f,t,src,base,tiles,goal}){
 order(base,tiles).forEach(([p,d],i)=>{const k=stagger(t,d,2.4,.36,.54),out=d>.2?unit(sub(p,base)):[1,0,0],side=[-out[2],0,out[0]];
  const at=u=>add(add(p,mul(side,(u-.5)*.95)),[out[0]*.14*sin(PI*u),(.1+.42*sin(PI*u))*k,out[2]*.14*sin(PI*u)]);stroke(f,at,.09*k,k,tide,10);f.ink.facet?.(add(p,mul(side,-.45)),add(p,mul(side,.45)),at(.5),lapis,sea,pearl,k*.6);chips(f,p,t,i,true,2)});
 const a=pulse(t,.18,.3,.44,.6);for(let j=0;j<5;j++)stroke(f,u=>arc(base,u*3.2+j*TAU/5+t*7,(1-u)*.9*(1-smooth(.25,.45,t))+.05,.06+.9*u*(1-t)),.035,a,tide,12);return goal;
}
function halberd({f,t,src,goal,tiles,cast}){
 const list=order([goal[0],0,Math.max(...tiles.map(p=>p[2]))+1],tiles),top=lift(goal,2.6),v=smooth(.24,impact,t),a=pulse(t,.18,.3,.5,.72);
 const edge=lerp(top,lift(goal,.1),v);stroke(f,u=>add(edge,[0,.9*u,(u-.5)*.9]),.11,a,sunny,14);f.medallion(lift(goal,1.9),.5,gilt,a*(1-v),t*2,f.x,f.y,12);
 list.forEach(([p],i)=>{const k=stagger(t,i,list.length,.42,.5);f.line(shift(p,0,.03,-.5),shift(p,0,.03,.5),.06,gilt,k,k,.6);for(const s of both)f.line(p,shift(p,.42*s*k,.28*k,0),.028,foil,k,.04);tongue(f,p,.35,k*.8,i,gilt)});return edge;
}
function fanfare({f,t,src,goal,tiles,travel}){
 const d=unit(sub([goal[0],src[1],goal[2]],src)),side=[-d[2],0,d[0]];
 for(let j=0;j<6;j++){const u=smooth(.22+.05*j,.54+.05*j,t),k=pulse(t,.22+.05*j,.29+.05*j,.42+.05*j,.6+.05*j),c=add(src,mul(d,3*u));f.ring(shift(c,0,-.35*u),.12+1.05*u,.05*(1-u)+.012,j%2?gilt:rose,k,30,side,[0,1,0])}
 tiles.forEach((p,i)=>{const k=hitAt(t);f.gem(p,shift(p,d[0]*.18,.2*k,d[2]*.18),.08*k,wine,rose,k,i);f.gleam(lift(p,.3),.2,foil,k,i)});
 for(let i=0;i<7;i++){const v=smooth(.54,.9,t),q=add(lerp(goal,src,v),[.3*sin(i*2)*(1-v),.3*cos(i*3)*(1-v),0]);f.glow(q,.08,rose,pulse(t,.5,.6,.86,.97))}return lerp(src,goal,travel);
}
// ---- The bosses. These cover many squares at once, so each square gets a
// small, clear shape and only the target gets the large one.
function gravefall({f,t,base,goal,tiles}){
 const k=hitAt(t);order(base,tiles).forEach(([p,d],i)=>{const a=stagger(t,d,4,.4,.56);
  for(const s of both){const q=shift(p,s*.2,0,.1);f.gem(q,shift(q,s*.09,(.3+.5*grain(i))*a,0),.13*a,earth,ghost,a,i)}
  chips(f,p,t,i,false,2);if(i%2)f.glow(lift(p,.35*a),.2,ghost,.5*a)});
 for(let j=0;j<3;j++)f.ring(lift(base,.03),(.5+j*.45)*smooth(.42,.7,t),.05,j%2?gilt:ghost,k,30);
 for(let i=0;i<9;i++){const v=smooth(.45,.92,t),q=arc(base,i*.7,.7*v,1.1*sin(PI*v)*(.6+.5*grain(i)));f.gem(q,add(q,mul(f.y,.2)),.09,stone,bone,pulse(t,.44,.5,.75,.95),i+v*9)}
 return goal;
}
function burial({f,t,base,goal,tiles}){
 // Headstones push up through the whole terrace, each with a lamp in it.
 order(base,tiles).forEach(([p,d],i)=>{const a=pulse(t,.24+.025*d,.42+.02*d,.62,.9),h=.62*a+.05*grain(i),w=.2;
  const c=j=>shift(p,.1*(grain(i)-.5)+j*w,0,.08);if(a<.01)return;
  f.ink.facet(c(-1),c(1),lift(c(1),h*.8),earth,stone,bone,a*.95);f.ink.facet(c(-1),lift(c(1),h*.8),lift(c(-1),h*.8),earth,stone,bone,a*.95);f.ink.facet(lift(c(-1),h*.8),lift(c(1),h*.8),lift(p,h*1.12),stone,bone,bone,a*.95);
  const m=add(lift(p,h*.62),mul(f.z||[0,0,1],.12));f.line(lift(m,-h*.25),lift(m,h*.22),.028,ghost,a,a);f.line(add(m,mul(f.x,-.09)),add(m,mul(f.x,.09)),.028,ghost,a,a);f.glow(m,.24,ghost,.35*a);
  if(i%2)chips(f,p,t,i,false,2)});
 const k=pulse(t,.36,.47,.6,.9);for(let j=0;j<4;j++)f.ring(lift(base,.02),(.6+j*.7)*smooth(.34,.7,t),.045,j%2?ghost:gilt,k,36);
 return lift(goal,.7);
}
function firebrand({f,t,base,goal,tiles}){
 // Four claw marks open along both diagonals and burn.
 order(base,tiles).forEach(([p,d],i)=>{const a=stagger(t,d,5,.38,.54),l=pulse(t,.4+.03*d,.5+.03*d,.7,.96),s=(p[0]-base[0])*(p[2]-base[2])>0?1:-1;
  for(let j=0;j<3;j++){const q=shift(p,s*.16*(j-1),.03,-.16*(j-1)),u=[.32,0,.32*s];f.line(sub(q,u),add(q,u),.05,wine,l,.3*l,0,f.ink);f.line(sub(q,u),add(q,u),.026,j%2?foil:flame,a,l)}
  tongue(f,p,.55+.3*grain(i),a*.9+.3*l,i)});
 for(let j=0;j<4;j++){const x=(j-1.5)*.24,v=smooth(.36,.5,t),at=u=>add(add(goal,mul(f.x,x+.5*(u-.5))),mul(f.y,1.2*(.5-u*v)+.1));stroke(f,at,.07,hitAt(t),waxy,10)}
 return goal;
}
function wildfire({f,t,src,base,goal,tiles,cast,travel}){
 // The lion breathes. The fire then runs both ways from the target.
 const a=pulse(t,.22,.32,.5,.64);for(let j=0;j<5;j++)stroke(f,u=>add(flight(src,goal,u*travel,.25),[(j-2)*.17*sin(PI*u),.12*sin(u*8+j*2-t*18),.1*cos(j*2+u*6)]),.13-.012*j,a,waxy,16);
 for(let i=0;i<14;i++){const u=(t*2.4+i/14)%1,p=flight(src,goal,u*travel,.25);f.glow(add(p,[.35*(grain(i)-.5),.3*(grain(i+9)-.5),0]),.24,i%2?flame:foil,.7*a*(1-u*.5))}
 order(base,tiles).forEach(([p,d],i)=>{const k=pulse(t,.4+.022*d,.49+.022*d,.68,.95);for(let j=0;j<(f.compact?2:3);j++){const q=shift(p,(j-1)*.24,0,.16*(grain(i*3+j)-.5));tongue(f,q,(.55+.5*grain(i+j))*(1+.12*sin(t*40+i+j)),k,i*3+j,j%2?foil:flame)}f.glow(lift(p,.2),.5,flame,.45*k)});
 return lerp(src,goal,travel);
}
function chainOfOffice({f,t,src,base,goal,tiles,travel}){
 const xs=tiles.map(p=>p[0]),l=Math.min(...xs),r=Math.max(...xs),from=src[0]<goal[0]?l:r,to=src[0]<goal[0]?r:l,v=smooth(.36,.52,t),a=pulse(t,.32,.42,.62,.86),n=Math.max(4,tiles.length*2);
 for(let i=0;i<=n;i++){const u=i/n;if(u>v)break;const p=[from+(to-from)*u,goal[1]+.2+.16*sin(u*14-t*20),goal[2]];f.ring(p,.15,.04,i%2?gilt:violet,a,12,i%2?f.x:[1,0,0],i%2?f.y:[0,0,1])}
 tiles.forEach((p,i)=>{const k=stagger(t,Math.abs(p[0]-from),Math.abs(to-from)||1,.38,.5);if(i%2===0)bolt(f,lift(p,1.5+.7*grain(i)),p,t,i,k,.03,6);f.ring(lift(p,.02),.34*k,.026,i%2?ice:violet,k,18);f.glow(p,.45,violet,.5*k)});
 return lerp(src,goal,travel);
}
function tempest({f,t,src,base,goal,tiles,cast}){
 // A crown of cloud gathers above the target and empties itself.
 const c=lift(base,3.1),a=pulse(t,.12,.28,.56,.84);for(let j=0;j<3;j++)for(let i=0;i<12;i++){const p=arc(c,i*TAU/12+t*(3+j),.5+.42*j,.16*sin(i*2+j)-.1*j);f.ink.spot(p,mul(f.x,.32),mul(f.y,.22),i%2?[.13,.1,.3]:[.24,.18,.46],.72*a)}
 for(let i=0;i<9;i++){const q=arc(c,i*TAU/9+t*4,.95,.28);f.gem(q,lift(q,.3),.07,gilt,violet,a,i)}
 order(base,tiles).forEach(([p,d],i)=>{const k=stagger(t,d,6,.38,.52);bolt(f,add(lerp(c,p,.18),[0,.25,0]),p,t,i,k,i?.028:.05,f.compact?6:9);f.ring(lift(p,.02),.38*k,.024,ice,k,18);f.gleam(lift(p,.08),.32,violet,k,t*4+i);chips(f,p,t,i,false,2)});
 return lerp(src,c,.6);
}
function devour({f,t,src,base,goal,tiles}){
 // A ring of teeth closes over the marked squares.
 const R=Math.max(.5,...tiles.map(p=>Math.hypot(p[0]-base[0],p[2]-base[2])))+.35,shut=smooth(.32,.47,t),a=pulse(t,.18,.31,.6,.86),n=18;
 for(let i=0;i<n;i++){const x=i*TAU/n,root=arc(base,x,R,.05),tip=arc(base,x+.05,R*(1-.62*shut),.25+1.25*(1-.35*shut));f.gem(root,tip,.17,i%2?bone:[.86,.72,.5],paper,a,i);f.glow(root,.24,scarlet,.45*a)}
 for(let j=0;j<3;j++)f.ring(lift(base,.03+.05*j),R*(1-.12*j),.05,j%2?gilt:blood,a,40);
 for(let i=0;i<12;i++){const v=smooth(.5+.018*i,.86+.01*i,t),q=arc(lerp(base,src,v),i*.8+t*6,R*.6*(1-v),.3+.9*sin(PI*v));f.glow(q,.14,rose,pulse(t,.48,.56,.88,.97));f.gem(q,lift(q,.1),.05,wine,rose,pulse(t,.48,.56,.88,.97))}
 tiles.forEach((p,i)=>chips(f,p,t,i,false,3));return goal;
}
function reapingArc({f,t,src,goal,base,tiles,right}){
 const R=Math.max(1,...tiles.map(p=>Math.abs(p[0]-base[0]))),s=src[0]<goal[0]?1:-1,v=smooth(.34,.55,t),a=pulse(t,.3,.4,.56,.82);
 for(let j=0;j<3;j++)stroke(f,u=>{const x=-1.5+3*u*v;return [base[0]+s*(R*.55+.4*j)*sin(x),goal[1]+.1+.1*j,base[2]+(1.0+.12*j)*cos(x)-.6]},.13-.035*j,a*(1-.2*j),j%2?sunny:{base:wine,wash:scarlet,fillet:paper},26);
 tiles.forEach((p,i)=>{const k=stagger(t,s*(p[0]-base[0])+R,2*R,.36,.54);f.line(shift(p,-.4,.03,.16),shift(p,.4,.04,-.16),.055,scarlet,.3*k,k);f.line(shift(p,-.3,.04,.12),shift(p,.3,.05,-.12),.02,paper,k,k);chips(f,p,t,i,false,2)});return goal;
}
function verdict({f,t,src,goal,base,tiles}){
 // Blades of daylight fall in rank.
 order(src,tiles).forEach(([p,d],i)=>{const v=smooth(.2+.03*(i%4),.44+.02*(i%4),t),a=pulse(t,.17,.3,.6,.84),q=lift(p,2.4*(1-v)+.02),top=lift(q,1.15);
  f.gem(top,q,.12,gilt,paper,a,.3);f.line(top,lift(top,.3),.035,gilt,a,a);f.line(add(lift(top,.03),mul(f.x,-.17)),add(lift(top,.03),mul(f.x,.17)),.035,foil,a,a);f.glow(q,.35,gilt,.5*a);const k=hitAt(t);f.ring(lift(p,.02),.36*k,.022,foil,k,18)});return lift(goal,1);
}
function lastDecree({f,t,src,base,goal,tiles}){
 // The sun is pulled down on the crossing, then its light runs the hall.
 const v=smooth(.2,.46,t),sunAt=lerp(lift(src,2.6),lift(goal,.5),v),a=pulse(t,.1,.26,.55,.78);
 f.medallion(sunAt,.55+.35*v,gilt,a,t*3,f.x,f.y,16);f.medallion(sunAt,.36,flame,a,-t*4,f.x,f.y,12);f.glow(sunAt,1.5,foil,.8*a);for(let i=0;i<16;i++){const x=i*TAU/16+t*1.5,u=add(mul(f.x,sin(x)),mul(f.y,cos(x)));f.line(add(sunAt,mul(u,.65)),add(sunAt,mul(u,1.2+.35*(i%2))),.04,i%2?gilt:flame,a,.05)}
 order(base,tiles).forEach(([p,d],i)=>{const k=pulse(t,.42+.028*d,.5+.028*d,.68,.95),row=Math.abs(p[2]-base[2])<.2,u=row?[.5,0,0]:[0,0,.5];f.line(sub(lift(p,.04),u),add(lift(p,.04),u),.2,gilt,.75*k,.75*k,.6);f.line(sub(lift(p,.06),u),add(lift(p,.06),u),.05,paper,k,k);for(const s of both){const q=add(p,mul(row?[0,0,1]:[1,0,0],s*.24));f.gem(q,lift(q,(.35+.5*grain(i))*k),.07*k,flame,foil,k,i)}});
 return sunAt;
}
export const strikes={'Leaf scythe':reaping,Swallow:devour,Furrow:furrow,Waxfire:waxfire,'Weeping ray':weeping,'Cold rain':coldRain,Noose:noose,Toll:toll,'Last spadeful':spadeful,Grasp:grasp,
 'Anvil run':anvil,'Slag pour':slag,'Ember ring':emberRing,Pirouette:pirouette,Tithe:tithe,'Black flue':flue,
 'Reaping line':reaping,'White road':whiteRoad,'Last hymn':hymn,Constellation:starfall,'Grave song':graveSong,Undertow:undertow,'Sun halberd':halberd,Fanfare:fanfare,
 Gravefall:gravefall,Burial:burial,Firebrand:firebrand,Wildfire:wildfire,'Chain of office':chainOfOffice,'Royal tempest':tempest,Devour:devour,'Reaping arc':reapingArc,'Royal verdict':verdict,'Last decree':lastDecree};
