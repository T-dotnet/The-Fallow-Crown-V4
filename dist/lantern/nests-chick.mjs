// The fledglings have rounder faces than their dam, three soft pinfeathers
// in place of her full crown and an ivory egg tooth on the bill.
import {Forge,group,zero,shift,front,up,sin,cos,PI,
 METAL,ENAMEL,LEATHER,GLOW,FUR,HORN} from '../shrine/forge.mjs';
import {plume} from './phoenix-plume.mjs';

const dark='191324',umber='741927',orange='ff741e',leaf='ffe695',gold='eca735',scarlet='eb3417';
const sides=[-1,1];
function bake(m,parent,paint,name,p=zero){
 const mesh=m.bake(parent,paint,p);mesh.name=name;return mesh;
}

function beak(m){
 // The upper mandible arches over a shorter, darker lower jaw.
 const path=[[.12,.064,.004,-.067],[.184,.059,.009,-.07],[.244,.029,-.012,-.057],[.262,.012,-.048,-.079]];
 const loops=path.map(([z,w,y,b])=>[[0,y,z],[w,(b+y)*.5,z],[w*.89,b,z],[0,b+.006,z],[-w*.89,b,z],[-w,(b+y)*.5,z]]);
 for(let i=1;i<loops.length;i++)m.join(loops[i-1],loops[i],j=>i===3?dark:j===2||j===3?umber:j===0||j===5?leaf:gold,HORN);
 m.fan(loops[3],dark,HORN,[0,-.084,.252]);
 m.rod([0,-.003,.224],[0,.022,.238],.012,.001,'fffade',HORN,6);
 for(const s of sides){
  m.tube([[s*.057,-.057,.142],[s*.056,-.048,.181],[s*.022,-.051,.248]],
   [.005,.007,.002],dark,LEATHER,4);
  m.oval([s*.028,-.011,.189],[.006,.005,.013],umber,LEATHER,6,3);
 }
}

function face(parent,paint,index,colors){
 const head=group(parent,[0,.217,.084]),m=new Forge(),gaze=new Forge();
 const crown=['ef5520','da401c','e8531c'][index];
 m.oval(zero,[.188,.17,.176],crown,FUR,15,9,.76);
 m.oval([0,-.066,.072],[.153,.114,.109],'ffe086',FUR,12,6,.82);
 for(const s of sides){
  const point=(x,y,z)=>[s*x,y,z],orbit=point(.097,.009,.142);
  // Ochre cheeks, a swept dark brow and a bright edge round each eye.
  for(let i=0;i<3;i++)plume(m,point(.061,-.063+i*.028,.104),point(.203,-.108+.083*i,.044-.048*i),
   .046,[s,.024,.83],{base:gold,mid:i===2?orange:leaf,tip:i===1?gold:umber,bend:point(.009,.001,.039)});
  m.oval(shift(orbit,0,0,-.02),[.074,.073,.041],'f9ad45',FUR,10,5,.57);
  m.tube([point(.043,.043,.166),point(.084,.076,.154),point(.142,.091,.095),point(.185,.113,.016)],
   [.006,.015,.013,.002],colors.dark,FUR,5);
  m.tube([point(.042,.058,.167),point(.082,.095,.148),point(.151,.109,.082)],
   [.007,.011,.002],leaf,FUR,4);
  const at=(x,y,z)=>point(x,y,z);
  gaze.oval(at(.101,0,.143),[.056,.061,.036],dark,LEATHER,11,6,.8);
  gaze.oval(at(.102,-.003,.16),[.042,.047,.024],colors.jewel,ENAMEL,10,5,.77);
  gaze.oval(at(.098,.002,.173),[.03,.038,.016],'0c1021',LEATHER,9,5,.8);
  gaze.oval(at(.088,.021,.185),[.011,.012,.006],'fff6dc',GLOW,6,3);
  gaze.oval(at(.113,-.009,.188),[.005,.006,.003],leaf,GLOW,5,3);
 }
 for(let i=-1;i<=1;i++){
  plume(m,[i*.05,.116,.04],[i*.097,.338-.09*Math.abs(i),-.098-.055*Math.abs(i)],.052,front,
   {base:umber,mid:i?orange:scarlet,tip:leaf,shaft:true,bend:[i*.019,.019,.054],twist:i*.249});
 }
 m.fan([[0,.144,.103],[.037,.089,.15],[0,.026,.18],[-.037,.089,.15]],gold,METAL,[0,.085,.184]);
 m.fan([[0,.114,.153],[.017,.083,.18],[0,.047,.185],[-.017,.083,.18]],leaf,GLOW,[0,.081,.188]);
 beak(m);
 bake(m,head,paint,'Three-plume crest and egg tooth');
 const eyes=bake(gaze,head,paint,'Bright eyes',[0,.009,0]);
 return {head,eyes};
}

function wing(torso,paint,s,colors){
 const m=new Forge(),p=(x,y,z)=>[s*x,y,z];
 m.oval(p(.097,0,-.024),[.148,.066,.098],umber,FUR,9,5,.71);
 // Flight feathers fan backwards. The down over the leading edge hides
 // the roots but leaves one peacock eye on each outermost quill.
 for(let i=6;i>=0;i--){
  const u=i/6;
  plume(m,p(.204-.164*u,-.005,-.028),p(.653-.434*u,-.079+.064*u,.031-.364*u),.069,up,
   {base:colors.dark,mid:i===0?colors.glaze:i%2?scarlet:umber,tip:i%2?orange:leaf,
    bend:p(.042,.067,-.018),shaft:true,eye:i===0,twist:-s*.18,seed:i});
 }
 for(let i=0;i<5;i++){
  const u=i/4;
  plume(m,p(.009,.044,.027),p(.393-.258*u,.03-.033*u,.067-.296*u),.073,up,
   {base:umber,mid:i%2?orange:scarlet,tip:i%2?leaf:gold,shaft:true,bend:p(.024,.048,.017),seed:i});
 }
 return bake(m,torso,paint,s<0?'Left remiges':'Right remiges',p(.126,.061,.057));
}

function leg(body,paint,s){
 const m=new Forge(),heel=[0,-.184,-.031];
 m.oval([0,-.043,0],[.054,.084,.069],'b74518',FUR,8,4,.6);
 m.tube([[0,-.044,0],[0,-.111,-.049],heel],[.024,.022,.017],gold,HORN,7);
 for(let i=-1;i<=1;i++){
  const joint=[.036*i,-.195,.059-.014*Math.abs(i)];
  m.tube([heel,joint,shift(joint,.011*i,-.009,.027)],[.014,.011,.002],gold,HORN,5);
  m.rod(shift(joint,0,-.002,.006),shift(joint,.015*i,-.013,.034),.009,.001,dark,HORN,5);
 }
 m.rod(heel,[0,-.199,-.079],.011,.002,umber,HORN,5);
 return bake(m,body,paint,s<0?'Left talons':'Right talons',[s*.079,.209,0]);
}

export function makeChick(root,paint,index,colors){
 const chick=group(root),body=group(chick),torso=group(body,[0,.313,0]),down=new Forge();
 chick.name=colors.id+' fledgling';
 down.oval(zero,[.169,.188,.204],umber,FUR,14,7,.79);
 down.oval([0,.003,.064],[.156,.173,.149],orange,FUR,12,6,.81);
 for(let i=-2;i<=2;i++){
  const t=i/2;
  plume(down,[.06*t,.087,.156],[.11*t,-.132+.059*Math.abs(t),.16-.055*Math.abs(t)],.042,front,
   {base:'ffdf83',mid:i%2?gold:leaf,tip:orange,bend:[0,.015,.073],shaft:true,seed:i});
  plume(down,[.026*t,0,-.104],[.178*t,-.109,-.534+.191*Math.abs(t)],.067,up,
   {base:colors.dark,mid:i%2?scarlet:colors.jewel,tip:leaf,bend:[0,.036,-.01],shaft:true,seed:i});
 }
 bake(down,torso,paint,'Saffron bib and tail');
 const {head,eyes}=face(torso,paint,index,colors);
 const wings=sides.map(s=>wing(torso,paint,s,colors));
 const legs=sides.map(s=>leg(body,paint,s));

 function animate(time,hatch,flight,hit,fall){
  chick.visible=hatch>0;
  if(!chick.visible)return;
  const t=time+index*.71,air=flight*(1-fall),live=1-fall;
  const beat=sin(t*14),breathe=sin(t*4),stretch=sin(PI*hatch);
  body.scale.setScalar(.42+.58*hatch);
  body.position.y=.262*(1-flight)+(.13-.033*beat)*air+.061*stretch+.019*fall;
  torso.position.y=.313+.011*breathe*live-.061*hit*live-.115*fall;
  torso.rotation.x=.079+.22*air-.37*hit*live+.48*fall;
  torso.rotation.z=.021*breathe*live-.86*fall;
  head.rotation.x=-.158+.072*cos(t*4.64)*live-.243*air+.43*fall;
  head.rotation.y=.216*sin(2*t)*live-.216*hit;
  head.rotation.z=.082*cos(2.5*t)*live;
  const blink=Math.pow(Math.max(0,cos(2.61*t+1.783)),64);
  eyes.scale.y=1-.962*Math.max(blink,hit,fall);
  for(let i=0;i<2;i++){
   const s=sides[i],reach=.62*stretch+.94*air;
   wings[i].rotation.set(-.93*(1-reach),s*(1.363-1.106*reach),
    s*(-.216+.048*breathe*live+reach*(.41+.716*beat)-.08*fall),'YZX');
   legs[i].rotation.x=.97*air+.168*s*cos(9*t)*air+.51*fall+.31*stretch;
  }
 }
 return {chick,animate};
}
