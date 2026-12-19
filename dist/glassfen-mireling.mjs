import {add,clamp,color,cross,lerp,scale,sub,unit} from './glassfen-world.mjs';

const pal=Object.fromEntries(Object.entries({
 peat:'302b26',cowl:'434c36',olive:'566646',shadow:'30382d',leather:'594439',
 tan:'8a7256',linen:'a1986d',brass:'9b7649',edge:'b59c64',
 wrap:'77755c',skin:'7a7661',reed:'988b58',wood:'725345',ink:'282b27'
}).map(([k,v])=>[k,color(v)]));

export function mirelingPose({time=0,phase=1,path=false,hit=false,spit=false,dead=false,inspect=false}={}){
 const pulse=Math.sin(time*1.7);
 const stride=path?Math.sin(phase*Math.PI*4.8):0;
 const windup=spit?Math.sin(Math.PI*clamp(phase*1.55)):0;
 return {
  stride,
  bob:dead?0:.008*pulse+(path?.027*Math.abs(stride):0),
  reach:.075*windup,
  lean:(inspect?.013:.040)+(hit?.11*Math.sin(Math.PI*phase):0)-windup*.07,
  fall:dead?clamp((phase-.15)*1.6)*1.31:0
 };
}

export function paintMireling(mesh,origin,yaw,options={}){
 const pose=mirelingPose(options),co=Math.cos(yaw),si=Math.sin(yaw);
 const fc=Math.cos(pose.fall),fs=Math.sin(pose.fall);
 const P=(x,y,z)=>{
  const X=x*fc+y*fs,Y=Math.max(.018,y*fc-x*fs),Z=z+y*pose.lean;
  return add(origin,[X*co+Z*si,Y,-X*si+Z*co]);
 };
 const v=p=>P(...p);
 const tube=(points,sizes,ink,mat=9,sides=8)=>{
  const rings=points.map((p,i)=>{
    const main=unit(sub(points[Math.min(points.length-1,i+1)],points[Math.max(0,i-1)]));
    const u=unit(cross(main,Math.abs(main[1])>.86?[1,0,0]:[0,1,0])),w=cross(main,u);
    return Array.from({length:sides},(_,j)=>{
     const a=j/sides*Math.PI*2,n=add(scale(u,Math.cos(a)),scale(w,Math.sin(a)));
     return {p:v(add(p,scale(n,sizes[i]*(1+.045*Math.sin(j*2.7+i*.36))))),
      n:unit(sub(v(add(p,scale(n,.05))),v(p)))};
    });
  });
  const tri=(a,b,c,tone)=>mesh.tri(a.p,b.p,c.p,tone,mat,1,[a.n,b.n,c.n]);
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<sides;j++){
   const k=(j+1)%sides,a=rings[i][k],b=rings[i][j],c=rings[i+1][j],d=rings[i+1][k];
   const tone=lerp(ink,pal.tan,(.13+.10*Math.sin(j*2.17+i*.4))*(mat===7?.65:.32));
   tri(a,b,c,tone);tri(a,c,d,tone);
  }
 };
 const cord=(a,b,r,t,ink,mat=7)=>mesh.beam(v(a),v(b),r,t,ink,mat,6);
 const tiny=(p,s,c,mat=8)=>mesh.smoothBlob(v(p),s,c,mat,s[0]*440,7);
 const ripple=(u,amp)=>Math.sin(u*19+.23)*amp+Math.sin(u*31-.3)*amp*.25;
 const garment=(rows,detail=28)=>{
  const twist=pose.stride*.045;
  const sample=(u,t)=>{
   const y=t*(rows.length-1),i=Math.min(Math.floor(y),rows.length-2),q=lerp(rows[i],rows[i+1],y-i);
   const [Y,r,dep,offset,wave]=q,a=u*Math.PI*2;
   return [Math.sin(a)*r+twist*t*t, Y+pose.bob*(1-t*.26)+(.004+.024*t*t)*Math.sin(a*7+.32),
     Math.cos(a)*dep+offset+ripple(u,wave)*Math.cos(a)+twist*t*.33];
  };
  const n=(u,t)=>{
   const w0=v(sample(u-.007,t)),w1=v(sample(u+.007,t)),
    h0=v(sample(u,clamp(t-.009))),h1=v(sample(u,clamp(t+.009)));
   return unit(cross(sub(w1,w0),sub(h0,h1)));
  };
  const colour=(u,t)=>lerp(pal.shadow,pal.olive,.56+.22*Math.cos(u*23-.4)-.19*t);
  for(let j=0;j<detail;j++)for(let i=0;i<12;i++){
   const x=j/detail,y=(j+1)/detail,t=i/12,w=(i+1)/12;
   const a=v(sample(x,t)),b=v(sample(y,t)),c=v(sample(y,w)),d=v(sample(x,w));
   const colours=[colour(x,t),colour(y,t),colour(y,w),colour(x,w)];
   mesh.tri(a,b,c,pal.olive,7,1,[n(x,t),n(y,t),n(y,w)],colours.slice(0,3));
   mesh.tri(a,c,d,pal.olive,7,1,[n(x,t),n(y,w),n(x,w)],[colours[0],colours[2],colours[3]]);
   if(i===11&&j%3!==1)mesh.beam(d,c,.0014,.0011,pal.linen,7,3);
  }
 };
 // Long legs and narrow wraps, with a pronounced forward shoulder instead
 // of the old stiff blocky body. The pose follows the battle path and hit.
 for(const side of [-1,1]){
  const d=pose.stride*side,z=d*.111,x=side*.073;
  tube([[x,.397,-.015],[x*1.15,.205,z*.37],[x*1.20,.074,-z]], [.045,.031,.023],pal.leather,9,10);
  tube([[x*1.20,.074,-z-.014],[x*1.20,.044,-z+.047],[x*1.21,.039,-z+.102]],[.031,.034,.022],pal.peat,9,9);
  for(let i=0;i<4;i++){
   const h=.112+i*.017,jog=lerp([0,0,-z],[0,0,z*.37],i/8)[2];
   cord([x*1.2-.030,h,jog+.018],[x*1.2+.031,h-.012,jog+.025],.006,.005,pal.wrap,7);
  }
 }
 garment([[.671,.070,.050,.024,.004],[.600,.111,.065,.016,.006],
   [.500,.093,.070,.004,.008],[.408,.083,.073,.002,.012],[.269,.107,.079,-.014,.016],
   [.199,.124,.084,-.025,.014]]);
 // Asymmetric waxed shoulder half-cape on one side, with a weighted hem.
 const mantle=(u,t)=>{
  const a=-2.13+u*2.88,r=.066+.114*t+(Math.sin(u*25)*.008*t);
  return [Math.sin(a)*r-.022*t,.684-.147*t+.017*Math.sin(u*5)*t+pose.bob,
   Math.cos(a)*r*.72+.035-.034*t+.017*Math.sin(u*22)*t];
 };
 for(let i=0;i<23;i++)for(let j=0;j<7;j++){
  const u=i/23,w=(i+1)/23,t=j/7,y=(j+1)/7;
  const p=mantle(u,t),q=mantle(w,t),r=mantle(w,y),s=mantle(u,y);
  mesh.quad(v(p),v(q),v(r),v(s),lerp(pal.cowl,pal.shadow,.31+.29*y+.13*Math.cos(u*24)),7);
  if(j===6&&i%2===0)cord(s,r,.0018,.0016,pal.linen,7);
 }
 for(const side of [-1,1]){
  const kick=side*pose.stride*.073-.046*pose.reach;
  const shoulder=[side*.104,.623+pose.bob,.014];
  const elbow=[side*.142,.463+pose.bob,side*.014-.034+kick];
  const wrist=[side*.129,.335+pose.bob,.072+kick+pose.reach];
  const knuckle=add(wrist,[side*.004,-.043,.010]);
  tube([shoulder,lerp(shoulder,elbow,.55),elbow],[.042,.035,.026],pal.cowl,7,10);
  tube([elbow,lerp(elbow,wrist,.66),wrist],[.027,.023,.020],pal.leather,9,8);
  tube([wrist,knuckle,add(knuckle,[-side*.002,-.010,.007])],[.019,.017,.007],pal.skin,9,8);
  for(let j=0;j<3;j++){
   const x=side*.008*(j-1),a=add(knuckle,[x,.004,.007]),b=add(knuckle,[x*.88,-.020,-.006]);
   tube([a,b],[.005,.0029],pal.skin,9,5);
  }
  for(let i=0;i<3;i++){
   const cm=lerp(elbow,wrist,.49+i*.13);
   cord([cm[0]-.022,cm[1],cm[2]+.009],[cm[0]+.021,cm[1]-.008,cm[2]+.012],.005,.004,pal.wrap,7);
  }
 }
 // Leather crossing harness, a single brass clasp and a small reed bundle.
 cord([-.086,.632+pose.bob,.114],[.072,.384+pose.bob,.100],.015,.009,pal.leather,9);
 cord([-.082,.629+pose.bob,.127],[.074,.391+pose.bob,.109],.0025,.0019,pal.tan,9);
 cord([-.101,.409,.100],[.096,.399,.108],.019,.019,pal.leather,9);
 tiny([.011,.410,.128],[.023,.050,.012],pal.brass,8);
 tiny([-.062,.562,.126],[.019,.039,.012],pal.edge,8);
 for(let i=0;i<5;i++){
  const x=.114+i*.011;
  cord([x,.330+i*.005,-.058],[x+.024,.652+i*.047,-.082-i*.004],.006,.0015,pal.reed,6);
 }
 const hy=.777+pose.bob,hz=.047+pose.reach;
 tube([[0,.630,.004],[0,.705+pose.bob,.021],[0,hy-.047,hz]],[.044,.039,.038],pal.peat,9,12);
 tube([[0,hy-.060,hz-.028],[0,hy+.014,hz-.031],[0,hy+.075,hz-.041],[0,hy+.111,hz-.055]],
  [.068,.077,.064,.029],pal.peat,7,18);
 // This continuous sculpt uses the painted grain as its actual material.
 // It is not a billboard: the nose/chin relief cast their own lighting,
 // the side wrap is exposed in profile, and the face moves with the pose.
 const mask=[
  [.108,.045,.009],[.092,.062,.015],[.064,.070,.033],[.029,.073,.054],
  [0,.064,.064],[-.031,.054,.047],[-.059,.045,.038],[-.080,.032,.026]
 ];
 const V=(i,j)=>{
  const [y,w,nose]=mask[i],s=j/14*2-1;
  const x=s*w*(1+.035*Math.sin(i*2.1+s));
  const z=hz+.034+nose*(.51+.49*(1-Math.abs(s)**.80))-(.011+.004*Math.cos(i))*s*s;
  const a=clamp((1-Math.abs(s))/.19),uv=[clamp(.5+x/.172),clamp(.5-(y-.014)/.212),options.painted?a:0];
  const viewNormal=unit(sub(P(s*.065,.80,.125),P(0,.777,0)));
  return {p:P(x,hy+y,z),uv,n:viewNormal};
 };
 for(let i=0;i<mask.length-1;i++)for(let j=0;j<14;j++){
  const a=V(i,j),b=V(i,j+1),c=V(i+1,j+1),d=V(i+1,j);
  const tri=(x,y,z)=>mesh.tri(x.p,y.p,z.p,pal.wood,12,1,[x.n,y.n,z.n],[x.uv,y.uv,z.uv]);
  tri(a,c,b);tri(a,d,c);
 }
 for(const s of [-1,1]){
  cord([s*.066,hy+.066,hz-.011],[s*.066,hy+.019,hz+.035],.005,.004,pal.leather,9);
  cord([s*.057,hy-.039,hz+.031],[s*.047,hy-.070,hz-.004],.004,.003,pal.tan,9);
 }
}
