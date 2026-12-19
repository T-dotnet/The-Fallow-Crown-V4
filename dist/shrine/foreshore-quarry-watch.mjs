// The toll watch takes aim down the length of the ward. Both posts are
// outside the movement grid. Their drawn strings follow the arrow nocks.
import {Forge,PI,sin,shift,lerp,tint,gold,brass,gilt,METAL,CLOTH,WOOD,SKIN,zero} from './forge.mjs';
import {strut} from './road-craft.mjs';
import {star,sides} from './foreshore-quarry-craft.mjs';

const leather='522b1f',cloth='f0d7a2',bark='774027',hide='bb7344',hair='361f1d';
function helm(m,p,c){
 const v=(x,y,z=0)=>shift(p,x,y,z);
 m.lathe(p,[[-.081,.047,.056,.034],[.009,.079,.076,0],[.09,.071,.061]],hide,SKIN,10);
 m.oval(v(.082,-.008,.013),[.018,.017,.024],'d2885f',SKIN,5,3);
 m.oval(v(.056,.013,.043),[.016,.005,.008],hair,CLOTH,5,3);
 m.oval(v(-.03,-.014),[.062,.081,.085],hair,CLOTH,8,4);
 m.lathe(p,[[.029,.109,.094],[.048,.108,.096],[.085,.087,.081],
   [.124,.057,.058],[.129,.032,.028],[.16,.009,.009]],
    (j,i)=>j===0||j===3?gilt:i%2?brass:gold,METAL,12);
 m.rod(v(.033,.035,.086),v(.028,-.071,.078),.021,.014,brass,METAL,5);
 const plume=[v(0,.141),v(-.026,.185),v(-.086,.20),v(-.157,.177),v(-.201,.147)];
 m.tube(plume,[.012,.024,.028,.023,.004],c,CLOTH,5);
}
function cloak(m,c){
 const edge=(x,t)=>[-.059-.47*t+.143*x*t+.084*x-.108*sin(PI*t),
  .783-.089*x*t-.521*t+.061*sin(PI*t-.846*x),
  .118*x+.143*t*x+.078*t*sin(11*x+2*t)];
 for(let i=0;i<8;i++){
  const a=i/4-1,b=a+.25;
  for(let j=0;j<7;j++){
   const u=j/7,v=u+1/7;
   m.quad(edge(a,u),edge(b,u),edge(b,v),edge(a,v),tint(c,i%2?1.048:.799),CLOTH);
  }
  strut(m,edge(a,1),edge(b,1),.01,gold,METAL,4);
 }
 for(const s of sides){
  const u=Array.from({length:8},(_,i)=>edge(s,i/7));
  m.tube(u,.01,gold,METAL,4);
 }
 const p=edge(.91,.437);
 star(m,shift(p,.033,.026,.043),.069,gilt,gold,6);
}
function frame(m,c,lining){
 // Braced stance. The front foot points along the shaft, the other
 // across it, with the back knee slightly lower.
 for(const s of sides){
  const a=[.046*s,.467,0],foot=[.193*s,.042,-s*.057];
  const knee=[s*.093+.048,.244+.021*s,foot[2]];
  m.rod(a,knee,.071,.061,'663a2c',CLOTH,8);
  m.rod(knee,foot,.061,.041,leather,WOOD,8);
  m.oval(shift(foot,.041,0),[.089,.042,.054],hair,WOOD,7,4);
  m.rod(lerp(knee,foot,.008),lerp(knee,foot,.196),.067,.062,brass,METAL,7);
  for(let i=0;i<2;i++){
   const t=.42+i*.241;
   m.rod(lerp(knee,foot,t),lerp(knee,foot,t+.084),.056,.054,leather,WOOD,7);
  }
 }
 m.lathe(zero,[[.304,.193,.146],[.337,.199,.157],[.521,.115,.084],[.741,.151,.117],
  [.786,.137,.107],[.834,.065,.069]],(j,i)=>j?i%3?lining:c:gold,CLOTH,12);
 m.lathe(zero,[[.431,.173,.129],[.465,.162,.126],[.543,.121,.094],[.696,.155,.119],
  [.754,.169,.121],[.797,.147,.117]],(j,i)=>j===2?i%2?brass:'a66028':gold,METAL,12);
 m.lathe(zero,[[.489,.154,.122],[.531,.141,.114]],leather,WOOD,11);
 m.rod([-.077,.786,.118],[.082,.511,.123],.02,.022,leather,WOOD,5);
 m.lathe(zero,[[.754,.181,.126],[.801,.163,.149],[.843,.119,.09]],c,CLOTH,10);
 cloak(m,c);
}
function draw(m,c,t){
 const palm=[.529,.837+.717*t,-.041],nock=[-.064,.873,.054];
 for(const [a,b,d] of [
  [[.096,.753,-.073],lerp([.096,.754,-.134],palm,.54),palm],
  [[-.029,.758,.095],[-.278,.813,.11],nock]
 ]){
  m.rod(a,b,.065,.043,c,CLOTH,7);
  m.oval(a,[.079,.07,.073],gold,METAL,8,4);
  m.rod(b,d,.042,.024,cloth,CLOTH,7);
  m.rod(lerp(b,d,.249),lerp(b,d,.872),.041,.029,leather,WOOD,7);
  m.rod(lerp(b,d,.686),lerp(b,d,.774),.036,.033,gold,METAL,7);
  m.oval(d,[.037,.034,.031],hide,SKIN,7,3);
 }
 const shaft=lerp(nock,palm,1.361);
 strut(m,nock,shaft,.009,'d6aa59',WOOD,5);
 m.rod(shaft,lerp(nock,shaft,1.096),.026,.001,gilt,METAL,4);
 for(const s of sides){
  const a=shift(nock,.017,.021*s);
  m.tri(a,shift(a,.093,-.012*s),shift(a,-.032,.02*s),cloth,CLOTH);
 }
 for(const s of sides){
  const bend=[[0,0],[.041,.091],[.028,.187],[-.033,.301],[-.126,.434],[-.121,.496]];
  const path=bend.map(([x,y])=>shift(palm,x-s*t*y,s*y+x*t,.002));
  m.tube(path,[.02,.018,.016,.013,.01,.006],bark,WOOD,6);
  m.rod(path[3],path[4],.014,.011,gold,METAL,5);
  strut(m,path.at(-1),nock,.005,'e5c992',CLOTH,3);
 }
}
export function archer(m,p,h,front){
 const batch=new Forge();
 const c=front?'841f18':'154664',lining=front?'c68745':'b4af99';
 frame(batch,c,lining);helm(batch,[.028,.914,.006],c);
 draw(batch,c,front?.033:-.064);
 m.stamp(batch,p,front?-.035:-.294,h);
}
