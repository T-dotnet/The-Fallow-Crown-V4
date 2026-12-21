import {rng,clamp} from './forge.mjs';

// A seamless, single-channel engraving. Paint one lock at a time, then
// split its tip into shorter strokes travelling along the same curve.
// The same pattern is reused in every pose, including when a jaw opens.
let strokes;
export const coatSize=512;
export function coatPlate(){
 if(strokes)return strokes;
 const n=coatSize,wrap=n-1,ink=new Float32Array(n*n),random=rng(731509);
 function stroke(x,y,length,lean,bend,width,value){
  for(let j=0;j<length;j++){
   const t=(j+.5)/length,k=4*t*(1-t);
   const cx=x+t*lean+k*bend;
   const w=.43+k*width*(1.34-t);
   const row=((y+j)&wrap)*n;
   const a=value*k/(w<1?1.26:1);
   for(let i=Math.ceil(cx-w);i<=cx+w;i++){
    const d=(i-cx)/w;
    ink[row+(i&wrap)]+=a*(1-d*d);
   }
  }
 }
 for(let i=0;i<1050;i++){
  const x=random()*n,y=Math.floor(random()*n);
  const length=Math.floor(random(23,66));
  const lean=length*random(-.23,.23),bend=random(-3.9,3.9);
  // A cool shadow underneath, one bright edge and a broken middle.
  stroke(x,y,length,lean,bend,random(3.2,6.6),-27);
  stroke(x+3.1,y,length,lean-.76,bend,1.56,35);
  for(let h=0;h<5;h++){
   const shift=random(-4,4);
   stroke(x+shift,y+Math.floor(random(-5,5)),length*random(.68,1.1),
    lean-.74*shift,bend+random(-1,1),random(.37,1),random(-67,82));
  }
 }
 // A neutral last mip preserves coat colour on the tactical board.
 let mean=0;
 for(let i=0;i<ink.length;i++)mean+=ink[i];
 mean/=ink.length;
 strokes=new Uint8Array(ink.length);
 for(let i=0;i<ink.length;i++)strokes[i]=clamp(Math.round(128+ink[i]-mean),0,255);
 return strokes;
}

// Follow the muzzle from the nose towards the shoulder. Blend the strokes
// across the bridge of the nose and the cheek so no facet flips the grain.
// Compute gradients before branching on size. At a distance the painter
// uses just the original pigment, including in reflections.
export const coatShader=`
uniform sampler2D coatPlate;
uniform bool coatEnabled;
vec3 combCoat(vec3 c,vec3 dye,vec3 p,float key,float rim){
 vec3 dx=dFdx(p),dy=dFdy(p);
 float footprint=max(length(dx),length(dy));
 float amount=1.-smoothstep(.0024,.0084,footprint);
 vec3 area=abs(cross(dx,dy));
 vec3 weights=area/max(max(area.x,area.y),max(area.z,1.e-10));
 weights=smoothstep(vec3(.23),vec3(1.),weights);
 weights/=max(dot(weights,vec3(1.)),.0001);
 float cheek=p.y-.39*p.z;
 float lengthwise=p.z+.39*p.y;
 vec2 flank=vec2(cheek+.012*sin(25.*lengthwise),lengthwise);
 vec2 top=vec2(p.x*(1.+.11*sin(16.*lengthwise)),p.z+.05*p.y);
 vec2 front=vec2(p.x*(1.+.12*sin(14.*p.y)),p.y-.071*p.z);
 vec2 a=flank*vec2(1.81,1.34);
 vec2 b=top*vec2(1.89,1.38),f=front*vec2(1.89,1.38);
 vec2 ax=dFdx(a),ay=dFdy(a),bx=dFdx(b),by=dFdy(b),fx=dFdx(f),fy=dFdy(f);
 if(amount<=0.)return c;
 float hair=0.;
 if(weights.x>0.)hair+=weights.x*(textureGrad(coatPlate,a,ax,ay).r-128./255.);
 if(weights.y>0.)hair+=weights.y*(textureGrad(coatPlate,b,bx,by).r-128./255.);
 if(weights.z>0.)hair+=weights.z*(textureGrad(coatPlate,f,fx,fy).r-128./255.);
 vec3 gold=mix(dye,vec3(.99,.78,.49),.22);
 return c*(1.+amount*.92*hair)+gold*amount*(.10+.23*key+.12*rim)*max(0.,hair);
}
`;
