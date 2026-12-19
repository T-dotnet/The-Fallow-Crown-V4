// Each piece of shell has its own hinge and a matching, uneven fracture.
// The light in the gaps is an actual second ovoid, visible from above too.
import {Forge,group,arc,sin,cos,PI,TAU,smooth,zero,rng,mix,tint,unit,
 METAL,ENAMEL,GLOW} from '../shrine/forge.mjs';

const leaf='ffe695',brass='c67723',fire='ff6510',sun='ffdd67';
const points=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));

function emblem(m,P,index,gem){
 // The three charges remain legible from all four compass points. Their
 // narrow gold bevels sit proud of the shell instead of using face decals.
 const ray=(a,r,z=0)=>P(r*cos(a),r*sin(a),z);
 const rosette=(count,outer,inner,light,dark)=>{
  for(let i=0;i<count;i++){
   const a=i*TAU/count,h=PI/count;
   const tip=ray(a,outer(i),.011),ridge=ray(a,inner*.85,.027);
   m.quad(ray(a-h,inner),tip,ridge,P(0,0,.024),light,GLOW);
   m.quad(ray(a+h,inner),tip,ridge,P(0,0,.024),dark,METAL);
  }
 };
 if(index===0){
  rosette(12,i=>i%3?.133:.156,.098,leaf,brass);
  m.fan(points(20,i=>ray(i*TAU/20,.095,.023)),'f08e22',METAL,P(0,0,.044));
  m.fan(points(16,i=>ray(i*TAU/16,.072,.032)),sun,GLOW,P(0,0,.047));
 }else if(index===1){
  // A crescent encircles a single burning coal.
  const edge=(i,u)=>{
   const t=i/18,a=mix(-2.14,2.14,t);
   return P(-.119*cos(a)+.084*u*sin(PI*t),.129*sin(a),.009+.017*sin(PI*u)*sin(PI*t));
  };
  for(let i=0;i<18;i++)for(const u of [0,.5]){
   const a=edge(i,u),b=edge(i+1,u),c=edge(i+1,u+.5),d=edge(i,u+.5);
   const col=u?'ffcb54':leaf,finish=u?METAL:GLOW;
   if(i!==17)m.tri(a,b,c,col,finish);
   if(i)m.tri(a,c,d,col,finish);
  }
  m.fan([P(.054,.074),P(.095,0),P(.054,-.074),P(.012,0)],sun,GLOW,P(.054,0,.04));
 }else{
  rosette(8,i=>i%2?.124:.18,.059,leaf,'eea837');
  m.fan(points(8,i=>ray(i*PI/4,.047,.032)),gem,ENAMEL,P(0,0,.056));
  m.fan(points(4,i=>ray(i*PI/2,.026,.049)),leaf,GLOW,P(0,0,.061));
 }
}

function gild(m,point,index,colors){
 const P=(x,y,z=0)=>point(x*2.98,.308+y*1.92,.014+z);
 emblem(m,P,index,colors.jewel);
 for(const s of [-1,1]){
  // Split nibs of two long wing feathers sweep around the charge.
  const q=(x,y,d=.013)=>point(x*s,y,d);
  const shaft=[q(.017,-.724),q(.399,-.324),q(.531,.052),q(.483,.455),q(.239,.793)];
  m.tube(shaft,[.003,.011,.012,.009,.001],leaf,METAL,4);
  for(let i=0;i<4;i++){
   const a=-.46+i*.25,x=.356+.145*cos((a-.13)*3.2);
   const base=q(x-.018,a),elbow=q(x+.064,a+.097,.023);
   const tip=q(.619-.02*i,a+.328),edge=q(.612,a+.142);
   m.tri(base,elbow,tip,colors.jewel,ENAMEL);
   m.tri(base,edge,elbow,brass,METAL);
   m.tri(elbow,edge,tip,leaf,METAL);
  }
 }
 // Branching lava fissures. The two widths leave a rim of glowing red
 // glass behind the white-hot central channel, even at a glancing angle.
 const fork=(path,width)=>{
  for(const [scale,d,col] of [[1,.008,'f23b07'],[.43,.012,sun]]){
   const V=(i,s)=>point(path[i][0],path[i][1]+scale*s*width*(1-i/path.length),d);
   for(let i=1;i<path.length;i++)m.quad(V(i-1,-1),V(i-1,1),V(i,1),V(i,-1),col,GLOW);
  }
 };
 fork([[-.749,-.17],[-.521,-.216],[-.473,-.332],[-.238,-.301],[-.056,-.129]],.039);
 fork([[-.473,-.332],[-.487,-.458],[-.27,-.534],[-.26,-.623]],.024);
 fork([[.695,1.06],[.329,.867],[.196,.902],[-.033,.797],[-.297,.863]],.042);
 fork([[.329,.867],[.36,.727],[.205,.642]],.026);
}

export function makeShell(parent,paint,index,colors){
 const egg=group(parent),pieces=[],r=rng(5401+index*73);
 const width=[.371,.344,.389][index],taper=[.148,.205,.10][index];
 const height=[.528,.549,.508][index],cy=.789;
 const point=(a,t,d=0)=>arc(zero,a,width*cos(t)*(1-taper*sin(t))+d,cy+height*sin(t));
 const core=new Forge(),latitudes=[-1.54,-1.1,-.729,-.493,-.211,.07,.33,.63,.89,1.1,1.31,1.48,1.553];
 core.lathe(zero,latitudes.map(t=>{
  const [,y,radius]=point(0,t);return [y,radius*.963];
 }), (j,i)=>j<3?'c52207':j<6?(i%3?'ff5e05':fire):j<9?'ffa416':sun,GLOW,24,0,.7);
 const heart=core.bake(egg,paint);heart.name='Living fire';
 const rows=[-.756,-.60,-.418,-.217,-.054,.165,.353,.54,.769,.962,1.128,1.313,1.493];
 const cracks=points(4,()=>rows.map((t,j)=>j%2?r(.04,.159):r(-.169,-.03)));
 const count=10;
 for(let side=0;side<4;side++){
  const yaw=side*PI/2,sector=group(egg);
  sector.rotation.y=yaw;
  const hinge=group(sector,[0,.407,.272]),m=new Forge();
  const skin=rows.map((t,j)=>points(count+1,i=>{
   const u=i/count,offset=mix(cracks[side][j],cracks[(side+1)%4][j],u);
   const a=(u-.5)*(PI/2-.055)+offset*Math.abs(2*u-1)**2;
   const b=t+(j===0?r(-.129,.075):i&&i<count?r(-.035,.035):0);
   return {a,b,p:point(a,b),n:unit([sin(a)*cos(b),.72*sin(b+.133),cos(a)*cos(b)])};
  }));
  for(let j=1;j<rows.length;j++)for(let i=1;i<=count;i++){
   const quad=[skin[j-1][i-1],skin[j-1][i],skin[j][i],skin[j][i-1]];
   const pigment=j===1?colors.dark:j>10?colors.rim:colors.glaze;
   m.quad(...quad.map(q=>q.p),tint(pigment,r(.84,1.074)),ENAMEL,quad.map(q=>q.n));
  }
  // Broken edges have a warm earthen cross-section. Caps remain open
  // at the upper pole to expose the bright vent at the crown.
  for(const rim of [skin.map(row=>row[0]),skin.map(row=>row[count]),skin[0],skin.at(-1)]){
   for(let i=1;i<rim.length;i++){
    const a=rim[i-1],b=rim[i];
    m.quad(a.p,b.p,point(b.a,b.b,-.026),point(a.a,a.b,-.026),fire,GLOW);
   }
  }
  gild(m,point,index,colors);
  m.bake(hinge,paint,[0,-.407,-.272]).name=colors.id+' shell '+side;
  pieces.push(hinge);
 }
 return (time,heat,split,hit)=>{
  const beat=sin(time*5.4+index*1.71),open=smooth(.02,.68,split);
  egg.rotation.z=(heat*.018*beat+.087*hit)*(1-open);
  egg.rotation.x=(heat*.021*cos(time*4+index)+.094*hit)*(1-open);
  // The fire folds down into the coals as the first pinfeathers appear.
  heart.visible=split<.61;
  const size=1-.98*smooth(.32,.61,split);
  heart.scale.set(size,1-.98*smooth(.219,.53,split),size);
  heart.position.y=.27*(1-heart.scale.y);
  for(let i=0;i<4;i++){
   const piece=pieces[i],turn=smooth(.09+.019*i,.93,split);
   const flare=heat*(.038+.007*beat)*(1-open);
   piece.rotation.x=flare+(i===0?1.47:1.27)*turn;
   piece.rotation.z=turn*(i%2?-.39:.51);
   piece.position.z=.272-.071*turn+flare*.39;
   piece.position.y=.407+.045*sin(PI*turn)-.154*turn;
   piece.scale.setScalar(1-.72*smooth(.15,.79,split));
  }
 };
}
