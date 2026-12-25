// The plinth's own joinery: its eight walls, and a gilded cupola on a post at
// every corner, the way a reliquary carries them.
import {BufferGeometry,Float32BufferAttribute} from '../../shrine/vendor/three.module.min.js';
import {Forge,METAL,GLAZE} from '../../shrine/forge.mjs';
import {centre,outline} from '../scene/profile.mjs';

// Rows run from the table up: [pad, height, rise]. A rise of 1 or more follows
// the tide. 'along' carries the distance on a side and that side's length.
export function skirt(rows){
 const pos=[],nor=[],along=[],top=[];
 const rims=rows.map(([pad,h])=>outline(pad,h));
 for(let j=1;j<rims.length;j++){
  for(let i=0;i<8;i++){
   const k=(i+1)%8,a=rims[j-1][i],b=rims[j-1][k],c=rims[j][k],d=rims[j][i];
   const e=[b[0]-a[0],b[2]-a[2]],l=Math.hypot(...e),n=[e[1]/l,j===3?.8:0,-e[0]/l];
   const flip=(n[0]*(a[0]-centre[0])+n[2]*(a[2]-centre[1]))<0?-1:1;
   for(const [q,s,r] of [[a,0,j-1],[b,l,j-1],[c,l,j],[a,0,j-1],[c,l,j],[d,0,j]]){
    pos.push(...q);nor.push(n[0]*flip,n[1],n[2]*flip);along.push(s,l);top.push(rows[r][2]);
   }
  }
 }
 const g=new BufferGeometry();
 for(const [name,data,n] of [['position',pos,3],['normal',nor,3],['along',along,2],['rise',top,1]])g.setAttribute(name,new Float32BufferAttribute(data,n));
 return g;
}
export const skirtVertex=`
 attribute vec2 along;attribute float rise;uniform float sea;varying vec3 world,norm;varying vec2 run;varying float up_;
 void main(){vec3 p=position;if(rise>.5)p.y+=sea+.004;world=p;norm=normal;run=along;up_=rise;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;

export function finials(parent,material,glaze,height=.045){
 const m=new Forge();
 for(const [x,,z] of outline(.10,0)){
  const dx=Math.sign(x-centre[0])*.02,dz=Math.sign(z-centre[1])*.02,p=y=>[x+dx,y,z+dz];
  m.lathe(p(-.640),[[0,.135],[.05,.135],[.07,.095],[.62,.085],[.65,.125],[.70,.125]],'d9a441',METAL,8,Math.PI/8);
  m.lathe(p(-.560),[[0,.099],[.14,.097]],glaze,GLAZE,8,Math.PI/8);
  m.lathe(p(-.300),[[0,.095],[.14,.093]],glaze,GLAZE,8,Math.PI/8);
  m.lathe(p(height),[[0,.070],[.055,.066]],glaze,GLAZE,8);
  // The onion: a narrow neck, a full belly, a long drawn point.
  m.lathe(p(height+.055),[[0,.072],[.018,.098],[.055,.122],[.095,.118],[.140,.086],[.185,.046],[.235,.018],[.290,.006]],'dcaa4a',METAL,12,0,.7);
  m.oval(p(height+.355),[.018,.018,.018],'f0c465',METAL);
 }
 return m.bake(parent,material);
}
