import {PI,TAU,arc,cos,sin,shift,group,lerp,
 METAL,GLAZE,WOOD,CLOTH,gold,gilt,brass,ink} from '../../shrine/forge.mjs';
import {stamp,strut} from '../../shrine/road-craft.mjs';
import {raised} from './atelier.mjs';
import {cupola,rosette,ogee,jewel,sides,lapis,seaGreen,ruby} from './goldsmith.mjs';

function dove(m,p,s,colour){
 stamp(m,p,0,s,t=>{
  t.oval([0,0,0],[.227,.106,.109],colour,CLOTH,8,4);
  t.oval([.166,.078,0],[.088,.125,.078],seaGreen,GLAZE,7,3);
  t.oval([.209,.158,0],[.084,.081,.077],colour,CLOTH,7,3);
  t.rod([.259,.145,0],[.377,.119,0],.044,0,brass,METAL,4);
  for(const a of sides)t.box([.221,.154,a*.077],[.026,.028,.011],ink,GLAZE);
  for(let i=-2;i<3;i++){
   const k=i*.067,q=[-.426+Math.abs(k)*.322,-.047,k];
   t.quad([-.083,.025,k*.41],shift(q,0,0,-.032),shift(q,-.031,0),shift(q,0,0,.032),i%2?'e6e3dc':'aeb7bd',CLOTH);
  }
 });
}
function wing(m,p,s,a){
 stamp(m,p,0,s,t=>{
  const Q=(x,y,z)=>[x,y,z*a];
  const shoulder=Q(.127,.043,.039),elbow=Q(.052,.073,.206),wrist=Q(.124,.107,.319),tail=Q(-.178,.026,.13);
  t.quad(shoulder,elbow,tail,Q(-.142,0,.051),'f6f2de',CLOTH);
  t.tri(shoulder,wrist,elbow,'fff3cc',CLOTH);
  for(let j=0;j<8;j++){
   const f=j/7;
   const q=lerp(tail,wrist,f),tip=Q(-.342+.351*f,.101*sin(f*PI)-.033,.209+.361*f);
   t.quad(q,shift(tip,-.031,0,-.042*a),tip,shift(q,.071,-.011,.029*a),j>5?'686478':j%2?'e6e3de':'fceccf',CLOTH);
  }
 });
}

// The flight circles above the receiving loft. Humerus motion lifts the
// hand feathers. The body banks into the arc, gliding between wing beats.
function flight(ctx,name,p,size,signal){
 const {make,move,site,coarse}=ctx;
 const flock=site(name,p,[1.45,.897,1.66]);
 for(let i=0;i<(coarse?2:3);i++){
  const g=group(flock,[(i-1)*1.107,(i%2)*.34,-i*.34]);
  const start=g.position.clone();
  const body=make(g,'Messenger pigeon',[0,0,0],m=>dove(m,[0,0,0],size,i===1?'8494a2':'f5f1da'));
  const wings=sides.map(a=>make(g,'Primaries',[0,0,0],m=>wing(m,[0,0,0],size,a)));
  move((time,state,clip)=>{
   const k=signal(state,clip),a=1.214*time-i*.363+k*.715;
   const beat=sin(time*8.46+i*3.6),flutter=.146+.854*Math.max(0,cos(a*2.7));
   const dx=.873*cos(a),dz=-.642*sin(a);
   g.position.x=start.x+.873*sin(a);
   g.position.z=start.z+.642*cos(a);
   g.position.y=start.y+.125*sin(a*2)-.072*beat*flutter+.16*k;
   g.rotation.y=Math.atan2(-dz,dx);
   g.rotation.z=.185*cos(2*a);
   body.rotation.x=.217+.061*sin(a);
   for(let j=0;j<2;j++)wings[j].rotation.x=-sides[j]*(.347+beat*flutter*1.117);
  });
 }
}

export function courier(ctx){
 const {site,make,move,coarse}=ctx;
 const post=site('The high post',[.068,0,-5.534],[.462,.063,.436]);
 make(post,'Pigeon lantern',[0,0,0],m=>{
  m.lathe([0,0,0],[[-.25,1.128],[3.971,1.128],[4.134,1.292],[4.246,1.117],[4.997,1.117],[5.117,1.322]],
   (j,i)=>j===0||j===3?i%2?'86381c':'ae4521':gold,GLAZE,8,PI/8);
  for(let i=0;i<8;i++){
   const a=TAU*i/8;
   stamp(m,arc([0,4.282,0],a,1.042),a,1,t=>{
    t.box([0,.22,0],[.627,.489,.071],ink,WOOD);
    ogee(t,[0,.258,.079],.637,.296,lapis,true);
    for(const s of sides)t.box([s*.351,.32,0],[.071,.741,.174],gold,METAL);
    if(i===1||i===0)dove(t,[.037,.095,.086],.741,'ffedd6');
   });
  }
  cupola(m,[0,5.295,0],.862,seaGreen,coarse,{lit:true,spire:.761});
  for(const sign of sides){
   const q=[sign*.965,5.136,0];
   cupola(m,q,.294,ruby,coarse);
   rosette(m,shift(q,0,-.392,.44),.189,gilt);
  }
 });
 const vane=make(post,'Quill vane',[0,6.693,0],m=>{
  strut(m,[-1.147,0,0],[.987,0,0],.037,gilt,METAL,6);
  m.panel([[.849,-.138,.023],[1.281,0,.023],[.849,.138,.023]],gold,METAL);
  for(const sign of sides)for(let i=0;i<4;i++){
   const x=-.707-i*.128;
   m.quad([x,0,0],[x-.195,.146*sign,0],[x-.314,.146*sign,0],[x-.124,0,0],gold,METAL);
  }
  jewel(m,[0,0,.062],.13,.124,ruby);
 });
 move((time,state,clip)=>{
  const k=raised(state,'B3',clip);
  vane.rotation.y=(1-k)*PI+.29*sin(time*.827);
 });
 flight(ctx,'Release from the western loft',[-3.127,6.042,-4.421],1.143,(s,c)=>raised(s,'B3',c));
 flight(ctx,'Return to the eastern loft',[3.362,6.534,-5.681],.886,(s,c)=>raised(s,'K3',c));
}
