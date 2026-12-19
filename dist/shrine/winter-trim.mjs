// The north road's craft vocabulary. In the atlas the ridge tiles, lit
// arcades and narrow ribbons of hammered leaf appear even on a gatehouse.
import {Forge,PI,TAU,sin,cos,shift,arc,tint,zero,METAL,WOOD,STONE,GLOW,GLAZE,CLOTH,gold,gilt,brass} from './forge.mjs';
import {slab,crag,star,arch,ray,local,strut,stamp,crown} from './road-craft.mjs';

export const both=[-1,1];
export const chalk=['baa587','bbac8d','c5b398','eee0b3','e2c89d'];
export const dusk=['25273a','2e3145','2f3d54','47475d','3d4149'];
export const rime=['acbdd7','e3ebf2','d0dde5','f0ece4'];
export const marine=['12254c','12466e','16375e','25567a','112e59'];
export const jade=['0a4948','176760','154c50','227262','197772'];
export const russet=['801c17','b43618','aa2a10','9e2518','b43a17','cf4a15'];
export const ochre=['df8d26','c88428','ffa729','9a5922','dea14b'];
export const snow='d9e3ed',amber='ffac28',oxblood='9d1610',blue='102f53';
export const hoop=(m,p,r,w,c=gold,n=22)=>m.ring(p,r-w,r,c,METAL,n,'xy');
export const band=(m,p,w,h,c=gold,n=12)=>m.lathe(p,[[0,w*.949],[h*.29,w],[h*.89,w],[h,w*.96]],
 (j,i)=>j===1?i%3?c:gilt:brass,METAL,n,0,0,null,false);
export const disc=(m,p,r,c,mat=METAL,n=20)=>m.rod(shift(p,0,0,-.038),p,r,r,c,mat,n);
export const cone=(m,p,h,w,c=gilt)=>m.rod(p,shift(p,0,h),w,0,c,METAL,6);

// A saint's window or a door. The light is backed by an actual recess and
// the warm wash fades to amber against the gold or stone voussoirs.
export function aperture(m,r,p,w,h,col=amber,face=chalk){
 const P=local(p),a=w*.5,cap=P(0,h-a);
 const mat=col===amber||col==='ffda65'?GLOW:GLAZE;
 m.quad(P(-a,0),P(a,0),P(a,h-a+.008),P(-a,h-a+.008),col,mat);
 for(let i=0;i<8;i++)m.tri(cap,ray(cap,a,i*PI/8),ray(cap,a,(i+1)*PI/8),col,mat);
 arch(m,r,shift(cap,0,0,.027),a,a+w*.142,0,PI,.056,face,STONE,7);
 for(const s of both){
  m.box(P(s*a*1.14,(h-a)*.5),[w*.145,h-a,.059],r.pick(face));
  strut(m,P(s*a,0,.022),P(s*a,h-a,.022),w*.029,gold,METAL,4);
 }
 m.box(P(0,.021,.022),[w*1.37,.051,.097],gold,METAL);
 m.ring(shift(cap,0,0,.031),a*.939,a,gold,METAL,12,'xy',0,PI);
 if(mat===GLOW){
  strut(m,P(0,.035,.01),P(0,h-.016,.01),w*.046,brass,METAL,4);
  m.box(P(0,h-a,.017),[w,.024,.021],gold,METAL);
 }
}
export function ridge(m,r,p,w,d,h,tiles=russet,cap=true){
 const P=local(p),n=Math.ceil(w/.178),q=Math.ceil(d/.42);
 for(const s of both){
  const pt=(x,y,j=0)=>P(x,y*h+j*.006,s*((1-y)*d*.5+j*.013));
  for(let i=0;i<n;i++){
   const x=(i/n-.5)*w,x2=((i+1)/n-.5)*w-.006;
   const snowline=cap?r(.048,.643):2;
   for(let j=0;j<q;j++){
    const a=j/q,b=(j+1)/q;
    m.quad(pt(x,a,j),pt(x2,a,j),pt(x2,b,j),pt(x,b,j),r.pick(tiles),GLAZE);
    if(j)m.quad(pt(x,a,j-1),pt(x2,a,j-1),pt(x2,a,j),pt(x,a,j),r.pick(tiles),GLAZE);
    if(b>snowline){
     const u=Math.max(a,snowline),v=Math.max(a,snowline*.79);
     m.quad(pt(x,u,j+2),pt(x2,v,j+2),pt(x2,b,j+2),pt(x,b,j+2),r.pick(rime));
    }
   }
   if(i%2===0)strut(m,pt(x,0),pt(x,1,q),.012,i%6?brass:gold,METAL,4);
  }
  strut(m,pt(-w*.5,0),pt(w*.5,0),.044,gold,METAL);
  for(const a of both)strut(m,pt(a*w*.5,0),pt(a*w*.5,1),.038,gilt,METAL);
 }
 strut(m,P(-w*.521,h+.025),P(w*.521,h+.025),.067,cap?snow:gold,cap?STONE:METAL,7);
}
export function cupola(m,r,p,w,tiles=marine,spike=true){
 const profile=[[0,1.048],[.068,1.099],[.144,1.076],[.391,.967],[.689,.833],[.886,.586],[1.046,.381],[1.144,.087]];
 const rows=m.lathe(p,profile.map(([h,a])=>[h*w,a*w]),(j,i)=>j===0||j===2?gold:r.pick(tiles),GLAZE,16,0,.41);
 for(let i=0;i<16;i+=2){
  m.tube(rows.map(row=>row[i]),w*.032,gold,METAL,4);
  const mid=arc(p,(i+1)*PI/8,w*1.046,w*.162);
  m.tri(mid,rows[2][i],rows[2][(i+2)%16],gilt,METAL);
 }
 if(!spike)return;
 band(m,shift(p,0,w*1.077),w*.193,w*.125);
 const cap=shift(p,0,w*1.184);
 cone(m,cap,w*.603,w*.064);
 star(m,shift(cap,0,w*.247,.015),w*.209,gilt,8);
}
export function plaque(m,p,w,c=blue,icon='crown'){
 disc(m,p,w,c,GLAZE);
 hoop(m,shift(p,0,0,.01),w,.093*w,gilt);
 hoop(m,shift(p,0,0,.014),w*.755,.031*w);
 if(icon==='crown')crown(m,shift(p,0,-.27*w,.021),w);
 else star(m,shift(p,0,0,.021),.626*w,gilt,icon);
}
export function wheat(m,p,h,col=gilt){
 const P=(x,y)=>shift(p,h*x,h*y,.007);
 strut(m,P(0,0),P(0,.887),h*.021,col,METAL,4);
 for(const s of both)for(let i=0;i<4;i++){
  const y=.17+i*.15,w=s*(.247-.02*i);
  m.quad(P(0,y),P(w*.55,y+.029),P(w,y+.207),P(w*.204,y+.124),col,METAL);
 }
 m.quad(P(0,.741),P(.062,.858),P(0,1),P(-.062,.858),col,METAL);
}
export function sack(m,r,p,w=.204,yaw=0){
 const P=(x,y,z=0)=>shift(p,w*(x*cos(yaw)+z*sin(yaw)),y*w,w*(z*cos(yaw)-x*sin(yaw)));
 const cloth=r.pick(['c39758','bd955d','997040','dda96a','d5a467']);
 m.lathe(p,[[0,.724],[.19,1],[1.01,1.08],[1.6,.849],[1.78,.326],[2.064,.573]].map(([h,d])=>[h*w,d*w]),
  (j,i)=>j===4?'785236':tint(cloth,i%2?.889:1),CLOTH,9,yaw,.24);
 m.rod(P(0,1.704),P(0,1.835),w*.52,w*.506,'8b321d',CLOTH,8);
 m.rod(P(0,2.053),P(0,2.089),w*.496,w*.43,'ffc477',GLAZE,8);
 stamp(m,P(0,.594,1.099),yaw,w*1.21,b=>crown(b,zero,1,'b62613',CLOTH));
 strut(m,P(-.58,.382,.891),P(-.58,1.321,.866),.019*w,'79472e',WOOD,3);
}
// A suspended charge or a lookout's signal. Tongues of fire are tapered
// and offset in depth so a reverse shot keeps a three-dimensional flame.
export function brazier(m,r,p,k=1,hot=true){
 stamp(m,p,0,k,b=>{
  b.lathe(zero,[[0,.21],[.058,.214],[.122,.132],[.354,.117],[.399,.171],[.462,.298],[.555,.336]],
   (j,i)=>j%2?gold:i%2?blue:'305469',METAL,10);
  b.ring([0,.561,0],.251,.344,gold,METAL,12);
  for(let i=0;i<9;i++){
   const a=TAU*i/9;
   b.rod(arc(zero,a,.281,.475),arc(zero,a,.372,.696),.046,0,gilt,METAL,4);
  }
  if(hot)for(let j=0;j<7;j++){
   const a=j*TAU/7,q=arc(zero,a,j?.169:0,.536);
   const length=j?r(.199,.52):.619;
   b.lathe(q,[[0,.083],[length*.256,.124],[length*.688,.056],[length,.006]],
    i=>(j?['ffbe34','ff7a0a','dd3b10']:['fff89d','ffe341','fc8712'])[i],GLOW,5,a,0,(p,t)=>shift(p,.16*p[1]+.049*sin(t+p[1]*9),0,.06*p[1]));
  }
 });
}
export function quay(ctx,p,w,d,c=chalk){
 const {base:m,k,r}=ctx,first=m.tags.length;
 crag(m,r,shift(p,0,-.18),w*1.44,d*1.42,p[1]+.46,r.pick(k.edges));
 for(let j=2;j>=0;j--)slab(m,r,shift(p,0,-.149*j),w+.127*j,d+.112*j,.178,r.pick(j?c:k.tops),0,.075);
 ctx.section(first,p,w*.63,d*.63);
}
export function mount(ctx,parent,name,p,draw,yaw=0,scale=1){
 const g=new Forge();draw(g);
 const obj=g.bake(parent,ctx.art.paint,p);
 obj.name=name;obj.rotation.y=yaw;obj.scale.setScalar(scale);return obj;
}
