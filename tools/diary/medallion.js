// Shared by the original bestiary and V4. Draw each mark at the target
// density, keeping the 768-unit composition of the original miniatures.
window.medallion=function(art,T,{rng,TAU},size){
 const W=768;
 // The blue-and-gold ground and punched circles surround the miniatures,
 // with a different enamel and number of rays for each region of the book.
 const bg=document.createElement('canvas');bg.width=bg.height=size;
 const g=bg.getContext('2d',{alpha:false});
 g.scale(size/W,size/W);
 const pigments=['16494c','6d4525','294d72','355369','773122','145452','29597a','87531d','672c40','244867','79352d','195247','512f49','885822','464575','2f3e5b'];
 function paint(i){
  const r=rng(621+i),N=32+2*i;
  const gradient=g.createRadialGradient(W/2,W/2,80,W/2,W/2,W*.69);
  gradient.addColorStop(0,'#'+pigments[i]);gradient.addColorStop(.8,'#0e1920');gradient.addColorStop(1,'#060d12');
  g.fillStyle=gradient;g.fillRect(0,0,W,W);
  const line=(x,y,j,k,c,w)=>{g.beginPath();g.moveTo(x,y);g.lineTo(j,k);g.lineWidth=w;g.strokeStyle=c;g.stroke()};
  function diamond(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.moveTo(x-w,y);g.lineTo(x,y-h);g.lineTo(x+w,y);g.lineTo(x,y+h);g.closePath();g.fill()}
  g.save();g.translate(W*.5,W*.51);
  for(const rad of [302,307,329,333,386,393]){
   g.strokeStyle=rad===329?'#e7c77f':'#bd893b9f';g.lineWidth=rad===329?2.2:1.55;g.beginPath();g.arc(0,0,rad,0,TAU);g.stroke();
  }
  for(let n=0;n<N*2;n++){
   line(0,126,0,299,'#e1ba761c',n%2?1:3.4);
   diamond(0,318,n%2?2:4.7,n%2?3:8,n%2?'#be9850':'#f3d288');
   if(!(n%4))diamond(0,357,2.4,15,'#af834d');
   g.rotate(TAU/(N*2));
  }
  g.restore();
  for(let j=0;j<3900;j++){g.fillStyle=r()>.5?'#eed39b26':'#18120b0f';g.fillRect(r()*W,r()*W,r()*3.2,r()*3)}
  for(let j=0;j<41;j++){const x=r()*W,y=r()*W,a=r()*5;diamond(x,y,a*.42,a,'#eac56c9c');diamond(x,y,a*.98,a*.24,'#fee7b57f')}
 }
 const tex=new T.CanvasTexture(bg);tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
 const back=new T.Mesh(new T.PlaneGeometry(1.002,1.002),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
 art.hidden.add(back);
 return {back,paint(i){paint(i);tex.needsUpdate=true}};
}
