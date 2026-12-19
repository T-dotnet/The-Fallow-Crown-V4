import {Forge,PI,TAU,sin,cos,rng,shift,arc,METAL,WOOD,GLAZE,LEAF,gold,gilt,brass} from '../shrine/forge.mjs';
import {arch} from './sanctuary-vaults.mjs';

const stone=['c0aba0','ead6b4','dbbea4','c8c0b9','c4bcb5','96888b'];
const blue='12355b';

// A service stair under the icon meets the old side gallery on dry land.
export function rightBank(){
 const m=new Forge(),R=rng(5212);
 steps(m,R,1);
 for(let i=0;i<5;i++){
  const p=[6.746,1.24-i*.129,-5.34+i*.31];
  m.box(shift(p,0,-.8),[1.9,1.55,.309],R.pick(stone));
  m.box(shift(p,0,-.037),[1.94,.075,.313],R.pick(stone));
  m.box(shift(p,0,-.037,.157),[1.94,.019,.012],gold,METAL);
 }
 return m;
}

// The unwalkable sides of the cistern use tilted, dark-set risers. Their
// shallow arcade is decorative. All of the brighter slabs belong to the grid.
function steps(m,R,s){
 for(let j=0;j<4;j++){
  const p=[s*(4.82+j*.63),1.24,-5.1];
  m.box(shift(p,0,-.836),[.628,1.67,.797],R.pick(stone));
  m.box(shift(p,0,-.027),[.626,.059,.836],R.pick(stone));
  m.box(shift(p,0,-.104,.408),[.627,.102,.018],blue,GLAZE);
  m.box(shift(p,0,-.058,.417),[.627,.015,.022],gold,METAL);
  m.box(shift(p,0,-.211,.398),[.087,.416,.058],R.pick(stone));
 }
 for(let j=0;j<6;j++){
  const p=[s*(5.707+j*.266),1.24,-4.75];
  m.lathe(p,[[0,.106],[.07,.102],[.099,.071],[.176,.052],[.246,.067],[.285,.074],[.355,.075]],
   i=>i===3?brass:stone[j%stone.length],0,6);
 }
 m.box([s*6.37,1.606,-4.75],[1.68,.083,.237],stone[2]);
 m.box([s*6.37,1.571,-4.623],[1.63,.012,.02],gold,METAL);
 for(const x of [5.519,7.218]){
  const p=[s*x,1.24,-4.75];
  m.box(shift(p,0,.207),[.191,.414,.26],R.pick(stone));
  m.lathe(p,[[.399,.143],[.446,.118],[.5,.1],[.605,.022]],brass,METAL,8);
 }
}
export function rowanBank(){
 const m=new Forge(),R=rng(79);
 steps(m,R,-1);

 // The tree is held by an eroded octagonal well. Exposed roots straddle its rim.
 m.lathe([-7.35,0,-.873],[[-.61,.987],[.24,.971],[.334,.987],[.431,.861],[.546,.927],[.636,.958]],
  (i,j)=>i===1?blue:i===2?'896233':stone[(i+j)%stone.length],0,8,PI/8);
 m.lathe([-7.35,0,-.873],[[.632,.813],[.668,.802]],'523829',WOOD,10);
 for(let j=0;j<6;j++){
  const a=j*TAU/6;
  const p=arc([-7.35,.592,-.873],a,.732);
  m.oval(p,[.265,R(.084,.176),.178],R.pick(['53483e','796355','434a48','797048']),0,6,3,.18);
 }
 for(let i=0;i<4;i++){
  const p=[-7.33,.566,-4.374+i*.768];
  m.box(shift(p,0,-.39),[1.406,.835,.766],R.pick(stone));
  m.box(p,[1.488,.104,.759],R.pick(stone));
  if(i<3){
   m.box(shift(p,0,.113),[1.128,.162,.758],R.pick(stone));
   m.rod(shift(p,0,.191),shift(p,0,.605),.152,.118,R.pick(stone),0,8);
  }
 }
 // The lesser doorway is a broken shrine beneath the rowan's leading branch.
 const nook=new Forge(),z=0;
 const threshold=.523,top=1.054,w=.462;
 nook.box([0,.086,-.36],[1.49,.846,1.496],stone[4]);
 nook.box([0,threshold,-.36],[1.519,.063,1.544],stone[3]);
 nook.box([0,.951,-.33],[1.018,.886,.462],'473331',0);
 nook.ring([0,top,-.077],0,.499,'332337',GLAZE,18,'xy',0,PI);
 nook.box([0,.798,-.089],[.993,.534,.029],'332337',GLAZE);
 arch(nook,R,[0,top,z],w,.252);
 for(const s of [-1,1]){
  const x=s*(w+.127);
  nook.box([x,.807,-.03],[.217,.526,.462],stone[0]);
  nook.box([x,.801,.146],[.164,.531,.095],blue,GLAZE);
  nook.box([x,top-.037,.06],[.279,.107,.52],gold,METAL);
 }
 nook.box([0,.992,-.046],[.047,.661,.037],gold,METAL);
 nook.box([0,1.114,-.046],[.306,.043,.039],gilt,METAL);
 m.stamp(nook,[-7.326,0,.741],.37);
 // Spilled coping stones and ivy frame the narrow basin on the left.
 // Stay behind z=-2.5 so even the highest block cannot hide an order.
 for(let i=0;i<23;i++){
  const d=R(.061,.244),x=R(-6.48,-5.61),z=R(-4.54,-2.84);
  const p=[x,R(-.029,.085),z];
  m.oval(p,[d,d*R(.438,.994),d*.729],R.pick(['56523e','595848','777268','5a5945','bcad86']),0,6,3,.149);
 }
 m.box([-6.065,.228,-3.951],[.827,.281,.266],R.pick(stone),0,-.254);
 m.box([-6.191,.401,-4.062],[.277,.305,.236],R.pick(stone),0,-.279);
 for(let i=0;i<7;i++){
  const drop=R(.35,1.083),p=[R(-6.61,-5.573),1.264,-4.585];
  const stem=Array.from({length:11},(_,j)=>shift(p,.081*sin(j*.65+i),-drop*j/10,.089*sin(j*.329)));
  m.tube(stem,.009,'575327',WOOD,4);
  for(let j=0;j<stem.length;j++){
   const k=j%2?1:-1,q=stem[j],h=R(.064,.142),w=h*.651;
   m.quad(q,shift(q,w*k,-.011,.021),shift(q,w*k*1.527,-h,.028),shift(q,-.015*k,-h*.472,.015),
    R.pick(['72672b','677332','957937','456136','9c933a']),LEAF);
  }
 }
 return m;
}
export function cairns(sign){
 const m=new Forge(),R=rng(sign===1?1290:628);
 // Severed bays extend from the side walls. Leaving the arch hollow lets
 // the tide remain visible in profile as the player turns the battlefield.
 const stonework=new Forge();
 const broken=sign<0;
 const r=broken?.452:.589,w=.227,pier=r+w*.54;
 const spring=.236;
 if(!broken){
  arch(stonework,R,[0,spring,0],r,w);
 }else{
  // Fallen keystone. The halves of this arch sank at different angles.
  const path=(a,t,z)=>[cos(a)*t,spring+sin(a)*t,z];
  for(let i=0;i<14;i++){
   if(i>2&&i<9)continue;
   const a=PI*i/14,b=PI*(i+.98)/14;
   const near=z=>[path(a,r,z),path(a,r+w,z),path(b,r+w,z),path(b,r,z)];
   const u=near(.247),v=near(-.273);
   stonework.join(u,v,R.pick(stone));stonework.quad(...u,R.pick(stone));
   stonework.quad(...v.reverse(),R.pick(stone));
   stonework.ring([0,spring,.251],r+.034,r+.183,blue,GLAZE,3,'xy',a,b);
   stonework.ring([0,spring,.253],r+.061,r+.073,gold,METAL,3,'xy',a,b);
  }
 }
 for(const s of [-1,1]){
  const p=[pier*s,0,0],k=broken?R(.342,.671):R(.618,.927);
  stonework.box(shift(p,0,-.181),[.402,.764,.692],R.pick(stone));
  stonework.box(shift(p,0,.179),[.467,.111,.749],R.pick(stone));
  stonework.box(shift(p,0,.226),[.462,.032,.738],gold,METAL);
  stonework.box(shift(p,s*.121,.321),[.253,.164,.651],R.pick(stone));
  stonework.lathe(shift(p,s*.112),[[.376,.134],[.414,.138],[k,.109]],
    R.pick(stone),0,8,0,.174,(q,a,j,i)=>i===2?shift(q,0,R(-.039,.044)):q);
  stonework.lathe(shift(p,s*.115),[[.402,.145],[.419,.149],[.445,.121]],
   gold,METAL,8,0,0,null,false);
  for(let i=0;i<8;i++){
   const h=shift(p,s*R(.12,.329),R(-.005,.147),R(-.38,.486));
   const u=R(.021,.177);
   stonework.oval(h,[u,u*.87,u*.723],R.pick(stone),0,6,3,.18);
  }
 }
 m.stamp(stonework,[sign*6.084,0,4.733],sign*.431,sign>0?.92:1);
 for(let i=0;i<8;i++){
  const p=[sign*(4.83+R(.012,.316)),R(-.017,.088),R(3.43,4.427)];
  const d=R(.049,.226);
  m.oval(p,[d,d*.688,d*.618],R.pick(['88644d','5e5336','476455','537255']),0,6,3,.183);
 }
 return m;
}
