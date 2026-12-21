// The royal bridge, built of limestone under a slate and brass deck.
// Local +Z faces the viewer on an elevation, +Y faces the sky.
import {PI,TAU,sin,cos,shift,arc,lerp,zero,blend,tint,METAL,STONE,CLOTH,GLAZE,MOSAIC,gold,gilt,brass} from './forge.mjs';
import {slab,dressFace,arch,ray,local,strut,stamp} from './road-craft.mjs';

export const both=[-1,1];
export const chalk=['b2b1ad','cebdac','b4b1b8','e9d8bd','cfc8ba','decfbe'];
export const nocturne=['122039','23314e','112443','173363','121831'];
export const kohl='101b2c',cream='eadac3',cobalt='163573',garnet='a61414';
const walk=['515f77','696d73','606675','686d78','7d8086','5f636f','616977'];
const flank=['465067','595a6a','636b7b','3c4259','555973','525e74','363939'];
export function crossKey(m,p,w,c=gilt,plane='xy',mat=METAL){
 const P=(u,v)=>plane==='xy'?shift(p,u*w,v*w):shift(p,u*w,0,v*w);
 for(let j=0;j<4;j++){
  const t=j*PI*.5;
  const f=(u,v)=>P(u*cos(t)-v*sin(t),u*sin(t)+v*cos(t));
  m.quad(f(-.069,.072),f(.069,.072),f(.092,.797),f(-.092,.797),c,mat);
  m.quad(f(-.096,.616),f(.096,.616),f(.218,.862),f(-.218,.862),c,mat);
  m.quad(f(0,.712),f(.124,.82),f(0,1.05),f(-.124,.82),c,mat);
  m.quad(f(.116,.134),f(.241,.166),f(.57,.597),f(.164,.232),c,mat);
 }
 m.ring(p,.054*w,.225*w,c,mat,12,plane);
}
// An inset of Queen Vesna. Reuse the game's tessellated mosaic as the
// upper half of the icon. Pleated lapis robes and the key are in relief.
export function icon(m,p,w){
 stamp(m,p,0,w,t=>{
  const rim=(k,z)=>[[-k*.5,.284,z],...Array.from({length:21},(_,j)=>[-.5*k*cos(j*PI/20),.883+.51*k*sin(j*PI/20),z]),[k*.5,.284,z]];
  const outline=rim(1,.041),center=[0,.845,.041];
  const uv=([x,y])=>[.5+x*.949,(y-.322)*.928];
  for(let i=0;i<outline.length;i++){
   const a=outline[i],b=outline[(i+1)%outline.length];
   t.tri(center,a,b,cream,MOSAIC,null,[uv(center),uv(a),uv(b)]);
  }
  t.join(rim(1.13,.026),rim(1,.049),gold,METAL);
  t.join(rim(1.159,.006),rim(1.124,.031),brass,METAL);
  t.box([0,.146,.018],[1.084,.294,.035],gold,METAL);
  for(const s of both){
   const f=(x,y,d=.053)=>[x*s,y,d];
   t.quad(f(.068,.437),f(.321,.457),f(.457,.002),f(0,.002),s<0?cobalt:garnet,CLOTH);
   t.quad(f(.178,.418,.061),f(.357,.382,.061),f(.456,0,.061),f(.35,0,.061),nocturne[1],CLOTH);
   t.tube([f(.344,.449,.065),f(.137,.242,.067),f(.147,.013,.067)],.014,gilt,METAL,4);
   for(let j=0;j<7;j++){
    const q=f(.156+.183*j/7,.239+.189*j/7,.071);
    t.rod(q,shift(q,.022*s,.032),.012,.003,gilt,METAL,4);
   }
  }
  for(let j=1;j<outline.length-1;j++){
   const v=shift(outline[j],.047*outline[j][0],.053*(outline[j][1]-.872),.031);
   t.oval(v,[.019,.018,.009],j%3===0?cobalt:gilt,METAL,5,3);
  }
  crossKey(t,[0,.237,.073],.101,gilt);
  t.box([0,-.013,.018],[1.226,.074,.127],gold,METAL);
 });
}
export function pedestal(m,r,p,w,h,top=cream){
 const f=(y,c,d)=>m.box(shift(p,0,h*y),[w*d,w*c,w*d],r.pick(chalk));
 f(.051,.312,1.188);
 m.box(shift(p,0,.5*h),[w,h,w],r.pick(chalk));
 f(.941,.246,1.264);f(.886,.126,1.116);
 m.box(shift(p,0,h+.016),[w*1.127,.053,w*1.127],top);
 if(h>.584){
  for(const s of both){
   const q=shift(p,0,h*.506,w*.51*s);
   m.box(q,[w*.514,h*.654,.017],r.pick(flank));
   crossKey(m,shift(q,0,0,.011*s),w*.288);
  }
 }
}
// The balusters have individually turned spindles. Facing is local +Z.
export function arcade(m,r,p,width,height=.546,n=Math.round(width/.274)){
 const q=(x,y,z=0)=>shift(p,x,y*height,z),h=height;
 m.box(q(0,.071),[width,h*.147,.161],r.pick(chalk));
 m.box(q(0,.897),[width+.02,h*.132,.156],r.pick(chalk));
 m.box(q(0,.966),[width+.027,h*.063,.209],cream);
 m.box(q(0,.817),[width,h*.036,.163],gold,METAL);
 for(let j=0;j<n;j++){
  const x=width*((j+.5)/n-.5),w=.062*h/.546;
  m.lathe(q(x,0),[[.125,1.03],[.245,1.149],[.338,.816],[.497,.569],[.701,1.09],[.836,.986]].map(([y,k])=>[h*y,w*k]),
   j=>j===1?'9d8c77':r.pick(chalk),STONE,6,0,.42,null,false);
 }
}
export function stepFlight(m,r,p,w,d,h,n=5,yaw=0,rails=both){
 stamp(m,p,yaw,1,t=>{
  for(let i=0;i<n;i++){
   const y=(i+1)*h/n,z=-(i+.515)*d/n;
   t.box([0,y*.5-.006,z],[w,y+.012,d/n*1.04],r.pick(chalk));
   t.box([0,y-.039,z+d/n*.5],[w,.016,.027],i%2?gold:brass,METAL);
  }
  for(const s of rails){
   const F=(y,z)=>[s*(w*.5-.028),y,z];
   strut(t,F(.09,0),F(h+.074,-d),.059,r.pick(chalk),STONE,6);
   strut(t,F(.15,0),F(h+.136,-d),.016,gilt,METAL,5);
  }
 });
}
function pavement(m,r,p,edge,split){
 const c=r.pick(walk),head=m.tags.length;
 slab(m,r,p,.993,.993,.133,c,0,split?.138:.051);
 dressFace(m,head,p);
 for(let j=0;j<13;j++){
  const q=shift(p,r(-.431,.431),.007,r(-.431,.433)),a=r(0,TAU),w=r(.018,.113);
  m.tri(arc(q,a,w),arc(q,a+1.49,w*.21),arc(q,a+3.173,w*.532),j<2?gilt:tint(c,r(.78,1.527)),j<2?METAL:GLAZE);
 }
 if(split||r()<.32){
  let q=shift(p,r(-.321,.021),.008,.471);
  const a=r(-.59,.48);
  for(let j=0;j<6;j++){
   const b=arc(q,a+PI+r(-.48,.61),r(.075,.143));
   const f=shift(q,.017),g=shift(b,.014);
   m.quad(q,b,g,f,tint(c,.451),GLAZE);
   if(j%2)m.tri(f,g,shift(f,r(.024,.121),0,r(-.041,.033)),j===3?gold:tint(c,1.461),METAL);
   q=b;
  }
 }
 for(const s of both){
  const q=shift(p,.468*s,.008,.468);
  m.ring(q,.014,.028,gold,METAL,5);
 }
 if(edge){
  m.box(shift(p,0,-.206),[.991,.158,.991],r.pick(flank));
  m.box(shift(p,0,-.306),[1.012,.041,1.012],r.pick(chalk));
 }
}
function sharp(m,r,p,yaw){
 const P=local(p,yaw),n=5;
 const near=[],far=[],deep=[];
 for(let i=0;i<=n;i++){
  const x=i/n-.5;
  near.push(P(x,r(-.138,.014),r(.379,.486)));
  far.push(P(x+r(-.097,.097),r(-.371,-.051),r(.483,.679)));
  deep.push(P(x+r(-.179,.149),p[2]>5?-.396:-p[1]-.189,r(.491,.684)));
 }
 for(let i=0;i<n;i++){
  const c=r.pick(flank),a=near[i],b=near[i+1],u=far[i],v=far[i+1],d=deep[i],e=deep[i+1];
  m.tri(a,b,u,r.pick(chalk));m.tri(u,b,v,tint(c,1.512));
  m.tri(u,v,d,c);m.tri(d,e,v,tint(c,r(.662,1.281)));
  m.tri(u,lerp(u,v,.12),lerp(v,e,.369),r()<.42?gold:tint(c,1.32),GLAZE);
 }
}
const directions=[[1,0],[0,1],[-1,0],[0,-1]];
const breach=new Set(['E6','F5','G6','G7','F8','E8','D7','H12','I12']);
// The lower deck is a set of small viaducts, with an open scupper
// flanked by the remains of the pair of bronze grilles on the front.
const tunnels=[
 {x:-5,z:3,w:2,tiles:['C9','C10','D9','D10']},
 {x:-2,z:5,w:2,tiles:['F11','F12','G11','G12']},
 {x:2.5,z:5,w:3,tiles:['J11','J12','K11','K12','L11','L12']},
 {x:3,z:2.5,w:3,tiles:['K8','K9','K10','L8','L9','L10'],yaw:PI*.5}
];
const open=new Set([...tunnels.flatMap(t=>t.tiles),'H12','I12']);
function riverGates(m,r){
 for(const {x,z,w,yaw=0} of tunnels){
  stamp(m,[x,0,z],yaw,1,t=>{
   barrel(t,r,0,w===2?.71:.476,w,1.08,2.127);
   for(const s of both){
    const u=w*.5,limit=w===2?.71:.476;
    for(let i=0;i<5;i++){
     const y=i*limit/4-limit/8;
     t.box([s*u*.887,y,0],[.232*u,.244*limit,2.221],r.pick(flank));
    }
    const p=[s*.864*u,limit,1.103];
    t.box(p,[.337,.124,.174],r.pick(chalk));
    t.box(shift(p,0,.081),[.313,.049,.163],gold,METAL);
   }
   t.box([0,1.924,1.088],[w,.063,.133],r.pick(chalk));
  });
 }
 // Leave the sliding gate open, under the cracked central paving.
 for(const s of both){
  const q=[s*.949,0,6.127];
  for(let i=0;i<6;i++)m.box(shift(q,0,i*.308),[.277,.302,.487],r.pick(chalk));
  m.box(shift(q,0,1.571),[.362,.196,.566],r.pick(chalk));
  m.box(shift(q,0,1.691),[.382,.063,.591],gold,METAL);
  m.ring(shift(q,0,1.304,.253),.083,.113,gold,METAL,14,'xy');
  strut(m,shift(q,0,1.19,.252),shift(q,0,.253,.251),.019,brass);
 }
 for(let i=-5;i<=5;i++){
  const p=[.134*i,1.789,5.984];
  m.rod(p,shift(p,0,r(-.713,-.183),.089),.024,.012,brass,METAL,6);
 }
 for(const p of [[-3.508,.383,5.087],[-6.503,.393,3.105]]){
  m.box(shift(p,0,.713,-.029),[.973,1.407,.137],cobalt,METAL);
  m.box(shift(p,0,.096),[.959,.163,.239],r.pick(chalk));
  icon(m,shift(p,0,.21,.066),.793);
  for(const s of both){
   const q=shift(p,s*.471,0,.073);
   for(let j=0;j<5;j++)m.box(shift(q,0,.157+j*.273),[.141,.267,.182],r.pick(chalk));
  }
 }
}
// The royal procession traversed an inlaid path of garnet and blue glass.
// Keep gaps between the tesserae and let the older cracked paving show.
function procession(m,board,r){
 const tesserae=['802c2c','772432','712537','97372c','812430','762e30','713539','9d3e2d'];
 const golds=['e6a848','a57138','eac483','cb903f','dda24d'];
 function frieze(y,z0,z1,row){
  const steps=Math.round((z1-z0)*10);
  for(const s of both){
   const point=(x,z,dy=.0024)=>[x*s,y+dy,z];
   const band=(x,w,z,t,c,mat=GLAZE,dy=.0024)=>{
    m.quad(point(x,z,dy),point(x+w,z,dy),point(x+w,t,dy),point(x,t,dy),c,mat);
   };
   for(let j=0;j<steps;j++){
    const a=z0+(z1-z0)*j/steps,b=z0+(z1-z0)*(j+1)/steps;
    for(let i=0;i<8;i++){
     if(row&&r()<.032)continue;
     const x=.017+i*.084;
     const c=blend(r.pick(tesserae),r.pick(walk),r(.037,.271));
     band(x,r(.077,.086),a+.001,b-.001,c);
    }
    band(.695,.146,a,b,r.pick(nocturne));
    for(const x of [.681,.831]){
     if(!row||r()>.067)band(x,.029,a,b,r.pick(golds),METAL,.0034);
    }
    if(!row||j%2){
     const x=.762,z=(a+b)*.5;
     m.quad(point(x,z-.063,.0034),point(x+.059,z,.0034),
      point(x,z+.063,.0034),point(x-.059,z,.0034),r.pick(golds),METAL);
    }
   }
   if(!row)continue;
   const mid=.5*(z0+z1),h=Math.min(.418,(z1-z0)*.421);
   for(const direction of both){
    const P=(u,v)=>point(u,mid+direction*v*h,.0033);
    const c=r.pick(golds);
    m.quad(P(.021,.934),P(.55,.029),P(.589,.029),P(.021,1.023),c,METAL);
    for(let j=0;j<3;j++){
     const x=.176+.105*j,v=.44-.107*j;
     m.tri(P(x,v),P(x+.076,v-.087),P(x-.021,v-.249),r.pick(golds),METAL);
    }
   }
   const x=.537;
   m.quad(point(x-.081,mid,.0036),point(x,mid-.073,.0036),
    point(x+.081,mid,.0036),point(x,mid+.073,.0036),gold,METAL);
   if(row===8)for(const edge of [z1-.102,z1-.054])band(.017,.689,edge,edge+.028,r.pick(golds),METAL,.0037);
  }
  if(row){
   const p=[0,y+.0047,(z0+z1)*.5];
   m.ring(p,.009,.138,cobalt,GLAZE,18);
   m.ring(shift(p,0,.0007),.136,.16,gold,METAL,18);
   crossKey(m,shift(p,0,.0013),.119,gilt,'xz');
  }
 }
 for(let row=1;row<=8;row++){
  const [,y,z]=board.cells.find(c=>c.id==='H'+row).p;
  frieze(y,row===6?-.643:z-.48,z+.48,row);
 }
 // Carry the coloured stripe over the four individual stair treads.
 for(let i=0;i<4;i++){
  const y=2.13+.125*(i+1),z=-.654-.0895*i;
  frieze(y,z-.085,z-.006,0);
  for(const s of both){
   const q=[s*.435,y-.072,z+.007];
   m.box(q,[.841,.092,.012],r.pick(tesserae),GLAZE);
   m.box(shift(q,0,.019,.009),[.846,.019,.011],gold,METAL);
  }
 }
}
export function deck(ctx){
 const {board,stone:m,r}=ctx;
 const at=(x,z)=>board.cells.find(c=>c.p[0]===x&&c.p[2]===z);
 for(const {id,p} of board.cells){
  const [x,y,z]=p;
  const around=directions.map(([a,b])=>at(x+a,z+b));
  if(open.has(id))m.box(shift(p,0,-.196),[.997,.159,.997],r.pick(flank));
  else m.box(shift(p,0,-y*.5-.193),[.997,y+.147,.997],r.pick(flank));
  pavement(m,r,p,around.includes(undefined),breach.has(id));
  for(const [i,tile] of around.entries()){
   const [dx,dz]=directions[i],yaw=Math.atan2(dx,dz),P=local(p,yaw);
   if(tile&&tile.p[1]<y-.22){
    const rails=both.filter(s=>{
     const side=at(x+s*dz,z-s*dx),step=at(x+dx+s*dz,z+dz-s*dx);
     return side?.p[1]!==y||step?.p[1]!==tile.p[1];
    });
    stepFlight(m,r,P(0,tile.p[1]-y,.846),.996,.358,y-tile.p[1],4,yaw,rails);
    continue;
   }
   if(tile)continue;
   if(breach.has(id)){sharp(m,r,p,yaw);continue}
   if(open.has(id))continue;
   for(let j=0;j<5;j++){
    const h=(y-.326)/5;
    for(const side of both)m.box(P(.249*side,-.326-(j+.527)*h,.483),[.494,h*.966,.091],
     j===0?r.pick(chalk):r.pick(flank),STONE,yaw);
   }
   m.box(P(0,-.071,.491),[.991,.04,.019],gold,METAL,yaw);
  }
 }
 riverGates(m,r);
 procession(m,board,r);
 for(const id of ['E6','K7','J11','F9','N6',...board.controls]){
  const p=shift(board.cells.find(c=>c.id===id).p,0,.013);
  if(board.controls.includes(id)){
   m.ring(p,.369,.406,gold,METAL,32);
   for(let i=0;i<8;i++){
    const t=i*PI/4;
    m.tri(arc(p,t-.091,.392),arc(p,t+.091,.392),arc(p,t,.462),gilt,METAL);
   }
  }
  m.ring(p,.324,.353,kohl,GLAZE,30);
  m.ring(shift(p,0,.001),.311,.331,gold,METAL,30);
  crossKey(m,shift(p,0,.002),.246,gilt,'xz');
 }
 // The broken wing on the near parapet frames the red river-clay urns.
 for(const s of both){
  const x=s<0?-1.972:2.881;
  stamp(m,[x,2.13,6.045],0,1,t=>arcade(t,r,zero,1.872,.381,7));
  for(const d of both)pedestal(m,r,[x+d*.917,2.13,6.045],.281,.447);
 }
 const corbel=[-4.006,2.127,4.76];
 slab(m,r,corbel,.422,.511,.123,r.pick(chalk),0,.031);
 for(const offset of [-.149,.149]){
  strut(m,shift(corbel,.064,-.41,offset),shift(corbel,-.16,-.107,offset),.043,brass,METAL,5);
 }
 for(let j=0;j<3;j++){
  const p=[-3.997+.177*j,2.12,4.864-(j%2)*.196],h=j===1?.46:.336;
  m.lathe(p,[[0,.106],[.06,.126],[h*.49,.169],[h*.778,.156],[h*.897,.079],[h,.091],[h+.032,.107]],
   (j,i)=>j>3?brass:i%2?'603025':'88452d',GLAZE,11,0,.51);
  m.ring(shift(p,0,h+.034),.003,.078,kohl,GLAZE,12);
 }
}

// Form the spandrels above each arch without an opaque rectangular
// backing, so water and wave crests can actually pass through the spans.
function barrel(m,r,x,y,w,z,d){
 const c=[x,y,z],a=w*.373,b=a+.168;
 arch(m,r,c,a,b,0,PI,d,chalk,STONE,14);
 for(const face of both){
  const q=shift(c,0,0,face>0?.006:-d-.006);
  m.ring(q,a+.013,a+.04,gold,METAL,23,'xy',0,PI);
  for(let j=0;j<20;j++){
   const u=PI*j/20,v=PI*(j+1)/20;
   const lower=ray(q,b,u),next=ray(q,b,v);
   m.quad(lower,next,[next[0],1.921,next[2]],[lower[0],1.921,lower[2]],r.pick(chalk));
  }
  for(const s of both){
   const x0=s*(b+w*.5)*.5;
   m.box(shift(q,x0,(1.922-y)*.5),[w*.5-b,1.922-y,.047],r.pick(chalk));
   const brooch=shift(q,s*(b-.128),.939,.052*face);
   m.ring(brooch,.119,.146,gold,METAL,13,'xy');
   crossKey(m,shift(brooch,0,0,.001*face),.1);
  }
  m.box(shift(q,0,b+.021),[.209,.214,.092],cream);
 }
}
export function hangingBanner(m,p,k=1){
 stamp(m,p,0,k,b=>{
  const path=(x,v)=>[x*.327,-v*(1.189+.32*(1-Math.abs(x))),.039+.059*sin(6.7*x+v)];
  for(let i=0;i<8;i++){
   const u=i*.25-1,v=u+.25;
   b.quad(path(u,0),path(v,0),path(v,1),path(u,1),i%3?garnet:'761327',CLOTH);
   b.quad(path(u,.931),path(v,.931),path(v,.961),path(u,.961),gold,METAL);
  }
  for(const s of both)strut(b,path(s,0),path(s,1),.016,gold);
  crossKey(b,[0,-.669,.107],.274,gilt);
 });
}
export function sidePassage(ctx,s,start){
 const {stone:m,r}=ctx,from=shift(start,s*.637,-2.13,.061);
 const yaw=s<0?.608:-.694,w=2.594,d=1.044;
 // On a tabletop end each causeway at the first complete, bannered arch.
 const bays=ctx.art?.diorama?1:4;
 stamp(m,from,yaw,1,t=>{
  for(let j=0;j<bays;j++){
   const x=(j+.5)*w*s;
   barrel(t,r,x,.48,w,d*.5,d);
   t.box([x,1.932,0],[w,.197,d+.041],r.pick(chalk));
   t.box([x,2.035,0],[w,.039,d+.102],gold,METAL);
   t.box([x,2.082,0],[w,.092,d+.14],cream);
   arcade(t,r,[x,2.128,.479],w-.234,.481,8);
   if(j===0)hangingBanner(t,[x+.721*s,1.919,.621],.917);
   for(let i=0;i<5;i++){
    const q=[x+(i-2)*w/5,2.143,0];
    slab(t,r,q,.504,d-.137,.042,r.pick(walk),0,.031);
   }
  }
  for(let j=0;j<=bays;j++){
   const x=j*w*s;
   t.box([x,.189,0],[.658,.859,d],r.pick(flank));
   for(let i=0;i<3;i++)t.box([x,i*.286-.197,0],[.673,.268,d+.068],r.pick(chalk));
   if(j){
    pedestal(t,r,[x,2.13,.446],.238,.613);
    t.box([x,1.637,.534],[.251,.373,.192],r.pick(chalk));
   }
  }
 });
}
