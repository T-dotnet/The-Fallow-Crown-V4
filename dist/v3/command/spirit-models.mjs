// Three slender enamel beasts. All dimensions are in board units. The head,
// tail or wings have their own hinges, but every piece shares the court paint.
import {Forge,group,GLOW,METAL,ENAMEL,FUR,HORN,zero,shift,add,sub,mul,lerp,cross,unit,cos,sin,TAU} from '../../shrine/forge.mjs';
import {paintFigure} from '../../v4/scene/figures.mjs';

const both=[-1,1],gold='efaf40',gilt='ffe8a0',white='fff6ce',lapis='131833';
// Slim figures need a little more size to read from the battle camera.
const STATURE=1.15;
function sculpt(parent,paint,name,at,draw){
 const m=new Forge();
 draw(m);
 const mesh=m.bake(parent,paint,mul(at,STATURE));
 mesh.geometry.scale(STATURE,STATURE,STATURE);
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

// The visitors follow the company's study: long limbs, a small head, a deep
// chest over a narrow waist, and broad painted planes. Rings run nose to tail
// as [z, half width, half height, centre height].
function loft(m,at,rings,c,mat=ENAMEL,n=12){
 const rows=rings.map(([z,x,y,h])=>Array.from({length:n},(_,i)=>
  [at[0]+x*sin(i*TAU/n),at[1]+h+y*cos(i*TAU/n),at[2]+z]));
 const soft=rows.map((row,j)=>row.map((_,i)=>unit(cross(
  sub(rows[Math.min(j+1,rows.length-1)][i],rows[Math.max(0,j-1)][i]),
  sub(row[(i+1)%n],row[(i+n-1)%n])))));
 const paint=(i,j)=>typeof c==='function'?c(cos((i+.5)*TAU/n),j):c;
 m.fan([...rows[0]].reverse(),paint(0,0),mat);
 for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
  const k=(i+1)%n,a=rows[j-1],b=rows[j];
  const flat=unit(cross(sub(a[k],a[i]),sub(b[k],a[i])));
  const normals=[soft[j-1][i],soft[j-1][k],soft[j][k],soft[j][i]].map(v=>unit(lerp(flat,v,.7)));
  m.quad(a[i],a[k],b[k],b[i],paint(i,j),mat,normals);
 }
 m.fan(rows.at(-1),paint(0,rows.length-1),mat);
}

// Jointed legs: a full upper limb, a fine shank and a small gilt anklet.
function limb(m,joints,widths,upper,lower,mat=FUR){
 for(let i=1;i<joints.length;i++){
  m.rod(joints[i-1],joints[i],widths[i-1],widths[i],i>1?lower:upper,mat,8);
  if(i<joints.length-1)m.oval(joints[i],[widths[i],widths[i],widths[i]],i>1?lower:upper,mat,8,4);
 }
 const a=joints.at(-2),b=joints.at(-1),w=widths.at(-1);
 m.rod(lerp(a,b,.7),lerp(a,b,.82),w*1.45,w*1.42,gilt,METAL,8);
}

// A narrow painted eye set into the turn of the cheek: ink rim, iris,
// pupil, one point of light and a heavy upper lid.
function eye(m,p,w,h,tone,s,turn=.5,tilt=.2){
 const P=(x,y,z=0)=>{
  const u=s*x*cos(tilt)-s*y*sin(tilt)*s,v=y*cos(tilt)+x*sin(tilt);
  return [p[0]+u*cos(s*turn)+z*sin(s*turn),p[1]+v,p[2]-u*sin(s*turn)+z*cos(s*turn)];
 };
 const almond=(k,z)=>[[-1,0],[-.55,.72],[.1,1],[.7,.66],[1,.1],[.55,-.62],[-.1,-.82],[-.68,-.5]]
  .map(([x,y])=>P(x*w*k,y*h*k,z));
 m.fan(almond(1.28,0),lapis,ENAMEL,P(0,0,.004));
 m.fan(almond(.94,.006),tone,GLOW,P(0,0,.009));
 m.oval(P(.05*w,-.02*h,.008),[w*.34,h*.7,.005],lapis,ENAMEL,8,4);
 m.oval(P(-.16*w,.3*h,.014),[w*.13,h*.2,.003],white,GLOW,6,3);
 m.tube([P(-w*1.3,h*.1,.004),P(-w*.5,h*1.12,.01),P(w*.55,h*1.02,.01),P(w*1.42,h*.45,.002)],
  [.002,.0065,.0055,.001],lapis,ENAMEL,5);
}

function collar(m,at,r,jewel){
 m.lathe(at,[[-.022,r*.91],[-.014,r*1.04],[.006,r],[.013,r*.91]],
  j=>j===1?gold:gilt,METAL,14);
 // The pendant keeps its proportion to the neck it hangs from.
 const k=r/.09,p=shift(at,0,-.03*k,r);
 cut(m,shift(p,0,.036*k),shift(p,0,-.042*k),[.029*k,0,0],[0,0,.022*k],gold,gilt,METAL);
 cut(m,shift(p,0,.028*k,.012*k),shift(p,0,-.029*k,.012*k),[.02*k,0,0],[0,0,.018*k],jewel,white,GLOW);
}

function fox(root,paint){
 const fur='df3814',orange='ff711c',ember='7c1230',cream='ffe4a0';
 sculpt(root,paint,'Fox · ember coat',zero,m=>{
  loft(m,zero,[[-.19,.016,.02,.022],[-.158,.056,.064,.016],[-.1,.064,.071,.008],
   [-.036,.049,.053,.018],[.04,.072,.088,.006],[.095,.064,.082,.014],[.138,.026,.04,.04]],
   (up,j)=>up<-.55&&j>1?cream:up>.7?fur:orange,FUR);
  m.tube([[0,.028,.086],[0,.095,.122],[0,.158,.135]],[.064,.048,.04],orange,FUR,9);
  for(const s of both){
   limb(m,[[s*.048,.006,.082],[s*.056,-.088,.064],[s*.056,-.18,.086],[s*.056,-.205,.092]],
    [.034,.02,.012,.011],orange,ember);
   m.oval([s*.056,-.214,.106],[.019,.015,.03],gold,METAL,8,4);
   limb(m,[[s*.048,.004,-.122],[s*.066,-.072,-.074],[s*.062,-.138,-.164],[s*.062,-.204,-.142]],
    [.046,.022,.013,.011],fur,ember);
   m.oval([s*.062,-.213,-.126],[.019,.015,.03],gold,METAL,8,4);
   // Three long locks of the ruff fall over each shoulder.
   for(let i=0;i<3;i++)cut(m,[.012*s,.108-.012*i,.158-.012*i],[s*(.028+.028*i),-.052+.008*i,.15-.028*i],
    [s*.021,.008,0],[0,0,.022],i===1?white:cream,white,FUR);
  }
  collar(m,[0,.104,.128],.058,'ff6016');
 });
 const head=sculpt(root,paint,'Fox · brass mask',[0,.172,.138],m=>{
  loft(m,zero,[[-.062,.018,.02,.012],[-.036,.056,.054,.014],[.004,.066,.058,.008],
   [.04,.05,.042,-.004],[.076,.027,.024,-.019],[.128,.014,.014,-.028],[.15,.007,.007,-.029]],
   (up,j)=>up<-.35||j>4&&up<.2?cream:fur,FUR);
  for(const s of both){
   const base=[s*.034,.046,-.008],tip=[s*.098,.19,-.044];
   cut(m,base,tip,[.038,-.012*s,0],[0,0,.026],ember,orange,FUR);
   cut(m,shift(base,s*.006,.024,.019),shift(tip,-s*.009,-.03,.015),[.019,-.006*s,0],[0,0,.014],gold,gilt,METAL);
   // Swept cheek tufts keep the muzzle sharp.
   for(const [y,len] of [[-.012,.112],[-.038,.086]])
    cut(m,[s*.038,y,.042],[s*len,y-.012,-.05],[0,.021,0],[s*.016,0,.014],cream,white,FUR);
   eye(m,[s*.04,.016,.056],.026,.016,'ffab27',s,.62,.28);
   m.tube([[s*.012,.035,.07],[s*.046,.052,.052],[s*.084,.058,.012]],[.002,.007,.001],gold,METAL,5);
  }
  m.oval([0,-.024,.156],[.012,.01,.011],lapis,ENAMEL,8,4);
  cut(m,[0,.078,.014],[0,.016,.072],[.014,0,0],[0,.014,.01],orange,gilt,GLOW);
 });
 const tail=sculpt(root,paint,'Fox · three flames',[0,.022,-.166],m=>{
  for(const s of [0,...both]){
   const path=s?[zero,[s*.05,.012,-.078],[s*.112,.07,-.14],[s*.15,.15,-.146],[s*.168,.214,-.108]]:
    [zero,[0,.03,-.09],[0,.11,-.158],[0,.212,-.166],[0,.3,-.118]];
   const k=s?.78:1;
   m.tube(path.slice(0,3),[.022*k,.044*k,.055*k],s?fur:orange,FUR,8);
   m.tube(path.slice(2,4),[.055*k,.034*k],s?orange:'ff9a2c',FUR,8);
   m.tube(path.slice(3),[.034*k,.002],cream,GLOW,8);
   for(const side of both)m.tube([shift(path[1],side*.03),shift(path[2],side*.05*k),shift(path[3],side*.03*k),path[4]],
    [.003,.007,.005,.001],gilt,METAL,4);
  }
 });
 return (time,ready,pounce)=>{
  head.rotation.x=-.12+.07*sin(2*time)+.227*ready-.133*pounce;
  head.rotation.y=.225*sin(1.47*time)-.094;
  tail.rotation.x=.114*sin(3.13*time)+.129*pounce;
  tail.rotation.y=-.52+.3*sin(2.24*time);
  tail.rotation.z=.12*cos(2.55*time)+.3*ready;
 };
}

function owl(root,paint){
 const blue='2075b1',cold='40e3fa',pale='e0ffff',shade='173886';
 sculpt(root,paint,'Owl · silver breast',zero,m=>{
  m.lathe(zero,[[-.156,.018,.017,0,-.018],[-.11,.052,.048,0,-.006],[-.042,.078,.07],
   [.034,.084,.074,0,.004],[.09,.062,.056],[.132,.038,.04]],blue,ENAMEL,12,0,.7);
  // Three courses of breast feathers, each lapping the one below.
  for(let row=0;row<3;row++)for(let i=-1;i<=1;i++){
   const y=.066-.056*row-.008*Math.abs(i),x=i*(.034+.004*(row<2));
   cut(m,[x*.8,y,.07-.006*row],[x*1.15,y-.078,.08-.018*row-.01*Math.abs(i)],
    [.02,0,0],[0,0,.016],row%2?cold:blue,pale);
  }
  for(const i of [-1,0,1]){
   const tip=[.066*i,-.318+.03*Math.abs(i),-.156];
   cut(m,[.024*i,-.05,-.058],tip,[.03,0,0],[0,0,-.02],shade,cold);
   m.rod([.028*i,-.075,-.084],tip,.006,.001,cold,GLOW,4);
  }
  for(const s of both){
   const hip=[.038*s,-.13,.006],knee=[.046*s,-.172,.034],foot=[.046*s,-.214,.03];
   limb(m,[hip,knee,foot],[.022,.011,.009],blue,gold,METAL);
   for(const [x,z] of [[-.026,.04],[0,.052],[.026,.04],[0,-.028]])
    m.tube([foot,shift(foot,x*.65,-.008,z*.65),shift(foot,x,-.028,z)],[.009,.007,.001],gold,METAL,5);
  }
  collar(m,[0,.11,.002],.056,cold);
 });
 const head=sculpt(root,paint,'Owl · moonstone crown',[0,.187,.01],m=>{
  m.lathe(zero,[[-.072,.03,.032],[-.046,.068,.062],[-.004,.084,.074],
   [.038,.073,.064],[.072,.032,.03]],blue,ENAMEL,14,0,.7);
  for(const s of both){
   // A heart-shaped facial disc, painted in two pale leaves.
   m.fan([[.003*s,.038,.079],[.04*s,.052,.076],[.08*s,.022,.052],[.077*s,-.028,.054],
    [.038*s,-.062,.066],[.003*s,-.05,.083]],pale,ENAMEL,[.04*s,-.004,.089]);
   m.tube([[.004*s,.042,.085],[.044*s,.058,.079],[.084*s,.026,.055],[.08*s,-.031,.056],[.002*s,-.064,.077]],
    [.004,.006,.005,.004,.002],gold,METAL,5);
   eye(m,[.036*s,.002,.09],.029,.022,cold,s,.3,.2);
   cut(m,[s*.03,.05,.05],[s*.138,.168,-.02],[s*.014,-.018,0],[0,.006,.022],cold,pale);
   cut(m,[s*.05,.038,.04],[s*.15,.094,-.028],[s*.008,-.014,0],[0,.004,.016],blue,cold);
  }
  cut(m,[0,-.006,.093],[0,-.05,.1],[.011,0,0],[0,0,.018],gold,gilt,METAL);
  for(let i=-1;i<=1;i++)cut(m,[.022*i,.052,.066],[.046*i,.138-.03*Math.abs(i),.036],
   [.012,0,0],[0,0,.016],blue,cold,GLOW);
 });
 const wings=both.map(s=>sculpt(root,paint,'Owl · glacier feathers',[.074*s,.05,-.014],m=>{
  const edge=u=>[s*(.262*u),.096*sin(u*2.5),-.052*u];
  // Long flight feathers hang from a single gilt leading edge.
  for(let i=0;i<7;i++){
   const u=i/6,root=edge(u*.94);
   const tip=shift(root,s*(.012+.092*u),-.186+.07*u*u,-.026);
   cut(m,shift(root,0,.008),tip,[s*.023,.006,0],[0,0,.014],i%2?blue:'2f9bd2',pale);
   m.rod(shift(lerp(root,tip,.5),0,0,.017),tip,.0045,.001,cold,GLOW,4);
   cut(m,shift(root,0,.012,.016),shift(lerp(root,tip,.46),0,0,.018),[s*.018,.004,0],[0,0,.012],shade,cold);
  }
  m.tube(Array.from({length:7},(_,i)=>shift(edge(i/6),0,.012,.014)),
   [.022,.019,.016,.013,.01,.007,.002],gold,METAL,6);
 }));
 return (time,ready,pounce)=>{
  head.rotation.x=-.12+.04*cos(3*time)+.21*ready;
  head.rotation.y=.33*sin(1.33*time);
  for(const [i,wing] of wings.entries()){
   wing.rotation.z=both[i]*(.14+.43*sin(4.22*time)+.4*ready-.3*pounce);
   wing.rotation.x=-.179+.193*cos(4.22*time);
  }
 };
}

function ram(root,paint){
 const purple='9a6ee4',blue='443fa6',lilac='c3b6ff',volt='e2f4ff';
 sculpt(root,paint,'Ram · thundercloud',zero,m=>{
  loft(m,zero,[[-.178,.018,.022,.022],[-.148,.058,.066,.016],[-.092,.064,.072,.008],
   [-.032,.049,.053,.018],[.042,.074,.09,.006],[.096,.064,.082,.014],[.138,.026,.04,.04]],
   up=>up>.45?purple:blue,FUR);
  m.tube([[0,.028,.084],[0,.098,.118],[0,.164,.132]],[.066,.048,.04],blue,FUR,9);
  // The storm gathers as a swept mane from the nape to the withers.
  for(let i=0;i<5;i++)for(const s of [0,...both]){
   const root=[s*(.03+.004*i),.17-.026*i-(s?.022:0),.105-.038*i];
   cut(m,root,shift(root,s*.028,.026,-.092),[.022,0,0],[s*.008,.02,0],
    i%2?purple:'7263c4',lilac,FUR);
  }
  for(const s of both){
   limb(m,[[s*.048,.004,.082],[s*.056,-.09,.064],[s*.056,-.18,.084],[s*.056,-.206,.09]],
    [.035,.021,.012,.011],blue,purple);
   limb(m,[[s*.048,.004,-.12],[s*.066,-.072,-.072],[s*.062,-.138,-.16],[s*.062,-.204,-.14]],
    [.047,.023,.013,.011],blue,purple);
   for(const [z,at] of [[.09,.094],[-.14,-.136]])
    m.rod([s*(z>0?.056:.062),-.196,z],[s*(z>0?.056:.062),-.228,at+.012],.015,.025,gold,METAL,8);
   for(const p of [[[.076,.036,.06],[.07,-.008,.032],[.082,.006,.044]],
    [[.082,.006,.044],[.068,-.004,.03],[.07,-.05,.05]]])m.tri(...p.map(([x,y,z])=>[s*(x+.004),y,z]),volt,GLOW);
  }
  collar(m,[0,.108,.122],.06,lilac);
 });
 const head=sculpt(root,paint,'Ram · gilded spiral horns',[0,.178,.136],m=>{
  loft(m,zero,[[-.056,.022,.024,.012],[-.028,.052,.052,.014],[.012,.056,.052,.008],
   [.052,.038,.038,-.012],[.098,.027,.027,-.032],[.122,.015,.016,-.036]],
   (up,j)=>up>.6&&j>1?purple:blue,FUR);
  for(const s of both){
   const spiral=u=>[s*(.048+.108*sin(u*1.813)),.038+(.11-.064*u)*sin(.49+u*5.93),
    -.008+(.096-.04*u)*cos(.49+u*5.93)];
   for(let i=0;i<15;i++){
    const u=i/15,r=.044-.034*u;
    const a=spiral(u),b=spiral((i+1)/15);
    m.rod(a,b,r,r-.002,i%3?gold:gilt,METAL,9,false);
    m.rod(a,lerp(a,b,.241),r+.003,r+.002,'9c572c',HORN,9,false);
   }
   m.rod(spiral(1),shift(spiral(1),s*.026,.012,.028),.006,0,gilt,METAL,6);
   eye(m,[s*.043,.004,.046],.024,.016,lilac,s,.75,.16);
   cut(m,[s*.036,-.008,-.018],[s*.112,-.05,-.04],[0,.02,0],[0,0,.012],purple,lilac,FUR);
   m.oval([s*.011,-.032,.122],[.006,.008,.006],lapis,FUR,6,3);
  }
  for(let i=-1;i<=1;i++)cut(m,[.022*i,.05,.016],[.044*i,.124-.024*Math.abs(i),-.05],
   [.018,0,0],[0,0,.024],purple,lilac);
  for(const p of [[[-.008,.078,.048],[-.026,.024,.072],[.01,.032,.074]],
   [[.01,.032,.074],[.022,.044,.064],[-.008,-.018,.092]]])m.tri(...p,volt,GLOW);
 });
 return (time,ready,pounce)=>{
  head.rotation.x=-.08+.42*ready-.258*pounce+.08*sin(2.44*time);
  head.rotation.y=.16*sin(1.574*time);
  head.rotation.z=.1*sin(2.93*time);
 };
}

const sculptors={fire:fox,ice:owl,storm:ram};
export function spiritModel(art,element){
 const root=group(art.actors??art.hidden);
 root.name='Neutral spirit · '+element;
 root.visible=false;
 const pose=sculptors[element](root,art.paint);
 // V4 paints its visitors with the same broad planes as the company.
 paintFigure(root);
 return {root,pose};
}
