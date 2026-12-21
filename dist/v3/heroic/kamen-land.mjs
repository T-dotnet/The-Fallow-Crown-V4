import {PI,sin,cos,zero,arc,shift,tint,STONE,METAL,GLOW,GLAZE} from '../../shrine/forge.mjs';
import {makeLand} from '../../lantern/land.mjs';
import {banks,shard,firepot} from '../../lantern/land-tools.mjs';
import {sides,brass,gold,leaf,slate,iron,lapis,peacock,turquoise,flame,sun,jewel,halo,fissure} from './kamen-craft.mjs';
import {aqueduct,workings} from './kamen-works.mjs';

const cobalt=['285388','4e7fa2','285486','679ea9','20346a','68cbd8'];
const jade=['164755','598688','65b9b9','167872','348b89','72c7bc'];
const cinnabar=['ae421d','df5d23','a63e1d','ff8035','983422','f3b84c'];
const cliff=['484458','394157','535369','404b56','5d5161','575365'];

function basaltPillar(m,r,p,radius,h,c){
 const d=r(.76,.933),a=r(-.14,.236),x=r(-.162,.171)*radius;
 const colors=[tint(c,.754),c,tint(c,.661),tint(c,1.116)];
 m.lathe(p,[[-.183,radius*1.059],[h*.267,radius],[h*d,radius*.981,radius*.901,x],
  [h*.958,radius*.844,radius*.88,x],[h,radius*.727,radius*.733,2*x]],
  (j,i)=>j<2?colors[(i+2)%4]:j===2?c:tint(c,1.49),STONE,6,a);
 if(h>.567&&r()<.446){
  const y=r(.251,.766)*h;
  m.lathe(p,[[y-.067,radius*1.011],[y,radius*1.017],[y+.021,radius*1.033]],
   j=>j?gold:brass,METAL,6,a);
  const x0=radius*.11;
  fissure(m,[[x0,y+.021,radius*1.043],[-x0,y-.113,radius*1.051],
    [x0*1.132,y-.213,radius*1.035],[-x0*.239,y-.336,radius*1.041]],.024);
 }
}
function gorge({r,base:m,landmark,art}){
 // Only the low broken lip is part of the continuous floor. The higher
 // faces behind the gauntlets independently disappear when occluding a cell.
 for(const s of sides){
  for(let i=0;i<8;i++){
   const x=s*(.451+.704*i),z=r(-3.64,-3.288);
   const p=[x,0,z],h=r(1.196,1.937);
   basaltPillar(m,r,p,.632,h,r.pick(cliff));
   basaltPillar(m,r,shift(p,.29*s,0,-.726),.681,h*.937,r.pick(cliff));
   if(i%3===0)for(let q=0;q<5;q++)shard(m,shift(p,r(-.23,.237),h-.157,r(-.19,.21)),
    r(.223,.741),.119,q%2?cobalt:jade,r(-.151,.179));
  }
  for(const [x,z,radius,h] of [[5.988,-4.081,1.12,3.719],[7.267,-4.41,1.325,2.964],
   [9.56,-4.556,1.471,4.637],[10.688,-1.616,1.489,2.825],[3.937,-5.875,1.048,1.532],
   [7.431,2.661,1.087,1.393]]){
   if(art.diorama&&x>8)continue;
   landmark('Split columns · '+s*x,[s*x,0,z],q=>{
    for(let i=0;i<8;i++){
     const a=i*2.381;
     const p=arc(zero,a,radius*r(.363,.738));
     const y=h*(.661+.124*cos(a*3.13)+r(-.146,.121));
     basaltPillar(q,r,p,radius*.424,y,r.pick(cliff));
    }
    basaltPillar(q,r,zero,radius*.587,h,r.pick(cliff));
    for(let j=0;j<7;j++){
     const p=arc([0,h-.196,0],j*2.347,radius*r(.137,.343));
     shard(q,p,r(.538,.938),radius*.147,j%3?jade:cobalt,r(-.227,.224));
    }
   });
  }
  // Hexagonal spill heaps contrast with the square combat terraces.
  for(const [x,z,a,w] of [[5.878,1.931,.78,.721],[4.994,2.474,.453,.522],[5.763,-1.852,.922,.411],
    [3.918,3.978,.421,.412],[2.216,5.097,.41,.771],[.676,2.141,.272,.349],[1.654,.021,.49,.438]]){
   const p=[s*x,0,z];
   for(let j=0;j<6;j++){
    const q=arc(p,j*2.361,w*r(.361,.758));
    basaltPillar(m,r,q,w*.421,a*r(.416,.731),r.pick(cliff));
   }
   basaltPillar(m,r,p,w*.521,a,r.pick(cliff));
   for(let j=0;j<4;j++){
    const q=arc(shift(p,0,a-.111),j*2.173,w*r(.064,.371));
    shard(m,q,w*r(.262,.491),w*.119,j%3?jade:cobalt,r(-.104,.126));
   }
  }
  // The flooded stair to the old road vanishes just before the battle.
  for(let i=0;i<(art.diorama?2:4);i++){
   const x=1.42-.188*i,z=5.742+.396*i;
   m.box([s*x,.221-.108*i,z],[.88,.124,.413],'6e5b54',STONE);
   m.box([s*x,.288-.108*i,z+.174],[.91,.039,.065],brass,METAL);
  }
  const lamp=[s*1.877,.187,5.742];
  basaltPillar(m,r,[lamp[0],0,lamp[2]],.294,.317,slate);
  firepot(m,shift(lamp,0,.129),.43);
 }
}

function faults({r,board,base:m,make,control}){
 // Three physically depressed wedges, matching the saved fault IDs. Each
 // opened lock leaves the glowing rim on its own square as a persistent mark.
 for(const [i,id] of board.anchors.entries()){
  const p=board.point(id),s=i===0?-1:1;
  const foot=shift(p,s*.339,.024,-.311);
  m.ring(shift(p,0,.014),.336,.416,lapis,GLAZE,24);
  m.ring(shift(p,0,.017),.379,.397,gold,METAL,24);
  m.lathe(foot,[[0,.184],[.046,.203],[.097,.181],[.149,.148]],
   j=>[brass,gold,peacock][j],METAL,8);
  const key=make('The gilded wedge · '+id,foot,q=>{
   q.lathe(zero,[[.089,.043],[.394,.082],[.442,.159],[.574,.178],[.607,.121]],
    j=>[iron,brass,lapis,gold][j],METAL,8);
   for(const a of sides){
    q.rod([a*.138,.378,0],[a*.197,.584,0],.034,.029,leaf,METAL,5);
    q.rod([a*.124,.198,0],[a*.161,.357,0],.086,0,flame,GLOW,5);
   }
   halo(q,[0,.481,.163],.101,.027,.093,leaf,METAL,10);
   jewel(q,[0,.481,.171],.084,.092,sun,GLOW,6);
   shard(q,[0,.533,0],.355,.138,cinnabar);
   q.rod([0,.587,0],[0,.861,0],.088,0,sun,GLOW,6);
  });
  const activated=make('Quarry seam · '+id,shift(p,0,.024),q=>{
   q.ring(zero,.336,.365,turquoise,GLOW,24);
   for(let j=0;j<8;j++){
    const a=PI*j/4;
    q.tri(arc(zero,a-.104,.374),arc(zero,a+.104,.374),arc(zero,a,.455),sun,GLOW);
   }
   for(let j=0;j<4;j++){
    const a=PI*j*.5+.192;
    q.tri(arc(zero,a-.25,.173),arc(zero,a+.25,.173),arc(zero,a,.333),turquoise,GLOW);
   }
  });
  control(id,(open,t,broken)=>{
   const u=Math.max(open,broken);
   key.rotation.y=.126*sin(t*1.32+i)+u*1.333;
   key.scale.y=(1-.793*u)*(.963+.055*sin(t*2.889+i));
   activated.visible=u>.071;
   activated.scale.setScalar(.634+.369*u);
  });
 }
}

function landscape(ctx){
 gorge(ctx);
 aqueduct(ctx);
 workings(ctx);
 faults(ctx);
 banks(ctx);
}

export function buildLand(art,board){
 // The opening looks up at a ten-storey figure. Carry the far boundary
 // of the painted water beyond the shot so its depth edge stays out of the sky.
 if(!art.diorama)art.water?.scale?.setScalar(1.34);
 return makeLand(art,board,{
  act:'Heroic · The Cairn King',workshop:()=>({landscape}),kind:'quarry',skyDistance:14.19,
  peak:[0,10.48,-4.5],dusk:.213,mist:.032,horizon:'285469',sunrise:'febc78',sky:'416c86',
  deep:'102136',shoal:'21616a',stone:['a37e5e','b9966d','957d69','b78961','977862'],
  wall:['433549','694748','463a49','7e5849'],lacquer:'14616a',leaf:'ffdd7d',flame:[0,4.073,-2.035]
 });
}
