// The same figure can serve in several garrisons. Dye the cloth to match
// the place, retain the original skin, light and heraldic colours, then
// work new pieces into the actual animated joints.
import {Forge,TAU,PI,sin,cos,shift,arc,tint,lerp,zero,METAL,HORN,STEEL,GLOW,CLOTH,ENAMEL,gold,gilt,brass,ivory} from '../../../shrine/forge.mjs';
import {ray,star,strut} from '../../../shrine/road-craft.mjs';
import {sides,path,disk,seal} from './goldwork.mjs';
import {BufferAttribute} from '../../../shrine/vendor/three.module.min.js';

const steel='344054',silver='b6cce0',amber='ff992c',bone='ecd5aa',coal='312133';
// Rest-space projection avoids swimming when the wearer walks. Use explicit
// gradients across the repeat and fade very fine thread at tactics scale.
export const textiles=`
  if(abs(mode-3.)>.25&&abs(mode-11.)>.25){
   bool velvet=abs(mode-4.)<.25||abs(mode-14.)<.25;
   bool chased=abs(mode-1.)<.25;
   bool ivory=abs(mode-17.)<.25;
   bool hide=abs(mode-12.)<.25;
   bool plate=abs(mode-15.)<.25||abs(mode-13.)<.25||abs(mode-18.)<.25;
   float nearWork=1.-smoothstep(.014,.058,foot);
   // An edge facing the sky picks up cool reflected light. Leave a
   // darker drawn rim at the silhouette, even in front of molten metal.
   float bevel=smoothstep(.27,.71,fres)*(1.-smoothstep(.77,.94,fres));
   float sky=smoothstep(-.47,.54,n.y);
   c*=.898+.155*sky;
   c+=bevel*sky*vec3(.094,.128,.176);
   if(nearWork>.01&&(velvet||chased||plate||hide||ivory)){
    vec2 t=vec2(rp.x+.37*rp.z,rp.y-.43*rp.z)*(velvet?1.48:chased?2.25:1.73);
    vec2 chart=vec2(velvet?0.:chased?1.:hide||ivory?2.:3.,3.);
    vec3 thread=textureGrad(hallPaint,(chart+.026+fract(t)*.948)*.25,dFdx(t)*.237,dFdy(t)*.237).rgb;
    float light=dot(thread,vec3(.43,.48,.09));
    float grain=(light-(velvet?.34:chased?.51:.46))*nearWork;
    if(velvet){
     float braid=smoothstep(.45,.81,thread.r-.39*thread.b);
     c+=nearWork*braid*vec3(.28,.155,.061)*(.61+.39*sky);
     glaze*=1.+.59*grain;
     sheen*=.78;
    }else if(chased){
     glaze*=1.+grain*.73;
     c+=bevel*vec3(.146,.088,.042);
     shine*=.72;
    }else if(plate){
     float chip=smoothstep(.595,.724,light)*nearWork;
     glaze=mix(glaze,vec3(.57,.76,.82),.24*(1.-sky)*nearWork);
     c=c*(1.+.76*grain)+chip*vec3(.136,.121,.099);
    }else{
     float cracks=1.-smoothstep(.22,.396,light);
     c*=1.+.67*grain-.39*nearWork*cracks;
     c+=vec3(.11,.059,.017)*bevel*sky;
    }
   }
  }
`;

// The rig is a set of non-indexed parts. Appending to a static part costs
// no extra draws. Preserve the high surface bit on already-finished lords.
function inlay(o,draw){
 const m=new Forge(),g=o.geometry;
 draw(m);
 if(!m.tags.length)return;
 if(g.attributes.surface.getX(0)>=128)for(let i=0;i<m.tags.length;i++)m.tags[i]+=128;
 for(const [name,list] of [['position',m.pos],['normal',m.norm],['pigment',m.tone],['surface',m.tags],['uv',m.uv]]){
  const old=g.attributes[name],a=new old.array.constructor(old.array.length+list.length);
  a.set(old.array);a.set(list,old.array.length);
  g.setAttribute(name,new BufferAttribute(a,old.itemSize,old.normalized));
 }
 g.computeBoundingSphere();g.boundingBox=null;
}
function feather(m,a,b,w,c,trim=gold){
 const line=path(5,t=>shift(lerp(a,b,t),0,.11*sin(PI*t)*Math.sign(b[1]-a[1]),w*sin(t*PI)*.56));
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0])+PI*.5;
 for(const s of sides){
  const edge=line.map((v,i)=>ray(v,s*w*[.16,.68,1,.73,.45,.017][i],angle,-w*.48));
  for(let j=0;j<5;j++)m.quad(line[j],line[j+1],edge[j+1],edge[j],tint(c,(s===1?.89:1.07)+j*.041),CLOTH);
  for(let i=2;i<5;i++)m.tri(line[i-1],shift(line[i],0,0,.003),shift(edge[i],0,0,.005),tint(c,1.19),CLOTH);
 }
 m.tube(line,[.011,.012,.01,.009,.005,.001],trim,METAL,4);
}
// Padded cape with a scalloped edge. Two strips overlap at the clasp.
function mantle(m,p,w,h,d,k,colour=k.cloth[1]){
 const point=(t,v)=>shift(p,w*t*(.69+.437*v),-h*v+(.14*cos(t*PI*3.5)+.126*Math.abs(t))*h*v**3,
  -d*v+.061*cos(t*11+.59*v)*v+.125*t*t);
 for(let j=0;j<5;j++)for(let i=0;i<20;i++){
  const u=i/10-1,v=j/5;
  m.quad(point(u,v),point(u+.1,v),point(u+.1,v+.2),point(u,v+.2),tint(colour,.89+.322*cos(u*11)),CLOTH);
 }
 for(const t of [-1,-.938,.938,1])m.tube(path(6,u=>point(t,u)),.011,gold,METAL,4);
 for(const v of [1,.905])m.tube(path(24,u=>point(2*u-1,v)),.011,v===1?gold:k.cloth[2],METAL,4);
}
function gorget(m,p,w,k,clasp=true){
 for(const s of sides){
  const end=clasp?p:shift(p,s*.102,.031,-.022);
  m.tube([shift(p,s*w,.128,-.21),shift(p,s*w*.62,.073,-.06),end],[.057,.051,.031],k.edge[0],ENAMEL,7);
  m.tube([shift(p,s*w,.141,-.19),shift(p,s*w*.62,.078,-.006),shift(end,0,0,.036)],.014,gilt,METAL,5);
 }
 if(clasp)seal(m,shift(p,0,0,.046),Math.min(.114,w*.326),k,6);
}
function crest(m,p,w,h,k){
 for(let i=-2;i<=2;i++){
  const a=shift(p,i*w*.067,0,0),b=shift(p,i*w*.529,h*(1-.151*Math.abs(i)),-h*(.5+.05*i));
  feather(m,a,b,w*.25,i===0?k.cloth[2]:i%2?k.cloth[1]:k.cloth[0]);
 }
}
function scale(m,a,b,w,c,tag=STEEL){
 const tip=shift(lerp(a,b,.42),0,0,w*.72);
 const q=(s)=>shift(lerp(a,b,.48),s*w,0,.009);
 for(const s of sides){
  m.tri(a,q(s),tip,c,tag);m.tri(q(s),b,tip,tint(c,s<0?.86:1.06),tag);
  m.tube([a,q(s),b],w*.079,gold,METAL,4);
 }
}
function thorn(m,a,b,w,c=ivory){
 const p=lerp(a,b,.526);
 m.tube([a,shift(p,0,-w,.018),b],[w,w*.561,.002],c,HORN,7);
 m.rod(a,lerp(a,shift(p,0,-w,.018),.316),w*1.14,w,gold,METAL,7);
}

// Crypt creatures. Broken pinions, funerary masks and green votive glass.
const crypt={
 ploughman(on,k){
  on('Trunk',m=>{
   mantle(m,[0,.711,-.217],.49,1.108,.213,k);
   gorget(m,[0,.471,.228],.34,k);
  });
  on('Ox skull',m=>{
   for(const s of sides){
    // The old yoke continues into a second pair of swept-back tines.
    m.tube([[s*.253,.169,-.048],[s*.441,.305,-.068],[s*.484,.52,-.178],[s*.396,.637,-.31]],[.083,.066,.036,.003],bone,HORN,9);
    thorn(m,[s*.441,.305,-.068],[s*.625,.487,-.043],.044);
    m.rod([s*.272,.185,-.052],[s*.373,.265,-.062],.096,.079,brass,METAL,9);
   }
   scale(m,[0,.298,.115],[0,.029,.298],.116,k.edge[0],ENAMEL);
   m.oval([0,.178,.278],[.049,.072,.034],k.glint,GLOW,8,5);
  });
 },
 kennelHound(on,k){
  on('Wax body',m=>{
   // Small overlapping lappets leave the forward shoulder and the
   // back of the hock free. Pin everything to the moving rib cage.
   for(const s of sides)for(let i=0;i<4;i++){
    const z=.244-i*.141,x=.204-.021*Math.abs(i-1.5);
    const point=(dx,y,dz)=>[s*(x+dx),y,z+dz];
    const edge=[point(-.073,.164,.086),point(-.073,.164,-.081),
     point(.043,.037,-.118),point(.053,-.085,-.146),
     point(.062,-.16,-.082),point(.068,-.082,.031),point(.049,.036,.056)];
    const peak=point(.108,.017,-.043);
    m.join(edge,edge.map(p=>lerp(p,peak,.105)),gold,METAL);
    m.fan(edge.map(p=>lerp(p,peak,.105)),i%2?'862127':'4b1930',ENAMEL,peak);
    m.tube([edge[0],peak,edge[4]],[.005,.009,.002],gilt,METAL,5);
    m.oval(peak,[.014,.017,.016],gold,METAL,6,3);
   }
  });
  on('Head',m=>{
   for(const s of sides){
    feather(m,[s*.142,.101,-.031],[s*.281,.268,-.278],.061,'ae2b1d');
   }
  });
 },
 candleHound(on,k){
  on('Wax body',m=>{
   // The embroidered pall follows the ribs. Three scallops shelter the
   // old chains, with a brass teardrop on each point.
   for(const s of sides){
    const at=(t,u,d=0)=>{
     const a=.502+1.63*u,z=.324*t-.04*u;
     const w=.266*Math.sqrt(1-(z/.555)**2);
     return [s*(w*sin(a)+.045*u+d),.026+.211*cos(a)+(.023*cos(3*PI*t)-.031)*u**3,z];
    };
    for(let i=0;i<30;i++)for(let j=0;j<9;j++){
     const a=i/15-1,b=a+1/15,v=j/9,w=(j+1)/9;
     const c=j===8?k.cloth[0]:tint('8f2023',.87+.23*cos(a*3*PI));
     m.quad(at(a,v),at(b,v),at(b,w),at(a,w),c,CLOTH);
    }
    for(const y of [.88,1])m.tube(path(40,t=>at(2*t-1,y,.006)),y===1?.007:.004,gold,METAL,5);
    for(const x of [-1,-.34,.34,1]){
     m.tube(path(10,t=>at(x,t,.006)),.007,gilt,METAL,6);
     const p=at(x,1,.006);
     m.tube([p,shift(p,0,-.037),shift(p,0,-.072)],[.008,.018,.001],gold,METAL,7);
    }
    for(const x of [-.67,0,.67]){
     const p=at(x,.568,.016);
     for(let i=0;i<8;i++){
      const a=TAU*i/8,r=i%2?.042:.065;
      const q=shift(p,0,r*cos(a),r*sin(a));
      m.tube([p,lerp(p,q,.58),q],[.005,.011,.001],gilt,METAL,5);
     }
     m.oval(p,[.017,.025,.025],gold,METAL,9,6);
     m.oval(shift(p,s*.013),[.012,.017,.017],k.glint,ENAMEL,9,6);
    }
   }
  });
  on('Head',m=>{
   for(const s of sides)feather(m,[s*.14,.134,.013],[s*.249,.267,-.192],.041,'a51c24');
  });
 },
 tearGlass(on,k){
  on('Iron corona',m=>{
   for(let i=0;i<8;i++){
    const a=i*PI/4+.39,p=arc(zero,a,.427,.005);
    m.rod(p,arc(zero,a,.524,.213),.062,.012,brass,METAL,7);
    if(cos(a)>.83)continue;
    const drop=arc(zero,a,.439,-.331-.146*(i%2));
    strut(m,p,drop,.012,gilt);
    m.lathe(drop,[[-.149,.006],[-.067,.064],[.009,.043],[.07,.007]],j=>j===1?'3d84c1':'9bfaf6',ENAMEL,6);
   }
  });
  on('Glass drop',m=>{
   for(const s of sides)feather(m,[s*.189,.023,.08],[s*.444,-.376,-.074],.091,'4fa4c9',silver);
  });
 },
 graveHeron(on,k){
  on('Winding sheet',(m,s)=>{
   for(let j=0;j<6;j++){
    const a=[s*(.064+j*.069),.082,-.115],b=[s*(.187+j*.127),-.832+.116*j,-.469];
    feather(m,a,b,.088,['335084','5279a7','83baba','d3e7ed','dfeeff','9adbd0'][j],silver);
   }
  });
  on('Head',m=>{
   for(const s of sides)feather(m,[s*.055,.05,-.019],[s*.169,.234,-.521],.047,'94e4da',ivory);
  });
 },
 ropePenitent(on,k){
  on('Hood',m=>{
   // A three-strand barbed wreath, sloped down across the temples.
   for(let j=0;j<3;j++)m.tube(path(24,t=>arc(zero,t*TAU,.212+.009*sin(t*TAU*4+j*2),.25+.03*sin(t*TAU*4+j*2)+.055*cos(t*TAU))),.024,j?brass:'9a4632',METAL,6);
   for(let j=0;j<12;j++){
    const a=j*PI/6;
    thorn(m,arc(zero,a,.204,.266+.049*cos(a)),arc(zero,a+.23,.31,.327+.088*(j%2)),.023,bone);
   }
  });
  on('Sackcloth',m=>mantle(m,[0,.981,-.222],.42,.888,.24,k,'812d36'));
 },
 drownedBell(on,k){
  on('Bell',m=>{
   for(const s of sides){
    m.tube([[s*.204,.711,0],[s*.39,.913,0],[s*.28,1.119,0],[0,1.038,0]],.054,brass,METAL,7);
    for(let j=0;j<3;j++){
     const q=[s*.337,.236+j*.102,.026];
     thorn(m,q,shift(q,s*(.294-.063*j),.136+j*.067,-.119),.087,k.edge[1]);
    }
   }
   seal(m,[0,.485,.334],.154,k,8);
  });
 },
 sexton(on,k){
  on('Coat',m=>{
   mantle(m,[0,.494,-.18],.378,.889,.209,k,'48334e');
   gorget(m,[0,.298,.241],.226,k);
  });
  on('Skull',m=>crest(m,[-.126,.261,-.069],.221,.264,k));
 },
 crawlingHand(on,k){
  on('Palm',m=>{
   for(let j=0;j<3;j++){
    const q=[0,.135-.024*j,.085-j*.155];
    m.lathe(q,[[-.045,.259,.103],[.027,.233,.09],[.062,.149,.071]],i=>i?brass:k.edge[0],METAL,10);
   }
  });
  on('Finger',m=>thorn(m,[0,-.069,.177],[0,.176,.323],.045,bone));
 }
};

export function outfit(actor,hall,k){
 const {root,type,id}=actor;
 const shapes=type==='candleHound'&&hall.siege?crypt.kennelHound:type?(crypt[type]||foundry[type]||court[type]):regent;
 const guard=hall.foes.find(foe=>foe.key===id);
 const on=(name,stroke)=>{
  let i=0;
  root.traverse(o=>{
   if(o.name!==name||!o.isMesh)return;
   const side=Math.sign(o.position.x)||(i%2?1:-1);
   inlay(o,m=>stroke(m,side,i++));
  });
 };
 shapes?.(on,k,guard?.keeper);
 const place=hall.diorama||hall.place;
 if(place==='bloom'){
  // Tiny amber pollen sacs on the base of each moving blade and filament.
  on(type==='gulletLily'?'Stamens':'Leaf joint',m=>{
   for(let i=0;i<16;i++){
    const a=TAU*i/16,p=type==='gulletLily'?[1.11*sin(a),1.11*cos(a),.61]:arc(zero,a,.22,.33);
    m.oval(p,[.038,.058,.039],i%3?gilt:k.glint,GLOW,6,4);
   }
  });
 }
 if(place)livery(place,type,on,k,guard?.keeper);
}

// Fixed to the moving joint of each figure, in its rest pose. Each guard
// carries a motif from the landmark it protects.
function livery(place,type,on,k,keeper){
 if(type==='crownlessKnight'){
  on('Hanging crown',m=>{
   if(place==='ship'){
    // A black cocked hat with a scalloped gold braid and a sea-glass anchor.
    const brim=(t,v)=>{
     const a=t*TAU,r=.19+v*(.193-.047*cos(a*3));
     return arc(zero,a,r,.074+v*(.111+.096*cos(a*3)));
    };
    for(let i=0;i<30;i++){
     const a=i/30,b=(i+1)/30;
     m.quad(brim(a,0),brim(a,1),brim(b,1),brim(b,0),'212139',CLOTH);
    }
    for(const v of [.83,1])m.tube(path(30,t=>brim(t,v)),.012,gilt,METAL,5);
    const p=[0,.203,.33];
    m.ring(p,.028,.046,k.glint,GLOW,12,'xy');
    strut(m,p,shift(p,0,-.157),.015,gilt);
    m.tube(path(8,t=>shift(p,.16*(t-.5),-.152+.061*(2*t-1)**2)),.014,gilt,METAL,5);
    for(let i=0;i<3;i++)feather(m,[.208,.17,.029],[.527-.108*i,.352+.118*i,-.199],.087,i===1?k.glint:k.cloth[2]);
   }else{
    // Fans of blue swallow feathers on the Voivode, red on the captain.
    for(const s of sides)for(let i=0;i<4;i++){
     const p=[s*.138,.074,-.105];
     feather(m,p,shift(p,s*(.137+.087*i),.57-.086*i,-.127),.08,i===3?ivory:k.cloth[i%2+1]);
    }
   }
  });
  on('Empty plate',m=>mantle(m,[0,.501,-.262],.472,.973,.278,k));
 }
 if(type==='hollowUsher'&&place==='abbey')on('Door frame',m=>{
  // The abbot wears a cloisonné mitre with a bell on each ribbon.
  const p=[0,1.119,.033];
  m.lathe(p,[[0,.165,.096],[.17,.23,.106],[.256,.196,.1],[.438,.016,.027]],k.cloth[1],ENAMEL,12);
  for(const s of sides){
   m.tube([shift(p,s*.16,0,.026),shift(p,s*.172,.217,.078),shift(p,0,.441,.027)],.019,gold,METAL,5);
   const pin=shift(p,s*.244,.117);
   m.tube([shift(p,s*.127,.109),pin,shift(pin,0,-.196)],.013,gilt,METAL,5);
   m.lathe(shift(pin,0,-.316),[[0,.078],[.028,.057],[.098,.041],[.123,.013]],gold,METAL,10);
   m.oval(shift(pin,0,-.322),[.026,.041,.026],k.glint,GLOW,7,5);
  }
  seal(m,shift(p,0,.183,.111),.108,k);
 });
 if(type==='starReader'&&place==='falls'&&keeper)on('Telescope',m=>{
  // A water clock of teardrops around the lens.
  for(let i=0;i<8;i++){
   const p=ray([0,0,-.162],.43,PI/4*(i+.5)),q=ray(p,.203,PI/4*(i+.5));
   m.rod(p,q,.061,.001,k.cloth[2],ENAMEL,7);
   m.oval(p,[.047,.057,.044],k.glint,GLOW,7,5);
  }
 });
 if(type==='drownedBell'&&place==='swamp')on('Bell',m=>{
  // Reeds have taken root in the handle. The open marsh lily faces front.
  for(const s of sides)for(let j=0;j<4;j++){
   const a=[s*.227,.722,-.051],b=[s*(.226+.102*j),1.457-.153*j,-.124];
   m.tube([a,shift(lerp(a,b,.6),-s*.057,.062),b],[.026,.018,.012],'697644',HORN,6);
   m.rod(b,shift(b,s*.039,.129),.044,.028,j%2?'9a4e26':'d38031',HORN,8);
  }
  const p=[0,.913,.162];
  m.rod([0,.672,.11],p,.041,.029,'546238',HORN,7);
  for(let i=0;i<10;i++){
   const q=ray(p,i%2?.198:.243,i*PI/5,i%2?.062:0);
   m.tube([p,lerp(p,q,.66),q],[.019,.058,.002],i%2?'f5ceba':'fff3e1',ENAMEL,6);
  }
  m.oval(shift(p,0,0,.045),[.078,.078,.054],gold,METAL,9,5);
 });
 if(type==='ploughman'&&place==='forest')on('Ox skull',m=>{
  // Oak tines mirror the white stag on the forest arch.
  for(const s of sides){
   const b=[s*.479,.442,-.144],q=[s*.669,.724,-.128];
   m.tube([b,shift(b,s*.145,.085),q,shift(q,-s*.073,.174,-.067)],[.053,.052,.034,.002],ivory,HORN,7);
   for(let j=0;j<2;j++)thorn(m,shift(q,0,-j*.133),shift(q,s*(.132+j*.028),.132-j*.153),.033);
   for(let i=0;i<3;i++){
    const p=shift(b,s*.117,i*.026);
    feather(m,p,shift(p,s*(.211-.034*i),-.176+.085*i,.033),.042,i%2?'688247':'c85229');
   }
  }
 });
 if(type==='graveHeron'&&(place==='swamp'||place==='forest'||place==='falls')){
  on('Winding sheet',(m,s)=>{
   for(let i=0;i<3;i++){
    const p=[s*.09,.046,-.034],q=[s*(.691-.062*i),.137-.189*i,-.355-.108*i];
    feather(m,p,q,.068,i===1?k.cloth[1]:k.cloth[2]);
   }
  });
 }
 if(place==='desert'){
  if(type==='titheTaker')on('Collector’s mask',m=>{
   // Lapis headcloth, sunrise fan and the key to the buried door.
   for(const s of sides)for(let i=0;i<3;i++){
    feather(m,[s*.101,.123,-.033],[s*(.42-.079*i),.312+.118*i,-.071],.081,i%2?k.edge[2]:k.edge[1]);
    scale(m,[s*(.162+.036*i),.064,.026],[s*(.198+.053*i),-.284+.061*i,.083],.041,i%2?gold:k.edge[1],ENAMEL);
   }
   seal(m,[0,.31,.069],.124,k);
   const p=[-.182,-.056,.118];
   m.ring(p,.05,.077,gilt,METAL,12,'xy');
   m.rod(shift(p,0,-.068),shift(p,0,-.322),.021,.021,gold,METAL,7);
   for(const h of [.246,.31])m.box(shift(p,-.034,-h),[.088,.03,.044],gilt,METAL);
  });
  if(type==='anvilBeetle')on('Wing case',(m,s)=>{
   for(let j=0;j<3;j++)feather(m,[s*.087,.21,-.254],[s*(.628-.11*j),.299+.085*j,-.521-.097*j],.105,j%2?k.edge[2]:k.edge[1]);
  });
 }
}


// Foundry sentries. Overlapping copper, clinker and refractory enamel.
const foundry={
 anvilBeetle(on,k){
  on('Wing case',(m,s)=>{
   for(let i=0;i<4;i++){
    const a=[s*.045,.292-i*.021,-.134-i*.143],b=[s*(.411+.043*cos(i)),.072,-.297-i*.14];
    const p=shift(lerp(a,b,.48),0,.121,0);
    m.panel([a,shift(a,0,-.021,-.141),shift(p,0,0,-.121),b,p],i%2?'6d2924':'a64424',ENAMEL,.016,brass);
    m.tube([a,p,b],.021,i===1?amber:gold,i===1?GLOW:METAL,5);
   }
  });
  on('Anvil head',m=>{
   for(const s of sides)m.tube([[s*.223,-.019,.281],[s*.369,.012,.495],[s*.302,.1,.684],[s*.18,.19,.747]],[.082,.069,.044,.005],steel,STEEL,9);
  });
 },
 bellowsGolem(on,k){
  on('Furnace',m=>{
   for(const s of sides){
    const p=[s*.346,.67,-.11];
    for(let i=0;i<2;i++){
     const q=shift(p,.176*s*i,.184*i,-.064);
     m.tube([q,shift(q,s*.08,.355),shift(q,s*.217,.462),shift(q,s*.217,.672)],[.104,.11,.114,.143],i?steel:'9c4c28',METAL,9);
     m.lathe(shift(q,s*.217,.599),[[0,.146],[.054,.174],[.12,.172],[.128,.108]],j=>j%2?brass:steel,METAL,10);
     m.lathe(shift(q,s*.217,.729),[[0,.101],[.027,.079],[.051,.039]],j=>j?'ffda72':'ec630f',GLOW,10);
    }
   }
  });
  on('Hammer arm',(m,s)=>{
   for(let j=0;j<3;j++){
    const p=[s*.072,-.067*j,.109*j];
    m.lathe(p,[[0,.179,.162],[.026,.192,.165],[.142,.137,.121],[.181,.067,.045]],(i,n)=>i?steel:brass,METAL,8);
   }
  });
 },
 crucibleEye(on,k){
  on('Yoke',m=>{
   // Unequal rays turn with the gaze, leaving the eyelid free to blink.
   for(let i=0;i<11;i++){
    const p=[0,.246,-.061],a=i*PI/10;
    const b=ray(p,.523,a),tip=ray(p,i%2?.722:.845,a);
    m.panel([b,ray(p,.584,a-.105),tip,ray(p,.584,a+.105)],i%2?'ac4525':brass,METAL,.057,gilt);
    m.tri(shift(b,0,0,.008),ray(p,.622,a-.071,.013),shift(tip,0,0,.017),i%2?amber:gold,i%2?GLOW:METAL);
   }
  });
  on('Crucible',m=>{
   for(const s of sides)for(let i=0;i<3;i++){
    const a=[s*(.162+.076*i),-.058,.341-.057*i];
    m.tube([a,shift(a,s*.04,-.157,.032),shift(a,s*.019,-.24-i*.076,.008)],[.052,.028,.007],i===1?amber:'c3410c',GLOW,7);
   }
  });
 },
 wireDancer(on,k){
  on('Spool skirt',m=>{
   for(let j=0;j<12;j++){
    const a=j*PI/6,at=(d,h,b=0)=>arc(zero,a+b,d,h);
    const l=at(.375,-.036,-.242),h=at(.375,-.036,.242),p=at(.302,.071),q=at(.492,-.22-(j%2)*.109,.081);
    m.tri(p,l,q,j%2?'b5371f':coal,CLOTH);m.tri(q,h,p,j%2?'802429':'643345',CLOTH);
    m.tube([l,q,h],.012,gold,METAL,4);
   }
  });
  on('Bodice',m=>{
   for(const s of sides)for(let j=0;j<3;j++)
    feather(m,[s*.059,.27,-.056],[s*(.341+.061*j),.762-j*.149,-.197-j*.053],.083,j===1?amber:k.cloth[1]);
  });
 },
 titheTaker(on,k){
  on('Purse',m=>{
   // Bound ledgers serve as the counterweight for the scales.
   for(let i=0;i<3;i++){
    const y=.378+i*.193,w=.667-i*.085;
    m.box([0,y,-.432],[w,.155,.348],'cfaa72',HORN);
    for(const u of sides)m.box([0,y+u*.079,-.442],[w+.031,.03,.371],i%2?'2a6355':'753532',ENAMEL);
   }
   for(const s of sides)m.box([.167*s,.555,-.634],[.054,.607,.046],brass,METAL);
  });
  on('Collector’s mask',m=>{
   for(const s of sides)feather(m,[s*.094,.087,.012],[s*.273,.352,-.032],.077,'c1662a');
  });
 },
 sootWraith(on,k){
  on('Face of smoke',m=>{
   for(const s of sides)for(let i=0;i<4;i++){
    const a=[s*.061,-.09,.072-i*.032],p=[s*(.161+i*.072),-.206,-.147*i],b=shift(p,s*.081,-.496-i*.06,.191);
    m.tube([a,p,shift(b,-s*.113,.226),b],[.107,.099,.056,.003],i%2?coal:'493d54',CLOTH,7);
    m.tube([shift(p,0,0,.099),shift(b,-s*.119,.224,.046),b],[.019,.027,.003],i%2?'af3925':'fb7028',GLOW,5);
   }
  });
  on('Ash hand',(m,s)=>{for(let i=0;i<3;i++)thorn(m,[s*(i-1)*.052,.045,.159],[s*(i-1)*.117,.183,.393],.033,'c35839')});
 }
};

// The court brings its ceremonial costumes into the garrisons as well.
const court={
 crownlessKnight(on,k,keeper){
  on('Pauldron arm',(m,s)=>{
   for(let i=0;i<3;i++){
    const q=[s*(.035+.049*i),.01-.092*i,.029*i];
    m.lathe(q,[[0,.208,.222],[.04,.208,.211],[.12,.175,.182],[.177,.081,.105]],j=>j?i===1?k.edge[1]:steel:gold,i===1?ENAMEL:STEEL,10,-.25,.34);
   }
   for(let i=0;i<4;i++){
    const a=[s*.038,.102,-.034*i],b=[s*(.249+.062*i),.688-.13*i,-.346];
    feather(m,a,b,.085,i%2?k.cloth[1]:k.cloth[2],gilt);
   }
  });
  on('Empty plate',m=>{
   gorget(m,[0,.34,.226],.267,k,false);
   for(const s of sides)scale(m,[s*.168,.164,.191],[s*.27,-.29,.175],.106,k.edge[0]);
  });
  on('Hanging crown',m=>{
   for(let j=0;j<7;j++){
    const a=TAU*j/7;
    m.rod(arc(zero,a,.148,.08),arc(zero,a,.236,j%2?.227:.291),.039,.004,gold,METAL,6);
    m.oval(arc(zero,a,.173,.079),[.032,.049,.03],k.glint,GLOW,7,4);
   }
   if(keeper){
    m.ring([0,.078,-.193],.317,.347,gilt,METAL,28,'xy');
    for(let j=0;j<7;j++)star(m,ray([0,.078,-.177],.335,j*PI/6),.069,k.edge[2],4);
   }
  });
 },
 winterRook(on,k){
  on('Tower',m=>{
   for(let j=0;j<4;j++){
    const a=PI*.25+j*PI*.5,p=arc(zero,a,.459,.701);
    m.lathe(p,[[0,.061],[.083,.116],[.394,.104],[.469,.13],[.531,.128],[.55,.079]],
     i=>i%2?silver:k.edge[0],STEEL,8);
    m.lathe(shift(p,0,.55),[[0,.148],[.122,.092],[.282,.019]],i=>i?gilt:k.cloth[1],ENAMEL,8);
    m.oval(shift(p,0,.817),[.034,.054,.034],k.glint,GLOW,6,4);
   }
   for(const s of sides)for(let i=0;i<3;i++){
    const p=[s*(.24+.049*i),.703,.334-i*.099];
    m.rod(p,shift(p,s*.018,-.192-i*.084,.033),.042,.001,'c8f9fa',ENAMEL,6);
   }
  });
 },
 choirOfTeeth(on,k){
  on('Singing mask',(m,s,i)=>{
   const c=['63204e','312761','24306c'][i%3];
   for(let j=-2;j<=2;j++){
    const a=PI/2+j*.44;
    const q=ray([0,.04,-.068],.151,a);
    m.rod(q,ray(q,.129-.021*Math.abs(j),a),.042,.005,c,ENAMEL,7);
    m.oval(ray(q,.136-.02*Math.abs(j),a),[.027,.034,.028],gilt,METAL,6,3);
   }
   m.ring([0,.04,-.093],.209,.227,gold,METAL,20,'xy',-.33,PI+.33);
  });
  on('Shared gown',m=>gorget(m,[0,.52,.311],.352,k,false));
 },
 starReader(on,k,keeper){
  on('Star chart gown',m=>{
   mantle(m,[0,.902,-.191],.411,.793,.227,k);
   for(const s of sides){
    const a=[s*.124,.812,-.114];
    for(let j=0;j<4;j++)feather(m,a,[s*(.287+.097*j),1.51-.122*j,-.398],.092,j%2?k.cloth[2]:k.cloth[1],gilt);
   }
  });
  on('Telescope',m=>{
   const p=[0,0,.466];
   m.ring(p,.116,.152,brass,METAL,16,'xy');
   for(let j=0;j<12;j++)disk(m,ray(p,.138,j*PI/6,.011),.014,gilt,METAL,5);
   if(keeper){
    m.ring([0,0,-.174],.412,.435,gold,METAL,32,'xy');
    for(let i=0;i<8;i++)star(m,ray([0,0,-.169],.431,i*PI/4),i%2?.061:.095,k.cloth[2],4);
   }
  });
 },
 hollowUsher(on,k,keeper){
  on('Door frame',m=>{
   for(const s of sides){
    const p=[s*.366,.831,-.045];
    for(let i=0;i<3;i++)feather(m,p,shift(p,s*(.166+.088*i),.536-.143*i,-.05),.083,i===1?gilt:k.cloth[2]);
   }
   const p=[0,1.161,-.093];
   const w=keeper?.29:.212;
   m.ring(p,w-.021,w,gilt,METAL,28,'xy');
   for(let j=0;j<7;j++){
    const a=PI*j/6;
    m.rod(ray(p,w,a),ray(p,w+(j%2?.122:.063),a),.03,0,gold,METAL,5);
   }
   seal(m,shift(p,0,.089,.095),.126,k,8);
  });
 },
 glassLeviathan(on,k){
  on('Glass mantle',m=>{
   for(let j=0;j<9;j++){
    const l=j/8,z=.412-.892*l,h=.299+.214*sin(l*PI),p=[0,.137,z];
    m.panel([p,[0,h,z-.164],[0,h*.736,z-.193],[0,.099,z-.148]],j%2?'217b94':'57a4c2',ENAMEL,.026,gilt);
    strut(m,p,[0,h,z-.164],.016,k.glint);
   }
   for(const s of sides)m.tube([[s*.11,.038,.544],[s*.203,.252,.336],[s*.264,.284,-.057],[s*.371,.428,-.281]],[.052,.038,.022,.002],gilt,METAL,7);
  });
  on('Fin',(m,s)=>{
   for(let j=0;j<4;j++){
    const p=[s*.125,.039,.196-j*.083];
    feather(m,p,[s*(.579+.071*j),.032+.078*j,-.067-j*.146],.067,j%2?'196c8c':'79e8e1',silver);
   }
  });
 },
 royalGuard(on,k){
  on('Tabard',m=>{
   mantle(m,[0,.857,-.171],.454,.796,.237,k);
   gorget(m,[0,.54,.254],.344,k,false);
  });
  on('Tower shield',m=>{
   for(const s of sides)for(let i=0;i<3;i++){
    const a=[s*.167,.14-.102*i,.016],b=shift(a,s*.197,.186,-.017);
    m.panel([a,b,shift(b,-s*.043,-.126),shift(a,0,-.102)],i%2?brass:k.edge[1],METAL,.036,gilt);
   }
   m.ring([0,.05,.048],.115,.134,k.cloth[1],ENAMEL,20,'xy');
  });
  on('Sun helm',m=>crest(m,[0,.223,-.029],.231,.332,k));
 },
 royalHerald(on,k){
  on('Triple horn',m=>{
   for(const s of sides)for(let j=0;j<4;j++){
    feather(m,[s*.102,.206,-.164],[s*(.176+j*.139),.755-j*.107,-.227],.091,j%2?k.cloth[2]:k.cloth[1]);
   }
  });
  on('Livery',m=>gorget(m,[0,.238,.321],.246,k));
 }
};

// Boss pieces use the very same joints as the attacks. In particular the
// lion loses his inner flame with the fonts, and each royal form keeps its
// own costume during the mid-battle changeover.
function regent(on,k){
 on('Shoulders of the bishop',m=>{
  for(const s of sides){
   for(let j=0;j<5;j++){
    const x=s*(.694+.192*j);
    scale(m,[x,.516,.357-j*.024],[x+s*.194,-.396+.119*j,.742-j*.044],.183,j%2?'573452':'356067',ENAMEL);
   }
   for(let j=0;j<4;j++){
    const a=[s*(.851+.14*j),.362,-.089];
    thorn(m,a,shift(a,s*(.166+.091*j),.728-.106*j,-.286),.103,bone);
   }
   const links=path(14,t=>[s*(.23+t*.897),.047-.292*sin(t*PI)+.197*t,.811-.286*t*t]);
   m.tube(links,.021,gilt,METAL,6);
   for(const p of links)m.oval(p,[.052,.062,.05],p[1]<-.1?k.edge[2]:ivory,ENAMEL,7,4);
  }
  seal(m,[0,.063,.875],.261,k,9);
 });
 on('Head of Othrak',m=>{
  for(const s of sides){
   const a=[s*.467,.114,.102];
   m.tube([a,shift(a,s*.066,-.242,.023),shift(a,s*.153,-.644,-.204)],[.084,.087,.028],k.edge[1],CLOTH,8);
   m.oval(shift(a,s*.148,-.638,-.196),[.081,.093,.078],k.glint,GLOW,8,4);
  }
 });
 on('Iron mane',m=>{
  for(let j=0;j<21;j++){
   const a=j*TAU/21,p=ray([0,0,.039],.722,a),q=ray([0,0,.023],1.193,a+.041),tip=ray([0,0,-.35],j%2?1.719:1.512,a+.206);
   for(const s of sides){
    const side=ray([0,0,-.146],1.186,a+.128*s+.045);
    m.tri(p,q,side,s>0?'6f291f':'45313a',ENAMEL);
    m.tri(q,side,tip,s>0?'cd5b21':'a74221',METAL);
    m.tube([p,side,tip],[.031,.021,.007],j%3?brass:gilt,METAL,6);
   }
   m.tube([p,q,tip],[.039,.063,.008],j%2?'ff8b19':'f1bb57',METAL,7);
  }
 });
 on('Mane flame',(m,s,i)=>{
  // A wisp inside the outer flame, attached to the animated tongue.
  if(i>=38||i%2)return;
  const h=i<20?.942:.651;
  m.tube([[0,.066,.131],[.103,h*.369,.192],[.087,h*.71,.137],[-.062,h,.062]],[.049,.077,.063,.004],i%4?'ffc338':'ff8514',GLOW,6);
 });
 on('Burning paw',m=>{
  for(let i=-1;i<=1;i++){
   const p=[.319*i,.34,.474-.152*Math.abs(i)];
   m.lathe(p,[[-.046,.191,.274],[.037,.223,.247],[.137,.176,.236],[.196,.064,.17]],j=>j===1?brass:coal,METAL,9);
   thorn(m,shift(p,0,.076),shift(p,i*.1,.477,-.214),.096,'d98a32');
  }
 });
 on('Royal mantle',m=>{
  for(const s of sides){
   for(let j=0;j<7;j++){
    const x=1.181+j*.186,p=[s*x,.48-.093*j,.72-.081*j];
    feather(m,p,shift(p,s*(.274+.069*j),1.129-.184*j,-.49),.246,j%2?'a785cc':k.edge[1],gilt);
   }
   const end=[s*1.889,-.126,.94];
   const line=path(14,t=>lerp([s*.362,-.41,1.24],end,t).map((v,i)=>i===1?v-.4*sin(t*PI):v));
   m.tube(line,.036,gold,METAL,7);
   for(let i=1;i<14;i+=2)m.rod(line[i],shift(line[i],0,-.135-(i%3)*.079),.059,.005,k.edge[2],ENAMEL,7);
   seal(m,end,.245,k,8);
  }
 });
 on('Back of the throne',m=>{
  for(const s of sides)for(let j=0;j<5;j++){
   const p=[s*(1.44-.124*j),2.377+.456*j,.117];
   thorn(m,p,shift(p,s*.974,.827,.187),.218,j%2?gold:k.cloth[1]);
   seal(m,shift(p,0,0,.249),.161,k,6);
  }
 });
 on('Parade armour',m=>{
  for(const s of sides)for(let j=0;j<4;j++){
   const p=[s*(1.27+.316*j),2.12-.068*j,.465];
   scale(m,p,shift(p,s*.276,-1.71+.18*j,.322),.304,j%2?k.edge[0]:gold,ENAMEL);
   seal(m,shift(p,s*.096,-.566,.269),.125,k,6);
  }
 });
 on('Star crown',m=>{
  for(let j=0;j<12;j++){
   const a=j*TAU/12;
   const p=arc(zero,a,.814,.246);
   m.rod(p,arc(zero,a,.998,.717+j%2*.387),.068,.005,j%2?gold:gilt,METAL,8);
   m.oval(p,[.091,.108,.096],j%2?k.edge[2]:k.edge[1],ENAMEL,9,5);
  }
 });
}
