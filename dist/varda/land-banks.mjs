import {PI,arc,shift,zero,sin,cos,lerp,blend,rng,tint,STONE,WOOD,FOAM,METAL,GLAZE,GLOW,CLOTH,ivory,gilt,brass,gold} from '../shrine/forge.mjs';
import {local,oak,cord,lantern,strut,stamp,crag,rush,lily,arch} from '../shrine/road-craft.mjs';
import {both,ridge,jade,russet,rime} from '../shrine/winter-trim.mjs';
import {waterWindows,rosette} from './land-guilds.mjs';

// Tidal shelves, leaving the entrance to each district open. The long axis
// is along each old quay, each entry gives its centre and two half-lengths.
const bankside={
 courier:[[-7.17,-1.54,1.48,3.212],[7.29,-1.74,1.522,3.614],[-6.242,3.974,1.926,.942],[4.777,3.642,2.348,.913]],
 toll:[[-7.022,-1.721,2.114,3.341],[7.542,-2.078,2.127,3.776],[-5.783,3.027,1.426,1.112],[5.924,2.989,1.397,1.238]],
 salvage:[[-7.159,-2.411,1.871,3.732],[7.641,-.625,1.792,3.864],[-3.758,-5.717,2.419,.932]],
 glass:[[-7.344,-2.072,1.847,4.222],[7.516,-2.217,2.032,4.366],[-5.235,4.12,1.349,.76],[5.621,3.814,2.073,.73]],
 hospice:[[-6.334,-4.159,3.491,1.819],[6.336,-5.114,3.621,1.746],[-8.246,-.787,1.512,2.041],[6.704,4.768,1.019,.97]],
 cistern:[[-7.704,-.36,1.151,4.361],[7.704,-.36,1.15,4.361],[-5.498,4.688,1.011,.86],[5.767,4.427,1.229,1.104]]
};
function margins({board,k,base:m},drift){
 const {id}=board,sites=bankside[id];
 if(!sites)return;
 const r=rng(9917+id.charCodeAt(1)*97+id.length),cold=id==='glass',dry=id==='salvage'||id==='courier';
 const clear=(x,z,w)=>!board.cells.some(a=>Math.abs(a.x-x)<w+.63&&Math.abs(a.z-z)<w+.63);
 // Rough timber floats in bundles. The tarred ropes bite
 // into the log ends, with one raised course kept above the water.
 if(id==='salvage')for(const [x,z,a] of [[4.227,4.398,.289],[-5.439,-2.198,1.377]]){
  stamp(drift,[x,0,z],a,1,t=>{
   for(let i=-2;i<=2;i++){
    const end=r(.734,.937),pitch=i*.156;
    t.rod([-r(.718,.896),.033,pitch],[end,.033,pitch],.08,.079,r.pick(oak),WOOD,6);
    t.rod([end,.033,pitch],[end+.011,.033,pitch],.061,.062,'d09656',WOOD,6);
   }
   for(const s of both){
    const x=s*.512;
    t.tube([[x,-.037,-.383],[x,.094,-.374],[x,.13,-.279],[x,.13,.279],[x,.093,.374],[x,-.037,.383]],.021,'c29859',WOOD,4);
    strut(t,[x+.048,.129,-.339],[x+.048,.129,.339],.018,brass,WOOD,4);
   }
  });
 }
 for(const [x,z,w,d] of sites){
  const n=Math.round(3.86*(w+d));
  for(let i=0;i<n;i++){
   const a=i*2.39996,dist=Math.sqrt((i+.34)/n);
   const u=x+w*dist*cos(a),v=z+d*dist*sin(a),size=r(.248,.619);
   if(!clear(u,v,size))continue;
   const h=.126+.286*(1-dist)+r(-.077,.072);
   const c=cold?r.pick(rime):blend(k.wall[1],r.pick(k.stone),r(.157,.673));
   crag(m,r,[u,h,v],size*1.739,size*1.31,h+.184,c,!cold&&!dry&&i%4===0);
   if(!cold&&!dry&&!(i%3))rush(m,r,[u,h-.044,v],r(.238,.536),11,id!=='toll');
   if(i%2)continue;
   const p=[u+.419*cos(a),.029,v+.414*sin(a)];
   if(!clear(p[0],p[2],.35))continue;
   if(cold){
    const top=Array.from({length:6},(_,j)=>arc(p,j*PI/3+a,r(.144,.347),r(.021,.077)));
    drift.fan(top,r.pick(rime));
    drift.join(top,top.map(q=>shift(q,0,-.111)),'5494a7',GLAZE);
   }else if(dry){
    const hue=id==='courier'?r.pick(russet):r.pick(oak);
    drift.box(p,[r(.178,.361),.038,.093],hue,id==='courier'?GLAZE:WOOD,a);
   }else if(id==='hospice'){
    // Floating night lamps are folded from the same waxed linen as
    // the hospital pennants. Even at high tide the flame stays clear.
    drift.lathe(p,[[-.023,.073],[.048,.126],[.072,.124]],j=>j?gilt:ivory,CLOTH,6,a);
    drift.rod(shift(p,0,.066),shift(p,.031,.216),.048,0,'ffac31',GLOW,5,false);
   }else lily(drift,r,p,r(.116,.243));
  }
 }
}

// Broken lines on the water follow the silhouette of the walk, catching
// the advancing tide. They sit on the same moving datum as the reflection.
function ripples(ctx){
 const {art,board,r,k,make,updates}=ctx;
 const storm=['salvage','hospice','dye'].includes(board.id);
 const edge=make('River margins',zero,m=>{
  if(!art.diorama)margins(ctx,m);
  for(const tile of board.cells){
   if(tile.kind==='water')continue;
   for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
    const adj=board.cell(board.near(tile.id,dx,dz));
    if(adj&&adj.kind!=='water')continue;
    const P=local([tile.x,0,tile.z],Math.atan2(dx,dz));
    for(let i=0;i<(storm?6:3);i++){
     const x=r(-.56,.34),w=r(.11,.461),z=r(.559,storm?1.216:.864);
     const y=r(.006,.027),thick=r(.01,storm?.054:.029);
     const c=i%3?blend(k.shoal,'d2eae2',r(.36,.79)):k.leaf;
     m.quad(P(x,y,z),P(x+w*.514,y+.007,z+thick),P(x+w,y,z+r(-.031,.034)),P(x+w*.622,y,z-thick*.23),c,FOAM);
    }
   }
  }
 },art.hidden);
 updates.push((time,s,v,still)=>{
  edge.position.y=art.u.sea.value;
  edge.position.x=still?0:.037*sin(1.991*time);
  edge.position.z=still?0:.042*cos(1.712*time);
 });
}

// The dispatch runs over roofs. These neighbouring homes sit below the
// dovecotes, with lines of linen bridging the two narrow side alleys.
function rooftops({landmark,make,updates,k,board}){
 const r=rng(15702);
 // The old postern runs under the houses. The copper cap stays just
 // below the first inhabited storey, including the lower early survey.
 const height=Math.min(1.436,board.cell('B2').y-.137);
 landmark('Courier postern',[0,0,-3.929],4.764,1.621,height+.369,m=>{
  const rise=height-.723;
  for(let i=-1;i<=1;i++){
   const x=i*1.514;
   arch(m,r,[x,rise,.527],.589,.729,0,PI,1.128,k.stone,STONE,11);
   m.ring([x,rise,.543],.613,.644,gold,METAL,22,'xy',0,PI);
   m.box([x,height+.024,0],[1.517,.126,1.512],k.lacquer,GLAZE);
   m.box([x,height+.097,0],[1.519,.038,1.544],brass,METAL);
   for(let j=-4;j<=4;j++){
    const a=x+j*.168;
    const row=(u,v)=>[a+.08*u,height+.317-v*.183,v*1.46-.698];
    for(let n=0;n<3;n++){
     const v=n/3,w=(n+1)/3;
     m.quad(row(-1,v),row(1,v),row(1,w),row(-1,w),r.pick(jade),GLAZE);
     m.quad(row(-1,w),row(1,w),shift(row(1,w),0,-.035),shift(row(-1,w),0,-.035),k.lacquer,GLAZE);
    }
    strut(m,row(1,0),row(1,1),.019,j%3?brass:gilt,METAL,4);
   }
   if(i)waterWindows(m,[x,.083,-.537],2,1.039,rise+.126,k.lacquer);
  }
  strut(m,[-2.278,height+.137,.766],[2.278,height+.137,.766],.039,gilt,METAL,6);
  for(let j=-1.5;j<2;j++){
   const x=j*1.514;
   m.box([x,rise*.5-.075,0],[.239,rise+.172,1.156],r.pick(k.wall));
   m.box([x,rise*.46,.612],[.093,rise,.063],brass,METAL);
   m.box([x,rise,.029],[.316,.071,1.247],gold,METAL);
  }
 });
 for(const s of both){
  const h=s<0?2.104:2.557;
  const block=landmark('Weavers’ lane',[s*7.613,0,-3.367],3.086,3.41,h+1.558,m=>{
   for(const i of both){
    const height=h+(i===s?-.68:0),x=i*.673,z=i*.217;
    m.box([x,height*.5-.073,z],[1.327,height+.146,1.494],i===1?'b7683c':'d8a875');
    for(const side of both)strut(m,[x+side*.581,0,z+.784],[x+side*.581,height,z+.784],.058,oak[0],WOOD,5);
    for(const y of [.189,height-.916,height-.056])
     m.box([x,y,z],[1.38,.114,1.621],r.pick(oak),WOOD);
    const lintel=[x,height-.84,z+.761];
    waterWindows(m,lintel,2,1.083,.679,k.lacquer);
    stamp(m,[x+.671*i,height-.84,z],i*PI/2,1,t=>waterWindows(t,zero,2,1.147,.663,k.lacquer));
    m.box([x,height-.93,z+.864],[1.238,.062,.416],gold,METAL);
    for(let j=-3;j<=3;j++)strut(m,[x+j*.19,height-.93,z+1.03],[x+j*.19,height-.644,z+1.03],.017,oak[1],WOOD,4);
    m.box([x,height-.644,z+1.03],[1.223,.041,.037],oak[0],WOOD);
    ridge(m,r,[x,height,z],1.459,1.924,.663,i===1?russet:jade,false);
    const chimney=[x+.28*i,height+.623,z-.268];
    m.box(chimney,[.274,.956,.293],k.stone[0]);
    m.box(shift(chimney,0,.504),[.364,.097,.396],ivory);
    if(i===s)rosette(m,[x,height*.22,z+.763],.181,k.lacquer,6);
   }
   for(const x of [-.841,.86])strut(m,[x,.086,1.012],[x,1.802,1.012],.057,oak[1],WOOD,5);
   cord(m,[-.841,1.761,1.012],[.86,1.761,1.012],.018,.126);
   // A pair of slate pigeons perch below the high flying messenger.
   for(const x of [s*-.348,s*-.919]){
    const p=[x,h+.713,-s*.217];
    m.oval(p,[.151,.107,.094],'aba8a7',CLOTH,7,4);
    m.oval(shift(p,-.107,.107),[.074,.076,.067],'e8dac6',CLOTH,6,3);
    m.rod(shift(p,-.168,.106),shift(p,-.237,.079),.035,0,gold,METAL,4);
    m.tri(p,shift(p,.216,-.022,.083),shift(p,.281,.024,-.05),k.lacquer,CLOTH);
   }
  });
  const washing=make('Dyed linen',[0,1.762,1.012],m=>{
   for(let i=0;i<4;i++){
    const x=(i-1.5)*.386,h=r(.463,.893);
    const at=(j,n)=>[x+j*.038,n*h-.117*(1-x*x/.72),.11*n+.043*cos(j)];
    for(let j=-4;j<4;j++)for(let n=0;n<5;n++)
     m.quad(at(j,-n/5),at(j+1,-n/5),at(j+1,-(n+1)/5),at(j,-(n+1)/5),
      n===3?gold:tint([ivory,'922a1c','698b94',ivory][i],.91+.141*cos(j)),CLOTH);
   }
  },block);
  updates.push(t=>{washing.rotation.x=-.397+.126*sin(t*1.84+s)});
 }
}

function quays(ctx){
 const {board,r,k,base:m}=ctx;
 const piers={
  feast:[[-6.33,1.48,-4.871,2.44],[6.663,-.324,6.276,1.241]],
  witness:[[-1.491,3.262,1.443,3.251]],
  hospice:[[-6.13,2.75,-3.708,4.516],[3.678,5.414,6.151,5.011]],
  dye:[[-5.088,4.584,-3.747,4.588],[2.739,4.795,4.521,4.88]],
  salvage:[[-5.211,2.666,-3.078,3.42],[3.273,3.879,5.475,3.394],[6.222,-2.477,6.312,1.238]],
  toll:[[-3.819,3.19,-2.21,3.222],[2.111,3.214,3.354,3.164],[-6.179,-.884,-6.129,2.381]],
  courier:[[-1.463,.243,1.291,.244]]
 }[board.id];
 if(!piers)return;
 for(const [x,z,u,v] of piers){
  const n=Math.max(1,Math.round(Math.hypot(x-u,z-v)/1.28));
  let prev;
  for(let j=0;j<=n;j++){
   const p=lerp([x,0,z],[u,0,v],j/n);
   const h=r(.416,.747),q=shift(p,0,h);
   m.rod(shift(p,0,-.218),q,.086,.079,r.pick(oak),WOOD,7);
   for(let a=1;a<4;a++){
    const y=-a*.034;
    m.rod(shift(q,0,y),shift(q,0,y+.026),.093,.094,a===2?gold:brass,METAL,7,false);
   }
   m.rod(q,shift(q,0,.045),.082,.046,gold,METAL,7);
   if(j===0&&board.id!=='courier')lantern(m,shift(q,0,.034),.474,true,k.lacquer);
   const tie=shift(q,0,-.128);
   if(prev)cord(m,prev,tie,.017,.126);
   prev=tie;
  }
 }
}

export function banks(ctx){
 if(ctx.board.id==='courier'&&!ctx.art.diorama)rooftops(ctx);
 quays(ctx);
 ripples(ctx);
}
