// One repeating linear RGBA plate for the opposing army. Each channel is
// a different engraving. Generate it once (no image request or readback)
// and let the GPU build lower mips with the same neutral ground.
import {DataTexture,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping} from '../../shrine/vendor/three.module.min.js';
import {rng,clamp,sin,cos} from '../../shrine/forge.mjs';

const size=256,wrap=size-1;
let plate;
function engrave(){
 const ink=new Float32Array(size*size*4),random=rng(17803);
 // A tapered quadratic brush. The final pixel in each row can carry
 // into the next impression, so a curl can cross the tile seam.
 function stroke(ch,x,y,bx,by,ex,ey,width,tone){
  const steps=Math.ceil(Math.hypot(bx-x,by-y)+Math.hypot(ex-bx,ey-by));
  for(let i=0;i<=steps;i++){
   const t=i/steps,s=1-t,k=4*t*s;
   const u=x*s*s+2*s*t*bx+t*t*ex,v=y*s*s+2*s*t*by+t*t*ey;
   const w=.64+width*k,h=tone*k/w;
   for(let j=Math.ceil(v-w);j<=v+w;j++){
    const r=(j-v)*(j-v);
    for(let l=Math.ceil(u-w);l<=u+w;l++){
     const a=1-((l-u)*(l-u)+r)/(w*w);
     if(a>0)ink[4*((j&wrap)*size+(l&wrap))+ch]+=h*a;
    }
   }
  }
 }
 // R · Long, pointed guard hairs. Several shorter cuts share each root.
 for(let i=0;i<248;i++){
  const x=random(0,size),y=random(0,size),w=random(3,8),len=random(18,41);
  const u=x+random(-7,7),v=y+len*.53,tip=u+random(-5,5);
  stroke(0,x,y,u,v,tip,y+len,w,-42);
  for(let j=0;j<7;j++){
   const d=(j-3)*w/3;
   stroke(0,x+d,y+random(-6,3),u+d,v,tip+d*.3,y+len+random(-4,6),
    random(.2,.94),j===6?94:random(-28,75));
  }
 }
 // G · Pairs of curling briars, a central lanceolate leaf and three
 // small berries. Reverse the embroidery on each side of the stem.
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  const x=col*64+row*32,y=row*64;
  for(const s of [-1,1]){
   const vine=(a,b,c,d,e,f,w,k)=>stroke(1,x+s*a,y+b,x+s*c,y+d,x+s*e,y+f,w,k);
   vine(-1,-2,22,10,29,29,1.2,101);
   vine(28,26,38,49,30,66,1.06,89);
   vine(0,2,20,24,0,34,2.7,78);
   vine(0,7,5,18,0,32,.65,-27);
   vine(1,56,8,36,22,32,1.38,101);
   vine(20,33,28,29,21,20,1.11,92);
   vine(22,21,14,14,13,24,.83,87);
   vine(12,23,16,30,18,23,1.31,122);
   vine(6,47,22,37,24,43,2.66,107);
   vine(11,45,21,52,26,44,1.22,83);
   vine(7,58,11,49,14,54,1.68,118);
  }
  stroke(1,x,y+32,x,y+39,x,y+46,2.71,100);
 }
 // B · Shallow hammer pits and longer paired incisions in the burnish.
 for(let i=0;i<510;i++){
  const x=random(0,size),y=random(0,size);
  const angle=random(-.78,.24)+(i%5===0?1.92:0),len=i<70?random(15,91):random(2,12);
  const a=len*cos(angle),b=len*sin(angle),w=i<70?.31:random(.38,2.83);
  stroke(2,x,y,x+a*.54,y+b*.43,x+a,y+b,w,-91);
  stroke(2,x,y+w+.8,x+a*.54,y+b*.43+w+.8,x+a,y+b+w+.8,w*.68,81);
 }
 // A · Interlocking rows of swept fish scales with a raised medial rib.
 for(let row=0;row<8;row++)for(let col=0;col<4;col++){
  const x=col*64+row*32,y=row*32;
  for(const s of [-1,1]){
   stroke(3,x-s,y,x+27*s,y+5,x+33*s,y+32,3.13,-96);
   stroke(3,x-s,y+3,x+24*s,y+9,x+30*s,y+34,1.25,106);
   for(let j=0;j<3;j++)stroke(3,x,y+8,x+6*s*(j+1),y+18,x+s*j*9,y+33+j*4,.86,30);
  }
 }
 const mean=[0,0,0,0],data=new Uint8Array(ink.length);
 for(let i=0;i<ink.length;i++)mean[i%4]+=ink[i]/(size*size);
 for(let i=0;i<data.length;i++)data[i]=clamp(Math.round(128+ink[i]-mean[i%4]),0,255);
 return data;
}
export function enemyPlate(){
 if(!plate){
  plate=new DataTexture(engrave(),size,size);
  plate.wrapS=plate.wrapT=RepeatWrapping;
  plate.generateMipmaps=true;
  plate.minFilter=LinearMipmapLinearFilter;plate.magFilter=LinearFilter;
  plate.anisotropy=2;plate.needsUpdate=true;
 }
 return plate;
}

// Follow the unposed limb, including its underside. Blend the three
// projections only along a turning edge, with gradients from the unfolded
// coordinates. Never use the eye, portrait or emissive charts for this.
export const etchedFinish=`
  {
   bool fur=abs(mode-16.)<.25&&st.y>=0.;
   bool cloth=abs(mode-4.)<.25||abs(mode-14.)<.25;
   bool steel=abs(mode-15.)<.25,bronze=abs(mode-1.)<.25;
   bool leather=abs(mode-12.)<.25,scale=abs(mode-18.)<.25;
   bool horn=abs(mode-17.)<.25,glazed=abs(mode-13.)<.25;
   float show=1.-smoothstep(.009,.028,foot);
   if(show>0.&&(fur||cloth||steel||bronze||leather||scale||horn||glazed)){
    vec3 area=abs(cross(dFdx(rp),dFdy(rp)));
    vec3 weights=smoothstep(vec3(.14),vec3(.95),area/max(max(area.x,area.y),max(area.z,1.e-12)));
    weights/=max(dot(weights,vec3(1.)),.0001);
    float f=fur?2.27:cloth?2.1:scale?2.82:3.24;
    vec3 p=rp*f;
    vec2 flank=fur?vec2(p.y-.41*p.z+.021*sin(14.*p.z),p.z+.32*p.y):p.zy;
    vec2 top=fur?vec2(p.x*(1.+.14*sin(7.*p.z)),p.z):p.xz;
    vec2 face=fur?vec2(p.x*(1.+.22*sin(9.*p.y)),p.y):p.xy;
    vec2 ax=dFdx(flank),ay=dFdy(flank),bx=dFdx(top),by=dFdy(top),cx=dFdx(face),cy=dFdy(face);
    vec4 stamp=vec4(0.);
    bool brushed=fur&&st.y>=10.;
    if(brushed){
     // A custom fur chart follows the spine and the flexing leg skins.
     stamp=textureGrad(enemyEtching,st,dFdx(st),dFdy(st));
    }else{
    if(weights.x>0.)stamp+=weights.x*textureGrad(enemyEtching,flank,ax,ay);
    if(weights.y>0.)stamp+=weights.y*textureGrad(enemyEtching,top,bx,by);
    if(weights.z>0.)stamp+=weights.z*textureGrad(enemyEtching,face,cx,cy);
    }
    stamp=(stamp-vec4(128./255.))*show;
    float glint=.4+.53*key+.18*fres;
    if(fur){
     // Long locks beneath the finer, individually combed strands.
     glaze*=1.+stamp.r*(brushed?1.42:.84);
     c+=mix(vec3(.136,.15,.197),vec3(.33,.23,.14),smoothstep(.03,.5,col.r))*
      glint*max(0.,stamp.r)*(.63+.6*cloud);
     shine*=.68;
    }else if(cloth||leather){
     float thread=stamp.g*(leather?.31:1.);
     glaze*=1.+.47*thread;
     c+=vec3(.56,.34,.125)*max(0.,thread)*glint*(mode<5.? .54:1.);
     shine+=max(0.,thread)*.28;
    }else if(steel||bronze){
     float cut=stamp.b*(steel?1.:.68);
     glaze*=1.+min(0.,cut)*.89;
     c+=mix(vec3(1.,.75,.41),vec3(.68,.82,.94),float(steel))*max(0.,cut)*glint*.73;
     shine*=1.+.5*cut;
    }else if(scale||glazed){
     float lip=stamp.a*(scale?1.:.35);
     glaze*=1.+.67*lip;
     c+=vec3(.33,.42,.39)*max(0.,lip)*glint;
     shine+=max(0.,lip)*.38;
    }else{
     // Translucent rings of new ivory, interrupted near the chipped tip.
     float band=sin(230.*(rp.y+.18*rp.x+.34*rp.z)+cloud*5.);
     glaze*=1.+.075*band*medium+.27*stamp.b;
     c+=vec3(.089,.051,.015)*cloud*glint*show;
    }
   }
  }
`;
