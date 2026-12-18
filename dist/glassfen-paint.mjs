// A repeatable greyscale brush atlas for the live 3D surfaces. Both renderers
// use the same canvas tiles, so older phones get the same art direction.
const size=128;
function random(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
function tile(parent,names,name){
 const c=parent.createElement('canvas');c.width=c.height=size;
 const ctx=c.getContext('2d'),rng=random(9+names.indexOf(name)*19203);
 ctx.fillStyle='#808080';ctx.fillRect(0,0,size,size);
 const dab=(x,y,len,w,angle,tone,alpha)=>{
  for(let cx=-1;cx<=1;cx++)for(let cy=-1;cy<=1;cy++){
   if(x+cx*size+len<0||x+cx*size-len>size||y+cy*size+len<0||y+cy*size-len>size)continue;
   ctx.save();ctx.translate(x+cx*size,y+cy*size);ctx.rotate(angle);
   ctx.fillStyle=`rgba(${tone},${tone},${tone},${alpha})`;
   ctx.beginPath();ctx.ellipse(0,0,len,w,0,0,7);ctx.fill();ctx.restore();
  }
 };
 if(name==='wood'){
  for(let i=0;i<58;i++)dab(rng()*size,rng()*size,8+rng()*30,.28+rng()*1.25,1.52+(rng()-.5)*.11,rng()<.54?18:224,.11+rng()*.30);
 }else{
  for(let i=0;i<173;i++){
   const scale=name==='stone'?1.46:1,L=scale*(2+rng()*16),w=.6+rng()*2.2;
   dab(rng()*size,rng()*size,L,w,(rng()-.5)*(name==='stone'?.76:2.1),rng()<.54?37:228,.07+rng()*.23);
  }
  for(let i=0;i<232;i++)dab(rng()*size,rng()*size,1+rng()*3,.37+rng()*.57,rng()*6,rng()<.53?41:220,.15+rng()*.20);
 }
 return c;
}
export function paintTiles(document,atlas,finishes,illustrated,landscape){
 const fallback=['earth','stone','wood','cloth','water','steel','foliage','hide'];
 const illustratedNames=['earth','stone','wood','water','foliage','steel'];
 const sheets=[
  {source:atlas,names:fallback.slice(0,4),cols:2},
  {source:finishes,names:fallback.slice(4),cols:2},
  {source:illustrated,names:illustratedNames,cols:3},
  {source:landscape,names:illustratedNames.slice(0,5),cols:3,density:2}
 ];
 const tiles=Object.fromEntries(fallback.map(name=>[name,tile(document,fallback,name)]));
 for(const {source,names,cols,density=1} of sheets){
  if(!source?.naturalWidth)continue;
  const sx=source.naturalWidth/cols,sy=source.naturalHeight/2,edge=size*density;
  for(const [i,name] of names.entries()){
   const c=document.createElement('canvas');c.width=c.height=edge*2;
   const ctx=c.getContext('2d'),x=(i%cols)*sx,y=Math.floor(i/cols)*sy;
   for(let row=0;row<2;row++)for(let col=0;col<2;col++){
    ctx.save();ctx.translate(col?edge*2:0,row?edge*2:0);ctx.scale(col?-1:1,row?-1:1);
    // Crop the painted gutters before mirroring so neighbours never bleed in.
    const inset=density===2?9:2;
    ctx.drawImage(source,x+inset,y+inset,sx-inset*2,sy-inset*2,0,0,edge,edge);ctx.restore();
   }
   tiles[name]=c;
  }
 }
 return tiles;
}

// Solve the affine mapping from the world brush plane into the projected
// triangle; zero area means this axis pair is edge-on and can be skipped.
export function brushAffine(uv,xy){
 const [u,v,s,t,g,h]=uv,[x,y,a,b,c,d]=xy;
 const U=s-u,V=t-v,W=g-u,Z=h-v,m=U*Z-W*V;
 if(Math.abs(m)<1e-5)return null;
 const xx=((a-x)*Z-(c-x)*V)/m,yx=((b-y)*Z-(d-y)*V)/m;
 const xy0=((c-x)*U-(a-x)*W)/m,yy=((d-y)*U-(b-y)*W)/m;
 return [xx,yx,xy0,yy,x-xx*u-xy0*v,y-yx*u-yy*v];
}
