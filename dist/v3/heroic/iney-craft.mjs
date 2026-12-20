import {Forge,group,TAU,sin,cos,shift,add,sub,mul,lerp,unit,cross,zero,FUR,GLOW,ENAMEL,METAL,
 gold,gilt,brass} from '../../shrine/forge.mjs';

export const pair=[-1,1];
export const chalk='f4f3e7',white='dae7e8',fawn='b9cecf',steel='6892ac',slate='36506a',dark='15283f';
export const iris='119dca',cyan='49e7ff',ice='b8f6ff',lapis='0d477d',indigo='10234e',red='a9231d';
export const rich='b37322',light='ffeab3',edge='6c411f';

export function joint(parent,name,p){
 const node=group(parent,p);
 node.name='Iney · '+name;
 return node;
}
export function batch(parent,paint,name,draw,p=zero){
 const m=new Forge();
 draw(m);
 const mesh=m.bake(parent,paint,p);
 mesh.name='Iney · '+name;
 return mesh;
}
export const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
export const hoop=(n,f)=>Array.from({length:n},(_,i)=>f(TAU*i/n,i));

// A section perpendicular to the spine. Rows are z, half width, half
// height, and the centre of the rib above the local horizontal plane.
export function spine(m,rows,c,n=16,s=.66,tag=FUR){
 return m.lathe(zero,rows.map(([z,w,h,y])=>[z,w,h,0,-y]),c,tag,n,0,s,([x,z,y])=>[x,-y,z]);
}

// Pin a long fleck of the winter coat over the underpainting. The
// shoulder, neck and cheeks all grow their tufts along different lines.
export function lock(m,a,b,w,facing,colour=white,shade=fawn,crest=chalk){
 const across=mul(unit(cross(sub(b,a),facing)),w);
 const p=(u,v,h)=>add(lerp(a,b,u),add(mul(across,v),mul(facing,h*w)));
 const L=p(.26,-.97,.1),R=p(.23,.89,.13);
 const l=p(.764,-.623,.312),r=p(.718,.574,.294);
 const ridge=p(.492,.119,.659),root=p(.104,.014,.202);
 m.tri(a,L,R,shade,FUR);
 m.tri(root,L,ridge,colour,FUR);
 m.tri(root,R,ridge,crest,FUR);
 m.tri(L,l,ridge,colour,FUR);
 m.tri(R,r,ridge,crest,FUR);
 m.tri(ridge,l,b,shade,FUR);m.tri(ridge,r,b,colour,FUR);
 m.tri(L,l,b,shade,FUR);m.tri(R,r,b,shade,FUR);
 m.tri(root,p(.794,.186,.266),ridge,crest,FUR);
}

// A chased drop in its own bevel. Faces +Z and works equally well
// stamped into a turned cheek piece or the full pectoral roundel.
export function jewel(m,p,w,h,stone=iris,tone=cyan){
 const loop=(scale,d)=>hoop(8,(a,i)=>shift(p,w*scale*sin(a)*(i%2?.81:1),h*scale*cos(a)*(i%2?.81:1),w*d));
 const base=loop(1.11,0),rim=loop(.956,.174),seat=loop(.741,.181),rose=loop(.573,.381);
 m.join(base,rim,i=>i<4?rich:gold,METAL);
 m.join(rim,seat,i=>i%4<2?gilt:gold,METAL);
 m.join(seat,rose,i=>i%3?stone:lapis,ENAMEL);
 const tip=shift(p,-.067*w,.114*h,.498*w);
 for(let i=0;i<8;i++)m.tri(rose[i],rose[(i+1)%8],tip,i===6?ice:i%3===0?tone:stone,i===6?GLOW:ENAMEL);
}

// Small chords of gold over a dark pierced background. No decals.
export function rose(m,p,r,n=10){
 const at=(a,k,h=0)=>shift(p,r*k*sin(a),r*k*cos(a),r*h);
 m.ring(p,.22*r,r,indigo,ENAMEL,n*3,'xy');
 m.ring(shift(p,0,0,.012*r),.876*r,r,gold,METAL,n*3,'xy');
 for(let i=0;i<n;i++){
  const a=i*TAU/n;
  const root=at(a,.2,.04),tip=at(a,.857,.056),mid=at(a,.512,.173);
  for(const s of pair){
   const b=at(a+s*1.83/n,.588,.074);
   m.tri(root,b,mid,s>0?gilt:rich,METAL);
   m.tri(mid,b,tip,s>0?gold:brass,METAL);
  }
  m.rod(at(a,.921,.02),at(a,.921,.086),.033*r,.022*r,gilt,METAL,5,false);
 }
 jewel(m,shift(p,0,0,.053*r),.251*r,.344*r);
}

export function bell(m,p,k,dye=lapis){
 // Cast lip, chased band, blue enamel, yoke, striker.
 const shape=[[-.971,.453],[-.915,.493],[-.848,.452],[-.815,.397],[-.773,.369],[-.442,.281],
  [-.292,.252],[-.219,.197],[-.152,.107],[-.112,.106]];
 m.lathe(p,shape.map(row=>row.map(x=>x*k)),(i,j)=>[rich,gilt,gold,dark,j%2?dye:indigo,
  gold,gilt,rich,gold][i],METAL,10);
 for(let j=0;j<10;j++){
  const a=TAU*(j+.5)/10;
  m.rod(shift(p,k*.345*sin(a),-.769*k,k*.345*cos(a)),
   shift(p,k*.272*sin(a),-.439*k,k*.272*cos(a)),k*.026,k*.011,gold,METAL,4,false);
 }
 m.ring(shift(p,0,-.076*k),.071*k,.114*k,gold,METAL,9,'xy');
 m.rod(shift(p,0,-.956*k),shift(p,0,-1.082*k),k*.079,k*.079,dark,METAL,5);
 m.oval(shift(p,0,-1.093*k),[.119*k,.123*k,.115*k],gilt,METAL,7,3);
}

// A hammered sleeve in a plane normal to a beam, with two raised lips.
export function sleeve(m,p,axis,r,w){
 const dir=unit(axis),a=add(p,mul(dir,-w*.5)),b=add(p,mul(dir,w*.5));
 m.rod(a,b,r,r*.984,rich,METAL,10,false);
 m.rod(a,lerp(a,b,.19),r*1.088,r*1.067,gilt,METAL,10,false);
 m.rod(lerp(a,b,.79),b,r*1.072,r*1.055,gold,METAL,10,false);
 m.rod(lerp(a,b,.38),lerp(a,b,.62),r*1.026,r*1.016,red,ENAMEL,10,false);
}
