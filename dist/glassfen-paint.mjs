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
export function paintTiles(document,atlas,finishes,illustrated,landscape,storybook=false){
 const fallback=['earth','stone','wood','cloth','water','steel','foliage','hide'];
 const illustratedNames=['earth','stone','wood','water','foliage','steel'];
 const sheets=[
  {source:atlas,names:fallback.slice(0,4),cols:2},
  {source:finishes,names:fallback.slice(4),cols:2},
  {source:illustrated,names:illustratedNames,cols:3},
  {source:landscape,names:storybook?illustratedNames:illustratedNames.slice(0,5),cols:3,density:2}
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

// Calm noisy photographic specks while keeping the larger brush shapes.
 // The quiet layer is mixed back in only after the tile has been mirrored.
export function finishStorybookTiles(document,tiles){
 for(const [name,blend,scale,tone,glaze] of [
  ['stone',.38,4,'#7f8793',.13],['wood',.29,3,'#765440',.11],
  ['steel',.26,3,'#a4a9b5',.10],['foliage',.20,3,'#ad883b',.06],
  ['water',.19,3,'#597b9b',.08],['earth',.13,3,'#93815d',.05]
 ]){
  const c=tiles[name],N=c.width,thumb=document.createElement('canvas'),out=document.createElement('canvas');
  thumb.width=thumb.height=Math.round(N/scale);out.width=out.height=N;
  const layer=thumb.getContext('2d'),ink=out.getContext('2d');
  layer.imageSmoothingQuality='high';layer.drawImage(c,0,0,thumb.width,thumb.height);
  ink.drawImage(c,0,0);ink.globalAlpha=blend;ink.imageSmoothingQuality='high';ink.drawImage(thumb,0,0,N,N);
  ink.globalAlpha=glaze;ink.fillStyle=tone;ink.fillRect(0,0,N,N);ink.globalAlpha=1;
  tiles[name]=out;
 }
 return tiles;
}

// Grey-blue fibre crosshatching leaves the garment dye in the mesh, so
// the same wool swatch follows both the cobalt face and the shadowed folds.
export function brushedWool(document){
 const c=document.createElement('canvas'),N=256,rng=random(193407);
 c.width=c.height=N;const ctx=c.getContext('2d');
 ctx.fillStyle='#777b86';ctx.fillRect(0,0,N,N);
 for(let y=0;y<N;y+=4)for(let x=0;x<N;x+=5){
   const bright=(x/5+y/4)%2===0;
   ctx.fillStyle=bright?'rgba(234,236,231,.19)':'rgba(34,40,58,.33)';
   ctx.fillRect(x+(rng()-.5)*.8,y+(rng()-.5)*.65,bright?4.3:1.55,bright?1.4:3.85);
 }
 return c;
}

// A unique painted ground sheet for this battlefield. Feathered overlapping
// patches break the repeated mirror pattern without an extra texture sample
// per fragment or a new download. Both renderers use the same world scale.
export const groundTexturePeriod=15;
export function groundPaint(document,pigment){
 const out=document.createElement('canvas'),stamp=document.createElement('canvas');
 const N=1024,R=256;
 out.width=out.height=N; stamp.width=stamp.height=R;
 const ctx=out.getContext('2d'),dab=stamp.getContext('2d'),rng=random(75141);
 const colours=['#53714d','#5e7251','#7e7b55','#8e7c56','#426052','#8b8b65'];
 ctx.fillStyle='#787961';ctx.fillRect(0,0,N,N);
 for(let row=0;row<8;row++)for(let col=0;col<8;col++){
  const cx=(col+.20+rng()*.60)*N/8,cy=(row+.2+rng()*.60)*N/8;
  const point=Math.sin(cx*.016+cy*.005)+Math.cos(cy*.013-cx*.010);
  dab.globalCompositeOperation='source-over';dab.clearRect(0,0,R,R);
  const W=pigment.width,offsetX=(.06+rng()*.46)*W,offsetY=(.06+rng()*.46)*W;
  const crop=W*(.33+rng()*.13);
  dab.drawImage(pigment,offsetX,offsetY,crop,crop,0,0,R,R);
  dab.globalCompositeOperation='source-atop';dab.globalAlpha=.16+.18*rng();
  dab.fillStyle=colours[Math.max(0,Math.min(5,Math.floor(3+point*1.6)))];dab.fillRect(0,0,R,R);
  dab.globalAlpha=1;dab.globalCompositeOperation='destination-in';
  const fringe=dab.createRadialGradient(R/2,R/2,36,R/2,R/2,126);
  fringe.addColorStop(0,'#000');fringe.addColorStop(.57,'rgba(0,0,0,.91)');fringe.addColorStop(1,'rgba(0,0,0,0)');
  dab.fillStyle=fringe;dab.fillRect(0,0,R,R);
  ctx.save();ctx.translate(cx,cy);ctx.rotate((rng()-.5)*1.62);
  const w=170+rng()*110,h=155+rng()*78;
  ctx.drawImage(stamp,-w/2,-h/2,w,h);ctx.restore();
 }
 // A dry second coat gives the broad brushwork crisp edges at inspection
 // distance. Uneven patches, rather than uniform screen noise, preserve calm
 // areas for the tactical markers.
 const dry=['#4b5840','#68714a','#9a9562','#b9a875','#777d53'];
 for(let i=0;i<2900;i++){
  const x=rng()*N,y=rng()*N,v=.53+.24*Math.cos(x*.033-y*.008)+.20*Math.sin(y*.025+x*.011);
  if(rng()>v)continue;
  const length=2+rng()*9,width=.55+rng()*1.20;
  const angle=.08+Math.sin(x*.018+y*.012)*.92+(rng()-.5)*.49;
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.globalAlpha=.16+rng()*.24;ctx.fillStyle=dry[Math.floor(rng()*dry.length)];
  ctx.beginPath();ctx.moveTo(-length*.57,width*.09);ctx.lineTo(-length*.13,-width*.79);
  ctx.lineTo(length*.54,-width*.15);ctx.lineTo(length*.18,width*.61);ctx.fill();
  ctx.restore();
 }

 return out;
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
