// The civilian wardrobe hangs on the campaign joints. The outer garments,
// castings and tools are made for the person in front of the lens.
import {Forge,PI,TAU,zero,unit,cross,sub,ENEMY,sin,cos,shift,tint,smooth,blend,CLOTH,WOOD,METAL,GLAZE,FUR,BROCADE,brass,gold,gilt} from '../shrine/forge.mjs';
import {recruit} from '../shrine/companions.mjs';
import {ear,finishSkin,finishNeck,strand} from '../shrine/speaker-carving.mjs';
import {residentMarks} from '../shrine/painted-head.mjs';
import {direct,engrave,remake,sides,line,bezel} from '../v2/glassfen/foes-craft.mjs';
import {wire,livery,disc} from './cast-regalia.mjs';
import {features,portraitMaterial} from './cast-portrait.mjs';

const ivory='fff1cf',lapis='183c71',sage='a2a76c',plum='781527',coal='201421';
const roles={
 scribe:['Sera','healer',1.007,lapis,'111b42','096580'],
 baker:['Sima','healer',.89,'ae4b24','6c281c','f9cf7a'],
 council:['Councillor','mage',1.061,'aa1527','570d19',gold],
 surveyor:['Surveyor','mage',1.02,sage,'384239','b98c49']
};

// Concentrate the sections below the hat: lids, soft cartilage and lips.
// Each brow and lid rises to a different point on the painted iris.
const levels=[-30,-20,-13,-8,-4,0,7,14,21,29,35,39,43,46,48,51,53,56,58,61,65,69,
 71,74,77,79,82,86,91,95,98,101,103,106,108,110,112,115,119,123,128,136,148,161,179,204,231,250];
const profiles={
 //             brow   lid   cheek  nose  wing   mouth  corner  chin
 scribe:       [5.8,  .99,    9,   1.03,  13,    6.7,  -1.1,   4.2],
 baker:        [3.8, 1.14,   15,    .83,  12,    6.2,   3.7,   4.6],
 council:      [9.4,  .83,    8,    1.2,  16,    4.6,  -2.5,   7.2],
 surveyor:     [7.6,  .97,   12,   1.08,  15,    5.4,   -.5,   6.6]
};

// Sera's fine bridge, high cheekbones and tapered chin.
const sera={
 profile:[[-30,22,20,-9],[-20,31,29,-7],[-13,39,38,-4],[-8,42,44,-2],
  [-4,40,54,4],[-1,35,59,19],[0,34,62,22],[6,40,66,24],[14,50,69,24],
  [25,60,72,20],[39,67,75,15],[57,73,79,12],[76,81,84,8],
  [94,87,88,5],[115,88,91,2],[137,87,94,-1],[157,88,94,-3],
  [184,87,91,-6],[211,74,80,-11],[237,49,53,-13],[250,13,25,-18]],
 levels:[-30,-20,-13,-8,-4,-1,0,3,7,14,20,27,32,36,39,42,45,48,51,54,59,64,68,
  71,74,77,80,83,88,94,100,104,108,111,114,117,120,123,126,130,135,140,149,162,182,211,237,250],
 tone:m=>finishSkin(m,'scribe',true),
 ear:(m,s,x,y,z)=>ear(m,s,x*.956,y+.003,z,'c57648','7e3521'),
 relief(x,y,signed){
  // Follow the upward tilt of the outer lashes. The lids turn around
  // the cornea, below a deeper socket where the brow meets the bridge.
  const bump=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2));
  const {gap,eye,nose:tip,lip}=residentMarks.scribe;
  const u=(x-gap)/22,axis=eye+1.9*u+.45*Math.sign(signed);
  const bow=5.8*(1-u*u);
  const orbit=6.1*bump(39,136+2.8*u,29,10)-11*bump(39,117,24,13)
   +6.2*bump(39,axis,16,8)+2.1*bump(39,axis+bow,18,2.8)
   -1.7*bump(39,axis+bow+3.8,20,2.9)+1.7*bump(39,axis-bow,17,2.6);
  const cheek=10.5*bump(56,94+3*u,25,22)+4.1*bump(26,77,18,16)
   -3*bump(62,65,21,17)+2.5*bump(71,148,22,27);
  const nose=14.7*bump(0,96,11,24)+19.6*bump(0,tip+1,13.4,10.3)
   +8.6*bump(14,75,7.3,5.2)-3.1*bump(11,72,5.2,2.7)+2.1*bump(1,72,5,4);
  const seam=lip+.8*(x/27)**2+.43*Math.sign(signed)*bump(23,lip,9,7);
  const lips=1.6*bump(5,60,3.6,7)+5.7*bump(6,seam+5,17,4.4)
   +7.1*bump(0,seam-5.3,20,4.6)-2.8*bump(0,seam,23,2.1)-2.2*bump(27,46,6,4);
  return orbit+cheek+nose+lips+3.9*bump(0,17,24,11)-2.2*bump(0,33,20,4);
 }
};

// Cross sections [height, half width, depth radius, forward offset].
// Sima's jaw rounds into a full cheek, the councillor has a deep mandible
// under the beard and the surveyor has a long plane below the zygoma.
const sections={
 baker:[[-30,23,21,-9],[-18,34,31,-6],[-9,43,44,-3],[-4,43,55,6],
  [0,38,62,20],[7,48,68,21],[16,58,72,19],[30,69,75,16],[46,77,79,13],
  [64,83,83,10],[85,90,87,7],[100,91,89,5],[115,89,91,2],[136,89,94,0],
  [160,91,96,-4],[187,87,90,-6],[211,77,81,-9],[236,53,59,-13],[250,13,24,-16]],
 council:[[-30,26,22,-10],[-17,37,35,-7],[-9,44,49,-1],[-4,45,58,9],
  [0,42,65,20],[8,53,70,20],[18,64,74,18],[31,73,79,13],[52,78,82,10],
  [75,83,85,7],[93,89,89,4],[112,89,91,1],[132,88,95,-1],[153,89,96,-3],
  [184,86,94,-7],[213,71,78,-10],[237,43,56,-15],[250,12,24,-18]],
 surveyor:[[-30,24,21,-10],[-18,32,30,-7],[-9,41,45,-2],[-4,40,55,6],
  [0,36,62,21],[7,45,68,22],[15,54,73,20],[29,65,77,15],[43,74,80,12],
  [63,77,83,9],[78,81,86,7],[96,88,89,4],[116,89,91,1],[137,89,95,-2],
  [159,91,96,-4],[187,87,92,-7],[212,74,79,-10],[235,46,55,-14],[250,12,24,-17]]
};
function likeness(id){
 const baker=id==='baker',elder=id==='council';
 const {gap,eye,nose,lip}=residentMarks[id];
 // Follow each crease with its own ring. The exposed forehead needs far
 // fewer cuts than the eyelids, the underside of the nose or the lips.
 const rows=[-30,-19,-10,-5,-2,0,4,9,15,21,27,
  lip-10,lip-7,lip-4,lip-2,lip,lip+2,lip+5,lip+8,lip+12,lip+17,
  nose-11,nose-8,nose-5,nose-2,nose+1,nose+5,nose+11,
  eye-20,eye-15,eye-11,eye-8,eye-5,eye-2,eye+1,eye+4,eye+7,eye+10,
  eye+14,eye+19,eye+24,eye+31,159,172,189,212,236,250];
 return {
  profile:sections[id],levels:rows,tone:m=>finishSkin(m,id,true),
  ear:(m,s,x,y,z)=>ear(m,s,x*.956,y+.006,z,baker?'d88450':elder?'c77a4c':'b86841','793822'),
  relief(x,y,signed){
   const b=(a,h,w,d)=>Math.exp(-(((x-a)/w)**2+((y-h)/d)**2));
   const side=Math.sign(signed),u=(x-gap)/(baker?21:19);
   const axis=eye+(baker?1.2:elder?-.8:2.1)*u+.55*side;
   const arch=(baker?6.2:elder?4.7:5.6)*(1-u*u);
   const brow=eye+(baker?19:16)+(elder?4:2)*u-2*u*u;
   const socket=(baker?5:elder?10.5:8.4)*b(gap,brow,30,10)
    -(baker?10.1:12)*b(gap,eye+1,26,13)+6.6*b(gap,axis,16,8)
    +2.7*b(gap,axis+arch,18,2.8)-1.9*b(gap,axis+arch+3.8,17,2.7)
    +2*b(gap,axis-arch,17,2.7)-(elder?2.7:1.4)*b(gap,axis-arch-5,19,3.1);
   const seam=lip+((baker?4.6:elder?-2.4:-.4)+.56*side)*Math.min(1,(x/28)**2);
   const lips=(baker?6.5:5.3)*b(6,seam+4.8,17,4.2)+(elder?5:6.9)*b(0,seam-5,19,4.2)
    -3.1*b(0,seam,22,1.96)-2.2*b(27,seam,5.4,4.4)-2.4*b(0,lip-11,19,4.6);
   // Form the tip over the septum, then tuck each wing up above the lip.
   const ala=baker?14:elder?16:13;
   const bridge=(baker?11:elder?18:16)*b(0,nose+21,baker?13:11.7,25)
    +(baker?17:elder?24:20)*b(0,nose+1,elder?15:13,10.6)
    +10*b(ala,nose-3,7.8,5.7)-4*b(.78*ala,nose-6,4.8,2.8)+3*b(0,nose-6,5,4);
   const face=socket+bridge+lips;
   if(baker){
    const laugh=23+.47*(75-y);
    return face+13*b(53,91+3*u,27,22)+6*b(40,71,23,18)
     -2.4*b(laugh,63,4.2,13)+2.2*b(5,60,4,8)+4.1*b(0,18,26,12);
   }
   const whiskers=(elder?6.3:3.4)*b(12,lip+14-.21*x,17,6.3)+3.5*b(27,lip+6,12,6);
   if(elder)return face+whiskers+3.3*b(16,135,11,10)-2.2*b(6,143,2.9,11)
    +8.6*b(56,93+2*u,23,17)-5.7*b(58,65,19,18)+3.9*b(26,75,17,14)
    -3*b(24+.43*(76-y),62,4.4,15)+5.6*b(0,16,27,13);
   return face+whiskers+10.7*b(55,94+3*u,24,18)-5.3*b(56,64,18,17)
    +3.5*b(26,75,17,15)+1.9*b(12,131,12,10)+5.9*b(6,17,24,12)-1.6*b(0,18,5,8);
  }
 };
}

function model(id,painted){
 if(painted)return id==='scribe'?sera:likeness(id);
 const [brow,lid,cheek,nose,wing,lip,smile,chin]=profiles[id];
 const clerk=id==='scribe',girl=id==='baker',elder=id==='council';
 // The mandibular angle rolls into the throat. A high round cheek and
 // narrower jaw belong to the baker, a long square one to the elder.
 const jaw=clerk?54:girl?59:elder?67:62;
 const profile=[[-30,22,20,-9],[-20,31,29,-7],[-13,37,37,-5],[-8,39,46,-1],[-4,38,54,8],
  [0,.53*jaw,61,17],[7,.68*jaw,66,17],[16,.86*jaw,71,16],
  [29,jaw,74,15],[44,.73*jaw+25,79,12],[61,.42*jaw+53,83,10],
  [76,girl?88:84,85,9],[91,91,86,9],[107,93,88,7],[127,93,93,5],[149,95,95,2],
  [178,92,93,0],[213,79,79,-4],[241,48,51,-14],[250,12,29,-22]];
 return {profile,levels,ear,tone:m=>finishSkin(m,id,painted),relief(x,y,signed){
  const bump=(a,b,w,h)=>Math.exp(-(((x-a)/w)**2+((y-b)/h)**2));
  const s=Math.sign(signed),u=(x-35)/20,axis=106+(clerk?2.2:1.4)*u;
  const upper=axis+5.2*lid*(1-u*u),lower=axis-4.2*lid*(1-u*u);
  const arch=123+s*(clerk?2.7:.85)+(girl?3:2)*u;
  const orbit=brow*bump(35,arch,29,10)-11*bump(35,107,25,13)
   +6.9*bump(35,axis,15,7)+2.5*bump(35,upper,18,2.3)
   -2.2*bump(35,upper+3.5,17,2)+2.2*bump(35,lower-1,18,2.6)
   -(elder?3.2:1.3)*bump(35,lower-6,18,3);
  const planes=cheek*bump(53,89+4*u,26,18)+(girl?5:2)*bump(33,75,19,14)
   -(16-cheek)*bump(61,63,17,18)+chin*bump(0,20,23,10);
  const bridge=nose*(16*bump(0,96,12,25)+18*bump(0,elder?77:79,12,10))
   +9.5*bump(wing,75,7,6)-3.9*bump(.76*wing,71,4.1,2.9)+2*bump(0,70,4,4);
  const line=51+(smile+.63*s)*(x/26)**2;
  const lips=lip*(bump(6,line+5,15,4)+1.12*bump(0,line-4,18,4))
   -2.7*bump(0,line,19,1.9)-3.2*bump(26,line,6,4)-2*bump(0,39,18,4)
   +1.8*bump(5,64,3.5,6)-1.4*bump(0,63,3,6);
  const moustache=clerk||girl?0:3.6*bump(15,62-.19*x,14,5.4)+2.9*bump(31,57-.14*x,13,4);
  return orbit+planes+bridge+lips+moustache;
 }};
}

function feather(m,pin){
 const axis=t=>shift(pin,-.106*t,.151*t,-.151*t*t);
 for(const s of sides){
  const edge=t=>shift(axis(t),s*.027*sin(PI*t),s*.008*sin(PI*t),.003);
  m.join(line(16,axis),line(16,edge),s===1?'218aca':'146682',BROCADE,false);
  for(let i=0;i<13;i++)wire(m,[axis(i/17),edge((i+3)/17)],.0016,i%3?'5bf0ed':'1a3f67',CLOTH,3);
 }
 wire(m,line(18,axis),.0019,gilt);
 m.oval(pin,[.01,.01,.01],gold,METAL,8,4);
 m.oval(shift(pin,-.006,0,.004),[.006,.006,.006],'138b9e',METAL,8,4);
}
// Gather the hair into a wave behind the ear and turn its ridges under
// at the nape. The cut surfaces catch narrow streaks of a lighter dye.
function waves(m,id,shade,highlight){
 const first=m.tags.length;
 const phase=(a,y)=>8*a+(id==='baker'?1.46:.93)*sin(31*y)+.55*cos(5*a+9*y);
 const covered=id==='scribe',elder=id==='council';
 m.oval([0,.145,elder?-.042:-.051],covered?[.096,.094,.088]:elder?[.095,.095,.073]:[.1,.104,.081],shade,GLAZE,covered?16:22,7,.84,([x,y,z])=>{
  const a=Math.atan2(x,z),t=phase(a,y);
  const fall=smooth(.115,.061,Math.abs(y)),ridge=(.007*cos(t)+.003*sin(3*a-21*y))*fall;
  return [x+ridge*sin(a),y+.004*fall*sin(3*a+.625*t),z+ridge*cos(a)];
 });
 for(let i=first*3;i<m.pos.length;i+=3){
  const x=m.pos[i],y=m.pos[i+1]-.145,z=m.pos[i+2]+.051;
  const t=phase(Math.atan2(x,z),y);
  const light=.5+.5*cos(t);
  const hue=tint(shade,.62+.33*light);
  const c=blend(hue,highlight,.38*light**4*smooth(.113,.028,Math.abs(y)));
  for(let j=0;j<3;j++)m.tone[i+j]=c[j];
 }
}
// The veil falls behind the ears. Its front edge and the velvet lining
// share a curve, with the quill pinned through the binding at the temple.
function veil(m){
 const rim=(a,t)=>{
  const u=sin(a),v=cos(a);
  return [(.117+.004*t)*u,.115+(.128+.014*t)*v+.004*sin(2*a)-.003*cos(5*a),
   .103-.112*(1-v)-.013*t+.002*sin(4*a)];
 };
 const arc=t=>line(26,q=>rim((q-.5)*PI,t));
 const crown=arc(1);
 m.join(arc(-.16),arc(0),'271827',FUR,false);
 m.join(arc(0),crown,'123a69',BROCADE,false);
 const back=(a,t)=>{
  const [x,y,z]=rim(a,1),u=sin(a),v=cos(a),fold=.005*t*sin(7*a+2*t);
  return [x+u*(.009*t+fold),y+v*(.032*sin(PI*t)-.081*t*t*t+fold),z-t*(.14+.128*v)];
 };
 let row=crown;
 for(let j=1;j<=7;j++){
  const next=line(26,q=>back((q-.5)*PI,j/7));
  m.join(row,next,lapis,BROCADE,false);
  row=next;
 }
 // Loose folds continue down to the mantle instead of ending in a cap.
 const fall=[arc(0)[0],crown[0]];
 for(let i=1;i<7;i++)fall.push(back(-PI/2,i/7));
 fall.push(...row);
 for(let i=6;i>0;i--)fall.push(back(PI/2,i/7));
 fall.push(crown.at(-1),arc(0).at(-1));
 const hem=fall.map(([x,y,z],i)=>[x*1.08+.007*sin(i*1.74),-.042+.018*cos(i*.43),z-.04+.004*sin(i*3.1)]);
 m.join(fall,hem,lapis,BROCADE,false);
 for(const i of [0,fall.length-1])wire(m,[fall[i],hem[i]],.0025,gilt);
 for(const t of [0,1])wire(m,arc(t),t?.0019:.0027,gilt,METAL,4);
 for(let i=-8;i<=8;i++){
  const a=i*.174;
  const inlay=(x,t)=>shift(rim(a+x,t),.0014*sin(a),.0014*cos(a),.0014);
  m.quad(inlay(-.058,.47),inlay(0,.15),inlay(.058,.55),inlay(0,.88),i%2?gold:gilt,METAL);
 }
 const pin=rim(-.908,.36);
 disc(m,shift(pin,0,0,.003),.013,gilt);
 feather(m,shift(pin,0,0,.011));
}

// A shallow part above the left eye, waves brushed back over the ears,
// then two loose ringlets. Their tips curl away from the cheekbone.
function scribeHair(s,Q,lock){
 for(let i=0;i<3;i++){
  const d=.011*i,h=.005*s;
  lock([[-.012,.191+d,.079-d],Q(.018,.202+d,.087-d),Q(.054,.193+d,.071-d),
   Q(.076,.17+d+h,.054-d),Q(.091,.151+h,.039-2*d),Q(.093,.137,.005-2*d),
   Q(.092,.125,-.032-2*d),Q(.083,.092,-.057-2*d)],
   [.005,.021,.023,.018,.019,.017,.017,.003],['352025','4a2620','28161d'][i],i===1?null:'ac633b');
 }
 const h=s<0?.007:-.003;
 lock([Q(.046,.187,.064),Q(.068,.17,.072),Q(.077,.151,.059),Q(.072,.131,.05),
  Q(.081,.111,.042),Q(.084,.094,.031),Q(.079,.082,.034),Q(.07,.07,.044),
  Q(.069,.058+h,.043),Q(.073,.045+h,.038)],
  [.004,.013,.012,.01,.009,.007,.005,.0035,.0018,.00015],'371c1e','a45b34');
 lock([Q(.066,.167,.065),Q(.071,.142,.064),Q(.078,.114,.052),Q(.081,.099,.042),
  Q(.073,.082,.046),Q(.065,.071,.057),Q(.066,.056+h,.058),Q(.071,.051+h,.053)],
  [.001,.003,.004,.003,.0025,.0017,.0009,.0001],'25141a',null);
 lock([Q(.085,.146,.02),Q(.098,.126,-.014),Q(.101,.089,-.03),Q(.092,.066,-.024),
  Q(.08,.045,-.017),Q(.085,.028,-.006),Q(.097,.017,-.01),Q(.101,.026,-.02)],
  [.002,.015,.019,.014,.009,.007,.005,.0002],'381f1f','975133');
 if(s<0){
  lock([Q(.016,.216,.071),Q(.003,.205,.092),Q(.013,.188,.101),Q(.037,.182,.096),
   Q(.065,.179,.083),Q(.08,.164,.071),Q(.076,.148,.07),Q(.07,.138,.067),Q(.074,.124,.059)],
   [.002,.01,.01,.0085,.008,.007,.005,.003,.00015],'d4ae89','fff3d1');
  lock([Q(.005,.211,.092),Q(.008,.194,.108),Q(.032,.184,.107),Q(.061,.183,.09),
   Q(.083,.17,.079),Q(.081,.154,.073),Q(.071,.143,.069)],
   [.0004,.002,.0026,.002,.002,.0011,.0001],'fff5d7',null);
  lock([Q(.005,.196,.1),Q(.012,.179,.102),Q(.034,.172,.097),Q(.055,.174,.086),
   Q(.069,.166,.082),Q(.071,.151,.077)],[.001,.0021,.0018,.0015,.001,.0001],'e8c69c',null);
 }
}

// Soft auburn rolls, one fine corkscrew in front of each ear and a
// shorter curl at the brow. Offset the part and the ends of the ringlets.
function bakerHair(s,Q,lock){
 for(let i=0;i<3;i++){
  const d=.013*i,h=.004*s;
  lock([[.009,.196+d,.081-d],Q(.029,.2+d,.088-d),Q(.061,.18+d+h,.082-d),
   Q(.077,.178+h,.061-d),Q(.094,.154+h,.045-d),Q(.094,.138,.01-2*d),
   Q(.103,.113,-.027-d),Q(.083,.074,-.056-d)],
   [.009,.018,.021,.019,.023,.021,.018,.002],['8f3111','b94913','672510'][i],i===2?null:'f19336');
 }
 const wave=s>0?.009:0;
 lock([Q(.092,.157,.031),Q(.106,.132,.017),Q(.099,.103,-.022),Q(.098,.082,-.018),
  Q(.095,.074,-.014),Q(.102,.058,-.016),Q(.091,.047,-.024),Q(.079,.058,-.024)],
  [.004,.014,.019,.015,.012,.01,.006,.0002],'94330e','ec7831');
 lock([Q(.039,.194,.076),Q(.068,.174,.079),Q(.071,.147,.067),Q(.082,.129,.054),
  Q(.079,.111,.047),Q(.087,.092,.05),Q(.084,.081,.057),Q(.074,.072,.059),
  Q(.076,.057,.052),Q(.087,.042+wave,.047),Q(.092,.031+wave,.052),Q(.085,.023+wave,.053)],
  [.003,.015,.012,.008,.008,.007,.006,.005,.0045,.0032,.002,.00015],'9a3912','ff9738');
 lock([Q(.067,.169,.093),Q(.068,.149,.078),Q(.078,.127,.061),Q(.075,.106,.054),
  Q(.083,.096,.062),Q(.089,.085,.062),Q(.083,.076,.066),Q(.071,.067,.065),Q(.074,.053,.06)],
  [.002,.004,.0025,.002,.0017,.002,.0017,.001,.0001],'d95317',null);
 if(s<0){
  lock([[-.002,.211,.082],Q(.012,.189,.104),Q(.039,.19,.1),Q(.054,.179,.092),
   Q(.052,.162,.093),Q(.038,.155,.096),Q(.041,.15,.097),Q(.048,.154,.094)],
   [.005,.013,.013,.011,.007,.004,.002,.0001],'af4111','ff9c41');
 }else{
  lock([Q(.01,.197,.088),Q(.022,.182,.097),Q(.046,.176,.094),Q(.063,.16,.077),
   Q(.062,.149,.077),Q(.057,.145,.08)],[.001,.008,.008,.005,.003,.0002],'ac3c0f','ff9d3e');
 }
}

// Follow the chin with one continuous beard. The upper row tucks into
// the cheek below the lip. Turn the tips back under the jaw. Project the
// lower part of the painted study onto these folds in the same draw call.
function beard(m,painted){
 // Width, centre height, rise at ear, front depth, side depth, paint row.
 const rings=[[72,31,54,87,12,31],[80,26,47,96,14,28],[83,19,43,99,15,25],
  [83,9,40,102,13,22],[80,-2,39,105,11,18],[76,-13,39,104,9,14],
  [70,-23,42,97,6,10],[65,-28,43,86,4,7],[62,-25,41,67,4,4],
  [54,-16,32,49,3,2],[43,4,22,31,1,1]];
 const rows=rings.map(([w,y,r,z,d,v],j)=>line(40,t=>{
  const a=PI*(t-.5),u=sin(a),c=cos(a),h=u*u;
  const sway=sin(PI*j/(rings.length-1)),curl=.66*sin(j*.89+3*a);
  const ridge=2.8*sway*cos(17*a+curl),tip=sway*(3.5*cos(10*a+curl)+2.8*cos(20*a));
  // Round the edge back into the skin behind the sideburns.
  const edge=smooth(.81,1,h);
  const p=[(w+ridge-15*edge)*u,y+r*h+tip+14*edge*sway,d+(z-d+ridge)*c];
  const uv=[.5+u*(72+2*sway*curl)/256,(v+h*(37-j*2.4))/256];
  return {p:p.map(x=>x*.001),uv,colour:tint('d6b184',.92+.033*ridge-.038*j)};
 }));
 for(let j=0;j<rows.length;j++){
  const row=rows[j];
  for(let i=0;i<row.length;i++){
   const across=sub((row[i+1]||row[i]).p,(row[i-1]||row[i]).p);
   const down=sub((rows[j+1]||row)[i].p,(rows[j-1]||row)[i].p);
   row[i].n=unit(cross(down,across));
  }
  if(!j)continue;
  const a=rows[j-1];
  for(let i=1;i<row.length;i++){
   for(const v of [a[i-1],row[i-1],row[i],a[i-1],row[i],a[i]])
    m.v(v.p,v.n,v.colour,painted?ENEMY:GLAZE,v.uv);
  }
 }
}

// Silver hair swept back over the ear and into the side of the beard.
function councilHair(Q,lock){
 const ivory='fff0c8';
 for(let j=0;j<3;j++){
  const d=.014*j;
  lock([Q(.013,.191+d,.075),Q(.047,.185+d,.081-d),Q(.073,.165+d,.056-d),
   Q(.092,.141+d,.03-d),Q(.097,.13,-.011-d),Q(.091-.25*d,.107,-.046-d),Q(.058-.42*d,.081,-.058-d)],
   [.003,.013,.016,.018,.017,.015,.001],['c8ac85','e6caa1','ac8568'][j],j===2?null:ivory);
 }
 lock([Q(.083,.149,.035),Q(.088,.127,.023),Q(.084,.101,.026),
  Q(.078,.078,.03),Q(.074,.048,.024),Q(.062,.029,.009)],
  [.004,.011,.01,.014,.016,.001],'b89b7c',ivory);
 lock([Q(.079,.094,.025),Q(.08,.069,.037),Q(.074,.055,.045),Q(.075,.039,.043),
  Q(.067,.022,.048),Q(.063,.02,.056)],[.0001,.004,.005,.004,.003,.0001],'d6b890',ivory);
 lock([Q(.041,.168,.075),Q(.066,.166,.068),Q(.085,.148,.047),Q(.096,.13,.024),
  Q(.098,.119,.003),Q(.094,.12,-.019)],[.0002,.003,.005,.003,.0015,.0001],'f0cea4',ivory);
 // The central moustache is the painted one. The tips curl above the
 // corners of the lips and turn back into the pale side whiskers.
 lock([Q(.017,.057,.093),Q(.03,.052,.088),Q(.043,.042,.079),Q(.052,.036,.074),
  Q(.062,.033,.066),Q(.067,.039,.058)],[.0004,.0012,.0018,.002,.001,.0002],'f9ddaa',ivory);
 for(let j=0;j<2;j++){
  const x=.011+.027*j,z=.105-.01*j;
  lock([Q(x,.022,z-.008),Q(x+.004,.005,z),Q(x-.003,-.009,z+.002),Q(x-.004,-.02,z-.006)],
   [.0001,.0014,.0016,.0001],'ffe5b8',null);
 }
}

function surveyorHair(s,Q,lock){
 for(let j=0;j<3;j++){
  const d=.014*j;
  lock([[.025,.195+d,.072-d],Q(.045,.182+d,.074-d),Q(.068,.156+d,.054-d),
   Q(.086,.153,.041-1.5*d),Q(.091,.13,.007-1.7*d),Q(.096,.097,-.033-d),Q(.083,.07,-.047-d)],
   [.003,.02,.016,.017,.014,.013,.0003],['3d1e17','552918','30181a'][j],j===2?null:'a15328');
 }
 if(s<0){
  lock([Q(-.057,.175,.053),Q(-.027,.173,.087),Q(.007,.17,.099),Q(.041,.175,.093),
   Q(.055,.164,.089),Q(.045,.153,.089),Q(.032,.156,.094),Q(.028,.162,.095)],
   [.002,.016,.014,.011,.007,.005,.003,.0001],'421f16','bc652b');
  lock([Q(-.032,.177,.098),Q(-.004,.163,.106),Q(.023,.16,.103),Q(.034,.168,.101),Q(.039,.175,.097)],
   [.0001,.004,.003,.002,.0001],'311514',null);
  lock([Q(-.021,.184,.089),Q(.026,.18,.099),Q(.061,.177,.082),Q(.071,.163,.074),Q(.069,.147,.067)],
   [.002,.008,.006,.004,.0002],'582718','9a4a1e');
 }
 lock([Q(.078,.162,.055),Q(.082,.142,.042),Q(.075,.125,.045),Q(.081,.109,.034),
  Q(.077,.087,.034),Q(.07,.064,.034)],[.002,.009,.008,.009,.006,.0002],'402017','99502c');
 // Keep the sideburns tight to the cheek. Carve short, fine tufts into
 // the edge of the beard and leave the pointed soul patch exposed.
 lock([Q(.077,.121,.036),Q(.078,.086,.032),Q(.072,.07,.032),Q(.065,.059,.035),
  Q(.06,.055,.035),Q(.055,.052,.031)],[.003,.008,.006,.004,.001,.0001],'482016',null);
 for(let j=0;j<4;j++){
  const t=j/3,x=.067-.04*t,z=.028+.052*t;
  const y=.048-.032*t;
  lock([Q(x,y+.02,z-.003),Q(x+.001,y+.01,z),Q(x-.003,y+.004,z-.003),
   Q(x-.009,y,z-.017),Q(x-.014,y-.002,z-.022)],
   [.0003,.004,.004,.003,.0001],j%2?'672f18':'452014',j%2?null:'8f461f');
 }
 lock([Q(.016,.057,.094),Q(.027,.053,.09),Q(.033,.046,.086),Q(.037,.036,.082)],
  [.0001,.002,.002,.0001],'401b10',null);
}

// Folded linen follows the hairline, with red running stitches across the
// bias and two loose ends tied together above Sima's right ear.
function kerchief(m){
 const thread='a13218';
 const rings=m.lathe(zero,[[.159,.104,.115,0,-.017],[.165,.116,.126,0,-.015],
  [.187,.116,.123,-.004,-.019],[.192,.113,.119,-.004,-.021],
  [.211,.114,.12,-.005,-.024],[.237,.103,.11,-.003,-.034],
  [.258,.08,.089,.006,-.044],[.271,.049,.061,.012,-.05],[.274,.009,.017,.018,-.054]],
  j=>['af6930','ffedc4','e5bd84','fff3d3','eed09a','fff1cd','ffe3ad','f2cf99'][j],CLOTH,36,0,.76,
  ([x,y,z],a,i,j)=>{
   const t=smooth(2,6,j),r=t*(.006*cos(9*a+.6*j)+.002*sin(4*a-.4*j));
   return [x+r*sin(a),y+(1-t)*(.03*cos(a)+.006*sin(2*a+.38*j))+.003*t*sin(5*a),z+r*cos(a)];
  });
 const loop=i=>[...rings[i],rings[i][0]];
 wire(m,loop(1),.0026,thread,CLOTH,4);
 wire(m,loop(2),.0018,thread,CLOTH,4);
 for(let i=0;i<36;i++){
  const A=rings[1][i],B=rings[2][i],C=rings[2][(i+1)%36];
  const stitch=(u,t)=>A.map((v,j)=>v*(1-t)+t*(B[j]*(1-u)+C[j]*u)+(j===1?0:.012*v));
  m.quad(stitch(0,.22),stitch(.58,.49),stitch(.02,.84),stitch(-.46,.5),i%2?thread:'dc8632',CLOTH);
 }
 const knot=[-.097,.205,.054];
 for(const s of sides){
  const point=(t,u)=>shift(knot,-.053*t+.013*u*s*sin(PI*t),s*.041*t+.02*u*sin(PI*t)+.014*sin(PI*t),
    .013*t+.016*sin(PI*t)-.012*Math.abs(u)*sin(PI*t));
  const fold=u=>line(8,t=>point(t,u));
  m.join(fold(-1),fold(0),'e8b275',CLOTH,false);
  m.join(fold(0),fold(1),ivory,CLOTH,false);
  wire(m,fold(.83),.0019,thread,CLOTH,4);
 }
 m.oval(knot,[.021,.018,.019],ivory,CLOTH,10,5,.82);
 wire(m,line(10,t=>shift(knot,.021*cos(t*PI),.009*cos(t*PI),.018*sin(t*PI))),.0025,thread,CLOTH);
}

// A high, close-fitting velvet cap above a chased gold fillet. The
// councillor's lapis seal is held between a pair of gilt leaves.
function councilCap(m){
 const rings=m.lathe(zero,[[.169,.096,.104,0,-.008],[.175,.108,.114,0,-.008],
  [.197,.109,.116,0,-.008],[.202,.113,.12,0,-.009],[.227,.11,.118,0,-.013],
  [.264,.102,.107,0,-.017],[.275,.094,.1,0,-.018],[.277,.064,.067,0,-.019],[.282,.009,.009,0,-.019]],
  j=>['431022','861225','550b1a',plum,'981327','690e1e',plum,plum][j],BROCADE,28,0,.66,
  ([x,y,z],a,i,j)=>{
   const r=j<3?0:.002*sin(7*a)*sin(PI*(j-3)/5);
   return [x+r*sin(a),y+.009*cos(a)-.003*cos(2*a),z+r*cos(a)];
  });
 for(const i of [1,2,6])wire(m,[...rings[i],rings[i][0]],i===1?.003:.002,gilt,METAL,4);
 for(let i=0;i<28;i++){
  const p=rings[1][i],q=rings[2][i],a=TAU*i/28;
  const inset=(x,t)=>p.map((v,j)=>v+(q[j]-v)*t+[x*cos(a)+.0015*sin(a),0,.0015*cos(a)-x*sin(a)][j]);
  m.quad(inset(-.009,.5),inset(0,.15),inset(.009,.5),inset(0,.85),i%2?gold:gilt,METAL);
  if(i%4===0)wire(m,rings.slice(3,7).map(row=>row[i]),.0017,gold,METAL,4);
 }
 const base=[0,.209,.112],P=(x,y,z)=>shift(base,x,y,z-4*x*x-.1*y);
 m.oval([0,.209,.106],[.017,.021,.008],gold,METAL,8,4);
 for(const s of sides){
  const leaves=[P(0,.002,0),P(s*.018,.011,.002),P(s*.035,.009,-.005),P(s*.02,-.005,0)];
  m.fan(leaves,gilt,METAL,P(.019*s,.004,.004));
 }
 bezel(m,[P(0,.031,0),P(-.019,0,0),P(0,-.028,0),P(.019,0,0)],P(0,.003,.012),lapis,gilt);
 disc(m,P(0,0,.01),.005,gilt);
}

// The surveyor's soft green bonnet is gathered into a leather band. Its
// crown falls to one side. A little compass holds the turned-up fold.
function fieldCap(m){
 const rings=m.lathe(zero,[[.17,.1,.11,0,-.01],[.178,.109,.12,0,-.01],
  [.198,.111,.121,0,-.012],[.21,.113,.122,.005,-.013],[.204,.127,.128,.019,-.017],
  [.22,.129,.129,.025,-.02],[.242,.119,.124,.028,-.022],
  [.267,.092,.097,.024,-.025],[.272,.054,.062,.019,-.03],[.266,.014,.015,.016,-.028]],
  j=>['492116','75361b','344539','4e5c38','687948',sage,'91a560','84904e','526639'][j],BROCADE,36,0,.84,
  ([x,y,z],a,i,j)=>{
   const t=smooth(2,5,j)*(1-smooth(6,9,j));
   const fold=t*(.006*sin(9*a+.56*j)+.004*sin(5*a-.26*j));
   return [x+fold*sin(a),y-(.011+.027*t)*sin(a)+.007*cos(a)+.47*fold,z+fold*cos(a)];
  });
 for(const i of [1,2,4])wire(m,[...rings[i],rings[i][0]],i===4?.003:.0017,i===4?'495b33':gold,i===4?CLOTH:METAL,4);
 const point=(x,y,z)=>shift([-.073,.211,.092],.72*x-.69*z,y,.69*x+.72*z);
 const ring=r=>line(20,t=>point(r*cos(TAU*t),r*sin(TAU*t),.002));
 m.fan(ring(.021).slice(1),'223b39',GLAZE,point(0,0,.003));
 wire(m,ring(.021),.0026,gilt,METAL,4);
 for(let i=0;i<8;i++){
  const a=i*PI/4,r=i%2?.012:.025;
  m.tri(point(.004*sin(a),-.004*cos(a),.005),point(r*cos(a),r*sin(a),.006),
   point(-.004*sin(a),.004*cos(a),.005),i%2?gold:gilt,METAL);
 }
 m.oval(point(0,0,.007),[.005,.005,.005],'c34b26',GLAZE,7,4);
}

function head(m,id,painted){
 const clerk=id==='scribe',girl=id==='baker',elder=id==='council';
 features(m,id,model(id,painted));
 const shade=clerk?coal:elder?(painted?'aa8264':'806250'):girl?'812711':'39191a';
 const highlight=clerk?'985f45':elder?'ffe9bf':girl?'ef913c':'bb7041';
 waves(m,id,shade,highlight);
 for(const s of sides){
  const Q=(x,y,z)=>[x*s,y,z];
  const lock=(knots,widths,colour=shade,lit=highlight,mat)=>strand(m,knots,widths,colour,lit,s,mat);
  if(clerk){
   scribeHair(s,Q,lock);
   const p=Q(.094,.048,.022),stud=Q(.085,.073,.011);
   wire(m,[stud,Q(.091,.066,.017),shift(p,0,.013)],.0018,gold);
   m.oval(stud,[.004,.004,.005],gilt,METAL,6,3);
   wire(m,line(16,t=>shift(p,.013*cos(t*TAU),.013*sin(t*TAU))),.002,gilt,METAL,4);
   for(let i=0;i<4;i++){
    const x=.013*cos(i*PI/4),y=.013*sin(i*PI/4);
    wire(m,[shift(p,x,y),p,shift(p,-x,-y)],[.0009,.0024,.0009],gold,METAL,4);
   }
   m.oval(p,[.005,.005,.004],gilt,METAL,6,3);
   m.oval(shift(p,0,0,.003),[.003,.003,.002],lapis,METAL,6,3);
  }else if(girl)bakerHair(s,Q,lock);
  else if(elder)councilHair(Q,lock);
  else surveyorHair(s,Q,lock);
 }
 if(clerk)veil(m);
 else if(girl)kerchief(m);
 else if(elder){beard(m,painted);councilCap(m)}
 else fieldCap(m);
}
function finishingMarks(g,id){
 const stroke=(colour,path,width=1.3)=>{g.strokeStyle='#'+colour;g.lineWidth=width;g.stroke(new Path2D(path))};
 if(id==='baker'){
  for(let i=0;i<24;i++)stroke('ffefcf6e','M'+(16+i*.79)+' '+(81+5*cos(i*2.7))+'l8 4',2.3);
  for(let i=0;i<18;i++)stroke('fff8dda0','M'+(15+i*1.73)+' '+(84+9*cos(i*1.31))+'l1 .7',.84);
 }else if(id==='scribe'){
  stroke('271d3995','M-59 77L-48 80M-54 83L-48 84');
  stroke('241732bb','M-62 76Q-54 78-49 80M-47 81l1 .2M-56 81l.8 .5',.68);
  stroke('692023b0','M-51 98Q-41 92-29 94M29 94Q41 93 51 98');
  stroke('ffce8b88','M-49 96Q-42 92-35 93M34 93Q41 92 49 96',.74);
 }else if(id==='council'){
  for(let i=0;i<3;i++){
   stroke('66241980','M-42 '+(144+i*6)+'q40 -8 82 1');
   stroke('ffda9d75','M-36 '+(142+i*6)+'q36 -6 68 0',.72);
  }
  stroke('f8d8adcb','M-48 126L-25 121M25 122L53 126',2.5);
 }else{
  stroke('602324aa','M-34 62L-39 47M38 47L33 62');
  stroke('f5b47786','M-36 62L-39 51M39 50L35 62M-65 97L-53 100M53 100L64 98',.74);
 }
}
function clothes(a,id){
 const clerk=id==='scribe',girl=id==='baker',elder=id==='council';
 engrave(direct(a.torso),m=>{
  const collar=(height,depth)=>line(22,t=>[.174*sin((t-.5)*PI),.389-height*sin(t*PI),.027+depth*sin(t*PI)]);
  const upper=collar(.055,.126),lower=collar(.179,.144);
  m.join(upper,lower,clerk||girl?ivory:elder?gold:'728048',BROCADE,false);
  for(const edge of [upper,lower])wire(m,edge,.005,gilt);
  if(girl){
   const top=[[-.087,.279,.177],[.087,.279,.177],[.119,.029,.146],[-.119,.029,.146]];
   m.panel(top,ivory,CLOTH,.004);
   for(const s of sides)wire(m,[[.078*s,.256,.179],[.112*s,.366,.109],[.1*s,.399,.014]],.012,ivory,CLOTH);
  }else{
   const badge=[0,.241,.184];
   disc(m,badge,.049,brass);disc(m,shift(badge,0,0,.015),.036,elder?plum:clerk?lapis:sage);
   for(const s of sides)wire(m,[shift(badge,-.023,.016*s,.033),shift(badge,.023,-.016*s,.033)],.003,gilt);
  }
 });
 if(girl||elder)engrave(direct(a.rig),m=>{
  const edge=t=>line(20,k=>{
   const x=2*k-1,y=girl?.342:.519;
   return [x*(.116+t*.046),.05-y*t,.143+.075*t-.052*x*x+.006*cos(11*x)];
  });
  const cloth=girl?ivory:'ba1725';
  for(let i=0;i<6;i++)m.join(edge(i/6),edge((i+1)/6),cloth,BROCADE,false);
  for(const j of [.89,.964])wire(m,edge(j),.005,girl?'9b4b2a':gilt);
 });
}
function keepsake(a,id,art){
 const m=new Forge();
 if(id==='baker'){
  // A scored loaf under Sima's arm.
  m.oval([0,.083,.061],[.068,.067,.166],'c57223',WOOD,17,9);
  for(let i=-2;i<=2;i++)wire(m,line(10,t=>[(t-.5)*.086,.145-.006*i*i-.011*cos(t*TAU),.061+i*.048+t*.017]),.004,'ffe3a2',CLOTH);
 }else if(id==='surveyor'||id==='scribe'){
  // Rolled vellum with a hollow core, illuminated margins and a wax seal.
  m.rod([0,-.115,0],[0,.147,0],.033,.033,ivory,CLOTH,20,false);
  m.rod([0,.147,0],[0,-.115,0],.014,.014,'83552c',WOOD,16,false);
  for(const y of [-.115,.147]){
   m.ring([0,y,0],.014,.033,'b38855',WOOD,20);
   for(const r of [.016,.022,.028])m.ring([0,y+.0006*Math.sign(y),0],r,r+.004,ivory,CLOTH,20);
  }
  for(const y of [-.071,.092]){
   m.rod([0,y,0],[0,y+.016,0],.036,.036,plum,CLOTH,18,false);
   for(const edge of [y-.002,y+.016])m.rod([0,edge,0],[0,edge+.002,0],.036,.036,gilt,METAL,18,false);
  }
  disc(m,[0,.093,.037],.021,gold);
  disc(m,[0,.093,.042],.017,plum);
  m.quad([0,.082,.051],[.007,.093,.051],[0,.105,.051],[-.007,.093,.051],gilt,METAL);
 }else return;
 m.bake(a.arms[0].hand,art.paint).name=id==='baker'?'The shared loaf':'Bound vellum';
}
export function resident(id,art){
 const [name,role,scale,colour,shade,trim]=roles[id];
 const a=recruit(role,{actors:art.actors,paint:{}},{customHead:true});
 a.root.traverse(o=>{if(o.isMesh)o.material=art.paint});
 a.root.name=name;a.speaker=name;a.civilian=true;a.resident=id;
 a.root.scale.setScalar(scale);a.sword.visible=false;
 const face=direct(a.neck);
 livery(a.root,colour,shade,trim);
 const painted=!!art.paint.uniforms?.pigments;
 finishNeck(direct(a.torso),id,a.neck.position.y,painted);
 remake(face,m=>head(m,id,painted));
 // Keep the companion rig's isotropic scale on the new carvings.
 if(!painted&&id!=='scribe')face.scale.set(id==='council'?1.09:id==='baker'?.95:1,id==='baker'?.93:1,.991);
 face.material=portraitMaterial(art.paint,id,finishingMarks);
 a.ready=face.material?.userData?.ready;
 clothes(a,id);keepsake(a,id,art);
 art.illumination?.dressForFilm?.(a);
 return a;
}
