import {PI,TAU,arc,shift,sin,cos,lerp,tint,METAL,GLOW,WOOD,ENAMEL,CLOTH,GLAZE} from '../../shrine/forge.mjs';
import {gold,pale,bronze,ink,blue,teal,red,oak,sides,at,bar,row,flower,gable,cupola,pier,lamp,sway} from './gilding.mjs';

// A kiln chimney sheathed in glazed clay. Eighteen courses twist against
// the draft. The last course of plates lifts out into an open iron crown.
function stack(m,small){
 const D=[[-.42,.836],[.4,.829],[1.14,.696],[1.31,.73],[1.447,.641],
  [2.019,.471],[2.61,.381],[3.32,.361],[3.48,.473],[3.57,.412],[4.098,.298],[4.269,.367]];
 const origin=[0,0,0],n=small?12:18;
 m.lathe(origin,D,(j,i)=>j<4?i%2?'482531':'442833':j===7?gold:ink,GLAZE,n,0,.18,null,false);
 const band=(y,r,c=gold)=>m.lathe(origin,[[y-.065,r-.02],[y,r+.044],[y+.048,r+.042],[y+.084,r-.035]],
  j=>j===2?pale:j?c:bronze,METAL,n);
 for(const [y,r] of [[1.31,.741],[2.062,.492],[3.44,.452],[4.229,.359]])band(y,r);
 for(let i=0;i<n;i++){
  const a=TAU*i/n;
  for(let j=4;j<10;j++){
   if(j===7||j===8)continue;
   const point=(k,t,lift=0)=>{
    const [y,r]=D[j],[z,s]=D[j+1];
    return arc(origin,a+(k+t*.65+j*.65)*TAU/n,.037+r+(s-r)*t+lift,y+(z-y)*t);
   };
   const colour=i%3===0?red:i%2?blue:teal;
   m.quad(point(.07,.04),point(.91,.03),point(.91,.97),point(.07,.97),colour,ENAMEL);
   bar(m,point(0,0),point(0,1),.015,gold,METAL,4);
   m.tri(point(.19,.28,.009),point(.795,.28,.009),point(.49,.758,.013),i%2?pale:gold,METAL);
  }
  m.tri(arc(origin,a-.119,.391,4.259),arc(origin,a+.119,.391,4.259),arc(origin,a,.437,i%3===0?4.636:4.447),i%2?bronze:gold,METAL);
 }
 m.ring([0,4.275,0],.004,.34,ink,GLAZE,n);
}
function amphora(m,p,k,hue){
 const y=([h,w])=>[k*h,k*w];
 m.lathe(p,[[0,.184],[.064,.21],[.111,.174],[.263,.283],[.45,.31],[.59,.208],[.62,.107],[.773,.113],[.798,.153],[.815,.121],[.746,.092]].map(y),
  (j,i)=>j===5||j===7?gold:j===9?ink:tint(hue,[.88,.97,1.14][i%3]),ENAMEL,14,0,.33,null,false);
 for(const s of sides){
  const u=(x,h)=>shift(p,s*x*k,h*k);
  m.tube([u(.113,.724),u(.306,.776),u(.381,.69),u(.316,.447)],k*.029,gold,METAL,5);
 }
 for(let i=0;i<14;i++){
  const a=TAU*i/14;
  m.tri(arc(p,a-.183,k*.314,k*.452),arc(p,a+.183,k*.314,k*.452),arc(p,a,k*.293,k*.29),i%2?pale:bronze,METAL);
 }
}
export function kiln({piece,small,r}){
 piece('The last firing',[-4.53,0,-4.491],.29,(m,joint)=>{
  stack(m,small);
  joint('Oxide sparks',[0,4.292,0],b=>{
   b.ring([0,0,0],.03,.319,'ff611b',GLOW,14);
   for(let j=0;j<21;j++){
    const p=arc([0,0,0],r(0,TAU),r(.013,.243),r(.02,.53));
    const a=shift(p,-.016);
    b.tri(a,shift(a,.026),shift(p,r(-.053,.066),r(.049,.192)),j%3?'fd832c':'fdd772',GLOW);
   }
  },(o,t,still,s)=>{
   o.visible=!s.bells.includes('C2');
   o.rotation.y=still?0:t*.39;
   o.scale.y=still?.69:.79+.167*sin(t*4.91)+.093*sin(t*7.27);
  });
 },{pad:.278});
 piece('Potter’s wheel · the royal blue',[5.586,0,1.633],-.726,(m,joint)=>{
  pier(m,[0,.74,0],1.843,1.463,'a86c47');
  m.box([0,1.064,-.531],[1.543,.603,.175],oak,WOOD);
  for(const z of [-.564,-.167])m.box([0,1.387,z],[1.794,.113,.39],bronze,WOOD);
  for(let j=-2;j<=2;j++){
   const x=j*.333;
   amphora(m,[x,1.452,-.411],j===-2?.41:j===2?.63:.54,j%2?'155aa9':'2f92a0');
   m.box([x,1.369,.037],[.256,.081,.072],j%2?blue:teal,ENAMEL);
  }
  const p=[-.302,.742,.353];
  m.lathe(p,[[0,.329],[.081,.35],[.096,.18],[.389,.108],[.432,.215]],j=>[blue,bronze,oak,gold][j],WOOD,12);
  joint('Wet enamel',shift(p,0,.489),b=>{
   b.lathe([0,0,0],[[-.077,.36],[0,.375],[.023,.337]],gold,METAL,16);
   amphora(b,[0,.024,0],.94,'1768ae');
  },(o,t,still)=>{o.rotation.y=still?.39:t*.482});
  for(let j=0;j<4;j++)m.lathe([.512,.74+.058*j,.339],[[0,.122],[.067,.201],[.081,.184],[.023,.127]],
   i=>i===1?gold:j%2?blue:teal,ENAMEL,11);
 });
}

function archivolt(m){
 const P=(u,r,z)=>[sin(u)*r,cos(u)*r,z];
 let prev;
 for(const [r,z,c,tag] of [[1.81,-.29],[1.884,-.207,blue,ENAMEL],[1.919,-.112,bronze],[1.96,.204,ink,GLAZE],
  [1.971,.248,gold],[1.939,.263,pale],[1.902,.212,bronze],[1.752,.219,teal,ENAMEL],[1.741,.261,pale],[1.716,.226,bronze]]){
  const rim=row(42,t=>P((t-.5)*PI,r,z));
  if(prev)m.join(prev,rim,c,tag??METAL,false);
  prev=rim;
 }
 for(let i=0;i<29;i++){
  const a=PI*((i+.5)/29-.5);
  for(const s of sides){
   const b=P(a-.049,1.829,.236),c=P(a,1.828+.067*s,.243),d=P(a+.049,1.829,.236);
   m.tri(b,c,d,s>0?pale:gold,METAL);
  }
  m.oval(P(a,1.828,.246),[.031,.031,.042],i%3?ink:red,ENAMEL,6,3);
 }
 for(const i of [-2,-1,0,1,2]){
  const a=i*.452;
  at(m,P(a,1.867,.023),i===0?1:.791,b=>gable(b,[0,0,0],.513,.604,i%2?red:blue),0,0,-a);
 }
}
// Bronze fish hang from a common winding drum. Each one rises with
// a turn of the real gate. Undo returns both to their starting length.
function carp(m){
 m.lathe([0,0,0],[[-.753,.016],[-.609,.067],[-.494,.052],[-.32,.114],[-.198,.138],[-.09,.113],[-.018,.044]],
  (j,i)=>j===0||j===2?gold:j===1?bronze:i%2?teal:blue,ENAMEL,10);
 for(const d of sides){
  m.tri([0,-.483,0],[.169*d,-.705,0],[0,-.648,0],gold,METAL);
  m.tri([0,-.231,0],[.205*d,-.406,0],[0,-.342,.073],pale,METAL);
  m.oval([d*.066,-.116,.115],[.028,.028,.021],gold,METAL,7,3);
 }
 for(let i=0;i<5;i++){
  const y=-.225-i*.044,w=.119-.011*i;
  m.tube([[-w,y,0],[0,y-.041,w],[w,y,0]],.009,gold,METAL,4);
 }
}
export function gate({piece,court}){
 const carrier=court.props?.find(p=>p.mesh.name==='Lantern Gate · upper arch')?.mesh;
 piece('The sluice · a tiled water crown',[0,2.911,-4.657],0,archivolt,{anchor:carrier});
 piece('Lantern Gate · two turns',[5.773,0,1.545],-.659,(m,joint)=>{
  pier(m,[0,.652,0],1.361,1.068);
  for(const side of sides){
   const p=[.516*side,.628,-.219];
   m.lathe(p,[[0,.179],[.143,.166],[.177,.104],[1.478,.083],[1.592,.139],[1.715,.14]],
    j=>[blue,gold,oak,bronze,teal][j],WOOD,8);
   cupola(m,shift(p,0,1.689),.152,teal,10,false);
  }
  bar(m,[-.727,2.215,-.089],[.728,2.215,-.089],.163,oak,WOOD,10);
  for(let i=-3;i<=3;i++)bar(m,[i*.181-.016,2.215,-.089],[i*.181+.016,2.215,-.089],.185,gold,METAL,10);
  for(const s of sides){
   const x=s*.236;
   const start=[x,2.199,.073];
   const raised=state=>(state.held??0)>=(s<0?1:2);
   joint('Sluice cord '+s,start,b=>bar(b,[0,0,0],[0,-.62,0],.012,pale),
    (o,t,still,state)=>{o.scale.y=raised(state)?.2:1});
   joint('Sluice tally '+s,shift(start,0,-.591),carp,(o,t,still,state)=>{
    o.position.y=1.608+(raised(state)?.496:0);
    o.rotation.z=still?0:.056*sin(t*1.536+s);
   });
  }
 },{pad:.083});
}

// A gilt feather has a raised central ridge and two serrated margins.
// Offset the vanes to leave slits of sky between the red and blue leaves.
function quill(m,p,tip,w,c,n){
 const a=tip[0]-p[0],b=tip[1]-p[1],l=Math.hypot(a,b);
 const edge=(u,s)=>{
  const t=lerp(p,tip,u),v=s*w*(.014+.986*Math.pow(Math.sin(PI*u),.62));
  return shift(t,-v*b/l,v*a/l,.112*sin(u*PI)+.061*(1-Math.abs(s)));
 };
 for(let i=0;i<n;i++){
  const x=i/n,y=(i+1)/n;
  for(const d of sides){
   const A=edge(x,d),B=edge(y,d*.807);
   const face=tint(c,d<0?.84:1.04);
   m.tri(edge(x,0),A,B,face,ENAMEL);
   m.tri(edge(x,0),B,edge(y,0),face,ENAMEL);
   m.tri(edge(x,0),A,edge(x+.12/n,d*.871),i%3?gold:pale,METAL);
   if(i<n-1)m.tri(edge(y,0),B,edge(y+.027*(1-y),d*.549),gold,METAL);
  }
 }
 m.tube(row(n,t=>edge(t,0)),.014,pale,METAL,4);
}

export function bell({piece,small}){
 for(const s of sides){
  piece('Stone choir · '+(s<0?'west':'east'),[s<0?-2.519:2.678,0,s<0?-4.807:-4.627],-s*.215,(m,joint)=>{
   pier(m,[0,.872,0],.981,1.012,'a68c66');
   m.lathe([0,.868,0],[[0,.427],[.137,.448],[.263,.307],[1.846,.251],[2.026,.317],[2.108,.446],[2.234,.457]],
    (j,i)=>j===2?i%2?ink:blue:[bronze,gold,ink,bronze,teal,gold][j],ENAMEL,12);
   for(let i=0;i<12;i++){
    const a=i*TAU/12;
    bar(m,arc([0,1.109,0],a,.303),arc([0,2.726,0],a,.254),.018,gold);
   }
   const head=[0,3.664,0];
   m.oval(head,[.371,.761,.203],bronze,METAL,14,6);
   for(const d of sides){
    for(let i=0;i<4;i++){
     const x=.509+i*.14,y=1.371-.236*i;
     const c=i%2?'143b65':'a12a19';
     quill(m,shift(head,.056*d,-.031,.034),shift(head,d*x,y,-.021),.121,c,small?5:9);
     quill(m,shift(head,.093*d,-.119,-.011),shift(head,d*(.182+i*.133),-.958+i*.133,.178),.123,c,small?5:9);
    }
   }
   flower(m,shift(head,0,0,.236),.474,12,teal);
   for(const d of sides){
    bar(m,[d*.256,3.079,0],[d*.619,3.101,.051],.038,bronze);
    joint('Censer '+d,[d*.593,3.077,.038],b=>{
     for(const i of sides)bar(b,[0,0,0],[.124*i,-.589,.028],.009,gold);
     lamp(b,[0,-.677,.021],.917,red);
    },sway(s+d*.31));
   }
  });
  // Eighteen houses in Candle Row. Their cups ride the tide beside the
  // broken nave. The centre of the aisle stays clear for the party.
  piece('Candle Row · '+(s<0?'first nine':'last nine'),[s*4.713,0,4.846],0,m=>{
   for(let j=0;j<9;j++){
    const d=j/8-.5,p=[s*(1.71*d+(j%2?.091:-.081)),.052+.036*sin(j),-1.657*d+(j%2?.15:-.16)];
    m.lathe(p,[[-.081,.087],[-.031,.146],[.022,.162],[.041,.124]],i=>[ink,red,pale][i],ENAMEL,9);
    const top=shift(p,0,.096+.068*cos(2.4*j));
    m.rod(p,top,.048,.042,'f7c677',CLOTH,7);
    m.rod(top,shift(top,.017,.127),.043,0,'ffe58a',GLOW,6);
   }
  },{ride:true});
 }
}
