// The Ridge Sentry wears the flight feathers of a marsh ibis. The same broken
// gold quill is repeated on the bow limbs, the shoulder guard and the cloak.
import * as T from './vendor/three.module.min.js';
import {Forge,PI,TAU,sin,cos,mix,clamp,add,sub,mul,lerp,shift,unit,cross,zero,rng,
  METAL,CLOTH,GLAZE,WOOD,SKIN,ENEMY,gold,gilt,brass,ivory} from './forge.mjs';

import {LEATHER,ENAMEL,BROCADE,STEEL} from './materials.mjs';

const ink='0e1e21',black='132826',jade='255248',sage='719383',mist='a1b99a',
  cream='fbebbe',scarlet='e43c16',red='a72310',russet='751812',hide='492720';
const metal=(m,path,r,c=gold,n=5)=>m.tube(path,r,c,METAL,n);
const row=(n,point)=>Array.from({length:n+1},(_,i)=>point(i/n));
const ribbon=(m,n,p,c,tag=CLOTH)=>{
  const left=row(n,t=>p(t,-1)),right=row(n,t=>p(t,1));
  m.join(left,right,c,tag,false);
};
function gem(m,p,r,c=scarlet){
  m.oval(p,[r,r*1.17,r*.48],gold,METAL,9,4);
  m.oval(shift(p,0,0,r*.39),[r*.69,r*.82,r*.36],c,c===brass?METAL:ENAMEL,7,5);
  m.oval(shift(p,-r*.23,r*.3,r*.72),[r*.12,r*.12,r*.044],cream,SKIN,5,3);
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
    m.quad(p(a,0),p(a,edge),p(b,d),p(b,0),colors[d<0?0:1],CLOTH);
    if(cut)m.tri(p(a,0),p(a+.006,edge),p(b-.04,d*.8),colors[2]||trim,METAL);
  }
  metal(m,row(n,t=>p(t,0)),row(n,t=>width*(.073-.063*t)),trim,4);
}

// Painted on a 256 mm portrait grid. Local colour stays in the face shader
// so the lids and cheek markings keep their value in shade and torchlight.
function portrait(paint){
  if(!globalThis.document||!paint?.isShaderMaterial)return paint;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');
  c.setTransform(2,0,0,-2,256,512);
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
    oval(32,115,2.7,3.8,'211616');oval(30,116,1.3,1.4,'ffefba');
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
  const map=new T.CanvasTexture(canvas);map.anisotropy=4;
  return new T.ShaderMaterial({vertexShader:paint.vertexShader,fragmentShader:paint.fragmentShader,
    uniforms:{...paint.uniforms,enemyMap:{value:map}},side:T.DoubleSide});
}
function face(m){
  const profile=[[0,.019,.022,.061],[.009,.035,.041,.046],[.027,.052,.059,.03],
    [.047,.063,.071,.016],[.074,.07,.08,.008],[.093,.079,.087,.003],
    [.115,.079,.09,0],[.138,.08,.098,-.004],[.177,.08,.091,-.006],
    [.208,.073,.079,-.016],[.242,.026,.032,-.023]];
  const p=(t,y)=>{
    let i=0;while(i<profile.length-2&&profile[i+1][0]<y)i++;
    const a=profile[i],b=profile[i+1],f=clamp((y-a[0])/(b[0]-a[0]));
    const d=j=>mix(a[j],b[j],f),x=d(1)*sin(t);
    const bulge=(x0,y0,w,h)=>Math.exp(-(((Math.abs(x)-x0)/w)**2+((y-y0)/h)**2));
    const fit=.028*bulge(0,.078,.012,.011)+.016*bulge(0,.093,.01,.025)
      +.008*bulge(.012,.074,.006,.008)-.009*bulge(.036,.115,.021,.014)
      +.006*bulge(.035,.132,.029,.008)+.009*bulge(.05,.091,.022,.017)
      +.008*bulge(0,.047,.021,.006)+.006*bulge(0,.039,.014,.005);
    return [x,y,d(3)+d(2)*cos(t)+fit*clamp(cos(t))];
  };
  const grid=row(32,h=>row(32,u=>{
    const t=(u-.5)*TAU,y=h*.242,q=p(t,y);
    const n=unit(cross(sub(p(t+.018,y),p(t-.018,y)),sub(p(t,y+.001),p(t,y-.001))));
    return {q,n,uv:[.5+q[0]/.256,y/.256]};
  }));
  for(let j=0;j<32;j++)for(let i=0;i<32;i++){
    const a=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]];
    m.quad(...a.map(v=>v.q),'b66c45',i>=8&&i<24?ENEMY:SKIN,a.map(v=>v.n),a.map(v=>v.uv));
  }
  m.fan(grid[0].map(v=>v.q),'9b523a',SKIN);
}
function hood(m){
  face(m);
  m.oval([0,.103,-.026],[.099,.129,.094],'24191b',GLAZE,17,9,.76);
  // Folded, open oval. Its rim drops below the jaw and tapers into a long
  // hood behind the occiput. A narrow, upturned visor leaves the eyes clear.
  const rings=[
    [.096,.119,.101,.063],[.108,.133,.105,.07],[.119,.139,.108,.056],
    [.131,.154,.107,.002],[.135,.153,.104,-.055],[.121,.139,.095,-.117],
    [.093,.128,.088,-.165],[.029,.073,.092,-.198],[.004,.003,.138,-.232]
  ];
  const section=(j,t)=>{
    const [x,y,h,z]=rings[j],k=clamp(1-j/5);
    const fold=.004*sin(7*t+j*.21);
    return [(x+fold)*sin(t),h+(y+fold)*cos(t),z+.056*k*Math.max(0,cos(t))+.009*sin(t*4+.2*j)];
  };
  const rows=rings.map((_,j)=>row(28,t=>section(j,t*TAU)));
  for(let i=1;i<rows.length;i++){
    const c=[ink,brass,sage,jade,'346559','24493f','15372f',ink][i-1];
    m.join(rows[i-1],rows[i],c,i===2?METAL:i===1||i>6?CLOTH:BROCADE,false);
  }
  metal(m,rows[1],.004,gold);
  for(const s of [-1,1]){
    const f=(x,y,z)=>[x*s,y,z];
    // Narrow, rolled seams turn across the crown behind the plumes.
    for(let i=0;i<2;i++){
      const path=Array.from({length:6},(_,k)=>{
        const t=s*(.22+i*.81+.055*k);
        return shift(section(k+2,t),s*.001,.001,-.002);
      });
      m.tube(path,[.001,.003,.003,.002,.0016,.0004],i?'477a68':'608977',CLOTH,5);
    }
    for(let i=0;i<4;i++){
      const d=i*.005;
      m.tube([f(.018,.19,.075),f(.057,.168,.075-d),f(.073+d,.129,.054-d),
        f(.068+d,.092,.047-d),f(.081+d,.067,.041-d),f(.073+d,.038-d,.054-d)],
        [.013,.014,.011,.009,.006,.0002],['27171b','392420','1a1618','40221b'][i],GLAZE,6);
    }
    const edge=[f(0,.162,.126),f(.049,.161,.112),f(.099,.136,.088),f(.121,.108,.051),
      f(.137,.157,.01),f(.111,.189,.067),f(.073,.207,.099),f(.026,.201,.126)];
    m.panel(edge,ink,STEEL,.012,brass);
    metal(m,[...edge,edge[0]],.0048,gold);
    // A lower guard behind the wire earring closes the side of the visor.
    m.panel([f(.088,.122,.067),f(.126,.157,.024),f(.119,.112,.025),
      f(.107,.046,.023),f(.089,.027,.039)],ink,STEEL,.018,brass);
    const wing=(x,y,z)=>f(x,y,z+.008);
    for(let j=0;j<3;j++){
      const start=wing(.018+.019*j,.166-.006*j,.123-.007*j);
      const end=wing(.093+.027*j,.213-.019*j,.091-.029*j);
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
  gem(m,[0,.186,.14],.014);
  // A forked crest sweeps back from a small enamel pin on the bow side.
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
  m.lathe(zero,[[.383,.053,.051],[.48,.047,.046],[.5,.04,.043]],'ac643f',SKIN,12);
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
    metal(m,row(8,u=>q(.16+.62*u,.051*sin(t+u*.36),.061*cos(t+u*.36))),.002,brass,4);
  }
  for(let i=0;i<7;i++){
    const a=TAU*i/7,b=i===6?.006:.041,x=sin(a)*b,z=cos(a)*b;
    const end=1.39+.083*cos(i*3.1)+.038*sin(i*.69);
    const shaft=u=>q(mix(.94,end,u),x*(1+.51*u),z*(1+.51*u));
    m.rod(shaft(0),shaft(1),.005,.0046,ivory,WOOD,6);
    for(const s of [-1,1]){
      const q=(u,v)=>shift(shaft(u),s*v*.014,s*v*.008,.005*v);
      m.quad(q(.46,0),q(.58,1),q(.964,1),q(.91,0),i%3===0?cream:i%3===1?red:scarlet,CLOTH);
      m.quad(q(.74,0),q(.79,1),q(.831,1),q(.793,0),gold,METAL);
    }
    m.rod(shaft(.93),shaft(1),.006,.006,gold,METAL,6);
  }
}
function shoulder(m,s){
  const guard=s>0;
  m.lathe(zero,[[-.223,.048,.048],[-.177,.059,.059],[-.131,.058,.065],[-.084,.07,.07],[.01,.066,.073],[.047,.042,.044]],
    j=>[ink,'345947',sage,'436851',jade][j],BROCADE,12,0,.53,(v,a)=>shift(v,0,sin(3*a)*.009));
  for(let i=0;i<3;i++)band(m,-.191+i*.014,.014,.063,.065,[ivory,red,ivory][i],CLOTH,-.009);
  const x=s*.019;
  for(let j=0;j<(guard?3:2);j++){
    const r=(guard?.079:.072)-j*.003;
    const h=-.115+j*.043+(guard?0:.043);
    m.lathe([x,h,0],[[0,r,r+.012],[.007,r+.003,r+.014],[.014,r,r+.01],[.048,r-.004,r+.009],[.062,r-.018,r-.003]],
      i=>[gold,brass,j===1?jade:ink,'34594d'][i],j===1?ENAMEL:STEEL,14,0,.54,(v,a)=>shift(v,0,-s*.029*sin(a)));
  }
  m.lathe([x,0,0],[[-.019,.083,.086],[-.011,.086,.091],[.023,.081,.083],[.046,.067,.067],[.067,.035,.04]],
    i=>[gold,black,jade,'4b705d'][i],ENAMEL,14,0,.26,(v,a)=>shift(v,0,-s*.021*sin(a)));
  for(let j=-2;j<=2;j++){
    const a=PI*.5*s+j*.44,n=[sin(a),0,cos(a)];
    const p=(r,h)=>shift(mul(n,r),x,h,0);
    const length=.072-j*j*.006+(guard?.029:0);
    vane(m,p(.085,.012),p(.087,-length),[cos(a),0,-sin(a)],.019,mul(n,.012),
      j%2?[sage,mist]:[ivory,cream],gold,6);
  }
  gem(m,[x+.032*s,.012,.081],.012);
}
function bracer(m,s){
  m.oval(zero,[.049,.049,.048],black,STEEL,10,5);
  m.lathe(zero,[[-.201,.035,.036],[-.153,.038,.038],[-.063,.051,.053],[-.021,.053,.054]],ivory,CLOTH,12);
  for(let j=0;j<8;j++){
    const x=.037+j*.00266;
    band(m,-.193+j*.019,.0175,x,x+.003,[ivory,'c99654',cream,'c8ac72'][j%4],CLOTH,.015*cos(j*.76));
  }
  for(const y of [-.187,-.168,-.057]){
    const x=.042+(y+.187)*.136;
    band(m,y,.011,x,x+.002,y===-.168?gold:hide,y===-.168?METAL:LEATHER);
  }
  const p=(t,u)=>{
    const a=s*.5+u*.881,r=.047+.015*t;
    return [sin(a)*r,-.161+t*.135-.014*Math.abs(u),cos(a)*r];
  };
  ribbon(m,11,(t,u)=>p((u+1)*.5,t*2-1),ink,STEEL);
  for(const sign of [-1,1])metal(m,row(8,t=>p(t,sign)),.003,gold);
  vane(m,p(.081,0),p(.97,0),[.92,0,-.39*s],.021,[s*.004,0,.009],[sage,cream],gold,7);
}
function leggings(m,shin){
  if(!shin){
    m.lathe(zero,[[-.302,.045,.054],[-.239,.054,.064],[-.181,.065,.075],[-.123,.067,.076],[0,.076,.073]],
      i=>[ink,'202f30',black,jade][i],CLOTH,10,0,.37);
    band(m,-.229,.028,.06,.069,hide,LEATHER,.01);
    band(m,-.207,.004,.062,.071,gold,METAL,.01);return;
  }
  m.lathe(zero,[[-.283,.04,.044],[-.216,.039,.045],[-.161,.043,.05],[-.059,.052,.059],[-.018,.054,.057]],ink,CLOTH,12);
  m.oval([0,0,.037],[.059,.058,.049],jade,ENAMEL,10,5,.44);
  for(let i=0;i<6;i++)band(m,-.264+i*.016,.014,.043+i*.0009,.049+i*.0009,
    [ivory,'bb945e',cream,ivory,'c3a36a',cream][i],CLOTH,.009*cos(i));
  for(let i=0;i<2;i++)band(m,-.162+.079*i,.018,.051+.006*i,.057+.01*i,hide,LEATHER,i?.008:-.009);
  const point=(t,u)=>[(.047+.015*t)*sin(u*1.21),-.202+.204*t+.023*Math.abs(u),(.059+.029*t)*cos(u*1.21)];
  for(let i=0;i<8;i++)ribbon(m,7,(t,u)=>point(t,(i+.5+u*.5)*.25-1),i<4?ink:black,STEEL);
  for(const s of [-1,1])metal(m,row(9,t=>point(t,s)),.003,brass);
  metal(m,row(8,t=>point(t,0)),.003,gold);
  vane(m,[0,.044,.078],[0,-.081,.082],[1,0,0],.024,[0,.001,.023],[gold,gilt],brass,7);
  band(m,-.26,.012,.047,.054,gold);
}
function shoe(m,s){
  // Separate heel and welt around a long, turned-up leather toe.
  m.lathe([0,0,.039],[[-.073,.052,.109],[-.061,.057,.118],[-.054,.058,.118],
    [-.042,.057,.115],[-.024,.055,.106,0,-.002],[-.003,.05,.077,0,-.019],[.026,.047,.059,0,-.036]],
    j=>[ink,'78492b',hide,'492c24',hide,'33241d'][j],LEATHER,14,0,.37,
    (v,a,i,j)=>shift(v,0,(j<5?.023:.007)*Math.max(0,cos(a))**5));
  m.lathe([0,0,.102],[[-.046,.044,.058],[-.034,.046,.062],[-.028,.045,.061],[-.017,.041,.046]],
    i=>[brass,gold,black][i],METAL,12,0,.35,(v,a)=>shift(v,0,.022*cos(a)));
  m.tube([[-.046,-.034,.06],[-.033,-.006,.07],[0,.001,.074],[.033,-.006,.07],[.046,-.034,.06]],
    .007,russet,LEATHER,6);
  gem(m,[s*.035,-.007,.065],.008,brass);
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
  const fragment=paint.fragmentShader.replace('gl_FragColor=vec4(mist(c,world),1.);',`
    float warp=.5+.5*sin(local.x*391.+local.y*54.);
    float weft=.5+.5*sin(local.y*475.+local.z*71.);
    float alpha=abs(mode-4.)<.1?.54+.18*warp+.17*weft:1.;
    gl_FragColor=vec4(mist(c,world),alpha);`);
  return new T.ShaderMaterial({vertexShader:paint.vertexShader,fragmentShader:fragment,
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
export function dressSentry(a,art){
  if(!a.ranger||a.root.userData.ridgeSentry)return a;
  remodel(directMesh(a.rig),coat);
  remodel(directMesh(a.torso),m=>{harness(m);quiver(m)});
  remodel(directMesh(a.neck),hood,portrait(art.paint),.85);
  remodel(a.cape,cloak,gauze(art.paint));
  for(const arm of a.arms){
    remodel(directMesh(arm.shoulder),m=>shoulder(m,arm.sign));
    remodel(directMesh(arm.elbow),m=>bracer(m,arm.sign));
  }
  for(const leg of a.legs){
    remodel(directMesh(leg.thigh),m=>leggings(m,false));
    remodel(directMesh(leg.shin),m=>leggings(m,true));
    remodel(directMesh(leg.foot),m=>shoe(m,leg.sign));
  }
  remodel(a.sword,recurved);
  if(a.strings)a.sword.geometry.setDrawRange(0,a.sword.geometry.attributes.position.count-30);
  a.root.userData.ridgeSentry=true;
  return a;
}
