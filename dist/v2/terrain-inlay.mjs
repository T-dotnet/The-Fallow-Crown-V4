import {Forge,arc,shift,PI,TAU,rng,sin,cos,tint,GLAZE,METAL} from '../shrine/forge.mjs';
import {cell,cells} from './board.mjs';

const gold='daa04e',light='f2c578',blue='224965',lapis='263966';
const limestone=['c8b29c','d0c4b8','c7bbc0','ded2b7','ceb896'];
const tesserae=['bb8b4e','d29a55','d7a24f','ecbe65','cf864b','e9b673'];

// Twin courses of lapis and gold frame the playable stone. Small crosses
// survive on the upper pavement. At water level only fragments remain.
function runningKey(m,r,length,width=.093){
 const f=(x,z,h=.002)=>[x,h,z*width];
 const n=Math.max(2,Math.round(length/.231));
 for(let j=0;j<n;j++){
  const a=length*(j/n-.5),b=length*((j+1)/n-.5),c=(a+b)*.5;
  if(r()>.041){
   const shade=r.pick(['173e54','305065','274c60','324f73']);
   m.quad(f(a+.003,-.5),f(a+.003,.5),f(b-.003,.5),f(b-.003,-.5),shade,GLAZE);
   for(const s of [-1,1]){
    m.quad(f(a,s*.51),f(a,s*.64),f(b-.005,s*.64),f(b-.005,s*.51),r.pick(tesserae),METAL);
   }
   m.tri(f(a+.003,.35,.003),f(a+.003,-.35,.003),f(c-.013,0,.003),r.pick(tesserae),METAL);
   m.tri(f(b-.003,.35,.003),f(b-.003,-.35,.003),f(c+.013,0,.003),r.pick(tesserae),METAL);
   m.quad(f(c-.023,0,.004),f(c,.31,.004),f(c+.023,0,.004),f(c,-.31,.004),j%3===0?'aa4724':light,METAL);
  }
 }
}
function tileStar(m,p,r){
 m.ring(p,0,.086,blue,GLAZE,8);
 m.ring(p,.081,.099,gold,METAL,8);
 for(let i=0;i<8;i++){
  const a=TAU*i/8;
  m.tri(arc(p,a-.437,.019,.0008),arc(p,a+.437,.019,.0008),arc(p,a,i%2?.054:.109,.0008),r.pick(tesserae),METAL);
 }
 m.ring(shift(p,0,.002),0,.017,light,METAL,8);
}
function facing(m,r,withArch){
 // Each pilaster and each voussoir has its own face. Small gold
 // chamfers on the lip keep it legible in the narrow side-view camera.
 if(withArch){
  const p=[0,.12,.028];
  m.box([0,.239,.014],[.979,.473,.036],lapis,GLAZE);
  m.ring(shift(p,0,0,.012),0,.294,'0f2631',GLAZE,16,'xy',0,PI);
  m.box([0,.032,.039],[.571,.18,.011],'0d2634',GLAZE);
  m.ring(shift(p,0,0,.019),.27,.295,gold,METAL,22,'xy',0,PI);
  for(let i=-1;i<=1;i++)m.box([i*.121,.153,.045],[.017,i===0?.424:.369,.016],'735439',METAL);
  const u=(a,r,z)=>[cos(a)*r,.12+sin(a)*r,z];
  for(let i=0;i<11;i++){
   const a=PI*(i+.022)/11,b=PI*(i+.978)/11;
   const inner=i===5?.282:.298,outer=i===5?.427:.398;
   const front=r(.089,.122)+(i===5?.029:0);
   const stone=r.pick(limestone);
   m.quad(u(a,inner,front),u(a,outer,front),u(b,outer,front),u(b,inner,front),stone);
   m.quad(u(a,inner,.012),u(a,inner,front),u(b,inner,front),u(b,inner,.012),tint(stone,.78));
   m.quad(u(a,outer,front),u(a,outer,.012),u(b,outer,.012),u(b,outer,front),tint(stone,.84));
   m.quad(u(a,inner,.012),u(a,outer,.012),u(a,outer,front),u(a,inner,front),tint(stone,.73));
   m.quad(u(b,inner,.012),u(b,outer,.012),u(b,outer,front),u(b,inner,front),tint(stone,.81));
   m.quad(u(a,.312,front+.001),u(a,.324,front+.001),u(b,.324,front+.001),u(b,.312,front+.001),r.pick(tesserae),METAL);
  }
  m.box([0,.46,.165],[.033,.079,.013],gold,METAL);
  m.box([0,.464,.167],[.056,.017,.013],light,METAL);
  for(const s of [-1,1]){
   m.box([s*.356,.041,.067],[.119,.174,.098],r.pick(limestone));
   m.box([s*.351,.135,.071],[.152,.036,.122],gold,METAL);
   m.box([s*.462,.226,.044],[.069,.464,.075],r.pick(limestone));
   m.box([s*.46,.451,.04],[.088,.031,.086],gold,METAL);
  }
 }else{
  m.box([0,.251,.008],[.942,.405,.021],blue,GLAZE);
  for(const s of [-1,1]){
   m.box([0,.25+s*.156,.022],[.966,.018,.012],gold,METAL);
   m.box([s*.447,.267,.036],[.067,.49,.073],r.pick(limestone));
   m.box([s*.447,.454,.047],[.112,.044,.094],light,METAL);
   m.box([s*.447,.283,.08],[.021,.17,.012],gold,METAL);
  }
  for(const h of [-.283,0,.283]){
   m.ring([h,.25,.027],.087,.097,gold,METAL,12,'xy');
   m.box([h,.25,.034],[.031,.252,.024],gold,METAL);
   m.box([h,.276,.035],[.157,.034,.024],gold,METAL);
   for(const sign of [-1,1])m.box([h+.076*sign,.276,.035],[.027,.073,.021],r.pick(tesserae),METAL);
   m.ring([h,.276,.049],.013,.026,light,METAL,8,'xy');
  }
 }
 for(const s of [-1,1])m.box([s*.249,.471,.073],[.482,.059,.084],r.pick(limestone));
}
function parapet(m,r,length=1){
 const n=3;
 for(let j=0;j<n;j++){
  const shade=r.pick(limestone),span=length/n;
  const x=(j-1)*span,projection=r(.098,.141),h=r(.016,.047);
  const w=span-r(.007,.039);
  m.box([x,h-.066,.041],[w,.132,projection],shade);
  m.box([x,h-.119,projection*.5+.039],[w-.002,.046,.017],r.pick([blue,lapis]),GLAZE);
  m.box([x,h-.091,projection*.5+.039],[w-.01,.015,.022],r.pick(tesserae),METAL);
  for(const sign of [-1,1]){
   const at=x+sign*.076;
   m.quad([at-.027,h-.118,projection*.5+.055],[at,h-.101,projection*.5+.055],
    [at+.027,h-.118,projection*.5+.055],[at,h-.135,projection*.5+.055],gold,METAL);
  }
 }
}

// On rotation the high choir cuts away, exposing the undercroft. These
// shuttered windows sit beneath the same stone course as the north stairs.
function undercroft(m,r){
 const pt=(a,d,z)=>[d*cos(a),.58+d*sin(a),z];
 m.box([0,.53,.013],[.972,1.067,.026],r.pick(['705949','817465','73635b']));
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){
   const y=.106+.211*i;
   const w=.155+(i%2?.049:0);
   m.box([side*(.483-w*.5),y,.042],[w,.203,r(.059,.134)],r.pick(limestone));
  }
  m.box([side*.346,.554,.092],[.244,.092,.147],gold,METAL);
  m.box([side*.346,.608,.084],[.27,.048,.154],r.pick(limestone));
  m.box([side*.341,.267,.092],[.119,.47,.12],r.pick(limestone));
  m.box([side*.341,.371,.156],[.027,.262,.011],light,METAL);
 }
 m.box([0,.301,.048],[.579,.561,.044],'102838',GLAZE);
 m.ring([0,.58,.07],0,.286,'102838',GLAZE,17,'xy',0,PI);
 for(let j=0;j<9;j++){
  const a=PI*(j+.018)/9,b=PI*(j+.982)/9;
  const h=r(.128,.16);
  const col=r.pick(limestone);
  const rad=j===4?.459:.422;
  m.quad(pt(a,.282,h),pt(a,rad,h),pt(b,rad,h),pt(b,.282,h),col);
  m.quad(pt(a,.282,.051),pt(a,.282,h),pt(b,.282,h),pt(b,.282,.051),tint(col,.71));
  m.quad(pt(a,rad,h),pt(a,rad,.017),pt(b,rad,.017),pt(b,rad,h),tint(col,.86));
  m.quad(pt(a,.3,h+.001),pt(a,.316,h+.001),pt(b,.316,h+.001),pt(b,.3,h+.001),r.pick(tesserae),METAL);
 }
 m.ring([0,.564,.073],.148,.168,gold,METAL,16,'xy');
 const cross=r.pick([light,gold,'b58d50']);
 m.box([0,.435,.096],[.046,.762,.049],cross,METAL);
 m.box([0,.564,.092],[.468,.054,.041],cross,METAL);
 m.box([0,.34,.094],[.213,.032,.046],gold,METAL);
 m.ring([0,.564,.123],0,.064,light,METAL,8,'xy');
 m.ring([0,.564,.126],0,.044,'9b3118',GLAZE,8,'xy');
}

export function inlays(){
 const m=new Forge(),r=rng(8812);
 const rear=rng(1703);
 const key=(p,angle,length=.93,width)=>{
  const a=new Forge();runningKey(a,r,length,width);m.stamp(a,p,angle);
 };
 // The upper triumphal band mirrors the lower sun, with a separate
 // narrower strip on each blade of the three stone stairs.
 key([0,1.24,-4.32],0,8.732,.124);
 key([0,1.24,-2.62],0,10.655,.089);
 for(const x of [-1,0,1]){
  const niche=new Forge();
  facing(niche,r,true);
  m.stamp(niche,[x,-.018,.502],0,.487);
  for(const side of [-1,1]){
   m.box([x+side*.366,.113,.511],[.235,.202,.036],blue,GLAZE);
   for(const y of [.044,.174])m.box([x+side*.366,y,.538],[.236,.015,.013],r.pick(tesserae),METAL);
   m.ring([x+side*.367,.11,.535],.044,.056,gold,METAL,8,'xy');
   m.box([x+side*.367,.11,.539],[.039,.039,.014],light,METAL);
  }
 }
 for(const side of [-1,1]){
  key([side*5.337,1.24,-3.054],PI/2,.755,.127);
  key([side*6.28,.62,-1.03],PI/2,2.52,.146);
  key([side*4.56,.62,-.693],0,1.639,.086);
  key([side*1.35,.62,-1.08],PI/2,.746,.079);
  for(const q of [-1,1]){
   for(const n of [0,1,2,3,4]){
    key([side*4+q*.449,.931+(2-n)*.06262,-2+(n-2)*.2],PI/2,.168,.069);
   }
  }
  for(const h of [1.5,2.5,3.5,4.5]){
   tileStar(m,[side*h,1.246,h>4?-3.36:-3.5],r);
   if(h>=3.5)tileStar(m,[side*h,.155,2.5],r);
  }
  for(let n=0;n<3;n++)tileStar(m,[side*(3.36+n),.157,3.36-n],r);
  for(const [x,z,a,opening] of [[5,-.5,0,true],[1.5,-1,PI/2,false],[6.5,-1.5,PI/2,true],[1.5,-2,PI/2,true]]){
   const batch=new Forge();facing(batch,r,opening);m.stamp(batch,[x*side,.004,z],side*a);
  }
 }
 for(const t of cells){
  if(t.kind!=='court'&&t.kind!=='terrace'&&t.kind!=='high')continue;
  const {x,y,z}=t;
  for(const [dx,dz,angle] of [[0,1,0],[1,0,PI/2],[-1,0,-PI/2],[0,-1,PI]]){
   const next=cell(String.fromCharCode(71+x+dx)+(6+z+dz));
   if(next&&next.kind!=='water')continue;
   if(t.kind==='terrace'&&z===-1&&dz===1&&Math.abs(x)===4)continue;
   if(t.kind==='high'&&z===-3&&Math.abs(x)===2)continue;
   if(t.kind==='court'&&dz===-1&&Math.abs(x)<=1)continue;
   if(t.kind==='high'&&dz!==1){
    const bay=new Forge();undercroft(bay,rear);
    m.stamp(bay,[x+.498*dx,.005,z+.498*dz],angle);
   }
   const trim=new Forge();parapet(trim,r,.973);
   m.stamp(trim,[x+.493*dx,y,z+.493*dz],angle);
   if(r()<.74&&Math.abs(x)>2.7&&z<3.6)key([x+.38*dx,y+.002,z+.38*dz],angle,.822,.053);
  }
 }
 return m;
}
