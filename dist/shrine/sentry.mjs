// The Ridge Sentry wears the flight feathers of a marsh ibis. The same broken
// gold quill is repeated on the bow limbs, the shoulder guard and the cloak.
import * as T from './vendor/three.module.min.js';
import {portraitInk} from './portrait-ink.mjs';
import {paintSentry} from './painted-head.mjs';
import {Forge,PI,TAU,sin,cos,mix,clamp,add,sub,mul,lerp,shift,unit,cross,zero,rng,blend,
  METAL,CLOTH,GLAZE,WOOD,SKIN,ENEMY,gold,gilt,brass,ivory} from './forge.mjs';

import {boot,shoulder as pauldron,loft} from './patrol-armour.mjs';
import {LEATHER,ENAMEL,BROCADE,STEEL,FUR} from './materials.mjs';

const ink='0e1e21',black='132826',jade='255248',sage='719383',mist='a1b99a',
  cream='fbebbe',scarlet='e43c16',red='a72310',russet='751812',hide='492720';
const metal=(m,path,r,c=gold,n=5)=>m.tube(path,r,c,METAL,n);
const row=(n,point)=>Array.from({length:n+1},(_,i)=>point(i/n));
const ribbon=(m,n,p,c,tag=CLOTH)=>{
  const left=row(n,t=>p(t,-1)),right=row(n,t=>p(t,1));
  m.join(left,right,c,tag,false);
};
function gem(m,p,r,c=scarlet){
  // Cut a cabochon into its own bezel. Only the exposed face catches
  // the light, leaving enough geometry for the eyes and cheekbones.
  const stone=(k,z)=>Array.from({length:r<.01?6:10},(_,i)=>{
    const t=TAU*i/(r<.01?6:10);
    return shift(p,r*k*sin(t),r*1.17*k*cos(t),r*z);
  });
  const rim=stone(1,.17),edge=stone(.76,.39),top=stone(.39,.65);
  m.join(stone(.83,-.46),rim,brass,METAL);
  m.join(rim,edge,gold,METAL);
  m.join(edge,top,c,c===brass?METAL:ENAMEL);
  m.fan(top,c,c===brass?METAL:ENAMEL,shift(p,0,0,r*.74));
  if(r>=.01)m.tri(shift(p,-r*.34,r*.12,r*.69),shift(p,-r*.25,r*.43,r*.68),shift(p,-r*.08,r*.28,r*.72),cream,SKIN);
}
function band(m,y,h,x,z,c,tag=METAL,tilt=0){
  m.lathe(zero,[[y,x,z],[y+h,x,z]],c,tag,14,0,.32,
    (v,a)=>shift(v,0,sin(a)*tilt),false);
}
// A cut vane with a folded central ridge, pointed end and staggered barbs.
function vane(m,from,to,axis,width,curve,colors,trim=gold,n=10){
  const at=t=>add(lerp(from,to,t),mul(curve,4*t*(1-t)));
  const normal=unit(cross(sub(to,from),axis));
  const p=(t,s)=>{
    const w=width*Math.pow(Math.max(0,sin(PI*Math.pow(t,.83))),.76);
    return add(at(t),add(mul(axis,s*w),mul(normal,(1-Math.abs(s))*.25*w)));
  };
  for(let i=0;i<n;i++)for(const d of [-1,1]){
    const a=i/n,b=(i+1)/n;
    const cut=i>0&&i<n-1&&(i+(d===1?1:0))%3===0;
    const edge=cut?d*.66:d;
    const colour=colors[d<0?0:1];
    if(!i)m.tri(from,p(b,d),p(b,0),colour,CLOTH);
    else if(i===n-1)m.tri(p(a,0),p(a,edge),to,colour,CLOTH);
    else m.quad(p(a,0),p(a,edge),p(b,d),p(b,0),colour,CLOTH);
    if(cut)m.tri(p(a,0),p(a+.006,edge),p(b-.04,d*.8),colors[2]||trim,METAL);
  }
  metal(m,row(n,t=>p(t,0)),row(n,t=>width*(.073-.063*t)),trim,4);
}

// Painted on a 256 mm portrait grid. Local colour stays in the face shader
// so the lids and cheek markings keep their value in shade and torchlight.
function portrait(paint){
  return paintSentry(portraitInk(paint,'Ridge Sentry',drawSentry),paint);
}
function drawSentry(c){
  const mark=(color,path)=>{
    c.fillStyle='#'+color;c.fill(new Path2D(path));
  };
  const oval=(x,y,w,h,color)=>{
    c.fillStyle='#'+color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
  };
  const shade=(x,y,w,h,color)=>{
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#'+color);g.addColorStop(1,'#'+color.slice(0,6)+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  };
  c.fillStyle='#794132';c.fillRect(-128,0,256,256);
  shade(0,93,91,157,'edb277');shade(-17,68,72,97,'df955a');
  shade(0,157,83,49,'542124cc');shade(-8,24,41,20,'ffc988c2');
  shade(0,35,27,6,'782f2bbf');
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    shade(41,81,49,32,'ba4a37c2');shade(63,47,37,48,'642d24cd');
    shade(36,121,42,19,'4c2420');shade(15,100,10,26,'8d412bbb');
    shade(45,99,36,13,'ffba72ab');
    mark('78362586','M6 121 L33 147 74 134 53 130 40 122 22 107 12 96Z');
    mark('2e1716','M12 130 Q16 127 22 128 L48 137 Q56 138 65 130 L53 142 44 143 21 135 12 136Z');
    mark('53221b','M11 132L24 128 15 133 13 138Z');
    mark('703127','M12 113 Q32 128 52 120 L62 126 47 110 24 107Z');
    mark('ae5941','M13 111 Q33 127 50 120 Q34 124 19 111Z');
    mark('3b1b19','M15 111 Q29 120 47 120 L61 125 50 114 Q34 104 15 111Z');
    mark('f2d8af','M18 112 Q29 119 48 117 Q34 106 18 112Z');
    oval(32,115,6.6,5.9,'38211b');oval(32,114.3,4.4,4.6,'b67827');
    oval(32,115,2.7,3.8,'211616');oval(32-s*1.8,116,1.3,1.4,'ffefba');
    mark('241415','M15 111 Q25 123 51 119 L63 125 58 119 66 121 50 115 Q32 121 15 111Z');
    mark('6c2b21','M17 110 Q34 108 49 116 Q39 106 23 108Z');
    mark('edaa6a','M17 108 Q33 102 49 111 Q37 104 23 105Z');
    mark('a41b12','M29 100 Q49 103 64 115 L58 94 54 100 48 74 44 98 39 85 37 98Z');
    mark('ed4d21','M43 101 L58 109 45 97 48 83Z');
    mark('fdd68b','M50 103L54 99 50 94 47 99Z');oval(40,97,1.3,1.3,'ffeea5');
    mark('873b2c8a','M14 104L16 76 9 70 13 67 21 72 16 81Z');
    mark('773323','M3 73Q10 79 15 72L8 72 5 70Z');
    mark('a34b38','M0 49L7 53 23 45 8 44 0 46Z');
    mark('592222','M0 46L7 47 24 45 14 43 0 44Z');
    mark('d67254','M0 44L18 43 9 39 0 38Z');
    c.restore();
  }
  shade(-2,91,8,32,'ffcd88c9');shade(-3,78,10,5,'ffdca6df');
  mark('fff1a7','M-12 42L6 42 1 41 -6 41Z');
  mark('ae2511','M0 155 L4 139 0 130 -4 139Z');
  const r=rng(307);
  for(let i=0;i<7200;i++){
    c.fillStyle=i%2?'#faca9221':'#451a1917';
    c.fillRect(r(-82,82),r(2,176),r(.3,2.4),r(.18,.84));
  }
}
function face(m){
  // The open hood closes the back. Spend the hidden rings on the lids,
  // nostrils and lips. The grid and the portrait share millimetre landmarks.
  const profile=[[0,21,34,34],[5,30,46,34],[12,41,56,30],[19,47,61,26],
    [30,55,65,21],[47,63,71,18],[68,70,78,12],[88,77,84,7],
    [99,79,88,4],[115,80,91,-1],[139,81,98,-4],[176,80,91,-6],[210,71,75,-16]];
  const p=(t,y)=>{
    let i=0;while(i<profile.length-2&&profile[i+1][0]<y)i++;
    const a=profile[i],b=profile[i+1],f=clamp((y-a[0])/(b[0]-a[0]));
    const d=j=>mix(a[j],b[j],f),x=d(1)*sin(t);
    const bulge=(x0,y0,w,h)=>Math.exp(-(((Math.abs(x)-x0)/w)**2+((y-y0)/h)**2));
    // A rounded tip, the wings and the short turn into the philtrum
    // have separate centres. Keep the shadow of the nares above the lip.
    const nose=14*bulge(0,79,11,10)+15.6*bulge(0,97,12,28)
      +3.8*bulge(0,74,4.5,6)+10*bulge(12,75,7,6)-4.1*bulge(9.5,71,5,3)
      +2*bulge(4,61,3.4,6)-1.2*bulge(0,62,3,7);
    const u=(Math.abs(x)-33)/18,corner=114.5+1.75*u+(x<0?.4:-.4);
    const opening=clamp(1-u*u),upper=corner+5.2*opening,lower=corner-4.9*opening;
    const socket=-11*bulge(33,116,23,14)+8*bulge(33,115,15,7)
      +3.1*bulge(33,upper+.7,17,2.1)-2*bulge(34,upper+3.6,18,2)
      +2.8*bulge(33,lower-1,18,2.5)-1.6*bulge(35,lower-4,17,2.4)
      +5.3*bulge(37,132,27,10);
    const cheek=7.7*bulge(48,91,27,19)-3*bulge(47,60,16,17)
      +2.4*bulge(0,17,21,11)+1.4*bulge(19,55,11,13);
    // The lip seam bows slightly between the peaks of the upper lip.
    const seam=45-.027*x+.82*bulge(9,45,5,12)-.58*bulge(0,45,4,11);
    const mouth=6.8*bulge(6,seam+4.4,15,4.5)+7.4*bulge(0,seam-4.4,16,5.2)
      -2.5*bulge(0,seam,17,1.9)-2.6*bulge(0,31,14,4.5)-2.7*bulge(23,seam,6,4);
    const facing=clamp(cos(t));
    return [x,y+19*(1-facing)**1.6*clamp(1-y/55),d(3)+d(2)*cos(t)+(nose+socket+cheek+mouth)*facing];
  };
  const levels=[0,5,12,19,25,31,35,39,42,45,48,51,55,62,68,71,74,77,81,86,94,101,
    105,108,111,114,117,120,123,126,130,135,143,158,178,210];
  const half=[0,.036,.077,.129,.185,.254,.333,.414,.503,.6,.731,.89,1.087,1.318,PI/2];
  const angles=[...half.slice(1).reverse().map(t=>-t),...half];
  const grid=levels.map(y=>angles.map(angle=>{
    const q=mul(p(angle,y),.001);
    const n=unit(cross(sub(p(angle+.02,y),p(angle-.02,y)),sub(p(angle,y+1),p(angle,y-1))));
    // The edge of the HD plate fades to this ground. Carry its red
    // reflected light around the jaw and into the hood's purple shadow.
    const turn=clamp((q[2]-.015)/.068);
    const flesh=blend('37161b','a65433',turn*(.72+.26*clamp(y/12)));
    return {q,n,uv:[.5+q[0]/.256,y/256],flesh};
  }));
  for(let j=0;j<levels.length-1;j++)for(let i=0;i<angles.length-1;i++){
    const a=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]];
    for(const v of [a[0],a[1],a[2],a[0],a[2],a[3]])m.v(v.q,v.n,v.flesh,ENEMY,v.uv);
  }
  // Roll the underside back towards the neck, which turns with the
  // torso. This end stays buried even as the head follows the arrow.
  const chin=grid[0],throat=chin.map(({q},i)=>{
    const a=angles[i];
    return {q:[q[0]*1.66,q[1]*.69-.005,.012+.031*cos(a)],
      n:unit([sin(a),-.68,.48*cos(a)]),flesh:blend('32121a','642822',cos(a))};
  });
  for(let i=1;i<chin.length;i++){
    for(const v of [throat[i-1],throat[i],chin[i],throat[i-1],chin[i],chin[i-1]])
      m.v(v.q,v.n,v.flesh,SKIN);
  }
}

// One lock is tucked behind the guard, the other twists back over the
// cheek. Sweep a narrow russet sheen along the turn of each ribbon.
function temple(m,s){
  const curl=(path,shade,light)=>{
    const crossSection=path.map(([x,y,z,w,bend])=>{
      const at=(u,h)=>[s*(x+u*w)*.001,y*.001,(z+w*(h+bend*u))*.001];
      const shine=.83*bend;
      return [at(-1,-.22),at(-.66,.56),at(shine-.18,.83),at(shine+.034,.86),
        at(.53,.72),at(1,-.28),at(.18,-.88)];
    });
    const colours=['21151a',shade,light,shade,'301b1c','170f19','1e131a'];
    for(let i=1;i<crossSection.length;i++){
      m.join(crossSection[i-1],crossSection[i],j=>colours[j],FUR);
    }
  };
  curl([[33,183,76,19,-.12],[71,159,55,17,-.06],[81,113,39,17,.07],
    [75,83,43,15,.21],[82,52,34,13,-.24],[73,22,39,9,-.29],[76,4,42,.4,-.32]],
    '422521','753c27');
  curl([[29,176,82,13,-.23],[57,153,75,11,-.44],[67,134,63,10,-.36],
    [72,117,58,9,-.27],[70,101,61,8.1,-.14],[66,87,65,7.2,.1],
    [64,76,65,6.5,.22],[65,67,62,6,.32],[62+s*2,54,62,5.4,.13],
    [54+s*2,41,64,4.2,-.22],[s<0?53:58,s<0?28:31,64,2.5,-.21],
    [s<0?60:67,s<0?19:27,59,.2,-.11]],'552923','a9542d');
  const tip=s<0?[.047,.029,.068]:[.057,.056,.076];
  m.tube([[s*.049,.163,.082],[s*.06,.141,.077],[s*.066,.111,.07],
    [s*.059,.083,.076],[s*.057,.069,.078],[s*(s<0?.05:.054),.059,.076],
    [s*tip[0],tip[1],tip[2]]],[.003,.0028,.002,.0017,.0014,.00091,.00014],'683421',FUR,4);
}
function hood(m,neck){
  face(m);
  m.oval([0,.103,-.026],[.099,.129,.094],'21151b',GLAZE,10,5,.82);
  // Folded, open oval. Its rim drops below the jaw and tapers into a long
  // hood behind the occiput. A narrow, upturned visor leaves the eyes clear.
  const rings=[
    [.095,.117,.101,.061],[.105,.13,.103,.071],[.113,.137,.106,.059],
    [.127,.151,.107,.012],[.13,.153,.104,-.047],[.114,.14,.097,-.114],
    [.082,.113,.093,-.158],[.035,.063,.103,-.19],[.004,.003,.128,-.216]
  ];
  const section=(j,t)=>{
    const [x,y,h,z]=rings[j],k=clamp(1-j/5);
    const fold=(.002+.004*sin(j*PI/8))*sin(7*t+j*.32);
    return [(x+fold)*sin(t),h+(y+fold)*cos(t),z+.056*k*Math.max(0,cos(t))+.009*sin(t*4+.2*j)];
  };
  const rows=rings.map((_,j)=>row(28,t=>section(j,t*TAU)));
  m.join(rows[0],rows[1],ink,CLOTH,false);
  m.join(rows[1],rows[2],brass,METAL,false);
  loft(m,rows.slice(2),i=>[sage,jade,'346559','24493f','15372f',ink][i],BROCADE);
  metal(m,rows[1],.004,gold);
  // A dark turned hem joins the gold seam to the velvet lining.
  m.join(rows[0],rows[0].map(p=>shift(p,0,0,-.029)),black,CLOTH,false);
  for(const s of [-1,1]){
    const f=(x,y,z)=>[x*s,y,z];
    // Narrow, rolled seams turn across the crown behind the plumes.
    for(let i=0;i<2;i++){
      const path=Array.from({length:6},(_,k)=>{
        const t=s*(.22+i*.81+.055*k);
        return shift(section(k+2,t),s*.003,.003,-.002);
      });
      m.tube(path,[.001,.003,.003,.002,.0016,.0004],i?'477a68':'608977',CLOTH,5);
    }
    temple(m,s);
    const edge=[f(0,.162,.126),f(.049,.161,.112),f(.099,.136,.088),f(.121,.108,.051),
      f(.137,.157,.01),f(.111,.189,.067),f(.073,.207,.099),f(.026,.201,.126)];
    m.panel(edge,ink,STEEL,.012,brass);
    metal(m,[...edge,edge[0]],.0048,gold);
    // A lower guard behind the wire earring closes the side of the visor.
    m.panel([f(.088,.122,.067),f(.126,.157,.024),f(.119,.112,.025),
      f(.107,.046,.023),f(.089,.027,.039)],ink,STEEL,.018,brass);
    const wing=(x,y,z)=>f(x,y,z+.008);
    for(let j=0;j<3;j++){
      const start=wing(.018+.019*j,.166-.001*j,.123-.007*j);
      const end=wing(.093+.027*j,.213-.015*j,.091-.029*j);
      vane(m,start,end,[0,1,0],.0145,f(.011,-.006,.009),[ivory,cream,gold],gold,6);
    }
    m.panel([f(.102,.132,.071),f(.124,.116,.049),f(.114,.042,.042),f(.085,.012,.07),
      f(.079,.075,.079)],'243e37',ENAMEL,.009,brass);
    metal(m,[f(.107,.128,.074),f(.082,.074,.082),f(.085,.014,.073)],.003,gilt);
    gem(m,f(.102,.101,.072),.013);
    metal(m,[f(.105,.078,.073),f(.106,.016,.075)],.0019);
    m.oval(f(.106,.012,.075),[.006,.014,.006],gilt,METAL,6,5);
    m.oval(f(.106,-.003,.075),[.004,.008,.004],scarlet,ENAMEL,5,4);
  }
  m.panel([[0,.138,.139],[-.029,.185,.127],[0,.232,.124],[.029,.185,.127]],gold,METAL,.012,brass);
  m.panel([[0,.157,.144],[-.022,.186,.134],[0,.217,.132],[.022,.186,.134]],jade,ENAMEL,.005);
  gem(m,[0,.186,.136],.014);
  // A forked crest sweeps back from a small enamel pin on the bow side.
  neck.userData.crestStart=m.tags.length;
  for(const [x,y,z,w,c,light,bend] of [
    [.065,.298,-.318,.038,jade,sage,.011],[.118,.39,-.296,.057,red,scarlet,.039],
    [.171,.374,-.209,.033,'cd2e14','ff5722',.037],[.213,.311,-.185,.033,ivory,cream,.041],
    [.194,.263,-.223,.022,russet,red,.016]
  ]){
    const from=[.104,.185,.068];
    vane(m,from,[x,y,z],unit([.69,.67,.34]),w,[bend,.074,.034],
      [c,light,gold],c===ivory?brass:gold,14);
  }
  gem(m,[.117,.181,.076],.021);
}

function harness(m){
  // Fitted black lamellar over a pale shirt, with the quiver strap pulled
  // over one shoulder. The leather and enamel sit on separate curved shells.
  const shell=[[0,.116,.087],[.088,.102,.083],[.166,.104,.082],[.238,.124,.098],
    [.304,.149,.112],[.357,.148,.096],[.391,.109,.075],[.421,.052,.054]];
  m.lathe(zero,shell,i=>[jade,ink,black,jade,black,jade,sage][i],BROCADE,20,0,.7);
  // The cords rise away from the hollow of the throat to the ears.
  // Grade the reflected scarf light back into the shadow behind the chin.
  const neck=m.tags.length;
  const cord=(x,y)=>{
    const line=.014+.027*clamp((y-.425)/.06);
    return Math.exp(-(((Math.abs(x)-line)/.0095)**2));
  };
  m.lathe(zero,[[.398,.053,.05],[.433,.046,.045],[.447,.046,.046],
    [.46,.046,.045],[.475,.047,.042],[.5,.043,.04]],'713322',SKIN,16,0,.91,
    ([x,y,z])=>[x,y,z+.0032*cord(x,y)*clamp(z/.023)]);
  for(let i=neck;i<m.tags.length;i++){
    const j=3*i,x=m.pos[j],y=m.pos[j+1],z=m.pos[j+2];
    const light=clamp((.481-y)/.046)*clamp(z/.042);
    const ink=blend('31131a','ad5732',.056+light*(.65+.33*cord(x,y)));
    for(let k=0;k<3;k++)m.tone[j+k]=ink[k];
  }
  for(let j=0;j<4;j++){
    const h=.085+.043*j,x=.109+j*j*.0023,z=.091+j*j*.0021;
    const ring=[[-.009,x,z],[-.003,x+.002,z+.002],[.018,x,z],[.052,x+.003,z+.001]];
    m.lathe([0,h,0],ring,i=>[brass,'1b3531',j%2?'204138':ink][i],j%2?ENAMEL:STEEL,18,0,.45,
      (v,a)=>shift(v,0,-.021*Math.max(0,cos(a))+.007*cos(a*6)),false);
  }
  const cap=([x,y,z],a)=>[x,y-.052*cos(a),z];
  m.lathe(zero,[[.288,.15,.123],[.295,.154,.124],[.31,.154,.125],
    [.352,.152,.106],[.39,.104,.09]],j=>[gold,brass,'1b3c39',jade][j],STEEL,22,0,.52,cap);
  const sash=(t,k)=>{
    const a=1.98*t-1.11+.116*k,y=.36-.281*t+.012*k;
    const tuck=1-.17*clamp(Math.abs(t-.5)*8-3);
    return [tuck*(.153-.035*t+.026*sin(PI*t))*sin(a),y,tuck*(.118-.032*t+.04*sin(PI*t))*cos(a)+.008];
  };
  ribbon(m,22,sash,hide,LEATHER);
  // Double saddle stitch. Each stitch angles back into its own punched
  // hole and follows the twist of the strap across the breastplate.
  for(const s of [-1,1])for(let i=1;i<21;i++){
    const t=i/22;
    const at=(u,k)=>shift(sash(t+u,s*k),-.001+.002*t,0,.0021);
    m.quad(at(0,.63),at(.006,.54),at(.026,.69),at(.021,.77),i%4?ivory:gold,CLOTH);
  }
  for(const sign of [-1,1])ribbon(m,22,(t,k)=>shift(sash(t,sign*.91+.058*k),0,0,.0016),gold,METAL);
  for(let j=0;j<4;j++)gem(m,shift(sash(.28+j*.15,0),0,0,.003),.005,brass);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)vane(m,[s*(.008+j*.018),.254+.009*j,.131-.003*j],
      [s*(.069+.033*j),.342-.016*j,.112-.023*j],[0,1,0],.014,
      [s*.009,-.005,.014],[ivory,cream],brass,6);
  }
  gem(m,[0,.26,.138],.024);
  for(let i=0;i<3;i++){
    const h=.353+i*.028,x=.156-.023*i,z=.128-.013*i;
    m.lathe(zero,[[h,x-.011,z-.008],[h+.011,x,z],[h+.039,x-.006,z],[h+.052,x-.035,z-.024]],
      j=>[['173732','295b4e','407463'],['355849','67927a','86a585'],[russet,red,scarlet]][i][j],
      i===1?CLOTH:BROCADE,22,0,.63,(p,a)=>shift(p,0,.015*sin(2*a+.71*i)-.035*cos(a)+.013*sin(a),.007*sin(a*3+i)));
  }
  for(const s of [-1,1])gem(m,[s*.117,.342+s*.019,.08],.018,s>0?scarlet:jade);
  m.lathe(zero,[[.009,.134,.109],[.031,.137,.107],[.075,.118,.098],[.09,.122,.098]],i=>[russet,red,scarlet][i],BROCADE,16);
  band(m,.022,.042,.138,.111,hide,LEATHER,-.009);
  for(const y of [.023,.063])band(m,y,.004,.139,.112,gold,METAL,-.009);
  m.panel([[0,.007,.123],[-.041,.046,.118],[0,.082,.122],[.041,.046,.118]],gold,METAL,.012,brass);
  gem(m,[0,.045,.123],.022,jade);
  m.lathe([.126,.013,.046],[[-.073,.028,.034],[-.059,.044,.046],[.009,.043,.044],[.03,.024,.027]],hide,LEATHER,10);
  gem(m,[.126,.001,.091],.008);
}

function quiver(m){
  const q=(t,x=0,z=0)=>[.073-.294*t+x,.002+.419*t+.62*x,-.171-.035*sin(t*PI)+z];
  // Tapered lacquer case, mouth tilted away from the head and string.
  const form=(t,r)=>row(14,u=>q(t,sin(TAU*u)*r*.86,cos(TAU*u)*r));
  const rings=[[0,.041],[.06,.046],[.1,.049],[.17,.049],[.77,.061],[.81,.063],[.87,.064],[.95,.067],[1,.069],[1.02,.067],[1.02,.056]];
  const palette=[gold,brass,red,black,gold,jade,red,brass,gold,gilt];
  for(let i=0;i<rings.length-1;i++)m.join(form(...rings[i]),form(...rings[i+1]),palette[i],i===3?LEATHER:i===2||i===5||i===6?ENAMEL:METAL,false);
  // Bind the leather tube with two crossed lengths of beaten gilt wire.
  for(const s of [-1,1])metal(m,row(24,u=>{
    const a=TAU*u*s;
    const seam=(t,r)=>q(t,sin(a)*r*.86,cos(a)*r);
    return lerp(seam(.17,.05),seam(.77,.062),u);
  }),.0024,gold,4);
  m.fan(form(.99,.058),ink,WOOD);
  for(let j=0;j<8;j++){
    const t=j*PI*.25;
    metal(m,row(4,u=>q(.16+.62*u,.051*sin(t+u*.36),.061*cos(t+u*.36))),.002,brass,4);
  }
  for(let i=0;i<7;i++){
    const a=TAU*i/7,b=i===6?.006:.041,x=sin(a)*b,z=cos(a)*b;
    const end=1.39+.083*cos(i*3.1)+.038*sin(i*.69);
    const shaft=u=>q(mix(.94,end,u),x*(1+.51*u),z*(1+.51*u));
    m.rod(shaft(0),shaft(1),.005,.0046,ivory,WOOD,6,false);
    for(const s of [-1,1]){
      const q=(u,v)=>shift(shaft(u),s*v*.014,s*v*.008,.005*v);
      m.quad(q(.46,0),q(.58,1),q(.964,1),q(.91,0),i%3===0?cream:i%3===1?red:scarlet,CLOTH);
      m.quad(q(.74,0),q(.79,1),q(.831,1),q(.793,0),gold,METAL);
    }
    m.rod(shaft(.93),shaft(1),.006,.006,gold,METAL,6);
  }
}
function shoulder(m,s){
  pauldron(m,s,true);
  const guard=s>0,x=s*.016;
  for(let j=-2;j<=2;j++){
    const a=PI*.5*s+j*.44,n=[sin(a),0,cos(a)];
    const p=(r,h)=>shift(mul(n,r),x,h,0);
    const length=.114-j*j*.008+(guard?.036:0);
    vane(m,p(.072,.012),p(.092,-length),[cos(a),0,-sin(a)],.022,mul(n,.022),
      j%2?[sage,mist]:[ivory,cream],gold,6);
  }
}
function bracer(m,s){
  m.oval(zero,[.049,.049,.048],black,STEEL,10,5);
  // One overlapping linen binding follows the taper of the forearm.
  const wraps=Array.from({length:10},(_,i)=>{
    const r=.036+.017*sin(i*.163);
    return [-.202+.02*i,r,r+.003];
  });
  m.lathe(zero,wraps,i=>[ivory,'c99654',cream,'c8ac72'][i%4],CLOTH,12,0,.83,
    (q,t,i)=>shift(q,0,.007*cos(i*.63)*sin(t)),false);
  for(const y of [-.187,-.168,-.057]){
    const x=.042+(y+.187)*.136;
    band(m,y,.011,x,x+.002,y===-.168?gold:hide,y===-.168?METAL:LEATHER);
  }
  const p=(t,u)=>{
    const a=s*.5+u*.881,r=.047+.015*t;
    return [sin(a)*r,-.161+t*.135-.014*Math.abs(u),cos(a)*r];
  };
  ribbon(m,11,(t,u)=>p((u+1)*.5,t*2-1),ink,STEEL);
  for(const sign of [-1,1])metal(m,[p(0,sign),p(1,sign)],.003,gold);
  vane(m,p(.081,0),p(.97,0),[.92,0,-.39*s],.021,[s*.004,0,.009],[sage,cream],gold,7);
}
function leggings(m,shin){
  if(!shin){
    m.lathe(zero,[[-.302,.045,.054],[-.239,.054,.064],[-.181,.065,.075],[-.123,.067,.076],[0,.076,.073]],
      i=>[ink,'202f30',black,jade][i],CLOTH,10,0,.37);
    band(m,-.229,.028,.06,.069,hide,LEATHER,.01);
    band(m,-.207,.004,.062,.071,gold,METAL,.01);return;
  }
  m.lathe(zero,[[-.283,.04,.044],[-.25,.042,.048],[-.231,.043,.048],[-.216,.042,.046],
    [-.198,.044,.048],[-.18,.045,.05],[-.161,.047,.053],[-.12,.052,.062,0,-.005],
    [-.077,.054,.063,0,-.005],[-.036,.049,.059],[-.009,.046,.053]],
    i=>[ink,ivory,'bb945e',cream,ivory,'c3a36a'][i]||ink,CLOTH,12,0,.86,
    (q,t,i)=>shift(q,0,i>0&&i<6?.007*sin(t):0),false);
  m.oval([0,0,.037],[.058,.058,.049],jade,ENAMEL,12,5,.87);
  for(let i=0;i<2;i++)band(m,-.162+.079*i,.018,.051+.006*i,.057+.01*i,hide,LEATHER,i?.008:-.009);
  const point=(t,u)=>[(.047+.015*t)*sin(u*1.21),-.202+.204*t+.023*Math.abs(u),(.059+.029*t)*cos(u*1.21)];
  loft(m,[0,.45,1].map(t=>row(10,u=>point(t,2*u-1))),(i,j)=>j<5?ink:black,STEEL);
  for(const s of [-1,1])metal(m,[point(0,s),point(1,s)],.003,brass);
  metal(m,[point(0,0),point(1,0)],.003,gold);
  vane(m,[0,.042,.071],[0,-.081,.074],[1,0,0],.024,[0,.001,.019],[gold,gilt],brass,7);
  band(m,-.26,.012,.047,.054,gold);
}
function coat(m){
  m.lathe(zero,[[-.151,.168,.126],[-.048,.136,.111],[.039,.114,.092]],ink,CLOTH,18);
  // Overlapping split panels leave the legs clear on the uphill stride.
  for(let j=0;j<11;j++){
    const th=TAU*j/11;
    const length=.187+.068*cos(2*th)+.049*(1-cos(th))+.024*sin(th);
    const p=(u,v)=>{
      const t=th+.285*u+.064*v;
      return [(.128+.082*v)*sin(t),.012-length*v+.044*v*v*Math.abs(u),(.101+.077*v)*cos(t)-.009*v*v];
    };
    const c=j===0?ivory:j%3===0?sage:j%2?jade:black;
    for(let i=0;i<4;i++)ribbon(m,5,(t,s)=>p((i+.5+s*.5)*.5-1,t),c,j%3===0?BROCADE:CLOTH);
    metal(m,[...row(5,t=>p(-1,t)),...row(4,t=>p(2*t-1,1)).slice(1),...row(5,t=>p(1,1-t)).slice(1)],.0026,j===0?gold:brass,4);
    if(j===0||j%3===0){
      const offset=mul([sin(th),0,cos(th)],.011);
      vane(m,add(p(0,.15),offset),add(p(0,.88),offset),[cos(th),0,-sin(th)],.022,offset,j?[cream,ivory]:[red,scarlet],gold,7);
    }
  }
  for(const sign of [-1,1]){
    const f=(t,s)=>[sign*(.056+.048*t+s*.017)+.027*t*t,.011-.342*t+.021*s*t,.102+.091*t+.009*sin(5*t+sign)];
    ribbon(m,12,f,sign===1?scarlet:red,BROCADE);
    metal(m,row(12,t=>f(t,-sign)),.002,gilt,4);
  }
}
function cloak(m){
  // The bias cut spills to the bow side. Gores get shorter toward the left
  // elbow, keeping the draw unobstructed. All layers share the drape joint.
  const point=(u,t)=>{
    const h=.497+.31*u+.076*sin(7*u+1);
    const width=.267+.319*t+.053*sin(PI*t);
    const tip=t**6*(.071*Math.abs(2*((u*5)%1)-1));
    return [width*(u-.5)+.331*t*t+.029*sin(u*7+3*t),.402-t*h+tip+.027*t*cos(PI*u*5),
      -.078-.205*t-.243*t*t+.039*sin(24*u-2.7*t)*(.32+t)+.052*(u-.5)**2];
  };
  for(let i=0;i<30;i++)for(let j=0;j<15;j++){
    const u=i/30,v=j/15;
    const trim=i===0||i===29||j===14;
    const c=trim?gold:j===13?red:j===12?ivory:i<9?jade:i===9?brass:i>=27?jade:i%6<2?mist:sage;
    m.quad(point(u,v),point(u+1/30,v),point(u+1/30,v+1/15),point(u,v+1/15),c,trim?METAL:CLOTH);
  }
  const thread=(u,t)=>shift(point(u,t),0,0,-.012);
  for(let i=0;i<3;i++){
    const u=.29+.21*i;
    metal(m,row(7,t=>thread(u+.14*t,.22+.48*t)),.003,gilt,4);
    for(let j=0;j<4;j++)for(const d of [-1,1]){
      const t=.31+j*.096,x=u+.14*(t-.22)/.48;
      m.quad(thread(x,t),thread(x+.032*d,t+.023),thread(x+.079*d,t+.083),
        thread(x+.025*d,t+.056),i===0?gold:cream,CLOTH);
    }
  }
}
function gauze(paint){
  if(!paint?.isShaderMaterial)return paint;
  return new T.ShaderMaterial({vertexShader:paint.vertexShader,fragmentShader:paint.fragmentShader,
    defines:{...paint.defines,SENTRY_GAUZE:1},
    uniforms:paint.uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
}
function recurved(m){
  // motion.bow addresses these two tips in the original grip frame.
  const ends=[[-.027,-.53,.014],[.014,.54,.014]];
  for(const s of [-1,1]){
    const end=ends[s<0?0:1];
    const path=[[0,0,.019],[.005,.074*s,.042],[.021,.111*s,.081],[.033,.178*s,.129],
      [.031,.227*s,.142],[.024,.293*s,.132],[.009,.357*s,.091],[-.008,.414*s,.028],
      [-.011,.448*s,-.013],[end[0],.48*s,-.034],[end[0],.506*s,-.027],end];
    const cr=new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q)),false,'centripetal');
    const line=cr.getPoints(24).map(v=>v.toArray());
    const w=row(24,t=>.009+.014*(1-t)+.008*sin(PI*t)**3);
    m.tube(line,w,black,ENAMEL,9);
    for(const d of [-1,1])metal(m,line.map((p,i)=>shift(p,w[i]*.87*d,0,.46*w[i])),.0039,d===-1?gold:gilt);
    metal(m,line.map((p,i)=>shift(p,0,0,w[i]*.98)),.0034,scarlet);
    for(const h of [3,5,14,16,20,22]){
      m.rod(line[h],lerp(line[h],line[h+1],h===5?.56:.26),w[h]+.003,w[h]+.003,h===14?ivory:gold,METAL,9);
    }
    for(let i=0;i<4;i++){
      const origin=shift(line[5+i*2],0,0,.021);
      const tip=shift(line[9+i*2],.058-.006*i,s*.054,.063);
      vane(m,origin,tip,[-.65,.23*s,.73],.026,[.022,0,.025],i%2?[gold,gilt]:[ivory,gilt],brass,7);
    }
    gem(m,shift(line[5],.004,0,.022),.018,scarlet);
    m.rod(line[23],end,.012,.007,gilt,METAL,8);
    vane(m,line[20],shift(end,.004,-s*.014,.041),[.88,.45*s,0],.014,[.009,.011*s,.007],[brass,gold],gilt,6);
  }
  m.rod([0,-.076,.021],[0,.076,.021],.019,.019,hide,LEATHER,10);
  for(let i=0;i<8;i++){
    const y=-.076+i*.019;
    m.rod([0,y,.021],[0,y+.014,.021],.021,.021,i===0||i===7?gold:russet,i===0||i===7?METAL:LEATHER,8);
  }
  // Keep the five-sided open rest string last. The rig replaces its 30
  // vertices with two articulated strands the first time animate() runs.
  m.rod(ends[0],ends[1],.002,.002,ivory,WOOD,5,false);
}

const directMesh=joint=>joint.children.find(child=>child.isMesh);
function remodel(mesh,draw,material,scale=1){
  const m=new Forge();draw(m);
  const old=mesh.geometry;mesh.geometry=m.geometry();
  if(material)mesh.material=material;
  mesh.scale.setScalar(scale);old.dispose();
}
export function dressSentry(a,art,{replaceHood=false}={}){
  if(!a.ranger||a.root.userData.ridgeSentry)return a;
  remodel(directMesh(a.rig),coat);
  remodel(directMesh(a.torso),m=>{harness(m);quiver(m)});
  // The sealed district helmets occupy this same joint. Keep their socket
  // at hood scale without sculpting a face or allocating a hidden portrait.
  const head=directMesh(a.neck);
  if(replaceHood)head.scale.setScalar(.85);
  else{
    remodel(head,m=>hood(m,a.neck),portrait(art.paint),.85);
    a.ready=head.material?.userData?.ready;
  }
  remodel(a.cape,cloak,gauze(art.paint));
  for(const arm of a.arms){
    remodel(directMesh(arm.shoulder),m=>shoulder(m,arm.sign));
    remodel(directMesh(arm.elbow),m=>bracer(m,arm.sign));
  }
  for(const leg of a.legs){
    remodel(directMesh(leg.thigh),m=>leggings(m,false));
    remodel(directMesh(leg.shin),m=>leggings(m,true));
    remodel(directMesh(leg.foot),m=>boot(m,leg.sign,true));
  }
  remodel(a.sword,recurved);
  if(a.strings)a.sword.geometry.setDrawRange(0,a.sword.geometry.attributes.position.count-30);
  a.root.userData.ridgeSentry=true;
  return a;
}
