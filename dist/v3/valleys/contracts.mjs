import {PI,TAU,shift,sin,cos,METAL,GLOW,WOOD,ENAMEL,CLOTH,GLAZE,FUR,HORN} from '../../shrine/forge.mjs';
import {gold,pale,bronze,ink,blue,teal,red,oak,sides,at,bar,row,cord,diamond,flower,pier,boards,lamp,sway} from './gilding.mjs';
import {baker,bread} from './market.mjs';

// A fragment of comb. Wax on the inner walls catches the last honey;
// the polished outer border is much warmer than the cut faces within.
function comb(m,p,r,j){
 const rim=(k,z)=>Array.from({length:6},(_,i)=>shift(p,r*k*sin(i*PI/3),r*k*cos(i*PI/3),r*z));
 const a=rim(1,-.38),b=rim(1,.38),c=rim(.823,.439),d=rim(.802,-.123);
 m.fan(a,ink,ENAMEL);m.join(a,b,bronze,METAL);
 m.join(b,c,pale,METAL);m.join(c,d,gold,METAL);
 m.fan(d,j%4?teal:'fcaf46',j%4?ENAMEL:GLOW);
 if(j%4)flower(m,shift(p,0,0,r*.058),r*.594,6,j%2?red:blue);
}

function skep(m){
 const p=[0,0,0];
 for(let j=0;j<8;j++){
  const r=.339*Math.sqrt(1-(j/8)**2),y=.071*j;
  m.lathe(p,[[y,r-.034],[y+.021,r],[y+.052,r+.006],[y+.083,r-.024]],
   (i,k)=>i===0?bronze:j===2?teal:k%3?gold:'be7734',WOOD,12,0,.4);
 }
 m.lathe([0,.561,0],[[0,.163],[.051,.105],[.087,.037]],gold,METAL,9);
 m.box([0,.141,.327],[.164,.052,.04],ink,GLAZE);
 m.ring([0,.179,.341],.001,.083,ink,GLAZE,9,'xy',0,PI);
}
export function honey({piece,court}){
 const queen=court.props?.find(p=>p.mesh.name==='Queen skep')?.mesh;
 piece('The bee queen’s comb',[-.536,4.027,-5.631],0,m=>{
  const p=[0,.317,0];
  bar(m,[0,-.637,0],p,.081,bronze);
  for(const s of sides){
   for(let j=1;j<=3;j++){
    const q=shift(p,s*.265*j,-.153*j,-.017*j);
    comb(m,q,.174,j);
    if(j<3)comb(m,shift(q,0,.306),.174,j+1);
   }
  }
  comb(m,p,.18,2);comb(m,shift(p,0,.311),.18,4);
 },{anchor:queen});
 // A place for exactly two colonies. The woven hives are transferred
 // onto the boat as the corresponding real objectives are completed.
 piece('Borin’s two hive cradles',[-4.988,0,6.918],-.186,(m,joint)=>{
  const P=(u,y,s)=>[1.547*u*(1+y*.43),y+.21*u**4,s*(1.042-u*u)*(.459+.214*y)];
  for(const s of sides){
   for(let j=0;j<3;j++){
    const hull=y=>row(16,t=>P(t*2-1,y,s));
    m.join(hull(.131*j-.132),hull(.131*j),j===2?teal:oak,WOOD,false);
   }
   m.tube(row(16,t=>P(t*2-1,.262,s)),.039,gold,METAL,5);
   const p=[.419*s,.228,0];
   m.box(p,[.781,.073,.827],oak,WOOD);
   m.ring(shift(p,0,.043),.306,.369,gold,METAL,16);
   joint('Saved skep '+s,shift(p,0,.047),skep,(o,t,still,state)=>{o.visible=state.bells.length>(s<0?0:1)});
  }
  m.join(row(16,t=>P(t*2-1,.122,-1)),row(16,t=>P(t*2-1,.122,1)),oak,WOOD,false);
  for(const x of [-.833,.836,0]){
   bar(m,[x,.166,-.226],[x,.166,.226],.071,bronze,WOOD);
  }
  lamp(m,[1.187,.334,.006],.891);
  m.tube([[-1.42,.293,0],[-1.51,.552,.019],[-1.419,.614,.02],[-1.265,.547,0]],.037,gold,METAL,5);
  joint('Bringing in the bees',[-1.212,.381,.097],b=>at(b,[0,0,0],.47,q=>{
   for(let i=0;i<5;i++){
    const a=TAU*i/5;
    q.oval([.24*cos(a),.24*sin(a),0],[.178,.178,.073],'fff1cb',GLAZE,7,3);
   }
   q.oval([0,0,.108],[.142,.142,.054],gold,METAL,8,4);
  }),sway(.47));
 },{ride:true,scale:.873});
}

// A long-legged pack reindeer. Keep the two pairs of hocks at different
// angles, a padded cloth between the packs, a gold bell on the neck and
// two branching antlers growing from the brow of the moving head.
function reindeer(m,joint){
 const russet='784125',dun='ad7550',cream='e8d0a6',hoof='261c20';
 m.oval([0,1.022,0],[.661,.386,.292],dun,FUR,14,8,.691);
 m.oval([-.415,1.057,0],[.312,.351,.291],russet,FUR,10,6,.623);
 m.tube([[.356,1.088,0],[.553,1.344,0],[.716,1.679,0]],[.293,.219,.156],cream,FUR,11);
 for(const d of sides)for(const e of sides){
  const front=e===1,x=front?.443:-.436,z=d*.146;
  const hip=[x,1.087,z],knee=[x+(front?-.043:.108),.697,z+.037*d];
  const hock=[x+(front?.036:-.118),.376,z+.035*d],ankle=[x+.064*d,.113,z+.016*d];
  m.tube([hip,knee,hock,ankle],[front?.13:.167,.098,.064,.043],front?dun:russet,FUR,8);
  m.oval(knee,[.09,.109,.089],dun,FUR,7,4);
  m.oval(shift(ankle,.023,-.053),[.085,.073,.059],hoof,HORN,7,4);
 }
 m.oval([-.71,1.168,.017],[.117,.104,.081],cream,FUR,7,4);
 for(const d of sides){
  const F=(x,t)=>[x-.098,1.454-.643*t,d*(.049+.29*sin(t*2.173))];
  for(let i=0;i<8;i++){
   const a=i/8,b=(i+1)/8;
   m.quad(F(-.369,a),F(.312,a),F(.312,b),F(-.369,b),i===7?gold:i===6?red:blue,CLOTH);
  }
  const p=[-.068,1.194,d*.337];
  m.oval(p,[.298,.228,.176],cream,CLOTH,10,5);
  for(const x of [-.19,.176])m.tube([shift(p,x,-.147),shift(p,x,0,d*.142),shift(p,x,.173),[x,1.469,.01*d]],.019,bronze,WOOD,4);
 }
 m.lathe([.577,1.357,0],[[-.073,.223],[0,.227],[.032,.22]],red,CLOTH,10);
 lamp(m,[.77,1.122,0],.381);
 joint('Reindeer · a turn of the head',[.692,1.613,0],b=>{
  b.oval([.122,.141,0],[.257,.18,.154],russet,FUR,11,6);
  b.oval([.289,.056,0],[.191,.127,.123],cream,FUR,10,5);
  b.oval([.443,.063,0],[.066,.071,.104],hoof,HORN,8,4);
  for(const d of sides){
   b.oval([.199,.178,d*.143],[.031,.034,.023],hoof,GLAZE,7,3);
   b.oval([.204,.191,d*.163],[.012,.011,.008],pale,GLAZE,5,3);
   b.rod([.052,.247,d*.085],[-.057,.394,d*.258],.067,.014,dun,FUR,8);
   const horn=[[.063,.291,d*.069],[.012,.441,d*.122],[-.19,.557,d*.213],[-.311,.796,d*.293],[-.287,.968,d*.331]];
   b.tube(horn,[.035,.029,.03,.021,.005],cream,HORN,6);
   for(const [j,x,y] of [[1,.126,.604],[2,-.091,.787],[3,-.463,.928]]){
    const p=horn[j];
    b.tube([p,shift(p,j===3?-.116:.104,.056,d*.016),[x,y,p[2]+d*.052]],[.028,.018,.004],pale,HORN,5);
   }
  }
 },(o,t,still)=>{
  const bow=still?0:.18*(.5+.5*sin(.639*t))**4;
  o.rotation.set(0,still?-.31:-.29+.126*sin(.927*t),-.119-bow);
 });
}

export function saltroad({piece}){
 piece('The white steppe · caravan stag',[-2.586,0,-6.339],-.165,(m,joint)=>{
  pier(m,[0,1.323,0],2.667,1.673,'d9c6a9');
  // The head and torso share the same horizontal base under the harness.
  const pad=[0,1.325,0];
  m.box([0,1.332,0],[2.67,.033,1.624],'dbc6a0');
  at(m,pad,1,b=>reindeer(b,(name,q,build,pose)=>joint(name,shift(q,...pad),build,pose)));
  const post=[-1.071,1.34,.546];
  bar(m,post,shift(post,0,.892),.051,oak,WOOD);
  bar(m,shift(post,0,.822),shift(post,0,.951),.063,gold);
  cord(m,shift(post,0,.808),[-.494,2.503,.298],.221,.015,bronze);
 });
 piece('A light at the last relay',[9.217,0,.689],-.78,m=>{
  pier(m,[0,.687,0],1.661,1.523,'c6bc9d');
  at(m,[.372,.689,-.039],1.25,b=>baker(b,blue),-.342);
  m.box([-.434,.973,0],[.628,.588,.819],oak,WOOD);
  for(let j=0;j<4;j++)bread(m,[-.573+.273*(j%2),1.314,-.146+.296*Math.floor(j/2)],.911);
  for(const s of sides){
   m.box([-.415+s*.324,1.229,.028],[.061,.193,.862],blue,CLOTH);
   diamond(m,[-.415+s*.151,1.097,.414],.121,.121,gold);
  }
 });
}

function star(m,p,k,n=8){
 for(let i=0;i<n;i++){
  const a=TAU*i/n;
  const P=(x,y,z=0)=>shift(p,k*(x*cos(a)+y*sin(a)),k*(y*cos(a)-x*sin(a)),k*z);
  for(const d of sides)m.tri(P(0,0,.089),P(d*.172,.186),P(0,i%2?.527:1),d<0?gold:pale,METAL);
 }
}
export function gorge({piece,court}){
 const clock=court.props?.find(p=>p.mesh.name==='Moon clock')?.mesh;
 piece('The five watches',[1.011,4.251,-6.782],0,(m,joint)=>{
  for(let j=-2;j<=2;j++){
   const a=j*.486;
   const p=[1.429*sin(a),1.429*cos(a),.251];
   const q=shift(p,.184*sin(a),.184*cos(a));
   bar(m,p,q,.031,gold);
   star(m,q,j?.203:.326);
   m.oval(shift(q,0,0,.03),[.066,.066,.054],teal,ENAMEL,8,4);
  }
  joint('Hand of the moon clock',[0,-.089,.361],b=>{
   bar(b,[0,0,0],[0,1.139,0],.021,gold);
   star(b,[0,1.169,0],.124);
   b.oval([0,0,0],[.112,.113,.09],pale,METAL,9,4);
  },(o,t,still,s)=>{
   const watch=s.until?Math.max(0,Math.min(4,5-(s.until-s.turn))):2;
   o.rotation.z=.486*(2-watch);
  });
  for(const d of sides){
   const p=[1.281*d,0,.32];
   joint('Falling star '+d,p,b=>{
    for(let i=0;i<3;i++){
     const a=[0,-.177-i*.309,0];
     bar(b,shift(a,0,.221),a,.012,gold);
     star(b,a,i===2?.162:.112,6);
    }
   },sway(d));
  }
 },{anchor:clock});
 // As each signal is lit a smaller lamp answers on the landing below.
 for(const s of sides){
  piece('Night landing '+s,[s*4.196,0,s<0?7.063:6.685],-.451*s,(m,joint)=>{
   boards(m,[0,.526,0],1.691,.928);
   const p=[s*.449,.926,.127];
   m.lathe(p,[[-.478,.197],[-.379,.218],[-.256,.123],[-.094,.177],[-.039,.213]],j=>[ink,blue,bronze,gold][j],ENAMEL,10);
   joint('Answering light '+s,p,b=>lamp(b,[0,0,0],1.379), (o,t,still,state)=>{
    o.visible=state.bells.includes(s<0?'D4':'L4');
   });
   const q=[s*-.526,.651,-.186];
   bar(m,shift(q,0,-.305),shift(q,0,.157),.064,oak,WOOD);
   cord(m,q,shift(p,0,-.117),.164,.015,gold);
  });
 }
}
