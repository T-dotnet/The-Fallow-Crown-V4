import * as T from '../shrine/vendor/three.module.min.js';
import {Forge,rng,arc,shift,group,lerp,PI,TAU,sin,cos} from '../shrine/forge.mjs';
import {surface} from './lesson-map.mjs';

const gilt='df9d35',brass='97632a',light='ffe398',ruby='a8170a',sea='10405b',night='091625',pale='fff2ca';
const origin=[0,0,0];
const table=Array.from({length:256},(_,i)=>T.ColorManagement.toWorkingColorSpace(new T.Color().setRGB(i/255,0,0),T.SRGBColorSpace).r);
function cut(parent,build,metalness=.28,roughness=.46){
 const m=new Forge();
 build(m);
 const g=m.geometry(),color=g.attributes.pigment;
 for(let j=0;j<color.array.length;j++)color.array[j]=table[Math.round(color.array[j]*255)];
 g.setAttribute('color',color);
 for(const name of ['surface','pigment','uv'])g.deleteAttribute(name);
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({metalness,roughness,side:T.DoubleSide,vertexColors:true}));
 parent.add(mesh);
 return mesh;
}

function collar(m,p,y,r,n=24){
 m.lathe(p,[[y,r*.93],[y+.008,r],[y+.014,r],[y+.023,r*.95]],
  j=>[brass,light,gilt][j],0,n,0,.51,null,false);
}
function bezel(m,p,r,y,c=sea,n=12){
 for(let i=0;i<n;i++){
  const a=TAU*i/n,q=arc(p,a,r,y),b=TAU*.5/n;
  m.quad(arc(p,a-b,r,y),shift(q,0,.047),arc(p,a+b,r,y),shift(q,0,-.047),i%2?gilt:light);
  m.oval(arc(q,a,.004),[.014,.019,.014],c,0,6,3);
 }
}
export function quill(scene){
 const root=group(scene);
 root.name='Palace quill';
 const dirty=cut(root,m=>m.lathe(origin,[[.001,.004],[.046,.016],[.071,.013],[.115,.003]],ruby,0,12,0,.65),.04,.24);
 cut(root,m=>{
  // Split, cupped nib, vent hole, newly sharpened face and ferrule.
  for(const s of [-1,1]){
   const rows=[[.012,.004,.007],[.107,.024,.012],[.196,.061,.026],[.243,.053,.032],[.332,.042,.033]];
   const strip=rows.map(([y,r,h])=>[[s*.001,y,h],[s*r*.74,y,h*.78],[s*r,y,h*.48]]);
   for(let j=1;j<strip.length;j++){
    const [a,b,c]=strip[j-1],[d,e,f]=strip[j];
    m.quad(a,b,e,d,s>0?gilt:light);m.quad(b,c,f,e,s>0?'ffefbb':brass);
    m.quad(c,shift(c,0,0,-.009),shift(f,0,0,-.009),f,brass);
   }
   m.tube([[.009*s,.13,.015],[.03*s,.195,.023],[0,.254,.033]],.0035,brass,0,4);
  }
  m.oval([0,.247,.032],[.009,.014,.003],night,0,8,4);
  m.rod([0,.028,.008],[0,.248,.032],.002,.002,night,0,4);
  m.lathe(origin,[[.277,.038],[.314,.049],[.337,.057],[.388,.05],[.41,.064],
   [.56,.063],[.607,.053],[.73,.055],[1.071,.04],[1.27,.048],[1.41,.033],[1.62,.023]],
   (j,i)=>[brass,light,gilt,brass,night,gilt,sea,i%2?'182331':sea,gilt,night,gilt][j],0,18,0,.67);
  for(const y of [.316,.348,.38,.409,.527,.557,.605,.686,1.059,1.237,1.302,1.39])collar(m,origin,y,y<.4?.061:y<.7?.069:.052,16);
  bezel(m,origin,.066,.483,ruby,8);
  for(let i=0;i<8;i++){
   const a=i*TAU/8;
   m.tube([arc(origin,a,.058,.71),arc(origin,a+.21,.05,.89),arc(origin,a+.31,.042,1.057)],.003,gilt,0,4);
  }
 },.52,.287);
 const feather=group(root);
 cut(feather,m=>{
  const r=rng(34857),at=q=>[.092*q+.26*q*q,1.47+2.81*q,-.32*q*q];
  for(let s of [-1,1])for(let i=0;i<98;i++){
   const q=i/98,split=i%17===5;
   const length=(s<0?.27:.376)*sin(PI*q)**.68*r(.96,1.03)*(split?.618:1);
   const edge=u=>shift(at(u),s*length,.12+.27*sin(PI*u),-.014-.117*length);
   const tip=edge(q),b=at(q+.012);
   m.quad(at(q),b,edge(q+.011),tip,q>.89?r.pick(['e7b95d','edd8a0',light]):s>0?r.pick(['29526c','296479','467689','5e858d']):r.pick(['fcecc4','d9c28d','f6dc9e']));
   if(i%3===0)m.tri(at(q),tip,shift(tip,0,.007,.006),s>0?light:brass);
  }
  m.tube(Array.from({length:21},(_,i)=>at(i/20)),Array.from({length:21},(_,i)=>.026-.023*i/20),pale,0,7);
 },.07,.64);
 return {root,dirty,feather};
}

export function scraper(scene){
 const root=group(scene);
 root.name='The teacher’s scraper';
 cut(root,m=>{
  // A scrivener's scraper: a shallow curved edge drawing back into a narrow
  // tang. The steel stays quiet so only the honed edge catches the lamp.
  const slices=[[0,.002,.25,.075],[.035,.016,.268,.068],[.13,.046,.248,.045],
    [.3,.104,.165,.015],[.48,.174,.083,0],[.65,.244,.052,0],[.792,.292,.086,0]];
  const across=[-1,-.7,-.35,0,.35,.7,1];
  let prev,back;
  for(const [j,[x,y,w,bow]] of slices.entries()){
   const thickness=Math.min(.026,x*.3);
   const row=across.map(u=>[x+bow*u*u,y+Math.min(.014,x*.2)*(1-u*u),u*w]);
   const base=across.map(u=>[x+bow*u*u,y-thickness,u*w]);
   if(prev){
    for(let i=0;i<6;i++){
     const tone=j===1?'e9dfc2':['4d5a63','46535e','414e59','3c4954','37434e','323e49'][i];
     m.quad(prev[i],row[i],row[i+1],prev[i+1],tone);
     m.quad(back[i],back[i+1],base[i+1],base[i],'1d2830');
    }
    for(const i of [0,6])m.quad(back[i],prev[i],row[i],base[i],'8c979c');
   }
   prev=row;back=base;
  }
  // One gilt line is chased down the spine and set with three seeds.
  m.tube([[.13,.064,0],[.3,.122,0],[.48,.19,0],[.65,.26,0],[.78,.306,0]],.0055,gilt,0,5);
  for(const [x,y] of [[.14,.066],[.21,.091],[.28,.117]])m.oval([x,y,0],[.017,.011,.017],light,0,7,4);
 },.3,.42);
 const grip=group(root,[.757,.303,0]);
 grip.rotation.z=-1.094;
 cut(grip,m=>{
  m.lathe(origin,[[-.03,.118],[.018,.145],[.063,.119],[.142,.089],[.242,.101],[.573,.104],
   [.912,.133],[1.255,.116],[1.422,.138],[1.486,.122],[1.537,.082],[1.56,.02]],
   (j,i)=>[gilt,light,brass,night,sea,i%2?'481b10':'642822','461c15','702914',brass,gilt,light][j],0,16,0,.55);
  for(const y of [.062,.101,.209,.266,.476,1.316,1.365,1.433])collar(m,origin,y,y>.5?.146:.111);
  bezel(m,origin,.106,.387);
  for(let j=0;j<5;j++){
   const y=.581+j*.147;
   m.oval([0,y,j===0?.103:.124],[.042,.042,.014],j%2?gilt:light,0,8,3);
  }
 },.34,.33);
 return root;
}

export const well=[3.32,0,-.41];
export function furniture(scene){
 const pot=group(scene,well);
 pot.name='Vermilion';
 cut(pot,m=>{
  m.lathe(origin,[[.008,.431],[.053,.444],[.085,.41],[.141,.343],[.279,.361],
   [.448,.319],[.478,.248],[.53,.232],[.6,.264],[.632,.24],[.631,.186],[.46,.18]],
   (j,i)=>[brass,gilt,night,sea,i%2?'113450':'214867',sea,gilt,night,gilt,light,'5b140f'][j],0,24,0,.48,null,false);
  for(const [y,r] of [[.037,.458],[.084,.426],[.131,.367],[.207,.37],[.331,.364],[.434,.339],[.544,.247],[.594,.271]])collar(m,origin,y,r);
  bezel(m,origin,.366,.286,ruby,16);
  for(let i=0;i<16;i++){
   const a=TAU*i/16;
   m.oval(arc(origin,a,.386,.136),[.026,.041,.026],light,0,7,3);
  }
 },.37,.31);
 const pool=cut(pot,m=>m.lathe(origin,[[.5,.185],[.554,.184],[.556,.161],[.553,.098]],
  j=>['670f09','f34223','bd1808'][j],0,32,0,.69),.06,.174);
 const wax=group(scene,[-3.87,.016,1.64]);
 cut(wax,m=>{
  const r=rng(1670);
  const edge=Array.from({length:36},()=>r(.95,1.06));
  for(const side of [-1,1]){
   const start=[0,0,0],a=side*.481;
   m.quad(arc(start,a-.3,.22,.016),arc(start,a+.3,.22,.016),arc(start,a+.08,1.148,.015),arc(start,a-.08,1.148,.012),side>0?'891521':'aa1d20');
   m.rod(arc(start,a,.24,.034),arc(start,a,1.162,.017),.008,.005,light,0,4,false);
  }
  m.lathe(origin,[[.024,.397],[.079,.402],[.112,.346],[.11,.304],[.098,.284]],
   j=>['740f18','a32218','cb391e','812019'][j],0,36,0,.56,(q,a,i,j)=>j>1?q:[q[0]*edge[i],q[1],q[2]*edge[i]]);
  for(let i=0;i<8;i++){
   const p=[0,.101,0],a=i*PI/4;
   m.quad(arc(p,a,.037),arc(p,a-.32,.102),arc(p,a,.243),arc(p,a+.32,.102),'e98743');
   m.oval(arc(p,a+PI/8,.196),[.018,.018,.018],'e36837',0,6,3);
  }
  m.oval([0,.103,0],[.076,.019,.076],ruby);
 },.11,.443);
 const candle=group(scene,[-4.18,.011,-1.84]);
 cut(candle,m=>{
  m.lathe(origin,[[0,.337],[.041,.431],[.126,.456],[.15,.423],[.061,.286],[.071,.193]],
   j=>[brass,gilt,light,brass,'604022'][j],0,24,0,.65);
  m.lathe(origin,[[.073,.205],[.138,.192],[.537,.183],[.686,.195],[.713,.15],[.661,.012]],'ffe4a1',0,18,0,.86,(p,a,i,j)=>j<3?p:shift(p,0,sin(i*3.2)*.019));
  for(let i=0;i<6;i++)m.oval(arc(origin,i*1.05,.18,.525+.087*sin(i)),[.036,.137-.092*sin(i),.033],'ffdb92',0,7,4);
  m.rod([0,.653,0],[.033,.777,.013],.013,.012,'1b130e',0,6);
 },.14,.47);
 const wick=group(candle,[.031,.758,0]);
 const flame=new T.Mesh(new T.SphereGeometry(.1,13,9),new T.MeshBasicMaterial({color:0xfffacb}));
 flame.position.y=.124;flame.scale.set(.799,1.86,.721);wick.add(flame);
 return {pot,pool,wax,candle,wick};
}

export function wood(){
 const c=surface(1536,1024),r=rng(47327);
 c.fillStyle='#421e15';c.fillRect(0,0,1536,1024);
 for(let i=0;i<4500;i++){
  const y=r(-22,1044);
  c.beginPath();
  for(let j=0;j<=56;j++){
   const x=j*28,z=y+6*cos(x*.013+y*.017)+4*sin(y*.049+.003*x)+2*cos(x*.025+y*.016);
   const v=z+44*Math.exp(-((x-307)**2/34500+(z-349)**2/3800))+r(-1,1);
   c.lineTo(x,v);
  }
  c.lineWidth=r(.51,3.7);c.globalAlpha=r(.019,.23);c.strokeStyle=r.pick(['#1f0908','#290909','#bb7c3d','#87412c']);c.stroke();
 }
 c.globalAlpha=.9;c.shadowOffsetX=2.5;c.shadowOffsetY=3.5;
 c.shadowBlur=10;c.shadowColor='#180704';c.fillStyle='#26110b';
 c.fillRect(768-1536*5/36,512-1024*3.5/31,1536*10/36,1024*7/31);
 return c.canvas;
}

export function carving(scene){
 cut(scene,m=>{
  for(const s of [-1,1]){
   for(const t of [0,.12,.49,.57]){
    m.box([0,-.072,s*(3.77+t)],[14,.052,t===0?.08:.035],t===.49?brass:'6f3a22');
   }
   for(let i=0;i<58;i++){
    const x=i*.239-6.74,z=4.08*s;
    m.quad([x,-.06,z-.125],[x+.117,-.034,z],[x,-.06,z+.125],[x-.117,-.034,z],'85502b');
    m.quad([x,-.041,z-.068],[x+.061,-.028,z],[x,-.041,z+.068],[x-.061,-.028,z],brass);
   }
   for(const x of [-5.14,-5.29,-5.67,-5.79])m.box([s*x,-.07,0],[.065,.066,7.51],'6d3926');
   for(let i=0;i<14;i++){
    const p=[5.48*s,-.063,i*.519-3.37];
    for(let j=0;j<6;j++){
     const a=TAU*j/6;
     m.tri(p,arc(p,a-.35,.149,.04),arc(p,a,.202),'a45b32');
     m.tri(p,arc(p,a+.35,.149,.04),arc(p,a,.202),'763920');
    }
    m.oval(p,[.057,.026,.057],gilt,0,6,3);
   }
  }
 },.32,.49);
}
