// The painted icon is left in its original bed. All of the new metalwork is
// drawn in the mason's local frame, with the main arch springing at y=.52.
import {PI,TAU,sin,cos,shift,tint,arc,STONE,METAL,ENAMEL} from '../../shrine/forge.mjs';
import {frame,stone,rays,gold,garnet,sapphire} from './regalia-craft.mjs';

const both=[-1,1],wine='6e1c22',lapis='14334c',teal='11676d',umber='693822';
const dark='2d2728',bone='edd2a4',bronze='a66530',leaf='eeb451',flash='ffe394';
const arch=(a,r,z)=>[r*sin(a),.52+r*cos(a),z];
const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));

// Build up a moulding one course at a time. The relief has a lit lip,
// a darker vertical return and a bearing surface on the old arch.
function moulding(m,n,P,sections){
 let curve;
 for(const [radius,z,c,tag=METAL] of sections){
  const next=path(n,t=>P(t,radius,z));
  if(curve)m.join(curve,next,c,tag,false);
  curve=next;
 }
}
function lozenge(m,P,w,h,base,tip){
 const p=P(0,0,.027);
 const corners=[P(0,h),P(w,0),P(0,-h),P(-w,0)];
 for(let i=0;i<4;i++)m.tri(corners[i],corners[(i+1)%4],p,[tip,base,umber,leaf][i],METAL);
}
function archivolt(m,small){
 const feet=1.094;
 moulding(m,small?38:64,(t,r,z)=>arch((2*t-1)*feet,r,z),[
  [2.221,.117],[2.231,.156,bronze],[2.26,.16,flash],[2.282,.096,umber],
  [2.422,.096,lapis,ENAMEL],[2.433,.115,bronze],[2.451,.118,leaf],
  [2.477,.064,bone,STONE],[2.477,-.434,'786456',STONE],[2.219,-.459,dark,STONE]
 ]);
 const count=small?24:32;
 for(let i=0;i<count;i++){
  const a=(2*i+1-count)*feet/count;
  const P=(x,y,z=0)=>arch(a+x/2.35,2.352+y,.1+z);
  // Interlaced diamonds run from the carved key out to both imposts.
  const w=feet*2.34/count;
  for(const s of both){
   const A=P(-w,0,.012),B=P(0,.067*s,.016),C=P(w,0,.012);
   const D=P(0,.045*s,.028);
   m.tri(A,B,D,s<0?bronze:leaf,METAL);
   m.tri(D,B,C,s<0?leaf:flash,METAL);
  }
  if(!small&&i%4===1)stone(m,true,P,.039,garnet);
  else lozenge(m,P,.051,.031,bronze,i%3?flash:'bd5423');
 }
 for(const s of both){
  const p=arch(feet*s,2.35,.107),P=frame(p,[0,0,1]);
  m.oval(p,[.174,.188,.09],umber,METAL,10,5);
  rays(m,frame(shift(p,0,0,.081),[0,0,1]),.211,12);
  stone(m,small,(u,v,w)=>P(u,v,w+.112),.091,garnet);
 }
}

// The five keel arches follow the curve of the roof like the scallops
// of a kokoshnik. Use a turned tangent plane for the end bays, so the
// flowers, chasing and recessed enamel all share the same setting.
function crown(m,small,a,index){
 const middle=index===0;
 const w=[.57,.538,.493][index],h=[.621,.439,.329][index];
 const P=(x=0,y=0,z=0)=>[2.406*sin(a)+x*cos(a)+y*sin(a),
  .52+2.406*cos(a)-x*sin(a)+y*cos(a),-.095+z];
 const profile=[[0,1],[.16,.739],[.415,.622],[.6,.565],[.807,.44],[.93,.287],[1,0]];
 const rim=(size,z)=>{
  const side=profile.map(([x,y])=>[x*w*size,h*y*size]);
  return [...side.slice(1).reverse().map(([x,y])=>P(-x,y,z)),...side.map(([x,y])=>P(x,y,z))];
 };
 const back=rim(1,-.25),face=rim(1,.088);
 m.fan([...back].reverse(),dark,STONE,P(0,.26*h,-.25));
 // From the high mobile view the returns frame the whole silhouette.
 // Fold the sheets of weathered copper over a raised, gilt rear seam.
 const edge=rim(1.039,-.231),fold=rim(1.039,-.19),bed=rim(1,-.175);
 m.join(back,edge,bronze,METAL,false);
 m.join(edge,fold,leaf,METAL,false);
 m.join(fold,bed,umber,METAL,false);
 m.join(bed,face,i=>['204950','245458','2c5b5b'][Math.min(i,11-i)%3],METAL,false);
 m.quad(back.at(-1),back[0],face[0],face.at(-1),dark,STONE);
 let before=face;
 for(const [s,z,c,tag] of [[.945,.121,leaf,METAL],[.882,.118,flash,METAL],
  [.795,.058,umber,METAL],[.701,.066,index===1?wine:teal,ENAMEL],[.666,.089,leaf,METAL]]){
  const next=rim(s,z);m.join(before,next,c,tag,false);before=next;
 }
 m.fan(before,index===1?'531923':lapis,ENAMEL,P(0,.31*h,.054));
 for(const s of both){
  for(let j=0;j<3;j++){
   const edge=P(s*w*(.336+.119*j),h*(.371-.145*j),.09);
   const base=P(s*w*.056,.009,.094),bloom=P(s*w*(.174+.079*j),h*(.211-.072*j),.142);
   m.tri(base,bloom,edge,j===0?leaf:bronze,METAL);
   m.tri(edge,bloom,P(s*w*(.177+.041*j),.022,.097),j===1?bone:flash,METAL);
  }
 }
 const pivot=frame(P(0,h*.327,.112),[0,0,1]);
 rays(m,pivot,.358*h,8);
 stone(m,small,pivot,h*.151,index===1?sapphire:garnet,gold,1.19);
 if(!small){
  for(const s of both)for(let i=2;i<5;i++){
   const [x,y]=profile[i];
   m.oval(P(s*w*x*.818,h*y*.824,.096),[.018,.019,.019],bone,METAL,5,3);
  }
 }
 if(middle){
  // A thin eight-pointed setting rises from the centre of the gable.
  const q=P(0,h+.031,-.065);
  m.rod(P(0,h*.71,-.065),q,.035,.022,bronze,METAL,8);
  rays(m,frame(q,[0,0,1]),.127,8);
  stone(m,small,frame(shift(q,0,0,.012),[0,0,1]),.044,sapphire);
 }
}

// Ribs stand proud of the fired lapis tiles on each of the two small
// onion domes. The thinner dark side of a gore points towards the seam.
function cupola(m,small,x){
 const p=[x,1.58,-.172],n=small?10:16;
 const profile=[[0,.169],[.06,.215],[.112,.216],[.168,.18],[.301,.18],
  [.328,.21],[.373,.194],[.443,.253],[.522,.265],[.619,.219],[.707,.12],[.782,.058],[.872,.018]];
 const rows=profile.map(([y,r])=>Array.from({length:n},(_,i)=>arc(p,i*TAU/n,r,y)));
 for(let j=1;j<rows.length;j++){
  const c=[null,bronze,leaf,umber,lapis,bronze,flash,umber,'123e51','136162','185259','144c59',leaf][j];
  const tag=j===4||j>7&&j<12?ENAMEL:METAL;
  m.join(rows[j-1],rows[j],i=>tint(c,.89+.17*(i%2)+.065*sin(i*4)),tag);
 }
 m.fan(rows[0],umber,STONE);
 for(let i=0;i<n;i++){
  const at=(t,h,r)=>arc(p,(i+t)*TAU/n,r,h);
  m.fan([at(.105,.227,.188),at(.5,.284,.184),at(.895,.227,.188),at(.5,.174,.184)],
   i%2?leaf:bone,METAL,at(.5,.227,.201));
  if(small&&i%2)continue;
  for(let j=7;j<12;j++){
   const step=(k,t,raise)=>at(t,profile[k][0],profile[k][1]+raise);
   const notch=j===11?.11:.063;
   for(const s of both){
    m.quad(step(j,0,.012),step(j+1,0,.012),step(j+1,s*notch,.001),step(j,s*notch,.001),
     s<0?bronze:flash,METAL);
   }
  }
 }
 const top=shift(p,0,.87);
 m.oval(top,[.051,.061,.051],leaf,METAL,small?6:10,4);
 // The sloping foot and short upper arm read in silhouette against the sky.
 m.rod(top,shift(top,0,.259),.017,.013,umber,METAL,6);
 for(const [y,r,dy] of [[.206,.044,0],[.142,.097,0],[.07,.053,-.021]]){
  m.rod(shift(top,-r,y-dy,.004),shift(top,r,y+dy,.004),.013,.013,leaf,METAL,5);
 }
}

function arcade(m,small,x){
 // Leave the four openings clear. The caps of the arches stand out in
 // relief, descending to a fine cut on either side of each capital.
 const P=(u,r,z)=>[x+r*sin(u),1.33+r*cos(u),z];
 moulding(m,small?14:22,(t,r,z)=>P((t-.5)*PI,r,z),[
  [.328,.038],[.342,.082,flash],[.364,.087,leaf],[.381,.041,umber],
  [.463,.042,lapis,ENAMEL],[.483,.075,bronze],[.509,.056,leaf],
  [.522,-.014,bone,STONE],[.524,-.282,'846849',STONE],[.462,-.27,umber]
 ]);
 for(let j=-4;j<=4;j++){
  const a=j*.274,p=(dx,dy,z=0)=>P(a+dx/.427,.423+dy,.048+z);
  lozenge(m,p,.047,.039,bronze,flash);
 }
 const key=frame(P(0,.455,.103),[0,0,1]);
 m.oval(key(0,0,-.042),[.092,.115,.065],bronze,METAL,8,5);
 stone(m,small,key,.068,garnet,gold,1.28);
}

function capital(m,small,x,middle){
 const p=[x,0,0],n=small?8:12;
 // Two bracelets leave the long, original limestone flutes in the light.
 for(const [h,r] of [[-.17,.117],[.888,.109]]){
  m.lathe(p,[[h,r],[h+.024,r+.017],[h+.04,r+.015],[h+.048,r+.011],
   [h+.133,r+.011],[h+.151,r+.02],[h+.164,r+.016],[h+.179,r]],
   j=>[umber,leaf,bronze,lapis,bronze,flash,umber][j],METAL,n,0,.15,null,false);
  for(let i=0;i<n;i++){
   const P=(x,y,z=0)=>arc(p,(i+.5)*TAU/n+x/.127,r+.013+z,h+.09+y);
   lozenge(m,P,.025,.036,bronze,flash);
  }
 }
 const cap=shift(p,0,1.343,-.017);
 m.lathe(cap,[[-.062,.153],[-.034,.19],[.012,.205],[.041,.176],[.088,.148],[.12,.11]],
  j=>[bronze,lapis,leaf,bone,umber][j],METAL,n);
 for(let i=-3;i<=3;i++){
  const P=(dy,r,k=0)=>arc(p,i*.409+k,r,1.322+dy);
  const point=P(-.26+.013*Math.abs(i),.157),fold=P(-.093,.222);
  for(const s of both){
   const wing=P(-.112,.169,.213*s),ear=P(-.009,.216,s*.074);
   m.tri(wing,point,fold,s<0?bronze:flash,METAL);
   m.tri(ear,wing,fold,i%2?leaf:bone,METAL);
  }
 }
 const brooch=frame(shift(cap,0,0,.267),[0,0,1]);
 m.rod(shift(cap,0,0,.152),brooch(),.094,.081,umber,METAL,8,false);
 rays(m,brooch,.149,8);
 stone(m,small,brooch,.066,middle?garnet:sapphire);
 if(middle){
  m.lathe(shift(p,0,1.405,-.171),[[0,.087],[.077,.149],[.135,.117],[.194,.159]],
   j=>[bronze,lapis,leaf][j],METAL,8);
 }else{
  const finial=shift(p,0,1.624,-.021);
  m.rod(shift(cap,0,.041),finial,.089,.022,bronze,METAL,8);
  m.oval(shift(finial,0,-.121),[.066,.076,.066],leaf,METAL,7,4);
 }
}

export function facade(m,small){
 archivolt(m,small);
 for(let i=-2;i<=2;i++)crown(m,small,.451*i,Math.abs(i));
 for(const s of both){
  for(const x of [2.68,3.61])arcade(m,small,x*s);
  for(const x of [2.26,3.141,4.071])capital(m,small,x*s,x===3.141);
  cupola(m,small,s*3.141);
 }
}
