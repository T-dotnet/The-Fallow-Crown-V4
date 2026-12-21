import {PI,TAU,sin,cos,shift,arc,tint,blend,smooth,gold,gilt,brass,ivory,ink,STONE,
 METAL,GLAZE,GLOW,WOOD,CLOTH,LEAF} from '../../shrine/forge.mjs';
import {strut,ray,stamp} from '../../shrine/road-craft.mjs';
import {carvedFace} from '../../shrine/miniatures.mjs';
import {gildRibs} from '../valleys/gilding.mjs';

export const pair=[-1,1];
export const ruby='a82c21',oak='613621',cedar='a66335',blue='17355c',pine='156361';
export const scale=(m,p,k,draw)=>stamp(m,p,0,k,draw);
export const curve=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));

// The use order is the common key for rescue, fracture and charge clips.
// The animation can be posed from either side of the stored transition.
export function worked(state,clip,control){
 const event=clip?.event;
 return event?.order==='use'&&event.to===control?smooth(.09,.867,clip.progress):
  Number(state.bells.includes(control));
}

// Horizontal beds offset across a fault. Keep the same fracture on
// successive rings so the light catches it right down to the water.
export function crag(m,r,p,w,h,d,stone,bend=0,n=8){
 const angles=Array.from({length:n},(_,i)=>[TAU*(i+r(-.15,.15))/n,r(.86,1.12)]);
 const bed=(y,radius,broken=false)=>angles.map(([a,k])=>shift(p,
  bend*y+w*radius*k*sin(a),h*(y+(broken?r(-.082,.041):0)),d*radius*k*cos(a)));
 const strata=[bed(-.21,1.12),bed(.36,1.07,true),bed(.41,1.04,true),bed(.93,.88,true),bed(1,.73)];
 for(let j=1;j<strata.length;j++){
  const colour=stone[j-1];
  m.join(strata[j-1],strata[j],()=>tint(colour,r(.83,1.12)),STONE);
 }
 m.fan(strata.at(-1),stone[3],STONE);
}

// A small illuminated arch. Separate voussoirs alternate with the gold
// line of the inner curve. Width is the full outer span of the opening.
export function doorway(m,p,w,h,field,frame,lit=true){
 const R=w/2,r=R*.755,head=h-R;
 const xz=(x,y,z=0)=>shift(p,x,y,z),point=(rad,i,z=0)=>xz(rad*cos(i*PI/8),head+rad*sin(i*PI/8),z);
 m.quad(xz(-r,0),xz(r,0),xz(r,head),xz(-r,head),field,lit?GLOW:GLAZE);
 for(let j=0;j<8;j++){
  m.tri(xz(0,head),point(r,j),point(r,j+1),field,lit?GLOW:GLAZE);
  m.quad(point(R,j,.013),point(R,j+1,.013),point(r,j+1,.013),point(r,j,.013),j%2?frame:tint(frame,.78));
 }
 for(const s of pair){
  m.box(xz(s*(R+r)*.5,head*.5,.014),[R-r,head,.066],frame);
  m.box(xz(s*(R+r)*.5,head,.018),[(R-r)*1.46,.079,.077],gold,METAL);
 }
 m.ring(xz(0,head,.021),r*.93,r*1.03,gilt,METAL,8,'xy',0,PI);
 if(lit){
  m.box(xz(0,h*.45,.022),[w*.047,h*.88,.04],brass,METAL);
  m.box(xz(0,head*.89,.024),[w*.78,.048,.045],brass,METAL);
 }
}

// A cabochon and eight petals, worked in relief with two different
// facets on every leaf. The edge remains readable at handheld scale.
export function flower(m,p,r,c=blue){
 const at=(d,a,h=0)=>ray(p,d*r,a,h*r);
 m.rod(shift(p,0,0,-.061),p,r,r,c,GLAZE,16);
 m.ring(shift(p,0,0,.009),r*.892,r,gold,METAL,16,'xy');
 for(let i=0;i<8;i++){
  const a=i*PI/4,heel=at(.08,a,.092),tip=at(.869,a,.043);
  m.tri(heel,at(.502,a-.316,.054),tip,gold,METAL);
  m.tri(tip,at(.502,a+.316,.054),heel,gilt,METAL);
 }
 m.rod(shift(p,0,0,.056*r),shift(p,0,0,.203*r),r*.204,r*.163,ruby,GLAZE,7);
}

export function finial(m,p,r){
 const q=y=>shift(p,0,r*y);
 m.lathe(p,[[0,.148*r],[.18*r,.193*r],[.36*r,.084*r]],gold,METAL,7);
 strut(m,q(.26),q(1.34),.043*r,gilt);
 for(const [y,x,slope] of [[1.14,.167,0],[.911,.32,0],[.574,.216,.072]]){
  strut(m,shift(q(y-slope),-x*r),shift(q(y+slope),x*r),.034*r,gilt);
 }
}

export function cupola(m,p,rad,c=gold){
 scale(m,p,rad,f=>{
  const profile=[[0,.981],[.09,1.053],[.415,1.018],[.776,.809],[1.12,.392],[1.449,.102]];
  const rings=f.lathe([0,0,0],profile,(j,i)=>j===0?brass:i%2?c:tint(c,.90),c===gold?METAL:GLAZE,16,0,.32);
  gildRibs(f,rings.slice(1),.023,.023,()=>gilt,2);
  finial(f,[0,1.392,0],.702);
 });
}

// Painted paper lantern on a stem or chain.
export function lamp(m,p,size,c='ef5527'){
 const at=y=>shift(p,0,size*y);
 m.lathe(p,[[-.62*size,.52*size],[-.42*size,.81*size],[.42*size,.81*size],[.62*size,.52*size]],
  (j,i)=>j===1&&i%3?c:tint(c,.61),GLOW,8);
 for(const s of pair)m.rod(at(.598*s),at(.765*s),.62*size,.573*size,gold,METAL,8);
}

export function sack(m,p,k,dye=ivory){
 scale(m,p,k,f=>{
  f.lathe([0,0,0],[[0,.211],[.077,.299],[.36,.274],[.516,.109],[.58,.075],[.66,.136]],
   i=>i===3?ruby:dye,CLOTH,7,.14,.51);
  f.ring([0,.668,0],.076,.134,cedar,CLOTH,7);
  f.quad([-.041,.142,.294],[.041,.142,.294],[.045,.357,.271],[-.039,.357,.271],ruby,CLOTH);
 });
}

// A plank-built hull, modelled from the keel out to the gunwale. The
// two ends rake out and lift above the deck. Positive Z faces the shore.
export function hull(m,length,beam,paint=blue){
 const side=(s,y,w)=>curve(10,t=>{
  const x=2*t-1;
  return [x*length*(.446+y*.109),y+(.246+.141*y)*x**4,s*(1-.955*x*x)*beam*w*.5];
 });
 for(const s of pair){
  const paths=[side(s,-.115,.42),side(s,.103,.872),side(s,.28,.97),side(s,.352,1)];
  for(let i=1;i<4;i++)m.join(paths[i-1],paths[i],i===3?gold:i===2?paint:oak,i===3?METAL:WOOD,false);
  for(const x of [-.38,-.254,-.127,0,.127,.254,.38]){
   const z=s*beam*(1-(x*2)**2)*.496;
   strut(m,[x*length,.06,z*.82],[x*length,.338,z],.023,cedar,WOOD,4);
  }
  const end=s*length*.485;
  m.rod([end,.413,0],[end+s*.088,.804,0],.075,.049,cedar,WOOD,6);
  m.oval([end+s*.088,.815,0],[.071,.098,.071],gilt,METAL,6,3);
 }
 m.join(side(1,.252,.926),side(-1,.252,.926),cedar,WOOD,false);
 for(let i=-3;i<=3;i++){
  const x=i*.108;
  m.box([x*length,.288+.082*(x*2)**4,0],[.085,.061,beam*(1-(x*2)**2)],oak,WOOD);
 }
}

// A boatman's hood with a gilt band. The angle of the paired sleeves
// follows a rope, oar or basket instead of copying a combat pose.
export function worker(m,p,k,coat,work=.23,yaw=0){
 stamp(m,p,yaw,k,f=>{
  f.lathe([0,0,0],[[0,.186],[.031,.185],[.28,.154],[.46,.191],[.519,.093]],
   (j,i)=>j===0?brass:i%3?coat:tint(coat,.74),CLOTH,10,0,.32);
  f.rod([0,.268,0],[0,.313,0],.166,.16,brass,METAL,7,false);
  f.oval([0,.617,.032],[.139,.149,.143],ink,CLOTH,12,5);
  carvedFace(f,[0,.604,.112],[.107,.11,.094],'c17d54',oak);
  f.lathe([0,.677,.044],[[0,.143],[.017,.147],[.065,.123],[.079,.066]],
   j=>j===0?gilt:coat,CLOTH,12,0,.42);
  for(const s of pair){
   const lapel=[s*.126,.463,.139];
   f.tri(lapel,[0,.517,.109],[0,.361,.184],ink,CLOTH);
   strut(f,lapel,[0,.361,.184],.009,gilt,METAL,4);
   const a=[s*.157,.423,0],b=[s*.187,.297,.119],c=[s*.098,work,.271];
   strut(f,a,b,.073,coat,CLOTH);strut(f,b,c,.055,coat,CLOTH);
   const cuff=t=>b.map((v,i)=>v+(c[i]-v)*t);
   f.rod(cuff(.63),cuff(.79),.06,.06,gold,METAL,7,false);
   f.oval(c,[.046,.055,.049],ivory,CLOTH,7,4);
  }
 });
}
export function ripple(m,p,width,depth,colour){
 for(let j=0;j<3;j++){
  const at=t=>shift(p,sin(t)*width*(1+.051*j),.003*j,cos(t)*depth*(1+.12*j));
  const path=curve(9,t=>at(.72*j+t*1.48+PI*(j%2)));
  m.tube(path,[.001,.008,.013,.01,.014,.012,.017,.007,.004,.001],colour,GLAZE,3);
 }
}
export function evergreen(m,p,h,base,colour,snow=false){
 m.rod(p,shift(p,0,h*.87),h*.044,h*.023,oak,WOOD,5);
 for(let i=0;i<4;i++){
  const low=h*(.137+.17*i),hi=h*(.586+i*.153),w=h*(.258-i*.037);
  const shade=blend(base,colour,i*.24);
  m.lathe(shift(p,0,low),[[0,w],[.055*h,w*.757],[hi-low,w*.042]],
   j=>snow&&j?'c6e7ea':shade,LEAF,7,i*.46,.19);
  // The cut edge of each branch catches snow. Vary the tips so
  // neighbouring boughs do not resolve into straight horizontal bands.
  for(let j=0;j<7;j++){
   const a=(j+.5)*TAU/7+i*.46;
   const tip=arc(p,a,w*(1.106+.157*sin(3.12*i+2.42*j)),low-.026*h);
   const stem=arc(p,a,w*.463,low+.159*h);
   for(const s of pair){
    const edge=arc(p,a+s*.377,w*.856,low+.028*h);
    const c=snow?s>0?'afcfdb':'e6f4f3':tint(shade,s>0?.912:1.248);
    m.tri(stem,edge,tip,c,LEAF);
   }
  }
 }
}

// A timber landing on piles, with diagonal bracing below the boards.
// Keep its planks at a different scale and bearing from walkable cells.
export function landing(m,p,w,d,deck=cedar){
 const xyz=(x,y,z)=>shift(p,x,y,z),planks=Math.ceil(d/.256);
 for(const side of pair)for(const edge of pair){
  const x=side*(w*.5-.182),z=edge*(d*.5-.165);
  strut(m,xyz(x,-p[1]-.361,z),xyz(x,.122,z),.106,oak,WOOD,7);
  m.rod(xyz(x,.113,z),xyz(x,.168,z),.124,.124,brass,METAL,7);
  strut(m,xyz(x,-.721,z),xyz(x-side*.567,-.092,z),.057,oak,WOOD);
 }
 m.box(xyz(0,-.139,0),[w-.118,.178,d-.132],oak,WOOD);
 for(let i=0;i<planks;i++){
  const z=d*((i+.5)/planks-.5);
  m.box(xyz(0,-.051,z),[w,.093,d/planks-.011],i%3?deck:tint(deck,.835),WOOD);
 }
}

// Timber gable houses seen on both sides of the last ferry. Split the
// roof at the ridge, then lay the tile courses perpendicular to the fall.
export function cottage(m,p,k,paint,roof,plaster,chimney=true){
 scale(m,p,k,f=>{
  const peak=2.371,eaves=1.376,pitch=peak-eaves,w=1.132,d=.986;
  f.box([0,.676,0],[1.916,1.411,1.588],plaster);
  for(const z of [-.792,.797])f.tri([-.966,1.362,z],[.966,1.362,z],[0,peak,z],paint,WOOD);
  for(const s of pair){
   const on=(v,z,h=0)=>[s*v*w,peak-v*pitch+h,z];
   f.quad(on(0,-d),on(1,-d),on(1,d),on(0,d),roof,GLAZE);
   for(let j=1;j<=6;j++){
    const u=j/6;
    strut(f,on(u,-d),on(u,d),.036,j===6?gold:tint(roof,1.29),GLAZE,5);
   }
   for(const z of [-d,d]){
    strut(f,on(0,z),on(1,z),.072,paint,WOOD);
    strut(f,on(.013,z,.067),on(1.02,z,.069),.032,gilt);
   }
   for(const z of [-.791,.791])f.box([s*.91,.72,z],[.127,1.411,.126],paint,WOOD);
   doorway(f,[s*.449,.361,.818],.542,.769,'ffc960',paint);
   for(const side of pair)f.box([s*.449+side*.323,.586,.845],[.105,.519,.071],roof,WOOD);
   for(const j of [0,1]){
    const z=-.363+j*.736;
    f.box([s*.963,.75,z],[.047,.639,.345],paint,WOOD);
    f.box([s*.988,.75,z],[.02,.504,.236],'feb964',GLOW);
   }
  }
  for(const y of [.123,1.356])f.box([0,y,0],[2.012,.133,1.774],paint,WOOD);
  flower(f,[0,1.739,.855],.239,blue);
  strut(f,[0,peak,-1.027],[0,peak,1.035],.068,gold);
  if(chimney){
   f.box([.516,2.059,-.379],[.307,1.167,.322],plaster);
   f.box([.516,2.617,-.379],[.419,.121,.426],paint);
   f.box([.516,2.687,-.379],[.253,.035,.25],ink);
  }
 });
}

// In a painterly fruit tree each bough has a kink, a shaded crown and
// a sunlit lip of leaves. Apples and pears hang below the lower edge.
export function fruitTree(m,r,p,k,pear=false,young=false){
 scale(m,p,k,f=>{
  const elbow=[-.111,.426,0],crotch=[.059,.948,.115];
  f.rod([0,-.061,0],elbow,.151,.093,oak,WOOD,6);
  f.rod(elbow,crotch,.107,.079,cedar,WOOD,6);
  const lobes=young?4:6;
  for(let i=0;i<lobes;i++){
   const a=2.419*i,w=(young?.641:1)*r(.364,.612);
   const p=i===0?[0,1.941,-.069]:arc([0,r(1.091,1.563),0],a,r(.383,.646));
   const mid=arc([0,1.079,0],a,.265);
   f.rod(crotch,mid,.069,.056,oak,WOOD,5);
   f.rod(mid,p,.06,.029,oak,WOOD,5);
   const rings=[[-.521*w,.379*w],[-.186*w,.939*w],[.271*w,.876*w],[.681*w,.347*w]];
   const colours=pear?['1b5546','5e8637','afac46']:['104b45','337844','8eaa39'];
   f.lathe(p,rings,j=>colours[j],LEAF,8,a,.117,([x,y,z])=>[x,y+r(-.054,.063),z]);
   // Lozenge leaves laid along the contours, with opposing faces
   // catching the pale sky and the warmer light reflected off the fruit.
   for(let j=0;j<23;j++){
    const t=j*2.3999+a,y=j/23;
    const reach=.806+.106*sin(PI*y)-.214*y;
    const stalk=arc(p,t,w*reach,w*(.978*y-.395));
    const point=(angle,d,h)=>arc(stalk,t+angle,d*w,h*w);
    const tip=point(.203*sin(t),.626-.156*y,(y-.534)*.607+.11*cos(t*4.86));
    const face=blend(colours[1],colours[2],.062+.812*y);
    f.tri(stalk,point(.547,.337,.139),tip,tint(face,1.203),LEAF);
    f.tri(stalk,point(-.592,.286,-.111),tip,tint(face,.789),LEAF);
   }
   for(let j=0;j<5;j++){
    const t=j*2.091+i*.147;
    const q=arc(p,t,w*r(.731,.897),w*r(-.134,.413));
    const leaf=shift(q,.296*w*sin(t),w*.249,.306*w*cos(t));
    f.tri(shift(q,-.218*w*cos(t),0,.218*w*sin(t)),leaf,shift(q,.231*w*cos(t),0,-.231*w*sin(t)),'b6c353',LEAF);
    if(j>1)continue;
    const foot=arc(p,t,w*.901,-.371*w);
    const c=pear?'e7ac31':j?'cc2712':'ee5022';
    if(pear)f.lathe(foot,[[-.081,.044],[-.016,.087],[.084,.041],[.122,.027]],c,GLAZE,6);
    else f.oval(foot,[.093,.101,.098],c,GLAZE,6,3);
   }
  }
 });
}
