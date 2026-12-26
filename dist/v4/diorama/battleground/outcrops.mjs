// Small vignettes designed to be read from either side of the table. Each
// base reaches into the bed, with the first ledge just above the waterline.
import {PI,TAU,arc,shift,lerp,blend,tint,cos,sin,WOOD,STONE,METAL,CLOTH,GLAZE,GLOW,LEAF,brass,gold,gilt,ivory} from '../../../shrine/forge.mjs';
import {crag,lantern,slab,strut} from '../../../shrine/road-craft.mjs';
import {fern} from '../flora.mjs';
import {cask} from './waterways.mjs';

function foot(m,r,{stone,cover},moss=false){
 crag(m,r,[0,.118,0],1.35,1.04,.69,stone,moss);
 for(let i=0;i<7;i++){
  const a=TAU*i/7,p=arc([0,0,0],a,r(.39,.54),r(.018,.164));
  crag(m,r,p,r(.25,.53),r(.17,.46),.54,blend(stone,cover,r(0,.44)),moss&&i%3===0);
 }
}

// Broken hexagonal prisms. Unequal shoulder heights give each vein a
// direction, catching the key light on one edge and a cool reflection below.
export function geode(m,r,palette,fine){
 const {stone,bloom,edge,shore}=palette;
 foot(m,r,palette);
 const n=fine?14:9;
 for(let i=0;i<n;i++){
  const a=i*2.4,root=arc([0,.061,0],a,i?.17+r(.0,.25):0);
  const size=i?r(.24,.82):1.12,k=size*(shore==='salt'?.96:1);
  const w=r(.089,.164),slant=i?r(.3,.82):.15;
  const axis=(h,d=0)=>arc(root,a,h*slant+d,h);
  const row=(height,radius,drift=0)=>Array.from({length:6},(_,j)=>
   arc(axis(k*height,drift),a+j*TAU/6,radius*w));
  const base=row(0,.81),waist=row(.31,1),shoulder=row(.8,.92);
  shoulder.forEach(p=>p[1]+=r(-.062,.05));
  const tip=axis(k,r(-.08,.06)),hue=blend(bloom,edge,r(.08,.58));
  m.join(base,waist,blend(stone,hue,.35),GLAZE);
  m.join(waist,shoulder,j=>tint(hue,[.57,1,.73,.9,.65,.83][j]),GLAZE);
  for(let j=0;j<6;j++)m.tri(shoulder[j],shoulder[(j+1)%6],tip,blend(hue,'f6fffc',r(.27,.91)),GLAZE);
  if(i<4)strut(m,waist[1],shoulder[1],.009,'d2fff1',GLOW,4);
 }
}

export function basalt(m,r,palette,fine){
 foot(m,r,palette);
 for(let i=0;i<10;i++){
  const p=arc([0,-.18,0],i*TAU/9,i?.422:0),h=i?r(.36,.89):1.14;
  const w=i?.214:.233,d=r(-.113,.113);
  m.lathe(p,[[0,w],[h*.59,w],[h,w*.96,w,d,0],[h+.048,w*.78,w*.78,d,0]],
   (j,k)=>tint(palette.stone,[.46,.68,1.14][j]*[.84,.62,1.02,.93,.79,.54][k]),STONE,6);
  if(i%3!==1){
   const mid=shift(p,d,h+.049,0);
   m.ring(mid,w*.22,w*.71,'ff5d10',GLOW,6);
   m.lathe(mid,[[0,.085],[.037,.071],[.13,.016,.017,.037,.03]],'ffb325',GLOW,6);
   if(fine)for(const a of [.05,2.12,4.23]){
    const road=[arc(mid,a,w*.55,.003),arc(mid,a,w*.84,-.017),arc(mid,a+.21,w*.994,-.056),
     arc(mid,a+.1,w*.99,-.159)];
    m.tube(road,[.021,.018,.012,.004],'ff7921',GLOW,4);
   }
  }
 }
}

export function floe(m,r,palette){
 // Three tilted ice sheets divided by a bright, irregular fracture.
 for(const [x,z,w,h] of [[-.21,0,.78,.115],[.37,-.07,.43,.077],[.245,.35,.34,.034]]){
  const p=[x,h,z],face=Array.from({length:7},(_,i)=>arc(p,i*TAU/7,w*r(.43,.62),r(-.024,.023)));
  const bevel=face.map(q=>shift(lerp(p,q,.91),0,.027));
  m.fan(bevel,'e2f0f3',STONE);m.join(bevel,face,palette.edge,GLAZE);
  m.join(face,face.map(q=>shift(q,0,-.245)),'458aa1',GLAZE);
 }
}

export function shrine(m,r,palette,fine){
 const {cloth,edge,bloom,stone}=palette;
 foot(m,r,palette);
 for(let i=0;i<3;i++)slab(m,r,[0,.233+i*.087,0],.92-.122*i,.78-.107*i,.16,i===1?edge:stone);
 const centre=[0,.818,0];
 // A pierced moon door with its own stepped architrave and hanging brazier.
 for(const z of [-.092,.092]){
  m.ring(shift(centre,0,0,z),.269,.387,stone,STONE,20,'xy');
  m.ring(shift(centre,0,0,z*1.04),.307,.334,gold,METAL,20,'xy');
 }
 for(const w of [.27,.387])m.tube(Array.from({length:21},(_,i)=>
  shift(centre,w*cos(i*PI/10),w*sin(i*PI/10))),.031,brass,METAL,5);
 for(let i=0;i<20;i++){
  const p=(j,z,w)=>shift(centre,w*cos(j*PI/10),w*sin(j*PI/10),z);
  for(const w of [.269,.387])m.quad(p(i,-.092,w),p(i+1,-.092,w),p(i+1,.092,w),p(i,.092,w),edge,STONE);
 }
 strut(m,[0,1.098,0],[0,.91,0],.019,brass,METAL);
 m.lathe(centre,[[-.168,.03],[-.025,.119],[.067,.088],[.121,.02]],bloom,GLOW,8);
 m.ring(centre,.079,.156,gold,METAL,9);
 lantern(m,[0,1.188,0],.37,true,cloth);
 for(const [x,z,h] of [[-.35,.19,.33],[.37,.066,.241],[.26,.319,.161],[-.25,.315,.134]]){
  const p=[x,.242,z];
  m.lathe(p,[[0,.057],[h,.049],[h+.024,.024]],ivory,STONE,6);
  m.lathe(p,[[h+.03,.013],[h+.066,.041],[h+.159,.007,.011,.033,0]],fine?'ffbd46':bloom,GLOW,5);
 }
}

export function column(m,r,palette,fine){
 const {stone,edge,cloth}=palette;
 foot(m,r,palette);
 slab(m,r,[0,.24,0],.96,.83,.254,edge,.07);
 const p=[-.134,.222,-.051];
 m.lathe(p,[[0,.329],[.102,.317],[.17,.256],[.22,.26],[.27,.215],[.86,.201]],
  (j,i)=>j%2&&j<5?edge:tint(stone,i%2?.86:1.08),STONE,12,0,0,([x,y,z],a,i,j)=>
   [x,j===5?y+.17*sin(a)+.048*sin(4*a):y,z]);
 for(let i=0;i<10;i++){
  const a=TAU*i/10;
  m.rod(arc(p,a,.206,.27),arc(p,a,.191,.777+.164*sin(a)),.036,.029,edge,STONE,5);
 }
 for(const [x,z,h] of [[.286,.096,.55],[.066,.295,.34],[.427,-.14,.27]]){
  const at=[x,.228,z],k=h/.5;
  m.lathe(at,[[0,.075*k],[h*.42,.136*k],[h*.63,.132*k],[h*.85,.065*k],[h,.072*k]],
   j=>j===1?cloth:'bd5d30',GLAZE,10,0,.49,null,false);
  m.ring(shift(at,0,h),.048*k,.083*k,edge,STONE,10);
  for(const d of [-1,1])m.tube([shift(at,d*.061*k,h*.94),shift(at,d*.16*k,h*.88),shift(at,d*.12*k,h*.53)],.013*k,gold,METAL,4);
 }
 if(fine)fern(m,r,[-.33,.248,.246],.2);
}

export function copse(m,r,palette,fine){
 const winter=palette.shore==='frost',leaves=winter?'284c4c':'457735';
 foot(m,r,palette,!winter);
 for(const [x,z,h] of [[-.141,-.091,1.51],[.289,.115,.96]]){
  const p=[x,.109,z];
  m.rod(p,shift(p,.091,h),.074,.018,'644026',WOOD,7);
  // Tiers of split branches carrying snow only along their upper folds.
  for(let i=0;i<5;i++){
   const root=shift(p,.07*i/5,h*(.211+i*.149));
   const d=h*(.262-.036*i),k=fine?11:8;
   for(let j=0;j<k;j++){
    const a=TAU*j/k+i*.79,w=d*r(.6,1),tip=arc(root,a,w,r(-.11,.025));
    const crest=arc(root,a,w*.27,d*.76),left=arc(root,a-.58,w*.65),right=arc(root,a+.58,w*.65);
    m.quad(root,left,tip,right,tint(leaves,.72),LEAF);
    for(const q of [left,right]){
     m.tri(q,tip,crest,tint(leaves,r(.82,1.18)),LEAF);
     if(winter)m.tri(shift(q,0,.013),shift(lerp(crest,tip,.76),0,.013),shift(crest,0,.013),palette.cover,STONE);
    }
   }
  }
 }
 if(!winter)for(let i=0;i<5;i++)fern(m,r,arc([0,.139,0],TAU*i/5,.351),r(.23,.37));
}

export function barricade(m,r,palette){
 foot(m,r,palette);
 for(let i=0;i<6;i++){
  const p=[(i-2.5)*.173,.058,-.129],h=r(.57,1.1);
  m.lathe(p,[[0,.097],[h,.086,.086,0,-.12],[h+.16,.006,.006,0,-.14]],
   j=>j?ivory:i%2?'754220':'96512b',WOOD,7);
 }
 for(const h of [.23,.58])m.box([0,h,-.071],[1.23,.092,.102],'c68142',WOOD);
 cask(m,[.274,.138,.216],1.11);
 const p=[-.14,.431,.146];
 m.rod(shift(p,0,0,-.046),p,.295,.29,palette.cloth,GLAZE,9);
 m.ring(shift(p,0,0,.005),.246,.302,brass,METAL,9,'xy');
 m.oval(p,[.086,.086,.075],gilt,METAL,8,4);
 for(let i=0;i<6;i++){
  const a=i*PI/3,tip=shift(p,.21*cos(a),.21*sin(a),.009);
  m.tri(shift(p,-.042*sin(a),.042*cos(a),.009),shift(p,.042*sin(a),-.042*cos(a),.009),tip,gold,METAL);
 }
}
