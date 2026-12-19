// Shared by the river and winter companies. Each piece is formed in the
// existing joint's frame, so trim, straps and their armour take one draw.
import {PI,sin,cos,zero,shift,lerp,sub,cross,unit,METAL,CLOTH} from './forge.mjs';
import {STEEL,BROCADE,ENAMEL,LEATHER} from './materials.mjs';

const iron='242732',oxblood='561620',gold='d79948',leaf='f8ca75',bronze='735038',
 copper='a96932',jade='255248',ink='0e1e21',hide='48251e';

// Loft open sections with shared normals up to each cut edge. Adjacent
// sections may have different materials, e.g. a turned hem on a steel toe.
export function loft(m,rows,dye,finish){
 const last=rows.length-1,end=rows[0].length-1;
 const normals=rows.map((row,i)=>row.map((v,j)=>unit(cross(
  sub(row[Math.min(end,j+1)],row[Math.max(0,j-1)]),
  sub(rows[Math.min(last,i+1)][j],rows[Math.max(0,i-1)][j])))));
 for(let i=0;i<last;i++)for(let j=0;j<end;j++){
  const a=rows[i],b=rows[i+1],u=normals[i],v=normals[i+1];
  m.quad(a[j],a[j+1],b[j+1],b[j],typeof dye==='function'?dye(i,j):dye,finish,
   [u[j],u[j+1],v[j+1],v[j]]);
 }
}

// Follow a shoemaker's last. The sole bears on the heel and ball, and
// the toe box curves inward to follow the taper of the smaller toes.
export function boot(m,s,light=false){
 const stations=[
  // z, half width, clearance, rise above welt, shift toward the big toe
  [-.074,.008,.004,.033,0],[-.066,.032,0,.061,0],[-.045,.047,0,.079,0],
  [-.015,.051,0,.087,0],[.004,.049,.003,.077,0],[.031,.047,.009,.066,0],
  [.054,.053,.007,.061,0],[.079,.059,0,.053,.001],[.104,.061,0,.043,.003],
  [.125,.056,.002,.036,.007],[.145,.044,.006,.029,.012],
  [.159,.026,.012,.021,.015],[.165,.007,.015,.012,.016]
 ];
 const last=stations.length-1;
 const point=(i,t,h=0,flare=0)=>{
  const [z,width,arch,rise,offset]=stations[i],u=sin(t*PI/2),v=Math.max(0,cos(t*PI/2));
  const lift=(light?.014:0)*Math.max(0,(i-8)/4)**2;
  const y=(light?-.073:-.074)+arch+lift;
  return [(width+flare)*u-s*offset*(1-.23*v),y+h+rise*v**.78,z];
 };
 const edge=(side,up,r)=>stations.map((_,i)=>point(i,side,up,r));
 const welt=(h,r)=>[...edge(-1,h,r),...edge(1,h,r).reverse()];
 const tread=welt(0,-.002),lip=welt(.011,.001),seam=welt(.015,.0015),top=welt(.021,0);
 m.join(tread,lip,'181824',LEATHER);
 m.join(lip,seam,light?'936039':bronze,LEATHER);
 m.join(seam,top,hide,LEATHER);
 for(let i=0;i<last;i++){
  const k=tread.length-1-i;
  m.quad(tread[i],tread[i+1],tread[k-1],tread[k],i===4?'492720':'24191b',LEATHER);
 }
 const arch=(i,h,r=0)=>Array.from({length:9},(_,j)=>point(i,j*.25-1,h,r));
 const upper=stations.map((_,i)=>arch(i,.021));
 loft(m,upper,i=>i<3?'38201b':i===4?'623427':hide,LEATHER);
 for(const i of [0,last])m.fan(upper[i],hide,LEATHER);
 // Scalloped instep strap, armour over the toes and an outside buckle.
 const strap=(i,u,h,r)=>arch(i,h,r).map((v,j)=>lerp(v,point(i+1,j*.25-1,h,r),u));
 const wrap=[arch(4,.023,.002),strap(4,.34,.026,.004),strap(5,.14,.026,.004),strap(5,.43,.023,.002)];
 loft(m,wrap,i=>i===1?light?'751812':oxblood:bronze,LEATHER);
 const clasp=(x,y,z)=>[s*x,y,z];
 m.fan([clasp(.044,.014,.014),clasp(.049,-.006,.032),clasp(.05,-.024,.015),clasp(.051,-.006,.001)],
  gold,METAL,clasp(.059,-.006,.015));
 const plates=light?[8]:[6,8];
 for(const i of plates){
  const end=i===8?last:9;
  const skin=[arch(i,.024,.001),strap(i,.24,.03,.004),strap(i,.46,.03,.004)];
  for(let j=i+1;j<=end;j++)skin.push(arch(j,.026,.003).map(p=>j===last?shift(p,0,0,.002):p));
  loft(m,skin,j=>j===0?bronze:j===1?gold:light?ink:iron,light?ENAMEL:STEEL);
  if(i===8){
   m.fan(skin.at(-1),light?ink:iron,STEEL);
   const crest=(u,k,d)=>shift(skin[k][4+u],0,d);
   m.fan([crest(0,1,.001),crest(1,3,.001),crest(0,5,.001),crest(-1,3,.001)],
    light?gold:copper,METAL,crest(0,3,.006));
  }
 }
}

// The outer lames follow the deltoid, tapering to the back of the arm.
// Inside the joint a high cutaway leaves the collar and armpit free.
export function shoulder(m,s,light=false){
 const scale=light?.84:1;
 const base=light?jade:iron;
 const sleeve=(p,t,i,j)=>shift(p,-s*.006*(1-j/8),.006*sin(t),-.003*cos(3*t));
 const band=light?'fbebbe':bronze;
 const sleeveDyes=light?[ink,'345947',band,'a72310',band,jade,'346559',ink]:
  ['11151e','303039',band,oxblood,band,'303039','11151e','11151e'];
 m.lathe(zero,[[-.229,.043,.045],[-.201,.054,.058],[-.194,.062,.065],[-.188,.066,.07],
  [-.17,.068,.073],[-.164,.066,.07],[-.122,.066,.068],[-.064,.065,.068],[.017,.045,.049]],
  j=>sleeveDyes[j],light?BROCADE:CLOTH,12,0,.77,sleeve,false);
 for(let j=0;j<2;j++){
  const r=.091+j*.007,y=-.129+j*.048+(light&&s<0?.019:0);
  const cut=(p,t)=>{
   const u=s*sin(t);
   return [p[0]*scale+s*(.009+.006*j),p[1]-.028*u+.016*cos(t)**2+.007*cos(3*t),
    p[2]*(light?.86:1)-.005*u];
  };
  const dyes=[bronze,j?gold:copper,light?ink:bronze,j?base:light?'204138':'343138'];
  const rings=m.lathe([0,y,0],[[0,r-.003,r+.012],[.005,r+.003,r+.015],[.012,r+.003,r+.015],
    [.024,r,r+.012],[.068,r-.009,r-.001]],
   i=>dyes[i],STEEL,16,0,.63,cut,false);
  for(const k of [-3,-1,1,3]){
   const i=(16+4*s+k)%16,p=rings[2][i];
   m.rod(p,shift(p,.004*sin(i*PI/8),.001,.004*cos(i*PI/8)),.005,.0038,gold,METAL,5);
  }
 }
 // The ridge descends from the collarbone to a rolled outer lip.
 const cap=(p,t,i,j)=>{
  const u=s*sin(t),w=1-j/10;
  return [(p[0]+s*(.024-.029*(1-w)))*scale,
   p[1]-.033*w*u+.012*w*cos(2*t)+.004*cos(3*t)*w,
   p[2]*scale-.008*w*u];
 };
 const top=light?'34594d':'403238';
 const colours=[bronze,gold,light?ink:bronze,base,base,base,top,top,top];
 const shell=m.lathe(zero,[[-.045,.102,.103],[-.039,.111,.116],[-.032,.112,.117],
  [-.024,.108,.113],[.003,.106,.107],[.029,.097,.096],[.051,.079,.079],
  [.067,.055,.061],[.075,.032,.037],[.078,.009,.009]],
  j=>colours[j],light?ENAMEL:STEEL,20,0,.84,cap,false);
 m.fan(shell.at(-1),base,STEEL);
 // Chase each raised flute down the actual curved shell, including the
 // front where the viewer sees the rim of the guard behind a drawn bow.
 for(let k=-4;k<=4;k+=2){
  const i=(20+5*s+k)%20;
  const point=(j,x,h)=>{
   const d=i*PI/10;
   return shift(lerp(shell[j][i],shell[j][(i+(x<0?19:1))%20],Math.abs(x)),
    h*sin(d),h*(j-3)*.35,h*cos(d));
  };
  for(let j=3;j<8;j++)for(const side of [-1,1]){
   const w=.61;
   const wing=q=>point(q,side*w*(q===3||q===8?.04:1),.001);
   const rib=q=>point(q,0,q===3||q===8?.002:.007);
   m.quad(wing(j),rib(j),rib(j+1),wing(j+1),
    side>0?gold:bronze,METAL);
  }
 }
 const q=(x,y,z)=>[s*x*scale,y,z*scale];
 const center=q(.039,.001,.105);
 const frame=[[.009,0,.104],[.038,.038,.09],[.069,-.013,.095],[.04,-.036,.106]].map(p=>q(...p));
 const inset=frame.map(p=>shift(lerp(p,center,.32),0,0,.007));
 m.join(frame,inset,leaf,METAL);
 m.fan(inset,light?'e43c16':'ae2017',ENAMEL,shift(center,0,0,.014));
}
