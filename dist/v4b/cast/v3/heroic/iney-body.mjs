import {Forge,PI,sin,cos,shift,clamp,smooth,lerp,rgb,FUR,HORN,BROCADE,METAL,gold,gilt,brass} from '../../../../shrine/forge.mjs';
import {joint,batch,rose,line,pair,white,chalk,fawn,slate,dark,steel,lapis,indigo,
 rich,light,red,jewel,edge} from '../../../../v3/heroic/iney-craft.mjs';
import {field,egg,mottle,grain,turned,sweep,leaf as tongue,spread,lock} from '../command/spirit-sculpt.mjs';

const chest=[
 [-2.793,.176,.282,.136],[-2.64,.439,.511,.117],[-2.419,.614,.674,.079],[-2.183,.668,.723,.023],
 [-1.829,.614,.666,-.052],[-1.458,.631,.701,-.091],[-1.059,.726,.789,-.112],
 [-.642,.782,.858,-.118],[-.242,.761,.905,-.092],[.107,.694,.862,.031],
 [.389,.537,.741,.105],[.556,.369,.588,.131],[.653,.131,.291,.156]
];

function hide([x,y,z],[,ny]){
 const stroke=mottle(x*6,y*6,z*3),wash=mottle(x*1.7+2,y*1.7,z*1.7);
 let c=lerp(rgb('c6dadd'),rgb(white),clamp(ny*.7+.55+(stroke-.5)));
 c=lerp(c,rgb(fawn),clamp((-.05-y)*1.1+(wash-.55)*2)*.8);
 return lerp(c,rgb('86a3b4'),clamp(-ny*1.3-.2));
}
function barrel(m){
 const f=field([-1.12,-1.12,-3.2],[1.12,1.1,.92],.104*grain(m));
 f.join(...chest.map(([z,w,h,y],i)=>egg([0,y,z],[w,h,.36],i?.14:0)));
 for(const side of pair){
  // Separate, rounded shoulder blade and haunch under the long coat.
  f.join(egg([side*.419,.056,-.092],[.371,.8,.537],.12),egg([side*.394,-.188,-2.208],[.353,.76,.572],.12));
 }
 const verts=f.skin(m,hide,FUR);
 for(const v of spread(verts,.3*grain(m),({p:[x,y,z]})=>z<.5&&!(y>.1&&z>-2.45&&z<-.3))){
  const [x,y,z]=v.p,tone=mottle(x*5,y*5,z*5);
  lock(m,v,[x*.15,-.55,-1],.27+.2*tone,.075,tone>.62?white:tone>.44?chalk:y<-.2?fawn:'cfdfe2',FUR,.2);
 }
}

// The cloth wraps over the spine and falls outside the ribs. The
// beaded edge is one piece with the hem at both sides of the saddle.
function mantle(m){
 for(const side of pair){
  const count=21;
  const P=(u,v,d=0)=>{
   const a=v*2.117;
   const arc=sin(PI*u);
   return [
    side*((.846-.088*u+d)*sin(Math.min(a,1.56))+.058*smooth(1.34,2.117,a)),
    (.872-.036*u+d)*cos(a)-.157*arc-.064-.225*smooth(.68,1,v)*arc,
    -.347-2.04*u-.097*sin(a)*u
   ];
  };
  const border=[0,.07,.131,.197,.322,.603,.717,.759,.845,.885,.947,.976,1];
  const dyes=[rich,gold,lapis,indigo,'183f69','152454',rich,red,gold,lapis,gilt,rich];
  for(let i=1;i<border.length;i++)m.join(line(count,u=>P(u,border[i-1])),line(count,u=>P(u,border[i])),
   dyes[i-1],i===7||i===9||i>10?METAL:BROCADE,false);
  for(const u of [.012,.062,.932,.981])m.tube(line(20,v=>P(u,v,.018)),.019,gold,METAL,5);
  for(let i=0;i<9;i++){
   const u=(i+.5)/9;
   const p=P(u,.824,.027),q=P(u,.961,.022);
   m.rod(p,q,.021,.017,gilt,METAL,5);
   m.oval(P(u,.794,.028),[.031,.035,.038],light,METAL,6,3);
   const lip=P(u,.994,.01);
   m.rod(lip,shift(lip,.027*side,-.057),.014,.016,gold,METAL,5);
   m.rod(shift(lip,.027*side,-.057),shift(lip,.024*side,-.125-.089*(i%2)),.04,.008,
    i%2?gilt:rich,METAL,6);
  }
  for(let i=1;i<8;i++){
   const u=i/8;
   if(i===4)continue;
   const a=P(u,.392,.03),b=P(u,.667,.038),c=P(u,.526,.082);
   for(const d of pair){
    const p=P(u+d*.053,.528,.043);
    m.tri(a,p,c,d>0?gilt:rich,METAL);m.tri(p,b,c,d>0?gold:brass,METAL);
   }
  }
  const boss=new Forge();
  rose(boss,[0,0,0],.348);
  m.stamp(boss,P(.49,.539,.088),side*(PI/2-.039),1,-.28);
 }
}

function shoe(m){
 for(const side of pair){
  // Split black hoof, worn bronze edge on each toe and two dewclaws.
  m.lathe([side*.079,-.292,.038],[[0,.079,.161],[.031,.081,.166],[.065,.079,.157],
   [.145,.07,.119,0,-.027],[.207,.052,.098,0,-.063]],(j,i)=>j===1?rich:i===7?slate:dark,HORN,8,.089);
  m.rod([side*.081,-.022,-.079],[side*.079,-.16,-.134],.057,.011,slate,HORN,6);
 }
 m.lathe([0,0,0],[[-.147,.108,.107,0,.01],[-.081,.132,.109],[.022,.134,.149],[.133,.118,.116]],
  white,FUR,10,0,.43);
 m.lathe([0,0,0],[[-.021,.151,.158],[.012,.166,.162],[.048,.159,.156],[.096,.154,.147]],
  i=>i===1?gold:i===2?rich:gilt,METAL,12);
 jewel(m,[0,.033,.154],.041,.062);
}

function limb(group,paint,side,rear){
 const label=(rear?'hind ':'fore ')+(side<0?'left':'right');
 const bone=(title,rows,extra)=>batch(group,paint,label+' '+title,m=>{
  turned(m,rows,(u,a)=>sin(a)<-.72?fawn:sin(a)>.82?white:'d8e6e7',FUR);
  extra?.(m);
 });
 const thigh=bone('upper',rear?
  [[-.09,.182,.147],[.112,.199,.241],[.433,.255,.34],[.744,.327,.471],[.966,.322,.353],[1.188,.183,.192]]:
  [[-.054,.146,.173],[.157,.19,.207],[.418,.251,.277],[.802,.351,.397],[1.076,.277,.303]],m=>{
   for(let i=0;i<6;i++){
    const p=[side*.187,.116*i+.186,-.152-.031*i];
    sweep(m,[p,shift(p,.05*side,-.12,-.08),shift(p,.01*side,-.27,-.12)],tongue(.07,.03),
     u=>u>.65?steel:fawn,FUR,{seg:6,n:6});
   }
  });
 const shin=bone(rear?'hock':'radius',[
  [-.074,.133,.122],[.029,.139,.149],[.18,.107,.116],[.418,.121,.137],[.688,.156,.198],[.921,.171,.213],[1.08,.132,.143]
 ]);
 const cannon=bone('cannon',[[0,.109,.114],[.233,.087,.087],[.625,.084,.093],[.877,.119,.149],[1.061,.124,.139]],m=>{
  const bands=[[.161,.111],[.224,.117],[.25,.126],[.357,.118],[.64,.102],[.723,.129],[.756,.131],[.839,.14]];
  m.lathe([0,0,0],bands,(i,j)=>i===2||i===6?gold:i===3?lapis:i===4?indigo:gilt,METAL,10);
  for(const d of pair)m.rod([.08*d,.621,.079],[0,.32,.11],.012,.013,gold,METAL,5);
  jewel(m,[0,.588,.122],.041,.09);
 });
 const hoof=batch(group,paint,label+' cloven shoe',shoe);
 const x=side*(rear?.437:.453);
 const z=rear?-2.056+side*.159:.064+side*.092;
 function place(node,high,low){
  const dy=high[0]-low[0],dz=high[1]-low[1];
  node.position.set(x,...low);
  node.rotation.x=Math.atan2(dz,dy);
  node.scale.y=Math.hypot(dy,dz);
 }
 return ({height,pitch,step,fall,stride,rearUp,kneel})=>{
  const hipZ=rear?-2.205:-.039;
  const a=[height-hipZ*sin(pitch),hipZ*cos(pitch)];
  const lift=rear?0:Math.max(0,side*step)+rearUp*(.864-.146*side);
  const c=rear?-.83:.69;
  const toe=[.292+lift*.809-.139*fall,z+lift*.119+c*stride+(rear?.112:-.748)*fall];
  const b=[a[0]-(rear?.735:.814)+.187*fall+.056*kneel,
   a[1]+(rear?.38:-.223)+.104*lift+(rear?.475:-.387)*fall];
  // Fixed pastern, two links from the elbow to the ankle. Reverse
  // the knee for the hock. Each forefoot can rise without sliding.
  const dy=b[0]-toe[0],dz=b[1]-toe[1],d=Math.max(.001,Math.hypot(dy,dz));
  const shank=rear?.849:.812,lower=rear?.811:.782;
  const arm=clamp((lower*lower-shank*shank+d*d)/(2*d),.026,lower);
  const offset=Math.sqrt(Math.max(.0007,lower*lower-arm*arm))*(rear?-1:1);
  const knee=[toe[0]+(arm*dy-offset*dz)/d,toe[1]+(arm*dz+offset*dy)/d];
  place(thigh,a,b);place(shin,b,knee);place(cannon,knee,toe);
  hoof.position.set(x,...toe);hoof.rotation.x=.718*lift+.684*fall;
 };
}

export function body(parent,paint){
 const torso=joint(parent,'flank',[.12,0,.517]);torso.rotation.y=.413;
 const ribs=joint(torso,'breathing barrel');
 batch(ribs,paint,'winter hindquarters',barrel);
 batch(ribs,paint,'saddle cloth',mantle);
 const tail=batch(ribs,paint,'brush',m=>{
  turned(m,[[-.813,.052,.068,0,-.238],[-.6,.15,.14,0,-.215],[-.428,.21,.174,0,-.191],
   [-.171,.184,.131,0,-.146],[.037,.11,.099]],white,FUR);
  for(let i=-3;i<=3;i++){
   const p=[i*.058,-.227+Math.abs(i)*.041,-.263];
   sweep(m,[p,shift(p,i*.015,-.38+Math.abs(i)*.07,-.11),shift(p,i*.021,-.719+Math.abs(i)*.145,-.097)],
    tongue(.075,.04),u=>u>.68?steel:i%2?chalk:white,FUR,{seg:8,n:6});
  }
 },[0,.422,-2.636]);
 const hooves=pair.flatMap(s=>[limb(torso,paint,s,false),limb(torso,paint,s,true)]);
 function pose(time,{breath,step,fall,still,rearUp,kneel}){
  const height=2.407+breath+.43*rearUp-.247*kneel-1.516*fall;
  const pitch=-.207*rearUp+.079*kneel+.054*fall;
  ribs.position.y=height;ribs.rotation.x=pitch;
  tail.rotation.z=(still?0:.094*sin(1.719*time))+.277*rearUp;
  tail.rotation.x=.183+.331*rearUp;
  for(const move of hooves)move({height,pitch,step,fall,rearUp,kneel,stride:0});
  return height;
 }
 return {pose};
}
