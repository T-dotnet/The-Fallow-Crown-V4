import {PI,TAU,arc,sin,shift,blend,clamp,rng,
 METAL,GLAZE,STONE,CLOTH,ENAMEL,gold,gilt,ivory,brass,ink} from '../../shrine/forge.mjs';
import {stamp,strut,star} from '../../shrine/road-craft.mjs';
import {raised,testimony} from './atelier.mjs';
import {cupola,rosette,censer,ogee,jewel,sides,lapis,seaGreen,ruby} from './goldsmith.mjs';
import {orchard,crimson,amber,vine} from './orchard.mjs';

export function feast(ctx){
 const {board,root,site,make,move,coarse}=ctx;
 if(!ctx.miniature)orchard(ctx,'The goldsmiths’ rain maple',[8.961,0,-3.883],1.211,137,crimson);
 // The guild slings strings of candles from the cupolas on market
 // morning. The short end rises as each gate is released.
 for(const s of sides){
  const id=s<0?'B4':'L4',g=site('Guild chime · '+id,[7.029*s,0,-2.324],[.19,.12,.333],'Arch · '+id);
  const yaw=-s*.79;
  make(g,'Feast day standard',[0,0,0],m=>{
   stamp(m,[0,3.019,0],yaw,1,t=>{
    for(const a of sides){
     const x=a*.884;
     t.lathe([x,0,0],[[-.793,.141],[.161,.114],[.305,.179],[.433,.148]],lapis,GLAZE,8);
     cupola(t,[x,.408,0],.263,a*s>0?seaGreen:ruby,coarse);
    }
    ogee(t,[0,.318,0],1.822,.801,lapis,coarse);
    rosette(t,[0,1.016,.138],.192,ruby);
   });
  });
  const lamp=make(g,'Hanging guild lamp · '+id,[0,3.908,0],m=>{
   censer(m,[0,-.678,0],.449,coarse);
   strut(m,[0,-.179,0],[0,.099,0],.023,gold);
  });
  const banner=make(g,'Oxblood damask · '+id,[0,3.599,0],m=>{
   for(const a of sides)stamp(m,[.813*a,0,.224],0,1,t=>{
    const point=(x,d)=>[x-.102*a*sin(d*2.176),-d,.079*sin(d*4+.038)+x*x*.64];
    for(let i=0;i<8;i++){
     const y=i*.187,z=(i+1)*.187;
     for(const [x,w,c,mat] of [[-.182,.364,ruby,CLOTH],[-.163,.015,gold,METAL],[.148,.015,gold,METAL]]){
      const Q=(u,h)=>shift(point(u,h),0,0,mat===CLOTH?0:.021);
      t.quad(Q(x,z),Q(x+w,z),Q(x+w,y),Q(x,y),c,mat);
     }
    }
    t.tri(point(-.182,1.496),point(.092,1.712),point(.182,1.496),ruby,CLOTH);
    const q=point(0,.63);
    star(t,shift(q,0,0,.054),.13,gilt,8);
   });
  });
  banner.rotation.y=yaw;
  move((time,state,clip)=>{
   const k=raised(state,id,clip);
   banner.rotation.x=-.06-.078*sin(time*1.93+s)-.401*k;
   banner.scale.y=1-k*.523;
   lamp.rotation.z=.16*sin(time*1.53+s)+sin(k*PI)*.704*s;
  });
 }
 // String the smaller lamps above the stalls, clear of the arch portrait.
 for(const s of sides){
  const id=s<0?'B4':'L4';
  const canopy=site('Lamps for the Rain Queen · '+id,[0,0,-5.244],.025,'Arch · '+id);
  make(canopy,'Filigree chains',[0,0,0],m=>{
   const P=t=>[s*(5.064+t*1.509),5.557-1.275*t-.373*sin(PI*t),.086+2.457*t];
   for(const t of [0,1])strut(m,shift(P(t),0,-.644),P(t),.037,gold,METAL,5);
   for(let i=0;i<14;i++){
    const p=P(i/14),q=P((i+1)/14);
    strut(m,p,q,.017,gilt,METAL,4);
    if(i%3===2){
     strut(m,p,shift(p,0,-.132),.012,brass,METAL,4);
     censer(m,shift(p,0,-.393),.248,coarse);
    }
   }
  });
 }
 make(root,'Autumn on the stone',[0,0,0],m=>{
  for(const id of ['C9','K9','E8','I8']){
   const {x,y,z}=board.cell(id);
   vine(m,[x+Math.sign(x)*.368,y-.046,z+.581],0,y*.796,121*x,crimson,coarse);
  }
  const r=rng(311);
  for(const q of board.cells){
   if(q.kind!=='stone'||q.x<0&&r()<.59)continue;
   for(let j=0;j<(coarse?3:7);j++){
    const p=shift(q.p,r(-.412,.412),.015,r(-.395,.395));
    const a=r(0,TAU);
    m.quad(p,arc(p,a-.41,.039,.018),arc(p,a,.088,.011),arc(p,a+.57,.031,.009),r.pick(crimson),CLOTH);
   }
  }
 });
}

// Each witness unrolls a separate strip. Six lines of the rent book appear
// with an individual wax seal. At eighteen the three gilded binds line up.
export function witness(ctx){
 const {site,make,move,coarse}=ctx;
 const apex=site('The rent book',[0,5.977,-6.314],.086,'The eighteen houses');
 make(apex,'Chancery crest',[0,0,0],m=>{
  const r=rng(221);
  m.box([0,-.312,0],[2.422,.488,.424],lapis,GLAZE);
  m.box([0,-.198,0],[2.528,.075,.542],gilt,METAL);
  for(const s of sides){
   m.box([s*1.093,.218,0],[.148,.947,.201],lapis,GLAZE);
   m.box([s*1.093,.742,0],[.294,.169,.261],gold,METAL);
   cupola(m,[s*1.093,.846,0],.269,seaGreen,coarse,{lit:true});
   const page=(x,y,d)=>[s*x,y+.258*x*(1.027-x)+.079*x,.173+d];
   for(let i=0;i<10;i++){
    const a=i/10,b=(i+1)/10;
    for(const [y,h,c,d] of [[-.176,1.19,'731728',.0],[-.091,1.058,gildedPage(i),.031],[.9,.062,gilt,.046],[-.099,.056,gold,.046]]){
     m.quad(page(a,y,d),page(b,y,d),page(b,y+h,d),page(a,y+h,d),c,c===gilt||c===gold?METAL:CLOTH);
    }
   }
   for(let i=0;i<6;i++){
    const y=.074+.124*i,w=r(.594,.893),d=.054;
    m.quad(page(.183,y,d),page(w,y,d),page(w,y+.034,d),page(.183,y+.034,d),i===5?ruby:ink,GLAZE);
   }
  }
  ogee(m,[0,.664,-.096],2.152,.729,ruby,coarse);
  rosette(m,[0,1.249,.134],.237,ruby);
  m.box([0,.453,.246],[.073,1.325,.104],gold,METAL);
  jewel(m,[0,.56,.312],.126,.196,ruby);
 });
 function gildedPage(i){return blend('ca9e62','ffdfad',.32+.37*sin(.29*i))}
 if(ctx.miniature)return;
 // The roll stands at the water's edge where the gallery receives the
 // petitions. Its foundation, open sides and roof are visible on orbit.
 const gallery=site('Gallery of signatures',[7.592,0,-.531]);
 gallery.rotation.y=-.693;
 make(gallery,'The public register',[0,0,0],m=>{
  m.box([0,.269,0],[2.978,1.042,1.39],'484659',STONE);
  m.box([0,.805,0],[3.102,.155,1.54],gold,METAL);
  m.box([0,2.139,-.143],[2.704,2.533,.558],lapis,GLAZE);
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.886;
   m.lathe([x,0,.203],[[.889,.144],[1.082,.14],[1.173,.094],[3.119,.094],[3.242,.162]],
    (j,i)=>j===2?i%2?'17485d':'326077':gilt,GLAZE,8);
   cupola(m,[x,3.768,0],.226,seaGreen,coarse);
  }
  for(const [y,h,w,c] of [[3.334,.161,3.1,gold],[3.529,.243,2.894,lapis],[3.68,.077,3.06,gilt]]){
   m.box([0,y,0],[w,h,1.127],c,c===lapis?GLAZE:METAL);
  }
  for(let i=-1;i<=1;i++){
   rosette(m,[i*.886,3.546,.597],.184,ruby);
   rosette(m,[i*.886,1.643,.152],.272,'5c9d94');
   for(const s of sides)strut(m,[i*.886+s*.287,.898,.171],[i*.886+s*.287,2.814,.171],.016,gold);
  }
 });
 for(let i=0;i<3;i++){
  const r=rng(789+i);
  const roll=make(gallery,'Petition · '+(i+1),[(i-1)*.886,3.153,.361],m=>{
   m.box([0,-1.018,0],[.704,2.048,.079],ivory,CLOTH);
   for(const s of sides)m.box([s*.304,-1.019,.044],[.021,1.958,.013],ruby,ENAMEL);
   for(let j=0;j<6;j++){
    const y=-.461-j*.188,w=r(.307,.496);
    m.box([-.242+w/2,y,.044],[w,.065,.028],ink,GLAZE);
    m.box([-.206,y-.066,.059],[.104,.056,.028],ruby,ENAMEL);
   }
   rosette(m,[0,-.172,.076],.14,seaGreen);
   m.rod([-.364,-2.01,.026],[.364,-2.01,.026],.093,.093,gilt,METAL,8);
   jewel(m,[0,-1.771,.061],.174,.208,ruby);
  });
  move((t,s,clip)=>{
   const k=clamp(testimony(s,clip)-i);
   roll.scale.y=.221+.779*k;
   roll.rotation.x=-.062+.026*sin(t*1.83+i);
  });
 }
 orchard(ctx,'The council’s amber tree',[-9.151,0,-1.947],.934,718,amber);
}
