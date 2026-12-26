// The map, coil and hammer are built on the actors' own sockets. Hand
// targets are chest-local, sampled before the campaign's two-joint solve.
import {Forge,group,gilt,gold,brass,ivory,METAL,WOOD,CLOTH,GLAZE,GLOW,PI,TAU,
 cos,sin,shift,smooth} from '../shrine/forge.mjs';
import {isV5} from '../v5/film/edition.mjs';

function chart(art,mara){
 const m=new Forge(),spool=new Forge(),paper=group(mara.torso,[0,.184,.284]);
 paper.name='The old aqueduct';
 m.box([0,0,0],[.442,.263,.004],ivory,CLOTH);
 for(const side of [-1,1]){
  m.box([0,.118*side,.003],[.421,.003,.001],'aa582c',CLOTH);
  m.box([.193*side,0,.003],[.003,.235,.001],'aa582c',CLOTH);
 }
 for(let i=0;i<8;i++){
  const path=Array.from({length:27},(_,j)=>{
   const a=j*TAU/26;
   return [.091+(.018+i*.009)*cos(a),.018+(.015+i*.008)*sin(a)+.008*sin(a*5),.004];
  });
  m.tube(path,.0013,i%2?'a6854e':'afa675',CLOTH,3);
 }
 const river=Array.from({length:33},(_,i)=>[-.209+i*.013,.028*cos(i*.32)-.018*sin(i*.46)+.091-i*.006,.006]);
 m.tube(river,.006,'377789',CLOTH,5);
 for(let i=0;i<16;i++){
  const x=i*.021-.179,y=-.044+.614*x;
  if(y<-.1)continue;
  m.rod([x,y,.009],[x+.013,y+.0079,.009],.0028,.0028,'982822',CLOTH,5);
 }
 m.ring([.081,.002,.013],.023,.028,'9a2318',CLOTH,20,'xy');
 const sheet=m.bake(paper,art.paint);
 spool.rod([0,-.152,0],[0,.152,0],.014,.014,'996028',WOOD,9);
 spool.rod([0,-.131,0],[0,.131,0],.021,.021,'e8c885',CLOTH,11);
 for(const y of [-.151,.151])spool.oval([0,y,0],[.019,.016,.019],gilt,METAL,9,4);
 const left=spool.bake(paper,art.paint),right=left.clone();paper.add(right);
 return (pose,i,p)=>{
  const u=i<2?0:i===2?smooth(0,.41,p):i<5?1:1-smooth(.02,.58,p);
  paper.visible=i>0;sheet.visible=u>.02;
  sheet.scale.x=.198+.802*u;
  const x=.044+.177*u;
  left.position.x=-x;right.position.x=x;
  paper.rotation.x=-.668-.148*u;
  pose.hand.set(x,.184,.284);pose.left.set(-x,.184,.284);
  pose.turn=.169;pose.pitch=.027+.326*u;pose.look=.083;
  pose.lean=.043;pose.x=0;pose.tilt=0;
 };
}

function wire(art,ivo){
 const m=new Forge();
 for(let j=0;j<7;j++){
  const r=.089+.004*(j%3);
  const coil=Array.from({length:33},(_,i)=>{
   const a=TAU*i/32;
   return [r*cos(a),r*sin(a)-.081,j*.0079+.002*sin(a*3)];
  });
  m.tube(coil,.0056,j%2?'af4d1f':'f79a45',METAL,7);
 }
 for(let i=0;i<3;i++){
  const a=TAU*i/3+PI/2;
  m.rod([.092*cos(a),.092*sin(a)-.081,-.006],[.092*cos(a),.092*sin(a)-.081,.056],.012,.011,'b92117',CLOTH);
 }
 m.tube([[.07,-.138,.018],[.117,-.139,.031],[.139,-.161,.058],[.137,-.217,.071],[.177,-.243,.086]],.006,gilt,METAL,7);
 const coil=m.bake(ivo.arms[1].hand,art.paint);
 coil.name='Ivo’s copper coil';
 return (pose,i,p)=>{
  const lift=i===1?smooth(.09,.54,p):i===5?smooth(0,.27,p)*(1-smooth(.43,.67,p)):i===2?1-smooth(.05,.4,p):0;
  pose.hand.set(.257,.099+.24*lift,.229);
  pose.sword.identity();pose.look+=.31*lift;pose.pitch+=.26*lift;
  coil.rotation.z=.116*sin(PI*p);coil.rotation.x=-.137;
 };
}
function hammer(art,mara){
 const v5=isV5();
 const m=new Forge();
 m.rod([0,-.132,0],[0,.346,0],.018,.015,'784120',WOOD,11);
 for(let i=0;i<6;i++)m.rod([0,-.076+.03*i,0],[0,-.063+.03*i,0],.022,.022,'803024',CLOTH,8);
 m.rod([-.121,.307,0],[.121,.307,0],.052,.052,'4e4b46',METAL,8);
 for(const x of [-.119,-.055,.052,.109])m.rod([x,.307,0],[x+.012,.307,0],.056,.054,brass,METAL,8);
 m.box([0,.307,.054],[.023,.034,.007],gold,METAL);
 const grip=m.bake(mara.arms[1].hand,art.paint);
 grip.name='Mara’s foundation hammer';
 return (pose,i,p)=>{
  const lift=i===8?smooth(.153,.648,p):0;
  grip.visible=v5?i===8:lift>0;
  if(!grip.visible)return;
  // Start with the hammer down by her hip. The hand is already closed
  // round the shaft when the elbow brings it up to shoulder height.
  const low=v5?1-smooth(.025,.24,p):0;
  pose.hand.set(.226+.033*low,.088+.201*lift-.13*low,.233-.062*low);
  pose.sword.identity();grip.rotation.z=.067-.504*lift-.92*low;
  pose.turn=.341-.122*low;pose.look+=.217*lift;
 };
}

// One tap on the far bank answers the two near taps. The hoops sit
// against the ice itself, aligned to the impact on the audio timeline.
function signals(art,b){
 const kiln=b.id==='kiln';
 const sites=kiln?['C6']:['B2','L3'];
 const pulses=sites.map((tile,k)=>{
  const m=new Forge();
  const point=shift(b.point(tile),0,kiln?.603:.491,.191);
  const times=kiln?[.63,.71,.79]:k?[.63]:[.63,.71];
  m.ring([0,0,0],.174,.19,kiln?gilt:'93ebff',GLOW,30,'xy');
  m.ring([0,0,0],.139,.145,kiln?'e9a43c':'51d5fa',GLAZE,30,'xy');
  const obj=m.bake(art.actors,art.paint,point);obj.name='Answer · '+tile;
  return (shot,p)=>{
   const target=k?3:1;
   let t=-1;
   if(shot.index===target)for(const at of times)if(p>=at)t=(p-at)*shot.duration;
   obj.visible=t>=0&&t<.39;
   if(!obj.visible)return;
   obj.scale.setScalar(.41+2.01*t);
   obj.rotation.y=kiln?.43:k?.39:-.224;
   art.u.spell.value.set(...point);art.u.energy.value.set(kiln?.84:.116,.492,kiln?.061:.923).multiplyScalar(1-t/.39);
  };
 });
 return (shot,p)=>pulses.forEach(fn=>fn(shot,p));
}

export function openingAction(art,b,leads){
 const {mara,ivo}=leads;
 const map=b.id==='quarry'?chart(art,mara):null;
 const copper=b.id==='stormlift'?wire(art,ivo):null;
 const tool=b.id==='daybreak'?hammer(art,mara):null;
 const taps=['kiln','rimeway'].includes(b.id)?signals(art,b):null;
 return (shot,progress,reduce)=>{
  const p=reduce?.71:progress,i=shot.index;
  const beat=sin(PI*p),lift=smooth(.087,.456,p)*(1-smooth(.703,.983,p));
  art.u.energy.value.set(0,0,0);
  taps?.(shot,reduce?0:p);
  if(mara.guard)mara.guard.visible=false;
  return (a,pose)=>{
   if(a===mara){
    map?.(pose,i,p);tool?.(pose,i,p);
    if(shot.speaker==='Mara'&&!map&&!tool){
     pose.left.set(-.244,.094+.169*lift,.199+.123*lift);
     pose.turn+=.231*beat;pose.look-=.133*beat;
    }
    if(i===1&&b.id==='firebird'){
     pose.pitch=-.337;pose.look=.381;pose.lean=-.122;
    }
   }else if(a===ivo){
    copper?.(pose,i,p);
    if(b.id==='mooring'&&i===1){
     pose.hand.set(.244,.146+.48*lift,.19);
     pose.look=.284*beat;pose.pitch=-.221*lift;
    }
   }else if(shot.speaker==='Sela'){
    const listen=b.id==='rimeway'||b.id==='kiln';
    pose.pitch+=listen?.266*beat:0;pose.lean+=.112*beat;
    pose.hand.set(.152,.163+.28*lift,.208);
    pose.left.set(-.186,.104+.066*lift,.226);
   }
  };
 };
}
