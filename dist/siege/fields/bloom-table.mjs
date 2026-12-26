// The light renderer keeps the two leaf joints and the flower on their own
// squares. Draw the petals behind the counter so the mouth remains clickable.
import {oval,plate,shade,line} from '../../v5/tabletop-ground.mjs';
import {TAU,sin,cos} from '../../shrine/forge.mjs';

export function corolla(g,x,y,s,closed=0){
 g.save();
 g.translate(x,y);
 g.scale(s,s*(1-.1*closed));
 for(const layer of [0,1]){
  const n=layer?7:11;
  for(let i=0;i<n;i++){
   g.save();
   g.rotate(i*TAU/n+layer*.52);
   g.scale(1,layer?.74:1+.09*cos(i*7));
   g.beginPath();
   g.moveTo(0,-.32);
   g.bezierCurveTo(-.86,-1.18,-.42,-1.94,.21,-2.14);
   g.bezierCurveTo(.13,-1.7,.95,-1.42,0,-.32);
   g.fillStyle=shade(g.createLinearGradient(0,-.37,0,-2.14),'#520722',layer?'#ff4922':'#bd0c36','#ef3444','#ffb16b');
   g.fill();
   g.strokeStyle='#6e0d21';g.lineWidth=.042;g.stroke();
   line(g,[[0,-.48],[0,-1.35],[.15,-1.96]],'#ffa075',.025);
   for(let k=0;k<8;k++)oval(g,.24*sin(k*2.2),-1.29-.07*k,.036,.052,'#ffe9b3');
   g.restore();
  }
 }
 g.scale(1+.08*closed,1-.76*closed);
 oval(g,0,0,.79,.79,'#2b0919','#ffa538',.11);
 for(let i=0;i<23;i++){
  g.rotate(TAU/23);
  plate(g,[[-.098,-.74],[.087,-.75],[.026,i%2?-.42:-.54]],'#fff3ca','#7e241f',.024);
 }
 g.restore();
}

export function gardenMark(g,x,y,s,roots,impact=0){
 g.save();
 g.translate(x,y);
 g.scale(s,s);
 if(roots){
  oval(g,0,0,.43,.23,'#441629','#ff9548',.05);
  for(const i of [-1,1,0]){
   const h=(i?.47:.71)*(1+impact*1.35);
   plate(g,[[.2*i-.1,.08],[.2*i+.1,.08],[.34*i,-h]],'#ffba56','#67151c',.045);
  }
 }else{
  const glow=shade(g.createRadialGradient(0,0,.03,0,0,.62),'#fffca2','#ffdd00cb','#fccb1200');
  oval(g,0,0,.62,.62,glow);
  for(let i=0;i<9;i++){
   const a=i*2.4,w=i/20;
   oval(g,w*cos(a),w*sin(a)*.71-impact*(1+cos(a))*.4,.065,.065,'#fff466','#94610d',.032);
  }
 }
 g.restore();
}

export function leafBlade(g,heart,joint,s){
 const dx=joint[0]-heart[0],dy=joint[1]-heart[1],len=Math.hypot(dx,dy);
 g.save();
 g.translate(...heart);
 g.rotate(Math.atan2(dy,dx));
 g.scale(len,Math.sign(dx||1)*s);
 const rib=t=>-Math.sin(Math.PI*t)*1.55-.44*t;
 const path=[[],[]];
 for(let i=0;i<=34;i++){
  const t=i/34,v=rib(t),spread=Math.sin(Math.PI*t)**.6*(i%2?.52:.74);
  path[0].push([t*1.39,v-spread]);path[1].push([t*1.39,v+spread]);
 }
 plate(g,[...path[0],...path[1].reverse()],shade(g.createLinearGradient(0,-2,0,0),'#9dd53e','#327018','#172d15'),'#ffd263',.027);
 for(let j=2;j<=32;j+=4){
  const t=j/34;
  line(g,[path[0][j],[1.39*t-.14,rib(t-.1)],path[1][34-j]],'#d6e45c',.012);
 }
 line(g,path[0].map(([x])=>[x,rib(x/1.39)]),'#ecf79b',.045);
 g.restore();
}
