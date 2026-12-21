import {throat} from './likeness.mjs';
// Mara's field vestments. These are cut for the existing shoulders, hips and
// neck. The original portrait, hair, hands, weapon sockets and rig stay put.
import {Forge,PI,TAU,sin,cos,mix,clamp,lerp,shift,mul,add,sub,unit,cross,zero,
  METAL,CLOTH,GLAZE,SKIN,brass,gold,gilt,ivory} from './forge.mjs';
import {ENAMEL,LEATHER,BROCADE,STEEL} from './materials.mjs';
import {courses} from './gilding.mjs';
import {embroidery,satin} from './embroidery.mjs';
import * as foundry from './foundry.mjs';
import {soldier} from './figures.mjs';
import {guildDyes} from './vesture-craft.mjs';
import {guilds} from './vesture-guilds.mjs';
import * as patterns from './vesture-patterns.mjs';

const white='fff2cd',pearl='f2deb0',cream='cfae71',ink='111924',bronze='91502a';
const ruby='c31c10',vermilion='f63913',oxblood='75110d',teal='09a19c',light='79f1dc';
const ocean='115460',midnight='151d40',azure='2f427b',steel='748dae',silver='c9e6f4',ice='87e1fa';
const leather='642b19',russet='994125',coal='271d20',jet='1f1b1e';
const dyes={
  ...guildDyes,
  cantor:{base:ivory,edge:gold,bright:gilt,trim:ocean,field:'168685',shade:'ad8751',gem:teal},
  duelist:{base:coal,edge:bronze,bright:gold,trim:leather,field:russet,shade:jet,gem:vermilion},
  storm:{base:midnight,edge:steel,bright:silver,trim:'312c5e',field:azure,shade:'0f132b',gem:ice},
  saint:{base:white,edge:gold,bright:gilt,trim:oxblood,field:ruby,shade:'c98736',gem:ruby},
  founder:{base:'153345',edge:gold,bright:gilt,trim:'73274e',field:'155963',shade:'321933',gem:'64e4cb'}
};
const row=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const strip=(m,n,p,c,tag=CLOTH)=>m.join(row(n,t=>p(t,-1)),row(n,t=>p(t,1)),c,tag,false);
const cord=(m,path,r=.003,c=gold)=>m.tube(path,r,c,METAL,5);
const loop=(m,path,r=.003,c=gold)=>cord(m,[...path,path[0]],r,c);
const disk=(m,p,r,c,metal=gold)=>{
  const at=(d,z)=>Array.from({length:10},(_,i)=>shift(p,r*d*sin(TAU*i/10),r*d*cos(TAU*i/10),r*z));
  const edge=at(1,0),inner=at(.78,.21);
  m.join(edge,inner,metal,METAL);
  m.fan(inner,c,ENAMEL,shift(p,0,0,r*.5));
  m.tri(shift(p,-.45*r,.16*r,.4*r),shift(p,-.09*r,.58*r,.33*r),shift(p,-.12*r,.15*r,.45*r),white,SKIN);
};
function kite(m,p,h,w,c,edge=gold,dir=0){
  const pt=(i,z=0)=>shift(p,w*i[0]*cos(dir)+h*i[1]*sin(dir),h*i[1]*cos(dir)-w*i[0]*sin(dir),z);
  const corners=[[0,1],[1,0],[0,-1],[-1,0]];
  const outer=corners.map(v=>pt(v)),inner=corners.map(v=>pt(mul([v[0],v[1],0],.77),.08*h));
  m.join(outer,inner,edge,METAL);
  m.fan(inner,c,ENAMEL,pt([-.16,.21],.28*h));
}
function ring(m,y,x,z,h,c,tag=METAL,bias=0){
  m.lathe(zero,[[y,x,z],[y+h,x,z]],c,tag,12,0,.4,(v,a)=>shift(v,0,bias*sin(a)),false);
}
function star(m,p,r,c=gold,n=8){
  const q=(i,w,z)=>shift(p,Math.sin(i*TAU/n)*r*w,Math.cos(i*TAU/n)*r*w,z*r);
  for(let i=0;i<n;i++)m.tri(q(i-.41,.37,0),q(i+.41,.37,0),q(i,i%2?.69:1,.056),i%2?c:gilt,METAL);
}
// A folded tapered crystal with a distinct central ridge. The darker facet
// becomes visible when the battle camera crosses over the shoulder.
function shard(m,a,b,across,w,c,bright){
  const v=unit(cross(sub(b,a),across)),center=lerp(a,b,.36);
  const corners=[a,add(center,mul(across,w)),b,add(center,mul(across,-w))];
  const high=add(center,mul(v,w*.66)),low=add(center,mul(v,-w*.44));
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    m.tri(corners[i],corners[j],high,i<2?c:bright,METAL);
    m.tri(corners[i],corners[j],low,i<2?bright:c,METAL);
  }
}

function hood(m){
  // Open over the forehead, boxed over the existing braided bun, and folded
  // under the collar at the back. The two clasps frame the scar and jaw.
  const profile=[
    [.096,.155,.091,.069],[.106,.163,.089,.075],[.111,.167,.089,.077],
    [.134,.182,.086,.061],[.142,.194,.08,.019],[.143,.197,.075,-.061],
    [.135,.18,.065,-.151],[.105,.133,.079,-.224],[.062,.081,.094,-.252],[.001,.002,.131,-.284]
  ];
  const section=(j,t)=>{
    const [x,y,h,z]=profile[j],front=Math.max(0,cos(t));
    const k=clamp(1-j/5),seam=.006*sin(6*t+j*.16);
    return [(x+seam)*sin(t),h+y*cos(t)+.068*front**12*k,
      z+.054*front*k+.006*sin(5*t+j*.3)+.024*Math.max(0,-cos(t))*k];
  };
  const rows=profile.map((_,j)=>row(32,t=>section(j,t*TAU)));
  const colors=[ocean,gilt,teal,white,pearl,'e9d29b',ivory,'d9bb7b',teal];
  for(let i=0;i<colors.length;i++)m.join(rows[i],rows[i+1],colors[i],i===1?METAL:BROCADE,false);
  cord(m,rows[3],.0038,brass);
  for(const s of [-1,1]){
    const p=(x,y,z)=>[x*s,y,z];
    const seam=Array.from({length:7},(_,i)=>section(i+2,s*(.42+.032*i)));
    cord(m,seam,.0027,gold);
    const edge=[p(.081,.171,.089),p(.113,.174,.059),p(.125,.021,.062),p(.082,-.071,.11),p(.089,.082,.08)];
    m.panel(edge,ocean,BROCADE,.007,brass);loop(m,edge,.003);
    disk(m,p(.104,.11,.08),.015,teal);
    cord(m,[p(.102,.096,.083),p(.102,.028,.095)],.0018,gilt);
    kite(m,p(.102,.023,.1),.019,.01,light);
    for(let i=0;i<5;i++){
      const a=.31+.23*i;
      const tip=section(3,s*a);
      m.tri(shift(tip,0,.003,.006),shift(section(2,s*(a-.051)),0,0,.004),
        shift(section(2,s*(a+.051)),0,0,.004),gilt,METAL);
    }
  }
  kite(m,[0,.265,.133],.042,.024,teal);
  disk(m,[0,.261,.146],.009,light);
}
function topknot(m){
  // The original hair is gathered by a small, tight braid above the bun.
  const knot=[-.008,.229,-.11];
  m.oval(knot,[.056,.059,.059],'3d1c16',GLAZE,12,7,.65);
  for(let i=0;i<8;i++){
    const ring=row(9,t=>{
      const a=t*3.13,b=i*PI/4+1.12*t;
      return shift(knot,.056*cos(b)*sin(a),-.051*cos(a),.059*sin(b)*sin(a));
    });
    m.tube(ring,[.003,.009,.012,.014,.014,.013,.012,.012,.006,.003],
      ['552517','391817','522316','2c1514'][i%4],GLAZE,6);
  }
  courses(m,[-.009,0,-.116],[[.179,.053,.054],[.185,.058,.056],[.202,.061,.061],[.207,.056,.06]],
    [gold,ruby,gilt],[METAL,ENAMEL,METAL],14,0,.54);
  for(const s of [-1,1]){
    const from=[-.112,.212+.014*s,-.104+.019*s],to=[.115,.261+.039*s,-.124+.023*s];
    m.rod(from,to,.002,.003,gilt,METAL,6);
    disk(m,to,.01,s>0?russet:ruby);
  }
  const ties=m.pos.length;
  for(let i=0;i<2;i++){
    const d=i*.019;
    strip(m,12,(t,v)=>[-.048-.067*t+.035*t*t+d,.212+.016*v-.14*t+.017*sin(6*t),-.129-.207*t+.067*i*t],
      i?ruby:vermilion);
  }
  return ties;
}
function diadem(m,storm){
  const metal=storm?silver:gold,edge=storm?steel:brass,c=storm?midnight:ivory;
  const point=(t,h,r=.107)=>[r*sin(t),.172+.026*(1-cos(t))+h,r*cos(t)-.016];
  for(let j=0;j<3;j++){
    const heights=[-.011,-.005,.014,.021];
    strip(m,32,(u,v)=>point((u-.5)*TAU,heights[j+(v+1)/2]),j===1?c:metal,j===1?ENAMEL:METAL);
  }
  for(const s of [-1,1]){
    for(let i=0;i<(storm?4:5);i++){
      const a=(i*.27+.19)*s;
      const base=point(a,.006,.109),height=storm?.065+.051*i:.067+.018*cos(i*PI);
      const end=shift(base,s*(storm?.041+.012*i:.012),height,storm?-.032*i:-.017);
      const across=[cos(a),0,-sin(a)];
      shard(m,base,end,across,storm?.019:.015,edge,metal);
      if(storm){
        const inset=shift(lerp(base,end,.69),0,0,.005);
        shard(m,shift(base,0,0,.004),inset,across,.01,azure,ice);
      }else m.oval(end,[.005,.007,.005],white,METAL,6,3);
    }
    const p=[s*.103,.164,.027];
    disk(m,p,.014,storm?azure:ruby,metal);
    cord(m,[p,shift(p,s*.011,-.109,.011)],.0017,metal);
    kite(m,shift(p,s*.011,-.114,.012),.019,.008,storm?ice:pearl,metal);
  }
  kite(m,[0,.188,.098],storm?.051:.057,.029,storm?azure:pearl,metal);
  kite(m,[0,.183,.111],.023,.014,storm?ice:ruby,metal);
}
function halo(m){
  const p=[0,.132,-.223];
  const at=(u,r,z=0)=>shift(p,sin(TAU*u)*r,cos(TAU*u)*r,z);
  for(const [inner,outer,c] of [[.177,.183,gilt],[.202,.206,gold],[.214,.228,brass],[.228,.233,gilt]]){
    m.ring(p,inner,outer,c,METAL,56,'xy');
  }
  for(let i=0;i<32;i++){
    const a=i/32,w=.009;
    m.quad(at(a-w,.221,.001),at(a,.214,.001),at(a+w,.221,.001),at(a,.228,.001),i%4?gilt:ruby,i%4?METAL:ENAMEL);
    const l=at(a-w,.212),r=at(a+w,.212),q=at(a,.183);
    m.tri(l,r,q,i%2?gold:ivory,METAL);
    if(i>10&&i<22)continue;
    const length=i%4===0?.301:i%2?.246:.265;
    const outer=at(a,length),base=at(a,.232);
    const side=[cos(a*TAU),-sin(a*TAU),0];
    shard(m,base,outer,side,i%4?.007:.014,gold,gilt);
    if(i%4===0)disk(m,at(a,.236,.004),.012,ruby);
  }
}

function wrap(m,h,r,z,colors,twist){
  m.lathe(zero,[[h,r*.81,z*.86],[h+.014,r,z],[h+.038,r*.95,z*.96],[h+.058,r*.72,z*.71]],
    j=>colors[j],BROCADE,22,0,.62,(v,a)=>shift(v,.003*cos(a*3+twist),.017*sin(a*2+twist)-.029*cos(a)-.012*sin(a+twist),.006*sin(3*a+twist)));
}
function stole(m,d,s,offset=0){
  const at=(t,u)=>{
    const y=.386-.326*t,angle=(.659-.358*t+.166*u+offset)*s;
    const z=.113+.026*sin(PI*t)-.013*t;
    const tuck=1-.18*clamp(1-7*t);
    return [tuck*(.146+.024*sin(t*PI)-.033*t)*sin(angle),y+.008*u,tuck*z*cos(angle)+.013];
  };
  strip(m,14,at,d.field,BROCADE);
  for(const k of [-1,1])cord(m,row(14,t=>at(t,k)),.0035,d.bright);
  for(let i=0;i<5;i++){
    const t=.14+.174*i;
    const q=(u,v,z=.002)=>shift(at(t+.047*v,u*.61),0,0,z);
    const lozenge=(k,z)=>[q(-k,0,z),q(0,k,z),q(k,0,z),q(0,-k,z)];
    m.join(lozenge(1,.002),lozenge(.58,.0037),i%2?d.bright:pearl,METAL);
    m.fan(lozenge(.58,.0037),i%2?d.trim:d.gem,ENAMEL,q(0,0,.006));
  }
}
function chest(m,id){
  const d=dyes[id],duel=id==='duelist',storm=id==='storm',saint=id==='saint';
  const skin=[[0,.119,.09],[.068,.108,.086],[.142,.1,.082],[.214,.121,.094],[.279,.148,.118],
    [.329,.153,.104],[.373,.137,.089],[.408,.074,.056]];
  m.lathe(zero,skin,j=>j<2?d.trim:d.base,duel?LEATHER:BROCADE,20,0,.58,
    (v,a,i,j)=>shift(v,0,(j===5?.008:.004)*sin(a*3),.003*cos(a*8)));
  throat(m);
  // The throat wrap is separate from the wide mantle, keeping the jaw
  // clear while Mara turns toward a target on either side of the stairs.
  const cowl=guilds[id]?[d.shade,d.trim,d.base,d.trim,d.edge]:duel?[oxblood,ruby,vermilion,'d72b10',ruby]:
    storm?[midnight,azure,'52618c','28326b',steel]:
    saint?[cream,ivory,white,pearl,gold]:[ocean,teal,'26ac9f','107875',gold];
  m.lathe(zero,[[.361,.087,.086],[.39,.097,.097],[.411,.089,.092],
    [.424,.091,.088],[.447,.066,.071],[.452,.064,.068]],
    j=>cowl[j],BROCADE,20,0,.56,(v,a,i,j)=>shift(v,0,(.014-.0019*j)*sin(2*a+.42*j)-.004*cos(a)));
  if(guilds[id])guilds[id].torso(m,d);
  else if(duel){
    // Buckled leather cuirass. The sword shoulder is left free.
    for(let i=0;i<4;i++){
      const h=.062+i*.055,r=.114+i*i*.004,z=.093+i*i*.0035;
      courses(m,[0,h,0],[[0,r,z],[.005,r+.001,z+.001],[.053,r+.002,z+.002],[.078,r+.004,z-.006]],
        [bronze,i%2?coal:'352325',jet],[METAL,LEATHER,LEATHER],16,0,.46,(v,a)=>shift(v,0,-.013*cos(a)+.019*sin(a)),false);
    }
    const belt=(u,k)=>{
      const a=.871-1.865*u+.123*k;
      return [(.153+.011*sin(u*PI)-.024*u)*sin(a),.363-.301*u+.009*k,(.13+.044*sin(u*PI)-.032*u)*cos(a)];
    };
    strip(m,18,belt,russet,LEATHER);
    for(const s of [-1,1])cord(m,row(18,t=>belt(t,s)),.0023,gold);
    for(let i=0;i<17;i++)for(const s of [-1,1]){
      const tab=(v,h)=>shift(belt((i+v)/18,h*s),0,0,.0013);
      m.quad(tab(.2,.62),tab(.73,.65),tab(.76,.78),tab(.24,.75),cream,LEATHER);
    }
    for(const t of [.18,.27,.68,.77])disk(m,shift(belt(t,0),0,0,.003),.0055,brass);
    m.panel([[-.028,.226,.166],[.009,.257,.17],[.035,.231,.168],[-.008,.199,.168]],gold,METAL,.006,bronze);
    m.panel([[-.019,.225,.171],[.008,.246,.173],[.022,.231,.173],[-.006,.207,.173]],leather,LEATHER,.004);
    cord(m,[[-.024,.213,.174],[.018,.245,.176]],.0027,gilt);
    disk(m,[0,.231,.177],.009,ruby);
    wrap(m,.335,.164,.13,[oxblood,ruby,'d22f19'],.18);
    wrap(m,.366,.133,.119,[ruby,'eb3017',vermilion],1.27);
    wrap(m,.393,.105,.094,['b82010',vermilion,'de2110'],2.04);
  }else if(storm){
    // Architectural raised collar behind the hair, cut away over the throat.
    const collar=(u,t)=>{
      const a=PI+(u-.5)*4.84,back=.5-.5*cos(a);
      return [(.125+.115*t)*sin(a),.333+(.079+.137*back)*t+.017*t*cos(8*a),(.104+.12*t)*cos(a)-.024*t];
    };
    for(let i=0;i<4;i++)strip(m,32,(u,k)=>collar(u,(i+.5+.5*k)/4),[ink,midnight,'333666',azure][i],BROCADE);
    cord(m,row(32,u=>collar(u,1)),.005,silver);
    for(let i=0;i<11;i++)cord(m,[collar(i/10,0),collar(i/10,.99)],.0026,i%2?steel:gold);
    for(const s of [-1,1]){
      const arm=(u,k)=>{
        const a=s*(.11+1.23*u),r=.139+.023*sin(PI*u);
        return [(r+.019*k)*sin(a),.182+.19*u+.041*k,(.133+.013*sin(PI*u))*cos(a)+.012+.006*k];
      };
      strip(m,15,arm,azure,ENAMEL);
      for(const k of [-1,1])cord(m,row(15,t=>arm(t,k)),.004,silver);
      const bolt=row(8,t=>shift(arm(t,.39*(Math.round(t*8)%2?1:-1)),0,0,.003));
      cord(m,bolt,.003,gilt);
    }
    wrap(m,.345,.148,.125,[midnight,azure,'444586'],.8);
    wrap(m,.38,.112,.105,[ink,midnight,azure],1.5);
    kite(m,[0,.236,.153],.083,.041,'384981',gold);
    kite(m,[0,.246,.169],.051,.019,ice,silver);
    kite(m,[0,.137,.115],.039,.013,ice,gold);
  }else{
    for(const s of [-1,1])stole(m,d,s,saint?.12:0);
    wrap(m,.352,.163,.134,saint?[oxblood,ruby,'dc3412']:[ocean,teal,'42cbb6'],.6);
    wrap(m,.385,.116,.099,saint?[cream,pearl,white]:['bd8140',gold,gilt],1.32);
    if(saint){
      // A small enamel triptych suspended beneath the collar.
      const plate=[[-.044,.18,.142],[-.049,.276,.142],[0,.315,.142],[.049,.276,.142],[.044,.18,.142],[0,.145,.142]];
      m.panel(plate,oxblood,ENAMEL,.012,brass);loop(m,plate,.005,gilt);
      star(m,[0,.235,.148],.047,gold,12);disk(m,[0,.235,.151],.017,white);
      for(const s of [-1,1]){
        // The narrow shutters of the reliquary flank the sun.
        const q=(x,y,z=.143)=>[s*x,y,z];
        const wing=[q(.05,.178),q(.049,.286),q(.064,.269),q(.071,.192)];
        m.panel(wing,ruby,ENAMEL,.006,brass);
        loop(m,wing,.0028,gold);
        kite(m,q(.059,.231,.145),.032,.008,ivory,gilt,.055*s);
        for(const y of [.191,.267])disk(m,q(.048,y,.148),.005,bronze,gold);
      }
      for(const s of [-1,1])cord(m,[[s*.115,.361,.081],[s*.078,.318,.118],[s*.03,.283,.145]],.003);
    }else{
      disk(m,[0,.309,.143],.033,ocean);
      star(m,[0,.309,.159],.025,gilt,8);
      kite(m,[0,.24,.135],.043,.021,teal);
      kite(m,[0,.168,.117],.023,.013,light);
    }
  }
  courses(m,zero,[[.005,.129,.099],[.022,.138,.11],[.068,.123,.106],[.082,.118,.098]],
    [d.edge,duel?leather:d.trim,d.bright],[METAL,duel?LEATHER:ENAMEL,METAL],18,0,.34,(v,a)=>shift(v,0,.009*sin(a)));
  kite(m,[0,.042,.118],.04,.041,d.gem,d.bright);
  for(const s of [-1,1]){
    disk(m,[s*.077,.042+.006*s,.089],.009,d.gem,d.edge);
    if(duel||storm){
      const bag=s<0?.85:1;
      m.lathe([s*.133,.013,.024],[[-.082*bag,.032,.044],[-.062*bag,.045,.068],
        [.012,.048,.062],[.027,.028,.044]],duel?leather:midnight,LEATHER,10);
      disk(m,[s*.139,-.004,.088],.01,d.edge,d.bright);
    }
  }
}

function shoulder(m,id,s){
  const d=dyes[id],duel=id==='duelist',storm=id==='storm',saint=id==='saint',bare=duel&&s>0;
  if(bare){
    m.lathe(zero,[[-.223,.047,.048],[-.136,.056,.059],[-.047,.062,.066],[.014,.066,.071],[.043,.043,.045]],
      j=>j<2?'b97550':jet,SKIN,13,0,.72);
    ring(m,-.151,.06,.062,.015,jet,LEATHER,.012);
    ring(m,-.121,.061,.064,.012,gold,METAL,.009);
    ring(m,-.065,.067,.071,.016,leather,LEATHER,-.017);
    return;
  }
  const x=s*.018,r=storm?.088:duel?.068:.082;
  m.lathe(zero,[[-.223,.047,.051],[-.179,.055,.057],[-.131,.064,.067],[-.043,.069,.075],[.029,.056,.061]],
    j=>j%2?d.trim:d.base,duel?CLOTH:BROCADE,12,0,.53,(v,a)=>shift(v,0,.009*sin(3*a)));
  ring(m,-.177,.062,.064,.012,d.edge,METAL,.009);
  if(guilds[id])return guilds[id].shoulder(m,s,d);
  if(storm){
    for(let j=0;j<2;j++){
      const h=-.089+.053*j;
      courses(m,[x,h,0],[[0,r,r+.009],[.008,r+.003,r+.013],[.048,r-.004,r+.009],[.079,.054,.062]],
        [silver,midnight,azure],[STEEL,STEEL,ENAMEL],14,0,.36,(v,a)=>shift(v,0,-s*.021*sin(a)));
    }
    for(let i=-3;i<=3;i++){
      const a=s*PI*.5+i*.39,b=1-Math.abs(i)/4;
      const p=(w,h)=>[x+w*sin(a),h,w*cos(a)];
      shard(m,p(.064,-.037),p(.119+.022*b,.021+.097*b),[cos(a),0,-sin(a)],.021,steel,silver);
      shard(m,p(.072,-.02),p(.127+.021*b,.008+.082*b),[cos(a),0,-sin(a)],.014,midnight,azure);
    }
    kite(m,[x,-.013,.097],.044,.018,ice);
    return;
  }
  const count=duel?2:saint?3:1;
  for(let j=0;j<count;j++){
    const q=r+.012*(count-1-j),y=-.038-.047*(count-1-j);
    const colors=duel?[bronze,russet,leather,coal]:saint?[brass,gilt,gold,white]:[gold,teal,white,ivory];
    courses(m,[x,y,0],[[0,q,q+.007],[.005,q+.002,q+.012],[.015,q,q+.011],[.045,q-.006,q+.008],[.072,q-.032,q-.026]],
      colors,duel?[METAL,LEATHER,LEATHER,LEATHER]:[METAL,saint?METAL:ENAMEL,saint?METAL:STEEL,STEEL],15,0,.49,(v,a)=>shift(v,0,-s*.029*sin(a)));
  }
  courses(m,[x,.004,0],[[-.012,r+.004,r+.014],[.001,r+.003,r+.011],[.034,r-.007,r],[.061,r-.035,r-.029],[.067,.02,.025]],
    [d.edge,duel?leather:d.base,duel?russet:d.base,d.bright],
    [METAL,duel?LEATHER:STEEL,duel?LEATHER:STEEL,METAL],14,0,.48,(v,a)=>shift(v,0,-s*.025*sin(a)));
  for(let j=-3;j<=3;j++){
    const a=PI*.5*s+j*.37;
    const p=(h,w,k)=>[x+w*sin(a+k),h-.025*s*sin(a+k),(w+.009)*cos(a+k)];
    m.quad(p(.003,r+.004,0),p(.026,r+.001,.123),p(.048,r-.011,0),p(.026,r+.001,-.123),duel?gold:d.edge,METAL);
  }
  disk(m,[x,.005,r+.011],.012,d.gem);
}
function bracer(m,id){
  const d=dyes[id],duel=id==='duelist',storm=id==='storm';
  m.oval(zero,[.048,.052,.049],d.shade,duel?LEATHER:STEEL,9,5);
  courses(m,zero,[[-.174,.026,.028],[-.153,.04,.045],[-.089,.049,.054],[-.034,.053,.058],[-.021,.052,.056]],
    i=>i===3?d.edge:duel?leather:storm?midnight:d.base,
    duel?[LEATHER,LEATHER,LEATHER,METAL]:[STEEL,STEEL,STEEL,METAL],12,0,.44);
  for(let i=0;i<(duel?5:3);i++){
    const t=i/(duel?4:2),r=.041+.016*t;
    ring(m,-.158+.107*t,r,r+.004,duel?.014:.01,i===1?d.trim:d.edge,i===1?LEATHER:METAL,duel?.011*cos(4*i):0);
  }
  if(!duel)kite(m,[0,-.1,.059],.06,.023,d.gem,d.edge);
}
function shin(m,id){
  const d=dyes[id],duel=id==='duelist';
  courses(m,zero,[[-.291,.042,.048],[-.234,.043,.051],[-.159,.044,.052],[-.078,.054,.067],[-.021,.055,.062]],
    j=>j===0?leather:duel?coal:d.base,
    duel?[LEATHER,LEATHER,LEATHER,LEATHER]:[LEATHER,STEEL,STEEL,STEEL],12,0,.43);
  m.oval([0,0,.042],[.054,.058,.051],duel?leather:d.trim,duel?LEATHER:ENAMEL,10,5);
  kite(m,[0,.004,.094],.052,.024,duel?coal:d.field,d.edge);
  for(const h of [-.235,-.208,-.081]){
    const r=h<-.09?.049:.058;
    ring(m,h,r,r+.012,.013,h===-.208?d.trim:d.edge,h===-.208?LEATHER:METAL,duel?.014:0);
  }
  if(!duel)m.rod([0,-.092,.07],[0,-.214,.055],.004,.002,d.bright,METAL,5);
}
function skirt(m,id){
  const d=dyes[id],duel=id==='duelist',storm=id==='storm',saint=id==='saint';
  const field=guilds[id];
  const short=id==='ranger'||id==='mason'||id==='corsair';
  const cut=(u,k)=>{
    const a=TAU*u,t=k*(duel?.63:1);
    const depth=short?.169+.071*(1-cos(a))+.022*cos(4*a):duel?.12+.103*(.5+.5*sin(a*2+1)):.183+.084*(1-cos(a))+.028*cos(6*a);
    const pleat=.007*(1+sin(a*10+k));
    return [(.119+.088*t+pleat)*sin(a),.024-depth*k,(.096+.072*t+pleat)*cos(a)];
  };
  for(let i=0;i<32;i++){
    const c=duel?i%5===0?leather:coal:i%4<1?d.trim:d.base;
    strip(m,7,(v,s)=>cut((i+.5+s*.5)/32,v),c,duel?LEATHER:BROCADE);
  }
  cord(m,row(32,u=>cut(u,1)),.005,d.edge);
  if(duel)return;
  const broad=id==='mason',long=id==='stargazer'||id==='censer';
  const main=(u,v)=>[v*((broad?.104:.063)+.017*u)+(id==='dancer'?-.067*u:0),
    .016-(storm?.287:long?.362:short&&!broad?.242:.33)*u+.055*Math.abs(v)*u**5,
    .118+.111*u+.009*sin(u*PI)+.004*cos(4*v+u)];
  for(let i=0;i<8;i++)strip(m,8,(t,k)=>main(t,(i+.5+k*.5)/4-1),i===0||i===7?d.edge:saint?ivory:d.field,i===0||i===7?METAL:broad?LEATHER:BROCADE);
  cord(m,row(10,t=>main(1,t*2-1)),.004,d.bright);
  for(const s of [-1,1])cord(m,row(8,t=>main(t,.758*s)),.0026,d.bright);
  if(field){
    const emblem=shift(main(.519,0),0,0,.009);
    if(broad){
      for(const s of [-1,1]){
        const rim=row(8,t=>shift(main(.217+.37*t,.65*s),0,0,.009));
        cord(m,rim,.006,leather);disk(m,rim[0],.008,gold);
      }
      const ridge=row(8,t=>shift(main(.36+.061*sin(PI*t),1.3*t-.65),0,0,.011));
      cord(m,ridge,.007,leather);cord(m,ridge.map(v=>shift(v,0,0,.005)),.002,gold);
    }else{
      const count=id==='stargazer'?8:id==='lancer'?12:id==='dancer'?6:4;
      for(const s of [-1,1]){
        const tape=row(9,t=>shift(main(.101+.771*t,s*(.503-.314*cos(2*PI*t))),0,0,.004));
        cord(m,tape,.0028,d.bright);
      }
      star(m,emblem,.043,d.bright,count);
    }
    disk(m,shift(emblem,0,0,.006),.014,d.gem,d.edge);
    return;
  }
  for(let j=0;j<3;j++){
    const pt=(t,s,h=.005)=>shift(main(.25+.24*j+.098*t,.48*s),0,0,h);
    const plate=(r,h)=>[pt(-r,0,h),pt(0,r,h),pt(r,0,h),pt(0,-r,h)];
    m.join(plate(1,.004),plate(.734,.006),d.bright,METAL);
    m.fan(plate(.734,.006),j===1?d.trim:d.edge,j===1?ENAMEL:METAL,pt(0,0,.011));
    if(!saint)disk(m,pt(0,0,.009),.007,j===1?d.gem:d.trim,d.bright);
  }
  if(saint)star(m,[0,-.139,.193],.047,gold,12);
}
// Each long side of the robe travels with its own thigh, letting the split
// open on a high step and close again when Mara settles into her guard.
function thigh(m,id,s){
  const d=dyes[id],duel=id==='duelist';
  m.lathe(zero,[[-.298,.047,.056],[-.211,.056,.069],[-.114,.067,.078],[.018,.074,.073]],duel?'251c1f':d.trim,CLOTH,10);
  if(duel){
    for(let i=0;i<2;i++)ring(m,-.218+.048*i,.069,.081,.021,i?leather:russet,LEATHER,.013*s);
    if(s<0){
      const sash=(u,k)=>[-.025-.011*u+.039*k,.019-.289*u+.032*k*u,
        .091+.029*u+.018*k+.014*sin(PI*u)];
      strip(m,9,sash,ruby,BROCADE);
      cord(m,row(9,t=>sash(t,1)),.003,gold);
      cord(m,row(9,t=>sash(t,-1)),.002,oxblood);
      for(const u of [.37,.65]){
        const q=(t,k)=>shift(sash(u+t*.072,k*.47),0,0,.003);
        m.quad(q(-1,0),q(0,1),q(1,0),q(0,-1),gold,METAL);
      }
    }
    return;
  }
  const point=(u,t)=>{
    const a=-.1+3.41*u,flute=.009*sin(u*29+t*1.1);
    const x=(.052+.103*t+flute)*sin(a),z=(.101+.068*t+flute)*cos(a);
    const h=.314+.089*sin(PI*u)+.056*u+(id==='storm'?.055*cos(4*PI*u):.012*sin(9*u));
    const length=id==='ranger'||id==='mason'?.57:id==='corsair'?.714:id==='dancer'?s>0?.653:1.084:id==='stargazer'?1.103:1;
    return [s*(x+.021*t),.013-h*t*length,z];
  };
  for(let i=0;i<16;i++){
    const c=i<2?d.field:i%5===0?d.shade:d.base;
    strip(m,7,(u,k)=>point((i+.5+.5*k)/16,u),c,BROCADE);
  }
  for(const [h,c] of [[.874,d.bright],[.923,d.trim],[.973,d.edge]]){
    const w=h===.923?.027:.012;
    strip(m,16,(u,k)=>{const p=point(u,h+k*w);return shift(p,s*.003*sin(PI*u),0,.003*cos(PI*u))},c,c===d.trim?BROCADE:METAL);
  }
  cord(m,row(8,t=>point(0,t)),.003,d.edge);
}
function cape(m,id){
  if(guilds[id])return patterns.mantle(m,id,dyes[id]);
  const d=dyes[id],duel=id==='duelist',storm=id==='storm',saint=id==='saint';
  const cloth=(u,k)=>{
    const bias=duel?-.19:-.055;
    const length=duel?.31+.32*(1-u):storm?.716+.17*Math.abs(2*u-1)+.111*(.5+.5*cos(TAU*u*5)):
      .805+.064*sin(PI*u)-.062*cos(TAU*u*3);
    const span=duel?.16:storm?.326:saint?.29:.259;
    const x=(.146+span*k)*(u*2-1)+bias*k+.033*k*sin(6*u+2*k);
    const ease=.021*cos(PI*.5*Math.min(1,k/.226))*(1-(u*2-1)**2);
    return [x,.402-length*k+.046*k*sin(7*u),-.101-.133*k-.314*k*k+.026*cos(u*34+1.6*k)*(.53+k)+.048*(u*2-1)**2-ease];
  };
  for(let i=0;i<24;i++)for(let j=0;j<16;j++){
    const u=i/24,v=j/16,hem=j===15||j===13||i===0||i===23;
    const base=duel?i%5===0?russet:leather:saint?i%6<2?oxblood:ruby:storm?i%5===0?azure:midnight:i%5===0?pearl:white;
    const c=hem?d.edge:j===14?saint?ivory:d.field:base;
    m.quad(cloth(u,v),cloth(u+1/24,v),cloth(u+1/24,v+1/16),cloth(u,v+1/16),c,hem?METAL:duel?LEATHER:BROCADE);
  }
  // The sigils sit flush on the same triangles that billow during a run.
  const sew=embroidery(m,24,16,cloth);
  const goldwork=(points,c=d.bright,w=.005,z=.0018)=>satin(sew,points,w,c,z);
  for(let i=0;i<17;i++){
    const u=.082+i*.052;
    sew([[u-.017,.91],[u,.885],[u+.017,.91],[u,.931]],i%2?d.edge:d.bright);
  }
  if(duel){
    // The crossed, recurved blades of the sword school. The two hilts
    // follow the long and short edges of her asymmetrical half-cape.
    for(const s of [-1,1]){
      const p=(u,v)=>[.5+s*u,v],z=s===1?.0032:.0016;
      const curve=[p(-.251,.225),p(-.184,.33),p(-.063,.427),p(.156,.58)];
      const edge=[p(-.251,.225),p(-.243,.354),p(-.123,.463),p(.119,.632)];
      for(let j=0;j<3;j++)
        sew([curve[j],edge[j],edge[j+1],curve[j+1]],j===0?gilt:gold,z);
      goldwork(curve,ivory,.007,z+.0005);
      goldwork([p(.129,.602),p(.262,.717)],gold,.023,z);
      goldwork([p(.129,.602),p(.262,.717)],oxblood,.012,z+.0005);
      goldwork([p(.061,.679),p(.136,.589),p(.243,.544)],gilt,.014,z+.001);
    }
    return;
  }
  if(saint){
    for(const rad of [.161,.22]){
      goldwork(row(32,t=>[.5+rad*sin(t*TAU),.459+.83*rad*cos(t*TAU)]));
    }
    for(let i=0;i<16;i++){
      const p=(u,r)=>[.5+sin(TAU*(i+u)/16)*r,.459+cos(TAU*(i+u)/16)*r*.83];
      sew([p(-.34,.235),p(.34,.235),p(0,i%2?.28:.349)],gilt);
    }
    goldwork([[.5,.345],[.5,.55]],gold,.018);
    goldwork([[.39,.421],[.61,.421]],gold,.018,.0025);
  }else if(storm){
    for(const s of [-1,1])for(let i=0;i<2;i++){
      const x=.5+s*(.063+i*.173);
      goldwork([[x,.134],[x+s*.111,.346],[x,.363],[x+s*.118,.575],[x+s*.013,.56],[x+s*.083,.802]],i?silver:gilt,.006);
    }
  }else{
    for(const s of [-1,1]){
      const stroke=[[.5,.205],[.5+s*.097,.396],[.5+s*.171,.47],[.5+s*.153,.559],[.5,.702]];
      goldwork(stroke,teal,.021);goldwork(stroke,gold,.005,.0028);
    }
    goldwork([[.5,.42],[.5,.7]],gold,.009,.0032);
  }
}
function streamer(m,id,i){
  if(guilds[id])return patterns.streamer(m,id,dyes[id],i);
  const duel=id==='duelist',storm=id==='storm',saint=id==='saint',d=dyes[id];
  const side=duel?-1:i===0?-1:1;
  const point=(u,k)=>{
    const t=u*(1-.067*u**4*(1-Math.abs(k))),wave=sin(6*t+i*.83);
    const h=(duel?.049:storm?.066:.057)*(.91+.17*wave);
    const x=side*(.068+(.21+.139*sin(4*t+i))*t)+k*h*sin(5*t+i);
    const length=duel?1.145:storm?.89:.82;
    const fall=duel?.054+.179*i:storm?.181:.358;
    return [x,.398+.046*wave-.037*i-fall*t+.068*t*cos(7*t+i)+k*h*cos(5.47*t+i),-.082-t*length+.014*k*wave];
  };
  for(let j=0;j<6;j++){
    const rim=j===0||j===5;
    const c=duel?[oxblood,ruby,'cb200e',vermilion,'ec2f11',ruby][j]:
      rim?d.bright:saint?i?white:ruby:storm?j<3?azure:midnight:i?gold:teal;
    strip(m,18,(u,v)=>point(u,(j+.5+v*.5)/3-1),c,rim&&!duel?METAL:BROCADE);
  }
  if(!duel)for(const t of [.72,.764,.855])strip(m,6,(u,k)=>shift(point(t+.008*k,2*u-1),0,-.001),d.bright,METAL);
}

function replace(mesh,sculpt){
  const m=new Forge();sculpt(m);
  const previous=mesh.geometry;
  mesh.geometry=m.geometry();mesh.scale.setScalar(1);
  previous.dispose();
}
const shell=node=>node.children.find(child=>child.isMesh);

// Keep just the fitted ornament. Varda may replace its geometry in place
// for the Hour Regent, so even fitting Saint again needs a clean crown.
const headdresses=new WeakMap();
function restoreWarden(a,art){
  // Most previews use separate, cached actors. Only a direct switch back
  // to Warden needs fresh cloth. Avoid retaining the original geometry on
  // every job and avoid copying a cape that may already be mid-stride.
  const plain=soldier('mara',{illumination:art.illumination});
  const garments=u=>[shell(u.rig),shell(u.torso),u.cape,...u.tails,
    ...u.arms.flatMap(arm=>[shell(arm.shoulder),shell(arm.elbow)]),
    ...u.legs.flatMap(leg=>[shell(leg.thigh),shell(leg.shin)])];
  const fresh=garments(plain);
  garments(a).forEach((mesh,i)=>{
    mesh.geometry.dispose();
    mesh.geometry=fresh[i].geometry;
    mesh.scale.copy(fresh[i].scale);
  });
}
export function wearJob(a,art,jobId){
  if(a.id!=='mara'||jobId!=='warden'&&!Object.hasOwn(dyes,jobId))return a;
  art.illumination?.dress(a,jobId);
  const prior=headdresses.get(a);
  if(prior){
    if(a.bunTies)delete a.bunTies;
    prior.removeFromParent();prior.geometry.dispose();headdresses.delete(a);
  }
  if(jobId==='warden'){
    if(prior)restoreWarden(a,art);
    return a;
  }
  const north=jobId==='founder';
  const head=new Forge();
  if(guilds[jobId])guilds[jobId].head(head,dyes[jobId]);
  if(north)foundry.belfry(head);
  if(jobId==='cantor')hood(head);
  const ties=jobId==='duelist'?topknot(head):0;
  if(jobId==='storm')diadem(head,true);
  if(jobId==='saint'){diadem(head,false);if(!art.illumination)halo(head)}
  // Use the likeness scale rather than the actor scale. No portrait vertices
  // or UVs are copied, moved or repainted when changing the headdress.
  const headScale=shell(a.neck).scale;
  const dress=head.bake(a.neck,art.paint);
  dress.scale.copy(headScale);headdresses.set(a,dress);
  if(ties)a.bunTies={dress,original:dress.geometry.attributes.position.array.slice(ties)};
  replace(shell(a.torso),north?foundry.cuirass:m=>chest(m,jobId));
  replace(shell(a.rig),north?foundry.apron:m=>skirt(m,jobId));
  replace(a.cape,north?foundry.mantle:m=>cape(m,jobId));
  a.tails.forEach((v,i)=>replace(v,m=>north?foundry.sash(m,i):streamer(m,jobId,i)));
  for(const arm of a.arms){
    replace(shell(arm.shoulder),m=>north?foundry.shoulder(m,arm.sign):shoulder(m,jobId,arm.sign));
    replace(shell(arm.elbow),m=>bracer(m,jobId));
  }
  for(const leg of a.legs){
    replace(shell(leg.thigh),m=>north?foundry.thigh(m,leg.sign):thigh(m,jobId,leg.sign));
    replace(shell(leg.shin),m=>shin(m,jobId));
  }
  return a;
}
