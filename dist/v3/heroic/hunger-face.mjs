import {PI,sin,cos,zero,group,lerp,shift,front,FUR,METAL,HORN,ENAMEL,LEATHER,GLOW} from '../../shrine/forge.mjs';
import {piece,circle,jewel,blade,ridge,chain,sides,brass,gold,leaf,bone,red,lapis,turquoise,flame,
 sun,spark} from './kamen-craft.mjs';
import {black,coal,iron,flint,slate,dove,ink,burgundy,cinnabar,amber,vellum,yolk,blue,loft,plume,
 sickle,wheat} from './hunger-craft.mjs';

function skull(m){
 loft(m,[[-1.137,.134,.45,.507],[-.747,.04,1.083,1.073],[-.241,.031,1.304,1.154],
  [.294,-.017,1.264,1.203],[.693,.049,1.142,1.024],[.963,.067,.899,.833],
  [1.12,-.003,.653,.572],[1.27,-.128,.411,.337]],
  (i,j)=>[black,iron,coal,black,iron,coal][(i+j)%6],FUR,18);
 for(const s of sides){
  const p=(x,y,z)=>[x*s,y,z];
  // The cheekbone folds back behind three rows of coarser guard hairs.
  const contour=[p(.291,.047,1.103),p(.912,.392,.894),p(1.133,.239,.671),
   p(1.271,-.143,.532),p(1.162,-.43,.451),p(.919,-.761,.469),p(.648,-.741,.669),
   p(.388,-.428,1.146)];
  ridge(m,contour,p(.788,-.213,1.088),iron,FUR,flint,.374,.121);
  for(let i=0;i<13;i++){
   const k=i/12;
   const a=p(.83+.139*sin(2.137*i),.672-k*1.428,.519+.196*cos(i*.681));
   const b=p(1.321+.526*sin(PI*k)+.104*cos(i*3.18),.861-2.147*k+.118*sin(i*2.381),-.224+.317*k);
   plume(m,a,b,.246,.246,i%3===0?iron:black,i%3===1?flint:coal,.064*s);
  }
  for(let i=0;i<11;i++){
   const k=i/10;
   const a=p(.659+.198*sin(PI*k),.284-.906*k,.917+.061*cos(i*2.189));
   const b=p(1.281+.36*cos(k*2.513)+.156*sin(i*3.14),.164-1.583*k+.142*sin(i*3.477),.283-.099*k);
   plume(m,a,b,.162,.213,i%3===1?coal:flint,i%3===0?dove:slate,-.105*s);
  }
  for(let i=0;i<8;i++){
   const k=i/7;
   const a=p(.452+.28*k,-.098-.295*k,1.163-.083*k);
   const b=p(1.063+.313*k,-.677-.443*k,.671-.283*k);
   plume(m,a,b,.119,.122,k>.5?flint:coal,i%2?dove:slate,-.054*s);
  }
  // The tear mark and a thin ribbon of old gold follow the eye socket.
  const cheek=[p(.357,.052,1.294),p(.528,-.141,1.249),p(.776,-.187,1.166),
   p(.897,-.335,1.099),p(1.129,-.427,.865),p(1.461,-.716,.536)];
  m.tube(cheek,[.025,.063,.071,.058,.052,.007],ink,FUR,6);
  m.tube(cheek.map(q=>shift(q,0,.033,.031)),[.009,.033,.032,.027,.016,.005],gold,METAL,5);
  for(let j=0;j<4;j++){
   const k=j/4;
   plume(m,p(.869+.111*k,.444+.342*k,.836-.144*k),p(1.396-.073*k,.621+.797*k,.207-.283*k),
    .213,.17,iron,slate,s*.109);
  }
  // Orbital recess is carved into the bone. The lower rim stays fixed
  // as the brow and pupil move independently above it.
  const orbit=[p(.241,.135,1.283),p(.614,.437,1.161),p(1.073,.497,.948),
   p(.959,.154,1.028),p(.613,-.029,1.24),p(.34,.013,1.301)];
  ridge(m,orbit,p(.597,.232,1.265),ink,FUR,black,.158,.09);
  m.tube([p(.314,.054,1.338),p(.583,.003,1.299),p(.851,.083,1.144),p(1.045,.339,.981)],
   [.046,.057,.044,.008],flint,FUR,6);
  for(let i=0;i<3;i++)plume(m,p(.141,.647+i*.08,.992-i*.049),
   p(.628+.11*i,1.169+.141*i,.307-.083*i),.179,.136,iron,slate,.112*s);
 }
 // The long nasal bridge has a dark ridge from the seed to the nose.
 const rows=loft(m,[[.83,-.129,.584,.459],[1.127,-.154,.547,.482],
  [1.478,-.249,.476,.384],[1.872,-.299,.461,.355],[2.143,-.337,.396,.324]],
  (i,j)=>i===0||i===11?flint:i%3===1?coal:iron,FUR,12);
 for(const i of [1,11])m.tube(rows.map(row=>shift(row[i],0,.027,.003)),[.059,.063,.052,.043,.027],slate,FUR,6);
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  plume(m,p(.131,.341,1.134),p(.176,-.091,2.067),.082,.064,coal,flint,-s*.039,[0,1,0]);
  for(let i=0;i<4;i++){
   const start=p(.056,.241-i*.086,1.192+i*.203);
   m.tube([start,shift(start,.184*s,-.073,.021),shift(start,.27*s,-.184,.057)],
    [.031,.024,.009],iron,FUR,5);
  }
  // Silvery whisker pads, dark lower lip and individual follicles.
  loft(m,[[1.024,-.422,.294,.237,s*.437],[1.466,-.485,.321,.252,s*.378],
   [1.843,-.519,.356,.281,s*.334],[2.117,-.488,.333,.244,s*.292],[2.313,-.433,.261,.181,s*.207],
   [2.364,-.43,.167,.134,s*.141]],(i,j)=>j<1?flint:i%3?slate:dove,FUR,12);
  const lip=[p(.02,-.527,2.391),p(.273,-.624,2.314),p(.53,-.693,2.154),
   p(.661,-.641,1.879),p(.71,-.657,1.471),p(.712,-.567,.968),p(.783,-.612,.639)];
  m.tube(lip,[.042,.061,.059,.067,.077,.064,.043],ink,LEATHER,7);
  m.tube(lip.map(q=>shift(q,0,-.043,-.043)),[.064,.068,.071,.066,.059,.033,.026],burgundy,LEATHER,6);
  for(let i=0;i<4;i++){
   const k=i/4,q=p(.48+.183*k,-.466-.027*(i%2),2.264-.407*k);
   m.oval(q,[.023,.022,.021],ink,LEATHER,5,3);
   m.tube([q,shift(q,.302*s,.054-i*.034,.088),shift(q,(.647+.107*k)*s,-.039-.123*k,-.04-.061*i)],
    [.013,.008,.002],i===0?gold:dove,FUR,4);
  }
  // A pair of recurved, grain-engraved sabres. The roots are set well
  // outside the lower jaw so it can swing through the whole bite.
  const root=p(.543,-.651,2.069);
  sickle(m,root,p(.824,-1.276,2.263),p(.764,-1.777,1.503),.178,.141,front);
  m.rod(p(.546,-.682,2.064),p(.579,-.757,2.092),.167,.17,gold,METAL,10);
  jewel(m,p(.574,-.721,2.251),.059,.064,cinnabar,ENAMEL,6);
  for(let i=0;i<4;i++){
   const q=p(.579+.065*sin(i),-.63+.058*i,1.788-.229*i);
   m.rod(q,shift(q,s*.018,-.206-.073*(i%2),-.068),.091,0,vellum,HORN,7);
  }
 }
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.136;
  const p=[x,-.588-.111*Math.abs(x),2.279-x*x*.791];
  m.rod(p,shift(p,.018*x,-.162-.057*Math.abs(x),-.051),.081,.018,bone,HORN,7);
 }
 loft(m,[[.374,-.529,.699,.141],[1.239,-.561,.647,.144],[1.954,-.561,.528,.116],[2.274,-.545,.28,.069]],burgundy,LEATHER,10);
}

function nose(m){
 const contour=[[-.459,.057,0],[-.364,.247,.043],[-.138,.29,.128],[.138,.29,.128],[.364,.247,.043],
  [.459,.057,0],[.347,-.082,.036],[.194,-.161,.126],[0,-.214,.157],[-.194,-.161,.126],[-.347,-.082,.036]];
 ridge(m,contour,[0,.104,.213],black,LEATHER,coal,.33,.138);
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  const rim=[p(.103,.118,.217),p(.221,.194,.169),p(.331,.154,.124),p(.362,.071,.101),
   p(.297,.004,.137),p(.191,-.062,.193),p(.106,-.086,.199)];
  m.fan(rim,ink,LEATHER,p(.214,.083,.194));
  m.tube(rim.slice(0,5),[.019,.025,.024,.017,.007],flint,LEATHER,5);
  m.tri(p(.194,.214,.181),p(.278,.191,.153),p(.167,.241,.179),slate,LEATHER);
 }
 m.tube([[0,.167,.21],[0,.057,.241],[0,-.184,.194]],[.018,.012,.008],iron,LEATHER,5);
}

function jaw(m){
 loft(m,[[-.278,-.067,.613,.374],[-.032,-.21,.674,.393],[.437,-.339,.614,.286],
  [1.086,-.379,.51,.211],[1.338,-.37,.491,.192],[1.563,-.349,.391,.174],
  [1.632,-.381,.266,.134]],(i,j)=>j>3&&i%3?slate:i%2?iron:coal,FUR,14);
 loft(m,[[.317,-.176,.623,.094],[.909,-.226,.586,.101],[1.451,-.181,.483,.076],
  [1.597,-.199,.391,.057]],burgundy,LEATHER,12);
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  m.rod(p(.428,-.228,1.41),p(.492,.076,1.436),.114,0,bone,HORN,8);
  for(let i=0;i<5;i++){
   const q=p(.531+.038*cos(i),-.207,1.172-.174*i);
   m.rod(q,shift(q,.011,.13+.077*(i%2),.034),.072,0,vellum,HORN,6);
  }
  for(let i=0;i<7;i++){
   const q=p(.257+.031*i,-.387,1.477-.163*i);
   plume(m,q,shift(q,s*.151,-.289-.184*sin(i*.578),-.317),.131,.103,coal,i%3?flint:dove,.046*s);
  }
 }
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.127;
  m.rod([x,-.234,1.548],[x,-.103,1.566],.069,.023,vellum,HORN,6);
 }
 loft(m,[[.217,-.058,.237,.136],[.598,-.119,.372,.128],[.961,-.145,.327,.118],[1.213,-.139,.261,.097]],
  (i,j)=>i%3?burgundy:cinnabar,LEATHER,10);
 m.tube([[0,-.011,.473],[0,-.049,.859],[0,-.072,1.171]],.019,burgundy,LEATHER,5);
 for(let i=-3;i<=3;i++)plume(m,[i*.094,-.334,1.606],[i*.123,-.718-.084*cos(i),1.359],
  .111,.116,i%2?slate:iron,i%3?dove:flint,i*.013);
}

function ear(m,s){
 const p=(x,y,z)=>[s*x,y,z];
 const rim=[p(-.476,.097,.074),p(-.378,.598,.049),p(-.059,1.148,-.079),p(.343,1.709,-.184),
  p(.528,1.793,-.23),p(.577,1.209,-.054),p(.533,.614,.072),p(.382,.216,.147),p(.143,-.036,.19)];
 const inner=rim.map(q=>lerp(q,p(.126,.634,-.089),.259));
 const cavity=inner.map(q=>lerp(q,p(.014,.639,-.293),.273));
 m.join(rim,inner,(i)=>i<4?slate:iron,FUR);
 m.join(inner,cavity,black,FUR);
 m.fan(cavity,burgundy,FUR,p(.047,.579,-.201));
 const back=rim.map(q=>shift(q,0,0,-.192));
 m.join(rim,back,coal,FUR);
 m.fan(back.reverse(),black,FUR,p(.059,.54,-.281));
 for(let i=0;i<7;i++){
  const t=i/7;
  plume(m,p(-.26+.622*t,.172,.12),p(-.208+.641*t,.58+.445*t+.091*cos(i*3.21),.074),
   .077,.054,i%2?iron:flint,i%2?slate:dove,.024*s);
 }
 m.tube(inner.slice(0,6),[.021,.02,.017,.011,.007,.004],gold,METAL,5);
 for(let i=0;i<4;i++)plume(m,p(.241,.191+.23*i,.076),p(.591+.152*cos(i),.463+i*.249,-.081),
  .116,.082,i%2?coal:black,slate,s*.071);
}

function eyes(m,s){
 const p=(x,y,z)=>[s*x,y,z-.43*x-.14*x*x];
 const rim=[p(-.281,-.07,0),p(-.116,.046,.017),p(.189,.117,.01),
  p(.334,.176,-.023),p(.232,.003,.021),p(.042,-.089,.018),p(-.122,-.096,.013)];
 const core=rim.map(q=>lerp(q,[0,0,.067],.24));
 m.join(rim,core,flame,GLOW);
 m.fan(core,yolk,GLOW,[0,0,.087]);
 const oval=(w,h,z)=>circle(12,a=>p(w*sin(a),h*cos(a),z));
 m.fan(oval(.114,.077,.089),amber,GLOW,p(0,0,.116));
 m.fan(oval(.059,.078,.13),ink,ENAMEL,p(0,0,.134));
 m.fan([p(-.037,.044,.147),p(-.01,.066,.147),p(.017,.041,.147),p(-.009,.012,.147)],spark,GLOW);
 m.tube(rim.slice(0,4),[.024,.034,.021,.007],ink,LEATHER,5);
}

function brow(m,s){
 const p=(x,y,z)=>[s*x,y,z];
 const rim=[p(-.301,-.203,.107),p(-.244,.156,.061),p(-.043,.324,-.027),
  p(.318,.487,-.27),p(.553,.459,-.39),p(.444,.202,-.253),p(.163,.029,-.039)];
 ridge(m,rim,p(-.028,.116,.122),iron,FUR,slate,.25,.12);
 m.tube([p(-.281,-.171,.158),p(-.012,-.037,.112),p(.273,.114,-.037),p(.483,.314,-.217)],
  [.025,.039,.037,.008],gold,METAL,5);
 plume(m,p(-.156,.105,.07),p(.476,.573,-.274),.115,.083,flint,dove,.061*s);
}

function crest(m){
 // A single ear of rye grows out of the grain lodged in his brow.
 const seed=[0,.58,1.128];
 for(const s of sides){
  const p=(x,y,z)=>[s*x,y,z];
  const border=[p(.064,.493,1.164),p(.292,.726,1.026),p(.663,.851,.846),p(.986,.891,.567),p(1.21,.913,.316)];
  m.tube(border,[.07,.091,.092,.084,.016],brass,METAL,6);
  m.tube(border.map(q=>shift(q,0,.02,.057)),[.031,.041,.034,.026,.004],leaf,METAL,5);
  blade(m,p(.133,.541,1.146),p(.354,1.231,.712),.146,.116,lapis,ENAMEL,gold,s*.051);
  for(let i=0;i<3;i++){
   const k=.207*i;
   blade(m,p(.257+k,.681+k*.298,1.061-k*.619),p(.571+k,1.173+k*.253,.763-k*.739),
    .086,.071,gold,METAL,leaf,.044*s);
  }
  jewel(m,p(.621,.853,.936),.066,.077,turquoise,GLOW,6);
 }
 blade(m,[0,.198,1.324],[0,1.239,.693],.237,.143,blue,ENAMEL,gold);
 jewel(m,shift(seed,0,0,.146),.199,.268,cinnabar,ENAMEL,10);
 jewel(m,shift(seed,0,0,.246),.104,.176,sun,GLOW,8);
 wheat(m,[0,.793,1.027],[.04,1.554,.627],.144,.051,5);
}

export function face(parent,paint){
 const head=group(parent);
 head.name='The Gilded Hunger · the head';
 const bone=piece(head,paint,'The hollow skull',zero,skull);
 const mask=piece(head,paint,'The grain of the regent',zero,crest);
 const muzzle=piece(head,paint,'Jet nose',[0,-.271,2.288],nose);
 const chin=piece(head,paint,'The reaping jaw',[0,-.476,.574],jaw);
 const ears=sides.map(s=>piece(head,paint,'Ear · '+s,[s*.862,.711,-.129],m=>ear(m,s)));
 const lights=sides.map(s=>piece(head,paint,'The witness eyes · '+s,[s*.603,.169,1.316],m=>eyes(m,s)));
 const brows=sides.map(s=>piece(head,paint,'Black brow · '+s,[s*.603,.363,1.242],m=>brow(m,s)));
 const bells=sides.map(s=>piece(head,paint,'Black oath · '+s,[s*1.172,.132,.634],m=>{
  chain(m,zero,[s*.191,-.794,-.101],.049,7,.069);
  jewel(m,[s*.191,-.922,-.081],.117,.18,red,ENAMEL,6);
  blade(m,[s*.188,-1.052,-.059],[s*.213,-1.469,.023],.103,.079,gold,METAL,leaf);
 }));
 function pose(t,{snarl=0,gape=.13,blink=0,hurt=0,earsBack=0,still=false}={}){
  const wind=still?0:sin(t*1.379);
  chin.rotation.x=gape;
  muzzle.position.y=-.271+.081*snarl;
  muzzle.rotation.x=-.174*snarl;
  muzzle.scale.x=1+.09*snarl;
  for(let i=0;i<2;i++){
   const s=sides[i];
   lights[i].scale.y=(1-.953*blink)*(.941+.129*snarl);
   brows[i].rotation.z=s*(.267*snarl-.072*hurt);
   brows[i].position.y=.363-.072*snarl+.049*hurt;
   ears[i].rotation.set(-.064-.389*earsBack+.039*wind,-s*.151,s*(-.078-.718*earsBack+.042*wind));
   bells[i].rotation.set(-.061-.267*hurt,0,s*(.083*wind+.171*snarl));
  }
 }
 pose(0);
 return {root:head,bone,mask,muzzle,chin,ears,lights,pose};
}
