// Quarry of the uncounted households. The carvers have given the old
// guardians their own tools. One cuts the first block, one plumbs the wall.
import {PI,sin,shift,zero,lerp,arc,STONE,GLAZE,METAL,
 WOOD,GLOW,BROCADE,brass,gold,gilt,ink,ivory} from '../shrine/forge.mjs';
import {stamp,strut,ray,cord,crag,slab,oak} from '../shrine/road-craft.mjs';
import {both,chalk,aperture,ridge,russet} from '../shrine/winter-trim.mjs';
import {shard,sheave,banks,rim,firepot} from './land-tools.mjs';

const amethyst=['653964','c37aae','754093','9d6fb4','48316e','e69bd6'];
const jade=['13686a','53c1a3','1f8074','2b9281','3ca492','7ad5b1'];
const limestone='d0b794',earth='846346',cinnamon='8b331a';
function vein(m,r,p,w,h){
 const at=(j,d=0)=>shift(p,w*(j/12-.5),h*(.23*sin(1.39*j)+.054*j-.35)+d,.011*sin(1.31*j));
 for(let j=0;j<12;j++){
  const a=at(j),b=at(j+1),c=j%2?'59445b':'795893';
  m.quad(a,b,at(j+1,.077),at(j,.077),c,GLAZE);
  m.quad(at(j,.077),at(j+1,.077),at(j+1,.093),at(j,.093),gilt,METAL);
  if(j%3===1)shard(m,shift(a,0,0,.036),r(.119,.221),.048,amethyst,r(-.048,.063));
 }
}

// Offset courses expose a warm band of marl between the layers of chalk.
function cliff(m,r,x,z,w,d,h){
 const n=Math.ceil(h/.419);
 for(let j=0;j<n;j++){
  const q=[x,h*(j+1)/n,z],band=r(.921,1);
  slab(m,r,q,w*band,d*r(.912,1),h/n+.023,j%3===1?'a37a52':r.pick(chalk),0,.139);
 }
 for(let j=0;j<4;j++){
  const p=[x+w*r(-.361,.361),h*r(.51,.731),z+d*.491];
  m.tri(p,shift(p,.021,.03,-.012),shift(p,.036,.439,.023),earth,STONE);
 }
 vein(m,r,[x,h*.459,z+d*.506],w*.95,.373);
}

function nimbus(m,P){
 const aureole=P(0,2.943,-.405);
 rim(m,aureole,.417,.826,.123,gold,28);
 m.ring(shift(aureole,0,0,.011),.669,.748,'166155',GLAZE,32,'xy');
 for(let j=0;j<13;j++){
  const a=j*PI/12;
  m.tri(ray(aureole,.781,a-.087,.012),ray(aureole,.954,a,.019),ray(aureole,.781,a+.087,.012),gilt,METAL);
  m.rod(ray(aureole,.709,a,.017),ray(aureole,.709,a,.059),.034,.026,ivory,STONE,5);
 }
}
function mason(m,s,painted){
 const P=(x,y,z=0)=>[s*x,y,z],robe=painted?'34566a':s>0?'9b7049':'977759';
 if(!painted)nimbus(m,P);
 m.lathe(zero,[[0,.881,.649],[.161,.886,.646],[.217,.778,.551],[.339,.773,.542],[.388,.664,.486]],
  j=>j===1?earth:limestone,STONE,8,PI/8);
 const folds=m.lathe(zero,[[.342,.719,.464],[.463,.737,.452],[.591,.64,.391],[1.548,.482,.31],
  [1.637,.513,.312],[1.752,.507,.346],[2.159,.656,.362],[2.338,.731,.336],[2.486,.472,.269],[2.567,.201,.211]],
  (j,i)=>j===1||j===4?'946333':j===3?'b88a58':i%3?robe:limestone,STONE,18,0,.07,
  ([x,y,z],a,i,j)=>[x,y+.09*sin(a)*(j===6?1:.2),z+(i%2?.031:-.016)]);
 for(let i=0;i<18;i+=3)m.tube(folds.slice(1,-1).map(q=>q[i]),.024,'ecc77d',METAL,4);
 for(const d of both){
  m.oval(P(d*.242,.379,.259),[.183,.155,.312],earth,STONE,7,4);
  const sash=[P(d*.336,2.447,.203),P(d*.219,2.204,.392),P(d*.184,1.994,.374),P(d*.081,1.673,.346)];
  m.tube(sash,.057,'12655b',GLAZE,5);
  m.tube(sash.map(q=>shift(q,-s*d*.063,0,.019)),.023,gilt,METAL,4);
 }
 m.oval(P(0,1.687,.37),[.143,.117,.072],gold,METAL,9,4);
 m.rod(P(0,2.427),P(0,2.771),.222,.181,earth,STONE,9);
 // A folded kerchief, bevelled nose, brows and two differently cut beards.
 m.oval(P(.023,2.921,-.052),[.412,.49,.351],earth,STONE,11,6);
 m.oval(P(-.032,2.923,.101),[.331,.402,.293],limestone,STONE,12,6);
 m.lathe(P(0,3.093),[[0,.392,.369],[.086,.421,.377],[.172,.364,.341],[.351,.082,.097]],
  j=>j===0?gold:robe,STONE,12);
 m.rod(P(-.036,3.032,.365),P(-.066,2.867,.482),.042,.076,ivory,STONE,5);
 for(const d of both){
  m.tube([P(d*.018,3.016,.387),P(d*.154,3.044,.376),P(d*.249,3.028,.324)],.026,earth,STONE,5);
  m.tri(P(d*.061,2.989,.395),P(d*.233,2.999,.336),P(d*.14,2.944,.381),ink,STONE);
  for(let j=0;j<4;j++){
   const x=.043+j*.067;
   m.rod(P(d*x,2.812+x*.253,.352-.28*x),P(d*x*.73,2.369+x+(s>0?.122:0),.37),.08,.018,
    j%2?'88664a':'ae865c',STONE,6);
  }
 }
 for(const d of both){
  const hand=P(d<0?-.516:.091,d<0?1.977:1.751,.633);
  m.tube([P(d*.509,2.297),P(d*.693,2.113,.098),P(d*.672,1.763,.352),hand],
   [.251,.231,.188,.112],limestone,STONE,8);
  m.oval(hand,[.152,.166,.141],ivory,STONE,8,4);
 }
 if(s<0){
  const shaft=[P(-.31,1.185,.614),P(-.572,2.516,.594)];
  strut(m,...shaft,.062,brass);
  m.box(P(-.562,2.526,.601),[.649,.263,.269],ink,GLAZE);
  m.box(P(-.723,2.537,.601),[.067,.308,.292],gold,METAL);
  m.box(P(-.37,2.537,.601),[.071,.308,.292],gold,METAL);
 }else{
  const eye=P(-.516,1.957,.787);
  strut(m,eye,shift(eye,0,-.734),.018,gilt);
  m.rod(shift(eye,0,-.743),shift(eye,0,-1.098),.122,.012,gold,METAL,7);
  strut(m,P(-.154,1.298,.73),P(.438,2.109,.73),.041,brass);
  strut(m,P(-.183,1.317,.73),P(.292,1.019,.73),.036,gilt);
 }
}

function guardians(ctx){
 const {r,landmark}=ctx;
 for(const s of both){
  const x=s<0?-2.687:5.053,h=s<0?2.747:3.231;
  landmark('Carved mason · '+s,[x,0,-6.542],m=>{
   cliff(m,r,0,0,2.412,1.751,h);
   stamp(m,[0,h,0],-.094*s,.951,t=>mason(t,s,ctx.art.diorama));
   for(const d of both)firepot(m,[d*.897,h,.519],.521);
  });
 }
 // The human scale comes from the kitchen gallery underneath the crane.
 landmark('The cutting floor',[1.182,0,-6.671],m=>{
  cliff(m,r,0,-.14,5.287,1.403,2.524);
  m.box([0,2.777,0],[5.243,1.63,1.181],'784c30',STONE);
  for(let i=-3;i<=3;i++)aperture(m,r,[i*.696,2.551,.604],.386,.793);
  ridge(m,r,[0,3.461,0],5.52,1.731,.519,russet,false);
  for(let i=-6;i<=6;i++){
   const p=[.381*i,2.37,.756];
   m.tri(p,shift(p,.362),shift(p,.184,-.331,.094),i%2?cinnamon:'175049',BROCADE);
   m.tri(shift(p,.091),shift(p,.264),shift(p,.178,-.169,.059),gilt,METAL);
  }
 });
}

function windlass(ctx){
 const {r,landmark,make,board,updates}=ctx;
 const crane=landmark('Quarry · the lifting shear',[.786,0,-6.578],m=>{
  for(const z of [-.278,.228])for(const s of both){
   strut(m,[s*1.021,3.357,z],[s*.163,6.228,z],.129,oak[1],WOOD,6);
   strut(m,[s*.938,3.739,z+.115],[s*.106,6.261,z+.115],.029,gold);
   strut(m,[s*.644,4.226,z],[0,5.538,z],.058,oak[2],WOOD,6);
  }
  for(const y of [4.302,5.13,6.143]){
   const width=(6.8-y)*.748+.252;
   m.box([0,y,0],[width,.156,.946],oak[3],WOOD);
   m.box([0,y+.074,0],[width+.06,.04,.994],gold,METAL);
  }
  // The boom tapers towards its eastern pulley, with two load lines.
  const a=[-1.214,5.284,.397],b=[2.558,5.984,.397];
  for(const s of both){
   const x=shift(a,0,s*.113),y=shift(b,0,s*.064);
   strut(m,x,y,.074,oak[s<0?1:3],WOOD,6);
   strut(m,shift(x,0,0,.074),shift(y,0,0,.074),.017,gilt);
  }
  for(let i=0;i<12;i++)strut(m,shift(lerp(a,b,i/12),0,i%2?-.114:.114),
   shift(lerp(a,b,(i+1)/12),0,i%2?.114:-.114),.033,brass);
  const top=[0,6.419,.31];
  strut(m,[0,5.931,.311],top,.127,oak[2],WOOD);
  for(const q of [a,b])cord(m,top,q,.027,.109,gold);
  sheave(m,b,.249);
  sheave(m,a,.246);
  m.rod(top,shift(top,0,.615),.061,.008,gilt,METAL,8);
  const pennant=(i,y)=>shift(top,-i*.166,y+.565-.07*i,.073*sin(i*1.824));
  for(let i=0;i<7;i++){
   m.quad(pennant(i,0),pennant(i+1,0),pennant(i+1,-.301),pennant(i,-.301),i%2?'a32419':'be3f16',BROCADE);
   m.quad(pennant(i,-.231),pennant(i+1,-.231),pennant(i+1,-.273),pennant(i,-.273),gilt,METAL);
  }
  for(const s of both){
   strut(m,shift(a,s*.095,0,.122),shift(a,s*.095,-.833,.122),.018,brass);
   m.box(shift(a,s*.092,-.893,.123),[.196,.404,.303],ink,GLAZE);
   m.box(shift(a,s*.092,-.777,.124),[.216,.081,.319],gold,METAL);
  }
 });
 const winch=make('Quarry · bronze drum',[0,4.847,.532],m=>sheave(m,zero,.684,'905124',12),crane);
 const load=make('Quarry · crystal cradle',[2.558,4.129,.587],m=>{
  m.box(zero,[.88,.354,.456],limestone);
  vein(m,r,[0,-.066,.229],.788,.104);
  for(const s of both){
   m.box([s*.284,-.02,0],[.049,.37,.487],brass,METAL);
   strut(m,[s*.284,.119,0],[s*.071,.418,0],.022,gilt);
  }
  shard(m,[.048,.157,0],.38,.164,amethyst,-.139);
 },crane);
 const rope=make('Quarry · running lines',[2.558,5.969,.587],m=>{
  for(const s of both)strut(m,[s*.081,0,0],[s*.081,-1,0],.017,'efd29b',WOOD,4);
 },crane);
 updates.push((time,state,v,still,clip)=>{
  const e=clip?.event,done=board.anchors.filter(id=>state.bells?.includes(id)||state.broken?.includes(id));
  const taking=['beacon','fracture'].includes(e?.kind)&&board.anchors.includes(e.to);
  const lifted=done.length+(taking?clip.progress-Number(done.includes(e.to)):0);
  const amount=.36*lifted+.094*sin(time*1.18);
  load.position.y=4.051+amount;
  rope.scale.y=rope.position.y-load.position.y-.412;
  winch.rotation.z=-amount*2.74;
 });
}

function outcrops(ctx){
 const {r,landmark,base:m}=ctx;
 for(const [x,z,w,h] of [[-5.296,-4.344,2.386,4.303],[6.176,-3.943,1.19,3.642]]){
  landmark('Seam of malachite · '+x,[x,0,z],t=>{
   cliff(t,r,0,0,w,1.512,h);
   for(let i=-2;i<=2;i++)shard(t,[i*w*.148,h,0],r(.413,1.289),w*.122,i%2?amethyst:jade,i*.139);
   for(let j=0;j<2;j++){
    const arch=[(j-.5)*w*.418,h*.616,.782];
    aperture(t,r,arch,w*.217,h*.282,ctx.art.diorama?'12334a':undefined);
    if(ctx.art.diorama){
     // Inlaid sprigs on the two shutters match the cuts in the case.
     const stem=shift(arch,0,h*.042,.027);
     strut(t,stem,shift(stem,0,h*.174),.014,gilt);
     for(const d of both)for(const level of [0,.065]){
      const join=shift(stem,0,level*h);
      t.tri(join,shift(join,d*w*.077,h*.055),shift(join,0,h*.027),gilt,METAL);
     }
    }
   }
  });
 }
 for(const [x,z,w] of [[-5.61,1.44,1.001],[-1.396,4.21,.694],[5.083,3.911,.843],
  [1.601,2.051,.451],[-2.874,.443,.556],[-6.842,-.975,.681],[6.221,1.616,.616]]){
  crag(m,r,[x,.374,z],w*1.243,w,.571,'805557');
  for(let j=0;j<8;j++){
   const p=arc([x,.294,z],j*2.397,w*r(.113,.378));
   shard(m,p,w*r(.397,.942),w*.161,j%3?amethyst:jade,w*r(-.278,.23),j);
  }
 }
}

export function landscape(ctx){
 const {board,make,control,updates}=ctx;
 guardians(ctx);
 windlass(ctx);
 outcrops(ctx);
 for(const [i,id] of board.anchors.entries()){
  const side=i===2?1:-1,p=shift(board.point(id),side*.364,.006,-.354);
  const cut=make('Fault · '+id,p,m=>{
   m.lathe(zero,[[0,.139],[.062,.151],[.101,.136],[.14,.122]],j=>j===1?earth:gold,METAL,7);
   shard(m,[0,.135,0],.598,.114,amethyst,side*.054);
   for(const s of both)shard(m,[s*.061,.087,0],.324,.076,jade,s*.074);
   m.ring([0,.369,0],.122,.161,gilt,METAL,12);
  });
  control(id,(open,t,broken)=>{
   cut.scale.y=1-.87*Math.max(open,broken);
   cut.rotation.y=t*.351+i;
  });
 }
 // A single lamp follows the exposed fault up the switchback. The
 // chisel strokes are visible across the plate and never cover a figure.
 const seam=make('Sunstone · open fault',zero,m=>{
  for(const s of both){
   const point=(x,z)=>[s*x,.022,z];
   m.quad(point(.302,-.372),point(.401,-.411),point(.417,-.243),point(.389,-.296),gilt,GLOW);
   m.tri(point(.129,-.291),point(.34,-.339),point(.301,-.273),gilt,GLOW);
  }
  m.ring([0,.022,0],.372,.395,'ffc857',GLOW,24);
 });
 updates.push((t,s)=>{
  const active=board.anchors.find(id=>!s.bells?.includes(id)&&!s.broken?.includes(id));
  seam.visible=!!active;
  if(active)seam.position.set(...board.point(active));
  seam.scale.setScalar(.987+.036*sin(t*2.36));
 });
 banks(ctx);
}
