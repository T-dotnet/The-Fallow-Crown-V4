// Three little enamel beasts. All dimensions are in board units. The head,
// tail or wings have their own hinges, but every piece shares the court paint.
import {Forge,group,GLOW,METAL,ENAMEL,FUR,HORN,zero,shift,add,mul,lerp,cos,sin,PI} from '../../shrine/forge.mjs';

const both=[-1,1],gold='efaf40',gilt='ffe8a0',white='fff6ce',lapis='131833';
function sculpt(parent,paint,name,at,draw){
 const m=new Forge();
 draw(m);
 const mesh=m.bake(parent,paint,at);
 mesh.name=name;
 return mesh;
}

// A cut gem has a raised keel and two differently coloured faces on
// either side. Use the same cut for flame tongues, flight feathers and fur.
function cut(m,start,tip,edge,keel,shade,lit,mat=ENAMEL){
 const waist=lerp(start,tip,.45);
 const l=add(waist,mul(edge,-1)),r=add(waist,edge);
 const top=add(waist,keel),back=add(waist,mul(keel,-.64));
 for(const [a,b] of [[start,l],[l,tip],[tip,r],[r,start]]){
  m.tri(a,b,top,a===l||b===l?shade:lit,mat);
  m.tri(b,a,back,shade,mat);
 }
}

function eye(m,p,r,tone){
 const oval=(z,w,h,d,c,mat)=>m.oval(shift(p,0,0,r*z),[r*w,r*h,r*d],c,mat,9,4);
 oval(0,1.14,1.04,.5,lapis,ENAMEL);
 oval(.24,.91,.85,.41,tone,GLOW);
 oval(.49,.54,.589,.21,lapis,ENAMEL);
 m.oval(shift(p,-.194*r,.264*r,.692*r),[.198*r,.19*r,.093*r],white,GLOW,6,3);
}

function collar(m,at,r,jewel){
 m.lathe(at,[[-.032,r*.91],[-.021,r*1.04],[.009,r],[.019,r*.91]],
  j=>j===1?gold:gilt,METAL,14);
 const p=shift(at,0,-.041,r);
 cut(m,shift(p,0,.048),shift(p,0,-.056),[.039,0,0],[0,0,.029],gold,gilt,METAL);
 cut(m,shift(p,0,.038,.016),shift(p,0,-.039,.016),[.027,0,0],[0,0,.024],jewel,white,GLOW);
}

function fox(root,paint){
 const fur='df3814',orange='ff711c',ember='94152b',cream='ffe4a0';
 sculpt(root,paint,'Fox · ember coat',zero,m=>{
  m.oval([0,0,-.044],[.133,.128,.187],fur,FUR,11,7);
  for(const s of both){
   const hind=[s*.088,-.049,-.129];
   m.oval(hind,[.067,.084,.093],ember,FUR);
   const elbow=[s*.082,-.087,.06];
   m.rod([s*.081,.016,.072],elbow,.048,.036,orange,FUR);
   for(const [a,b] of [[hind,[s*.101,-.162,-.193]],[elbow,[s*.078,-.151,.166]]]){
    m.rod(a,b,.037,.023,ember,FUR);
    m.oval(b,[.036,.031,.048],gold,METAL,7,4);
   }
   for(let i=0;i<3;i++)cut(m,[.018*s,.099,.097],[s*(.123-.031*i),-.055-.041*i,.114],
    [s*.039,.011,0],[0,0,.047],i?cream:orange,white,FUR);
  }
  collar(m,[0,.064,.07],.126,'ff6016');
 });
 const head=sculpt(root,paint,'Fox · brass mask',[0,.151,.101],m=>{
  m.lathe(zero,[[-.115,.038,.043,0,.048],[-.061,.124,.11,0,.026],
   [.005,.164,.132],[.076,.126,.109],[.113,.069,.061]],j=>j===0?cream:fur,FUR,12,0,.53);
  for(const s of both){
   const base=[s*.087,.032,-.041],tip=[s*.159,.223,-.04];
   cut(m,base,tip,[.069,0,0],[0,0,.071],ember,orange,FUR);
   cut(m,shift(base,0,.04,.027),shift(tip,-s*.008,-.027,.023),[.041,0,0],[0,0,.047],gold,gilt,METAL);
   cut(m,[s*.011,-.085,.137],[s*.198,-.003,.035],[0,.044,0],[.015*s,0,.042],cream,white,FUR);
   eye(m,[s*.071,.011,.115],.033,'ffab27');
   m.tube([[s*.022,.041,.134],[s*.074,.059,.11],[s*.142,.043,.063]],[.004,.012,.003],gold,METAL,5);
  }
  m.oval([0,-.047,.139],[.064,.043,.068],cream,FUR);
  m.oval([0,-.025,.198],[.031,.02,.018],lapis,ENAMEL);
  cut(m,[0,.114,.049],[0,.009,.139],[.026,0,0],[0,.019,.016],orange,gilt,GLOW);
 });
 const tail=sculpt(root,paint,'Fox · three flames',[0,.007,-.131],m=>{
  for(const s of [0,...both]){
   const b=[s*.072,.048,-.109],waist=[s*.133,.142,-.163];
   const tip=[s*.168,s?.218:.337,s?-.134:-.078];
   m.tube([zero,b,waist,tip],[.047,.079,.063,.003],s?fur:orange,FUR,8);
   for(const side of both){
    const c=side*.052;
    cut(m,shift(b,0,-.025,c),shift(tip,0,.037),[.054,0,0],[0,0,c*.63],orange,gilt,GLOW);
    m.tube([shift(b,0,-.021,c),shift(waist,.012,0,c*1.31),tip],[.009,.013,.002],gilt,METAL,4);
   }
  }
 });
 return (time,ready,pounce)=>{
  head.rotation.x=-.19+.078*sin(2*time)+.227*ready-.133*pounce;
  head.rotation.y=.225*sin(1.47*time)-.094;
  tail.rotation.x=.114*sin(3.13*time)+.129*pounce;
  tail.rotation.y=-.83+.337*sin(2.24*time);
  tail.rotation.z=.139*cos(2.55*time)+.35*ready;
 };
}

function owl(root,paint){
 const blue='2075b1',cold='40e3fa',pale='e0ffff',shade='173886';
 sculpt(root,paint,'Owl · silver breast',zero,m=>{
  m.oval([0,-.02,0],[.154,.192,.141],blue,ENAMEL,12,6);
  for(let i=-2;i<=2;i++){
   const k=Math.abs(i);
   cut(m,[.023*i,.075,.103],[.053*i,-.229+.027*k,.052-.02*k],
    [.041,0,0],[0,0,.077],k?cold:blue,pale);
   cut(m,[.033*i,.057,-.08],[.058*i,-.316+.026*k,-.172],
    [.044,0,0],[0,0,-.074],shade,cold);
  }
  for(const s of both)m.rod([.048*s,-.152,.061],[.061*s,-.183,.126],.026,.018,gold,METAL);
  collar(m,[0,.049,0],.158,cold);
 });
 const head=sculpt(root,paint,'Owl · moonstone crown',[0,.159,.022],m=>{
  m.oval(zero,[.179,.144,.146],blue,ENAMEL,14,7);
  for(const s of both){
   m.oval([.067*s,-.006,.087],[.101,.106,.067],pale,FUR,10,6);
   eye(m,[.076*s,.003,.138],.059,cold);
   cut(m,[s*.018,.047,.155],[s*.211,.174,.017],[0,.034,0],[s*.019,.004,.039],cold,pale);
   m.tube([[0,.059,.151],[s*.103,.083,.132],[s*.184,.123,.051]],[.007,.014,.003],gold,METAL);
  }
  cut(m,[0,.011,.172],[0,-.087,.174],[.029,0,0],[0,0,.032],gold,gilt,METAL);
  for(let i=-1;i<=1;i++)cut(m,[.033*i,.076,.091],[.057*i,.203-.043*Math.abs(i),.06],
   [.024,0,0],[0,0,.031],blue,cold,GLOW);
 });
 const wings=both.map(s=>sculpt(root,paint,'Owl · glacier feathers',[.133*s,.04,0],m=>{
  const pivot=[s*.068,.025,-.029];
  m.oval(pivot,[.081,.061,.092],blue,ENAMEL);
  for(let i=0;i<5;i++){
   const tip=[s*(.115+.034*i),-.237+.049*i,-.103-.02*i];
   const start=[s*.029,.055,.033-.012*i];
   cut(m,start,tip,[s*.036,-.018,0],[0,0,.049],i%2?blue:cold,pale);
   const mid=lerp(start,tip,.47);
   m.rod(shift(mid,0,0,.046),tip,.009,.002,cold,GLOW,4);
  }
  m.tube([[0,0,.05],[s*.066,.078,.032],[s*.177,.041,-.044]],[.009,.019,.007],gold,METAL,6);
 }));
 return (time,ready,pounce)=>{
  head.rotation.x=-.216+.04*cos(3*time)+.21*ready;
  head.rotation.y=.33*sin(1.33*time);
  for(const [i,wing] of wings.entries()){
   wing.rotation.z=both[i]*(.28+.491*sin(4.22*time)+.445*ready-.34*pounce);
   wing.rotation.x=-.179+.193*cos(4.22*time);
  }
 };
}

function ram(root,paint){
 const purple='754db8',blue='292e71',lilac='a398ff',volt='c8e8ff';
 sculpt(root,paint,'Ram · thundercloud',zero,m=>{
  m.oval([0,-.005,-.033],[.174,.143,.173],blue,FUR);
  for(let i=0;i<10;i++){
   const a=i*PI/5;
   m.oval([.128*sin(a),.037+.021*sin(a*3),-.057+.132*cos(a)],[.083,.091,.088],
    i%2?purple:'514a9b',FUR,8,4);
  }
  for(const s of both)for(const d of both){
   const x=.081*s,z=.112*d-.028;
   const ankle=[x,-.151,z],toe=[x,-.178,z+.033];
   m.rod([x,-.051,z],ankle,.042,.03,blue,FUR);
   m.rod(ankle,toe,.03,.044,gold,METAL);
  }
  collar(m,[0,.016,.043],.151,lilac);
 });
 const head=sculpt(root,paint,'Ram · gilded spiral horns',[0,.112,.12],m=>{
  m.lathe(zero,[[-.153,.047,.047,0,.059],[-.084,.09,.093,0,.045],[.01,.135,.117],
   [.084,.114,.096],[.12,.066,.059]],blue,FUR,12,0,.33);
  for(const s of both){
   const spiral=u=>[s*(.092+.147*sin(u*1.813)),.012+(.152-.092*u)*sin(.49+u*5.93),
    (.136-.057*u)*cos(.49+u*5.93)];
   for(let i=0;i<15;i++){
    const u=i/15,r=.063-.051*u;
    const a=spiral(u),b=spiral((i+1)/15);
    m.rod(a,b,r,r-.004,i%3?gold:gilt,METAL,9,false);
    m.rod(a,lerp(a,b,.241),r+.004,r+.003,'9c572c',HORN,9,false);
   }
   m.rod(spiral(1),[.176*s,.087,.132],.012,0,gilt,METAL,6);
   eye(m,[s*.069,-.012,.108],.038,lilac);
   cut(m,[s*.01,.036,.122],[s*.143,.102,.069],[0,.029,0],[0,0,.021],purple,volt,ENAMEL);
   m.oval([s*.021,-.11,.139],[.009,.013,.009],lapis,FUR,6,3);
  }
  for(let i=-1;i<=1;i++)cut(m,[.045*i,.062,.032],[.074*i,.192-.037*Math.abs(i),-.062],
   [.043,0,0],[0,0,.067],purple,lilac);
  for(const p of [[[-.011,.133,.082],[-.053,.043,.143],[.02,.054,.148]],
   [[.02,.054,.148],[.044,.067,.137],[-.018,-.042,.164]]])m.tri(...p,volt,GLOW);
 });
 return (time,ready,pounce)=>{
  head.rotation.x=-.133+.42*ready-.258*pounce+.09*sin(2.44*time);
  head.rotation.y=.16*sin(1.574*time);
  head.rotation.z=.112*sin(2.93*time);
 };
}

const sculptors={fire:fox,ice:owl,storm:ram};
export function spiritModel(art,element){
 const root=group(art.actors??art.hidden);
 root.name='Neutral spirit · '+element;
 root.visible=false;
 const pose=sculptors[element](root,art.paint);
 return {root,pose};
}
