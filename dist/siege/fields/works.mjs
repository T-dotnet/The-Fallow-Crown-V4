// Carved surfaces, columns, palms, mist and drifting lights for the dioramas.
import * as T from '../../shrine/vendor/three.module.min.js';
import {TAU,PI,sin,cos,mix,arc,shift,sub,unit,cross,tint,rgb,STONE,METAL,gold,gilt} from '../../shrine/forge.mjs';
import {limb,blade} from './foliage.mjs';

const hash=(x,z)=>{const n=sin(x*127.1+z*311.7)*43758.5453;return n-Math.floor(n)};
export function noise(x,z){
 const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
 return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v);
}
export const drift=(x,z)=>.6*noise(x,z)+.28*noise(x*2.1+5,z*2.1)+.12*noise(x*4.3,z*4.3+9);
// A smooth sheet from a function of two numbers, each running from 0 to 1.
// The colour is asked for every corner and may bring its own material.
export function sheet(m,at,colour,nx,ny,mat=STONE,both=false,chart){
 const grid=Array.from({length:ny+1},(_,j)=>Array.from({length:nx+1},(_,i)=>at(i/nx,j/ny)));
 const cell=(a,i)=>a[Math.max(0,Math.min(a.length-1,i))];
 const normals=grid.map((row,j)=>row.map((_,i)=>{const n=cross(sub(cell(row,i+1),cell(row,i-1)),sub(cell(grid,j+1)[i],cell(grid,j-1)[i]));return Math.hypot(...n)>1e-9?unit(n):[0,1,0]}));
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const c=colour((i+.5)/nx,(j+.5)/ny),[tone,kind]=Array.isArray(c)&&c.length===2?c:[c,mat];
  if(tone===null)continue;
  const p=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]],n=[normals[j][i],normals[j][i+1],normals[j+1][i+1],normals[j+1][i]];
  const uv=chart&&[chart(i/nx,j/ny),chart((i+1)/nx,j/ny),chart((i+1)/nx,(j+1)/ny),chart(i/nx,(j+1)/ny)];
  m.quad(...p,tone,kind,n,uv);
  if(both)m.quad(...[...p].reverse(),tint(tone,.8),kind,[...n].reverse().map(v=>v.map(a=>-a)));
 }
}
export function column(m,r,p,h,w,tones,{broken=0}={}){
 const top=h*(1-broken);
 m.box(shift(p,0,.05,0),[w*3,.1,w*3],tones[0]);m.lathe(shift(p,0,.1,0),[[0,w*1.4],[.05,w*1.45],[.1,w*1.12]],tones[1],STONE,16,0,.3);
 m.ring(shift(p,0,.205,0),w*.9,w*1.16,gilt,METAL,20);
 const n=24,ring=(y,k)=>Array.from({length:n},(_,i)=>arc(p,i*TAU/n,w*k*(i%2?1:.86),broken&&y>=top?top+.16*w*sin(i*TAU/n*2+1)+r(-.05,.05)+.22*sin(i*TAU/n):y));
 const rows=6;let last=ring(.2,1);
 for(let j=1;j<=rows;j++){const next=ring(mix(.2,top,j/rows),1-.16*j/rows*(1-broken));m.join(next,last,i=>tint(tones[(j+(i>>3))%tones.length],i%2?1:.8),STONE);last=next}
 if(broken){m.fan(last,tint(tones[0],.9));return}
 // The capital opens like a palm, with a gilded eye on each side.
 m.lathe(shift(p,0,top,0),[[-.03,w*.9],[.02,w*1.04],[.05,w*.92]],gilt,METAL,20);
 for(let j=0;j<2;j++)for(let i=0;i<10;i++){const a=(i+j*.5)*TAU/10,P=(d,q,y)=>arc(shift(p,0,top,0),a+d,w*q,y*w);m.quad(P(-.28,.88,.3+j*.7),P(.28,.88,.3+j*.7),P(.2,1.35+j*.25,1.35+j*.7),P(-.2,1.35+j*.25,1.35+j*.7),j?tones[1]:gold,j?STONE:METAL);m.tri(P(-.2,1.35+j*.25,1.35+j*.7),P(.2,1.35+j*.25,1.35+j*.7),P(0,1.75+j*.25,1.2+j*.7),j?tones[2]:gilt,j?STONE:METAL)}
 m.lathe(shift(p,0,top,0),[[.05,w*.85],[w*1.2,w*.95],[w*2.1,w*1.5]],tones[0],STONE,16);
 m.box(shift(p,0,top+w*2.35,0),[w*3.3,w*.5,w*3.3],tones[1]);m.box(shift(p,0,top+w*2.64,0),[w*3.4,w*.12,w*3.4],gold,METAL);
}
export function palm(m,r,seat,h,{lean=[.3,.1],fronds=15,k=1}={}){
 const P=t=>shift(seat,lean[0]*t*t,h*t,lean[1]*t*t),n=9;
 const at=limb(m,[shift(seat,0,-.25,0),...Array.from({length:n},(_,i)=>P(i/(n-1)))],Array.from({length:n+1},(_,i)=>k*(i<2?.17:mix(.125,.09,i/n))),.09,2);
 // Old leaf bases stand out from the trunk in rings.
 for(let j=2;j<h*7;j++){const q=P(j/(h*7));for(let i=0;i<6;i++){const a=i*TAU/6+j*.5;blade(m,arc(q,a,.09*k),arc(q,a+.12,.17*k,.13*k),.05*k,0,[0,0,0],r(.35,.75),r()<.5?.7:0)}}
 const top=P(1);
 for(let i=0;i<fronds;i++){
  const a=i*2.4+r(-.15,.15),u=i/(fronds-1),reach=k*mix(.75,1.3,u)*r(.9,1.1),rise=k*mix(.85,.12,u),fall=k*mix(.45,1.15,u);
  const path=t=>arc(top,a+.12*t,reach*Math.sin(t*1.45)/Math.sin(1.45),rise*Math.sin(PI*Math.min(1,t*1.15))-fall*t*t);
  limb(m,[0,.25,.5,.75,1].map(path),[.032*k,.028*k,.02*k,.012*k,.004],0,2);
  for(let j=2;j<24;j++){const t=j/24,q=path(t),l=k*.44*Math.sin(PI*Math.min(1,.18+t*.86))**.8;for(const s of [-1,1])blade(m,q,arc(q,a+s*mix(1.15,.45,t),l,-l*r(.2,.55)),.033*k,s*.5,[0,.02,0],r(.7,1.2)*mix(1.2,.8,u),u>.86&&r()<.5?.8:0)}
  blade(m,path(.96),path(1.1),.04*k,0,[0,0,0],1.1);
 }
 return top;
}
// Mist lies on the water in long combed bands. The solids stand up through it.
export function fog(ctx,tone,strength){
 const {art,root,updates}=ctx,clock={value:0},g=new T.PlaneGeometry(13.6,11.6,1,1);g.rotateX(-PI/2);
 const mat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
  uniforms:{grain:art.u.grain,clock,tone:{value:new T.Vector3(...rgb(tone))},strength:{value:strength}},
  vertexShader:'varying vec2 q;void main(){q=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D grain;uniform float clock,strength;uniform vec3 tone;varying vec2 q;
void main(){
 vec2 p=q-vec2(0.,-.72);float rim=min(6.7-abs(p.x),min(5.75-abs(p.y),11.2-abs(p.x)-abs(p.y)));
 float a=texture2D(grain,q*vec2(.055,.13)+vec2(clock*.006,0.)).r,b=texture2D(grain,q*vec2(.12,.31)+vec2(-clock*.009,a*.2)).g;
 float k=strength*smoothstep(.36,.68,a*.6+b*.5)*smoothstep(0.,1.1,rim);
 gl_FragColor=vec4(tone*k,k);
}`});
 for(const y of [.2,.42]){const o=new T.Mesh(g,mat);o.name='Mist';o.position.set(y,y,-.72);o.renderOrder=4;root.add(o);art.hidden.add(o)}
 updates.push((t,s,v,still)=>{clock.value=still?3:t});
}
// Small painted lights or flakes that drift through a box of air.
export function motes(ctx,name,n,[x0,y0,z0,x1,y1,z1],draw,move){
 const {make,updates,r}=ctx,list=Array.from({length:n},(_,i)=>[make(name+' '+i,[0,0,0],m=>draw(m,r,i)),[r(x0,x1),r(y0,y1),r(z0,z1)],r(0,1),r(0,1)]);
 updates.push((t,s,v,still)=>list.forEach(([o,p,a,b],i)=>move(o,p,a,b,still?i*.37:t,i)));
}
